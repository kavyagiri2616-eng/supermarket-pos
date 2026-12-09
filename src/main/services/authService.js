const bcrypt = require('bcryptjs');

let currentSession = null;

module.exports = {
  /**
   * Log in user, fetch roles and feature flags
   */
  async login(db, username, password) {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!user) throw new Error('Invalid username or password');
    
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) throw new Error('Invalid username or password');
    
    const perms = db.prepare('SELECT permission_key FROM role_permissions WHERE role = ?').all(user.role);
    const permissions = perms.map(p => p.permission_key);
    
    const flags = db.prepare('SELECT feature_key, is_enabled FROM feature_flags').all();
    const featureFlags = flags.reduce((acc, f) => {
      acc[f.feature_key] = Boolean(f.is_enabled);
      return acc;
    }, {});
    
    const sessionUser = {
      id: user.id,
      username: user.username,
      role: user.role,
      permissions,
      featureFlags
    };
    
    this.setCurrentSession(sessionUser);
    return sessionUser;
  },

  getCurrentSession() {
    return currentSession;
  },

  setCurrentSession(user) {
    currentSession = user;
  },

  checkRole(requiredRole) {
    if (!currentSession) throw new Error('Not authenticated');
    if (currentSession.role === 'admin') return true;
    if (currentSession.role !== requiredRole) throw new Error('Unauthorized');
    return true;
  },

  async hashPassword(password) {
    return bcrypt.hash(password, 10);
  }
};
