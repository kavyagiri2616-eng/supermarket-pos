const bcrypt = require('bcryptjs');

function seedDatabase(db) {
  const transaction = db.transaction(() => {
    // 1. Seed Admin User
    const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get().count;
    if (userCount === 0) {
      const passwordHash = bcrypt.hashSync('admin123', 10);
      db.prepare(`
        INSERT INTO users (username, password_hash, full_name, role) 
        VALUES (?, ?, ?, ?)
      `).run('admin', passwordHash, 'Administrator', 'admin');
    }

    // 2. Seed Categories
    const categoryCount = db.prepare("SELECT COUNT(*) as count FROM categories").get().count;
    if (categoryCount === 0) {
      const categories = [
        'Grains & Pulses', 'Dairy & Eggs', 'Fruits & Vegetables', 
        'Beverages', 'Snacks & Biscuits', 'Personal Care', 
        'Household', 'Spices & Masala', 'Oil & Ghee', 'Frozen Foods'
      ];
      const insertCategory = db.prepare("INSERT INTO categories (name) VALUES (?)");
      for (const cat of categories) {
        insertCategory.run(cat);
      }
    }

    // 3. Seed Store Settings
    const settingsCount = db.prepare("SELECT COUNT(*) as count FROM store_settings").get().count;
    if (settingsCount === 0) {
      db.prepare(`
        INSERT INTO store_settings (
          id, store_name, state, state_code, invoice_prefix, printer_mode, printer_type
        ) VALUES (1, 'My SuperMarket', 'Tamil Nadu', '33', 'INV', 'usb', 'epson')
      `).run();
    }

    // 4. Seed Role Permissions
    const permCount = db.prepare("SELECT COUNT(*) as count FROM role_permissions").get().count;
    if (permCount === 0) {
      const permissions = [
        { role: 'manager', key: 'manage_users', enabled: 1 },
        { role: 'manager', key: 'manage_inventory', enabled: 1 },
        { role: 'manager', key: 'view_reports', enabled: 1 },
        { role: 'manager', key: 'manage_settings', enabled: 0 },
        { role: 'cashier', key: 'create_bill', enabled: 1 },
        { role: 'cashier', key: 'cancel_bill', enabled: 0 },
        { role: 'cashier', key: 'view_reports', enabled: 0 }
      ];
      const insertPerm = db.prepare("INSERT INTO role_permissions (role, permission_key, is_enabled) VALUES (?, ?, ?)");
      for (const p of permissions) {
        insertPerm.run(p.role, p.key, p.enabled);
      }
    }

    // 5. Seed Feature Flags
    const flagCount = db.prepare("SELECT COUNT(*) as count FROM feature_flags").get().count;
    if (flagCount === 0) {
      const flags = [
        { key: 'loyalty_program', name: 'Loyalty Program', category: 'Sales', enabled: 1 },
        { key: 'upi_integration', name: 'UPI Payment Integration', category: 'Payments', enabled: 1 },
        { key: 'weighing_scale', name: 'Weighing Scale Integration', category: 'Hardware', enabled: 1 }
      ];
      const insertFlag = db.prepare("INSERT INTO feature_flags (feature_key, feature_name, category, is_enabled) VALUES (?, ?, ?, ?)");
      for (const f of flags) {
        insertFlag.run(f.key, f.name, f.category, f.enabled);
      }
    }

    // 6. Seed Theme Settings
    const themeCount = db.prepare("SELECT COUNT(*) as count FROM theme_settings").get().count;
    if (themeCount === 0) {
      const sections = ['navbar', 'sidebar', 'content', 'footer', 'buttons', 'cards', 'modals'];
      const insertTheme = db.prepare(`
        INSERT INTO theme_settings (section_key, section_name, bg_color, text_color, accent_color)
        VALUES (?, ?, ?, ?, ?)
      `);
      for (const sec of sections) {
        // Default dark navy #0a0e27 base, teal #06b6d4 accent
        insertTheme.run(sec, sec.charAt(0).toUpperCase() + sec.slice(1), '#0a0e27', '#ffffff', '#06b6d4');
      }
    }
  });

  transaction();
  console.log('Database seeded successfully.');
}

module.exports = {
  seedDatabase
};
