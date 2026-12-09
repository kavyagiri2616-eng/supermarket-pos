const axios = require('axios');
const cron = require('node-cron');

class SyncService {
  constructor(db) {
    this.db = db;
    this.cloudEndpoint = 'http://cloud.pos.com/api/sync'; // Dummy endpoint as requested
    this.isSyncing = false;
  }

  start() {
    // Run sync every minute
    cron.schedule('* * * * *', () => {
      this.syncPendingData();
    });
    console.log('Cloud Sync Engine started. Checking every minute...');
  }

  async syncPendingData() {
    if (this.isSyncing) return;
    this.isSyncing = true;

    try {
      // Get pending items
      const pendingItems = this.db.prepare("SELECT * FROM sync_queue WHERE status = 'pending' LIMIT 50").all();
      
      if (pendingItems.length === 0) {
        this.isSyncing = false;
        return;
      }

      console.log(`Attempting to sync ${pendingItems.length} items to ${this.cloudEndpoint}...`);

      const payload = pendingItems.map(item => ({
        id: item.id,
        entityType: item.entity_type,
        entityId: item.entity_id,
        action: item.action,
        data: item.payload ? JSON.parse(item.payload) : null,
        createdAt: item.created_at
      }));

      try {
        // Send actual Axios request (this will fail naturally since endpoint is fake)
        const response = await axios.post(this.cloudEndpoint, { items: payload });
        
        if (response.status === 200) {
          // Mark as synced
          const updateStmt = this.db.prepare("UPDATE sync_queue SET status = 'synced' WHERE id = ?");
          const transaction = this.db.transaction((items) => {
            for (const item of items) {
              updateStmt.run(item.id);
            }
          });
          transaction(pendingItems);
          console.log(`Successfully synced ${pendingItems.length} items.`);
        }
      } catch (err) {
        console.error(`Sync failed: ${err.message}. Will retry in next cycle.`);
        // Mark as failed if it's a 4xx error (meaning bad payload), otherwise leave pending
        if (err.response && err.response.status >= 400 && err.response.status < 500) {
          const failStmt = this.db.prepare("UPDATE sync_queue SET status = 'failed' WHERE id = ?");
          pendingItems.forEach(i => failStmt.run(i.id));
        }
      }

    } catch (error) {
      console.error('Error in sync engine:', error);
    } finally {
      this.isSyncing = false;
    }
  }

  // Helper to add to sync queue
  queueSync(entityType, entityId, action, payload) {
    try {
      this.db.prepare(`
        INSERT INTO sync_queue (entity_type, entity_id, action, payload)
        VALUES (?, ?, ?, ?)
      `).run(entityType, entityId, action, JSON.stringify(payload));
    } catch (err) {
      console.error('Failed to queue sync:', err);
    }
  }
}

module.exports = SyncService;
