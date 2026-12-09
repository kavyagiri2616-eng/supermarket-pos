module.exports = {
  searchProducts(db, query) {
    if (!query) return [];
    
    // Check if it's purely a barcode scan (exact match preferred)
    const exactMatch = db.prepare('SELECT * FROM products WHERE is_active = 1 AND barcode = ?').get(query);
    if (exactMatch) return [exactMatch];

    // FTS5 prefix search (adds * to each word)
    const ftsQuery = query.split(' ').filter(w => w).map(w => `"${w}"*`).join(' AND ');
    
    return db.prepare(`
      SELECT p.* FROM products_fts fts
      JOIN products p ON fts.id = p.id
      WHERE products_fts MATCH ? AND p.is_active = 1
      ORDER BY rank
      LIMIT 20
    `).all(ftsQuery);
  },

  getAllProducts(db) {
    return db.prepare('SELECT * FROM products WHERE is_active = 1').all();
  },

  getLowStockProducts(db) {
    return db.prepare('SELECT * FROM products WHERE is_active = 1 AND stock_qty <= reorder_level').all();
  },

  saveProduct(db, product) {
    if (!product.barcode) {
      // Generate a 12-digit unique number based on timestamp
      product.barcode = Date.now().toString().slice(-12);
    }
    if (!product.sku) {
      product.sku = product.barcode;
    }

    if (product.id) {
      // Update
      const oldProduct = db.prepare('SELECT * FROM products WHERE id = ?').get(product.id);
      
      const stmt = db.prepare(`
        UPDATE products SET 
          name = @name, barcode = @barcode, sku = @sku, category_id = @category_id, 
          unit = @unit, hsn_code = @hsn_code, purchase_price = @purchase_price, 
          mrp = @mrp, selling_price = @selling_price, gst_rate = @gst_rate, 
          cess_rate = @cess_rate, stock_qty = @stock_qty, reorder_level = @reorder_level, 
          expiry_date = @expiry_date, is_weight_based = @is_weight_based,
          updated_at = datetime('now', 'localtime')
        WHERE id = @id
      `);
      stmt.run(product);
      
      // Audit Logging
      if (oldProduct) {
        db.prepare(`
          INSERT INTO audit_log (table_name, record_id, action, old_data, new_data)
          VALUES (?, ?, ?, ?, ?)
        `).run('products', product.id, 'UPDATE_PRODUCT', JSON.stringify(oldProduct), JSON.stringify(product));
      }
      
      return { success: true, id: product.id };
    } else {
      // Insert
      const stmt = db.prepare(`
        INSERT INTO products (
          name, barcode, sku, category_id, unit, hsn_code, purchase_price, 
          mrp, selling_price, gst_rate, cess_rate, stock_qty, reorder_level, 
          expiry_date, is_weight_based
        ) VALUES (
          @name, @barcode, @sku, @category_id, @unit, @hsn_code, @purchase_price, 
          @mrp, @selling_price, @gst_rate, @cess_rate, @stock_qty, @reorder_level, 
          @expiry_date, @is_weight_based
        )
      `);
      const info = stmt.run(product);
      return { success: true, id: info.lastInsertRowid };
    }
  },

  adjustInventory(db, { productId, newQty, reason, userId }) {
    db.prepare('BEGIN TRANSACTION').run();
    try {
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
      if (!product) throw new Error('Product not found');

      const oldQty = product.stock_qty;

      // Log the adjustment
      db.prepare(`
        INSERT INTO inventory_adjustments (product_id, old_qty, new_qty, reason, adjusted_by)
        VALUES (?, ?, ?, ?, ?)
      `).run(productId, oldQty, newQty, reason, userId);

      // Update the product stock
      db.prepare('UPDATE products SET stock_qty = ? WHERE id = ?').run(newQty, productId);

      // Also update the latest batch if it exists (simplified logic)
      const latestBatch = db.prepare('SELECT id FROM product_batches WHERE product_id = ? ORDER BY created_at DESC LIMIT 1').get(productId);
      if (latestBatch) {
        db.prepare('UPDATE product_batches SET available_qty = available_qty + ? WHERE id = ?').run(newQty - oldQty, latestBatch.id);
      }

      // Audit Log
      db.prepare(`
        INSERT INTO audit_log (table_name, record_id, action, old_data, new_data)
        VALUES (?, ?, ?, ?, ?)
      `).run('products', productId, 'MANUAL_INVENTORY_ADJUST', JSON.stringify({ oldQty }), JSON.stringify({ newQty, reason }));

      db.prepare('COMMIT').run();
      return { success: true };
    } catch (err) {
      db.prepare('ROLLBACK').run();
      throw err;
    }
  }
};
