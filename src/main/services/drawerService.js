module.exports = {
  openSession(db, { userId, counterNumber, openingBalance }) {
    // Check if there's already an open session for this user on this counter
    const existing = this.getCurrentSession(db, userId, counterNumber);
    if (existing) {
      throw new Error('A session is already open for this user on this counter.');
    }

    const stmt = db.prepare(`
      INSERT INTO cash_drawer_sessions (user_id, counter_number, opening_balance, status)
      VALUES (?, ?, ?, 'open')
    `);
    const info = stmt.run(userId, counterNumber || 1, openingBalance || 0);
    return info.lastInsertRowid;
  },

  getCurrentSession(db, userId, counterNumber) {
    return db.prepare(`
      SELECT * FROM cash_drawer_sessions 
      WHERE user_id = ? AND counter_number = ? AND status = 'open'
    `).get(userId, counterNumber || 1);
  },

  closeSession(db, { sessionId, closingBalance, notes }) {
    const session = db.prepare('SELECT * FROM cash_drawer_sessions WHERE id = ?').get(sessionId);
    if (!session) throw new Error('Session not found');

    const expectedCash = session.opening_balance + session.total_cash_sales + session.cash_in - session.cash_out;
    const difference = closingBalance - expectedCash;

    db.prepare('BEGIN TRANSACTION').run();
    try {
      const stmt = db.prepare(`
        UPDATE cash_drawer_sessions 
        SET closing_balance = ?, difference = ?, notes = ?, closed_at = datetime('now', 'localtime'), status = 'closed'
        WHERE id = ?
      `);
      stmt.run(closingBalance, difference, notes || '', sessionId);

      // Create a Cash Reconciliation record for the manager to review
      const reconStmt = db.prepare(`
        INSERT INTO cash_reconciliations (session_id, expected_cash, actual_cash, variance, status, notes, submitted_by)
        VALUES (?, ?, ?, ?, 'pending', ?, ?)
      `);
      reconStmt.run(sessionId, expectedCash, closingBalance, difference, notes || '', session.user_id);

      db.prepare('COMMIT').run();
      return true;
    } catch (err) {
      db.prepare('ROLLBACK').run();
      throw err;
    }
  },

  getReconciliations(db, status = 'pending') {
    return db.prepare(`
      SELECT cr.*, u1.name as submitted_by_name, u2.name as approved_by_name,
             cds.counter_number, cds.opening_balance, cds.total_cash_sales
      FROM cash_reconciliations cr
      JOIN cash_drawer_sessions cds ON cr.session_id = cds.id
      JOIN users u1 ON cr.submitted_by = u1.id
      LEFT JOIN users u2 ON cr.approved_by = u2.id
      WHERE cr.status = ?
      ORDER BY cr.created_at DESC
    `).all(status);
  },

  approveReconciliation(db, { id, status, notes, approvedBy }) {
    const stmt = db.prepare(`
      UPDATE cash_reconciliations 
      SET status = ?, notes = ?, approved_by = ?
      WHERE id = ?
    `);
    stmt.run(status, notes || '', approvedBy, id);
    return { success: true };
  }
};
