function runMigrations(db) {
  const schema = `
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin','manager','cashier')) NOT NULL,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    barcode TEXT UNIQUE,
    sku TEXT UNIQUE,
    category_id INTEGER REFERENCES categories(id),
    unit TEXT CHECK(unit IN ('pcs','kg','g','litre','ml','dozen','pack')) NOT NULL DEFAULT 'pcs',
    hsn_code TEXT,
    purchase_price REAL NOT NULL DEFAULT 0,
    mrp REAL NOT NULL,
    selling_price REAL NOT NULL,
    gst_rate REAL CHECK(gst_rate IN (0, 5, 12, 18, 28)) NOT NULL DEFAULT 0,
    cess_rate REAL DEFAULT 0,
    stock_qty REAL NOT NULL DEFAULT 0,
    reorder_level REAL DEFAULT 10,
    expiry_date TEXT,
    is_weight_based INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS store_settings (
    id INTEGER PRIMARY KEY CHECK(id = 1),
    store_name TEXT NOT NULL,
    address_line1 TEXT,
    address_line2 TEXT,
    city TEXT,
    state TEXT NOT NULL,
    state_code TEXT NOT NULL,
    pincode TEXT,
    phone TEXT,
    email TEXT,
    gstin TEXT,
    fssai_license TEXT,
    upi_id TEXT,
    invoice_prefix TEXT DEFAULT 'INV',
    financial_year TEXT,
    logo_path TEXT,
    printer_mode TEXT CHECK(printer_mode IN ('usb','network')) DEFAULT 'usb',
    printer_usb_name TEXT,
    printer_net_ip TEXT,
    printer_net_port INTEGER DEFAULT 9100,
    printer_width INTEGER DEFAULT 48,
    printer_type TEXT CHECK(printer_type IN ('epson','star','bematech','brother')) DEFAULT 'epson',
    loyalty_points_per_100 INTEGER DEFAULT 1,
    loyalty_redemption_value REAL DEFAULT 1.0
);

CREATE TABLE IF NOT EXISTS bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_number TEXT UNIQUE NOT NULL,
    bill_date TEXT DEFAULT (datetime('now', 'localtime')),
    customer_id INTEGER REFERENCES customers(id),
    customer_gstin TEXT,
    bill_type TEXT CHECK(bill_type IN ('B2C','B2B')) DEFAULT 'B2C',
    place_of_supply TEXT,
    supply_state_code TEXT,
    is_inter_state INTEGER DEFAULT 0,
    subtotal REAL NOT NULL DEFAULT 0,
    total_cgst REAL DEFAULT 0,
    total_sgst REAL DEFAULT 0,
    total_igst REAL DEFAULT 0,
    total_cess REAL DEFAULT 0,
    discount_amount REAL DEFAULT 0,
    discount_type TEXT CHECK(discount_type IN ('flat','percentage','coupon',NULL)),
    round_off REAL DEFAULT 0,
    grand_total REAL NOT NULL DEFAULT 0,
    net_payable REAL NOT NULL DEFAULT 0,
    payment_mode TEXT CHECK(payment_mode IN ('cash','card','upi','split')),
    payment_details TEXT,
    cash_received REAL DEFAULT 0,
    change_amount REAL DEFAULT 0,
    status TEXT CHECK(status IN ('completed','held','cancelled','refunded')) DEFAULT 'completed',
    cashier_id INTEGER REFERENCES users(id),
    counter_number INTEGER DEFAULT 1,
    loyalty_points_earned INTEGER DEFAULT 0,
    loyalty_points_redeemed INTEGER DEFAULT 0,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS bill_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bill_id INTEGER REFERENCES bills(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id),
    product_name TEXT NOT NULL,
    hsn_code TEXT,
    barcode TEXT,
    quantity REAL NOT NULL,
    unit TEXT NOT NULL,
    unit_price REAL NOT NULL,
    mrp REAL,
    discount_amount REAL DEFAULT 0,
    taxable_value REAL NOT NULL,
    gst_rate REAL NOT NULL DEFAULT 0,
    cgst_amount REAL DEFAULT 0,
    sgst_amount REAL DEFAULT 0,
    igst_amount REAL DEFAULT 0,
    cess_rate REAL DEFAULT 0,
    cess_amount REAL DEFAULT 0,
    total_amount REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT UNIQUE NOT NULL,
    email TEXT,
    gstin TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    loyalty_points INTEGER DEFAULT 0,
    total_purchases REAL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS cash_drawer_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER REFERENCES users(id),
    counter_number INTEGER DEFAULT 1,
    opening_balance REAL NOT NULL,
    closing_balance REAL,
    total_cash_sales REAL DEFAULT 0,
    total_card_sales REAL DEFAULT 0,
    total_upi_sales REAL DEFAULT 0,
    cash_in REAL DEFAULT 0,
    cash_out REAL DEFAULT 0,
    difference REAL DEFAULT 0,
    opened_at TEXT DEFAULT (datetime('now', 'localtime')),
    closed_at TEXT,
    status TEXT CHECK(status IN ('open','closed')) DEFAULT 'open',
    notes TEXT
);

CREATE TABLE IF NOT EXISTS held_bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cart_data TEXT NOT NULL,
    customer_id INTEGER REFERENCES customers(id),
    held_by INTEGER REFERENCES users(id),
    notes TEXT,
    held_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS role_permissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT CHECK(role IN ('manager','cashier')) NOT NULL,
    permission_key TEXT NOT NULL,
    is_enabled INTEGER DEFAULT 1,
    UNIQUE(role, permission_key)
);

CREATE TABLE IF NOT EXISTS feature_flags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    feature_key TEXT UNIQUE NOT NULL,
    feature_name TEXT NOT NULL,
    category TEXT NOT NULL,
    is_enabled INTEGER DEFAULT 1,
    description TEXT
);

CREATE TABLE IF NOT EXISTS theme_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    section_key TEXT UNIQUE NOT NULL,
    section_name TEXT NOT NULL,
    bg_color TEXT NOT NULL,
    text_color TEXT NOT NULL,
    accent_color TEXT NOT NULL,
    border_color TEXT,
    hover_color TEXT,
    gradient_start TEXT,
    gradient_end TEXT
);

CREATE TABLE IF NOT EXISTS vendors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact_person TEXT,
    phone TEXT,
    email TEXT,
    gstin TEXT,
    address TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    po_number TEXT UNIQUE NOT NULL,
    vendor_id INTEGER REFERENCES vendors(id),
    status TEXT CHECK(status IN ('draft','ordered','received','cancelled')) DEFAULT 'draft',
    total_amount REAL DEFAULT 0,
    expected_date TEXT,
    received_date TEXT,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS purchase_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    po_id INTEGER REFERENCES purchase_orders(id),
    product_id INTEGER REFERENCES products(id),
    ordered_qty REAL NOT NULL,
    received_qty REAL DEFAULT 0,
    unit_cost REAL NOT NULL,
    total_cost REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS product_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER REFERENCES products(id),
    po_id INTEGER REFERENCES purchase_orders(id),
    batch_no TEXT NOT NULL,
    mfg_date TEXT,
    expiry_date TEXT,
    initial_qty REAL NOT NULL,
    available_qty REAL NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);
CREATE TABLE IF NOT EXISTS sequences (
    name TEXT NOT NULL,
    fy TEXT NOT NULL,
    current_value INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (name, fy)
);

CREATE TABLE IF NOT EXISTS sync_queue (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_type TEXT NOT NULL,
    entity_id INTEGER NOT NULL,
    action TEXT NOT NULL,
    payload TEXT,
    status TEXT CHECK(status IN ('pending','synced','failed')) DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_name TEXT NOT NULL,
    record_id INTEGER NOT NULL,
    action TEXT NOT NULL,
    old_data TEXT,
    new_data TEXT,
    user_id INTEGER,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
);
  `;

  // Use a transaction for schema creation
  const runTransaction = db.transaction(() => {
    db.exec(schema);
    
    // Create FTS5 Virtual Table for fuzzy searching
    db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS products_fts USING fts5(
        id UNINDEXED, 
        name, 
        barcode, 
        sku,
        content=products, 
        content_rowid=id
      );
    `);

    // Create Indexes
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
      CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
      CREATE INDEX IF NOT EXISTS idx_bills_customer ON bills(customer_id);
      CREATE INDEX IF NOT EXISTS idx_bills_cashier ON bills(cashier_id);
      CREATE INDEX IF NOT EXISTS idx_bills_date ON bills(bill_date);
      CREATE INDEX IF NOT EXISTS idx_bills_invoice ON bills(invoice_number);
      CREATE INDEX IF NOT EXISTS idx_bill_items_bill ON bill_items(bill_id);
      CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
      
      CREATE INDEX IF NOT EXISTS idx_pos_vendor ON purchase_orders(vendor_id);
      CREATE INDEX IF NOT EXISTS idx_pos_status ON purchase_orders(status);
      CREATE INDEX IF NOT EXISTS idx_batches_product ON product_batches(product_id);
      CREATE INDEX IF NOT EXISTS idx_batches_expiry ON product_batches(expiry_date);
      
      CREATE INDEX IF NOT EXISTS idx_sync_status ON sync_queue(status);
    `);
    
    // Create Triggers to keep FTS5 in sync with the products table
    db.exec(`
      CREATE TRIGGER IF NOT EXISTS products_ai AFTER INSERT ON products BEGIN
        INSERT INTO products_fts(rowid, id, name, barcode, sku) VALUES (new.id, new.id, new.name, new.barcode, new.sku);
      END;
      CREATE TRIGGER IF NOT EXISTS products_ad AFTER DELETE ON products BEGIN
        INSERT INTO products_fts(products_fts, rowid, id, name, barcode, sku) VALUES('delete', old.id, old.id, old.name, old.barcode, old.sku);
      END;
      CREATE TRIGGER IF NOT EXISTS products_au AFTER UPDATE ON products BEGIN
        INSERT INTO products_fts(products_fts, rowid, id, name, barcode, sku) VALUES('delete', old.id, old.id, old.name, old.barcode, old.sku);
        INSERT INTO products_fts(rowid, id, name, barcode, sku) VALUES (new.id, new.id, new.name, new.barcode, new.sku);
      END;
    `);
    
    // Populate FTS5 table with existing data
    db.exec(`
      INSERT INTO products_fts(rowid, id, name, barcode, sku) 
      SELECT id, id, name, barcode, sku FROM products WHERE id NOT IN (SELECT id FROM products_fts);
    `);
    
    // Add Returns & Exchanges Schema (Phase 5)
    db.exec(`
      CREATE TABLE IF NOT EXISTS returns (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          original_bill_id INTEGER REFERENCES bills(id),
          return_date TEXT DEFAULT (datetime('now', 'localtime')),
          refund_amount REAL NOT NULL,
          refund_mode TEXT,
          reason TEXT,
          processed_by INTEGER REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS return_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          return_id INTEGER REFERENCES returns(id),
          product_id INTEGER REFERENCES products(id),
          quantity REAL NOT NULL,
          refund_value REAL NOT NULL
      );
      
      CREATE TABLE IF NOT EXISTS inventory_adjustments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_id INTEGER REFERENCES products(id),
          old_qty REAL NOT NULL,
          new_qty REAL NOT NULL,
          reason TEXT NOT NULL,
          adjusted_by INTEGER REFERENCES users(id),
          adjusted_at TEXT DEFAULT (datetime('now', 'localtime'))
      );
      
      CREATE TABLE IF NOT EXISTS cash_reconciliations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          session_id INTEGER REFERENCES cash_drawer_sessions(id),
          expected_cash REAL NOT NULL,
          actual_cash REAL NOT NULL,
          variance REAL NOT NULL,
          status TEXT CHECK(status IN ('pending','approved','rejected')) DEFAULT 'pending',
          notes TEXT,
          submitted_by INTEGER REFERENCES users(id),
          approved_by INTEGER REFERENCES users(id),
          created_at TEXT DEFAULT (datetime('now', 'localtime'))
      );
    `);
    
    // Seed Phase 5 Feature Flags
    const flags = [
      { key: 'enable_analytics', name: 'Advanced Analytics Dashboard', category: 'Reporting', desc: 'Visual charts for revenue, products, and payment methods' },
      { key: 'enable_returns', name: 'Returns & Exchanges', category: 'Billing', desc: 'Process partial returns and item swaps' },
      { key: 'enable_inventory_adj', name: 'Manual Inventory Adjustment', category: 'Inventory', desc: 'Manually write off damaged or expired stock' },
      { key: 'enable_cash_recon', name: 'Daily Cash Reconciliation', category: 'Billing', desc: 'Strict variance tracking between expected and actual drawer cash' },
      { key: 'enable_pdf_invoices', name: 'A4 PDF Invoice Export', category: 'Billing', desc: 'Generate professional A4 PDF invoices for B2B' }
    ];
    
    const insertFlag = db.prepare("INSERT OR IGNORE INTO feature_flags (feature_key, feature_name, category, description, is_enabled) VALUES (?, ?, ?, ?, 1)");
    for (const f of flags) {
      insertFlag.run(f.key, f.name, f.category, f.desc);
    }
  });

  runTransaction();
  console.log('Database schema and indexes created successfully.');
}

module.exports = {
  runMigrations
};
