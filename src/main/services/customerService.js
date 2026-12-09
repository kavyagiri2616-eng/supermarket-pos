module.exports = {
  searchCustomers(db, query) {
    if (!query) return [];
    const term = `%${query}%`;
    return db.prepare(`
      SELECT * FROM customers 
      WHERE name LIKE ? OR phone LIKE ? 
      LIMIT 10
    `).all(term, term);
  },

  getAllCustomers(db) {
    return db.prepare('SELECT * FROM customers ORDER BY created_at DESC').all();
  },

  saveCustomer(db, customer) {
    if (customer.id) {
      const stmt = db.prepare(`
        UPDATE customers SET 
          name = @name, phone = @phone, email = @email, gstin = @gstin, 
          address = @address, city = @city, state = @state,
          updated_at = datetime('now', 'localtime')
        WHERE id = @id
      `);
      stmt.run(customer);
      return { success: true, id: customer.id };
    } else {
      const stmt = db.prepare(`
        INSERT INTO customers (
          name, phone, email, gstin, address, city, state
        ) VALUES (
          @name, @phone, @email, @gstin, @address, @city, @state
        )
      `);
      const info = stmt.run(customer);
      return { success: true, id: info.lastInsertRowid };
    }
  }
};
