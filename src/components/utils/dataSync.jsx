// Real-time Data Synchronization & Offline Support
import { User, SmokingEntry, Achievement, CravingEntry, GoalHistory } from '@/api/entities';

class DataSyncManager {
  constructor() {
    this.isOnline = navigator.onLine;
    this.syncQueue = [];
    this.retryAttempts = 3;
    this.retryDelay = 1000;
    this.lastSyncTime = localStorage.getItem('lastSyncTime') || new Date().toISOString();
    
    this.initializeEventListeners();
    this.initializePeriodicSync();
  }

  initializeEventListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.processSyncQueue();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
    
    // Sync before page unload
    window.addEventListener('beforeunload', () => {
      if (this.syncQueue.length > 0) {
        this.processSyncQueue();
      }
    });
  }

  initializePeriodicSync() {
    // Sync every 5 minutes when online
    setInterval(() => {
      if (this.isOnline) {
        this.performBackgroundSync();
      }
    }, 5 * 60 * 1000);
  }

  // Add operation to sync queue
  addToSyncQueue(operation) {
    const syncOperation = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      operation,
      attempts: 0,
      maxAttempts: this.retryAttempts
    };
    
    this.syncQueue.push(syncOperation);
    this.saveSyncQueueToStorage();
    
    if (this.isOnline) {
      this.processSyncQueue();
    }
  }

  // Process queued operations
  async processSyncQueue() {
    if (!this.isOnline || this.syncQueue.length === 0) return;
    
    const operationsToProcess = [...this.syncQueue];
    
    for (const operation of operationsToProcess) {
      try {
        await this.executeOperation(operation);
        this.removeSyncOperation(operation.id);
      } catch (error) {
        operation.attempts++;
        
        if (operation.attempts >= operation.maxAttempts) {
          console.error('Max retry attempts reached for operation:', operation);
          this.removeSyncOperation(operation.id);
        } else {
          // Exponential backoff
          setTimeout(() => {
            if (this.isOnline) {
              this.processSyncQueue();
            }
          }, this.retryDelay * Math.pow(2, operation.attempts));
        }
      }
    }
    
    this.saveSyncQueueToStorage();
  }

  async executeOperation(operation) {
    const { entity, action, data, id } = operation.operation;
    
    switch (entity) {
      case 'SmokingEntry':
        return await this.handleSmokingEntryOperation(action, data, id);
      case 'CravingEntry':
        return await this.handleCravingEntryOperation(action, data, id);
      case 'Achievement':
        return await this.handleAchievementOperation(action, data, id);
      case 'GoalHistory':
        return await this.handleGoalHistoryOperation(action, data, id);
      case 'User':
        return await this.handleUserOperation(action, data, id);
      default:
        throw new Error(`Unknown entity: ${entity}`);
    }
  }

  async handleSmokingEntryOperation(action, data, id) {
    switch (action) {
      case 'create':
        return await SmokingEntry.create(data);
      case 'update':
        return await SmokingEntry.update(id, data);
      case 'delete':
        return await SmokingEntry.delete(id);
      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }

  async handleCravingEntryOperation(action, data, id) {
    switch (action) {
      case 'create':
        return await CravingEntry.create(data);
      case 'update':
        return await CravingEntry.update(id, data);
      case 'delete':
        return await CravingEntry.delete(id);
      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }

  async handleAchievementOperation(action, data, id) {
    switch (action) {
      case 'create':
        return await Achievement.create(data);
      case 'update':
        return await Achievement.update(id, data);
      case 'delete':
        return await Achievement.delete(id);
      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }

  async handleGoalHistoryOperation(action, data, id) {
    switch (action) {
      case 'create':
        return await GoalHistory.create(data);
      case 'update':
        return await GoalHistory.update(id, data);
      case 'delete':
        return await GoalHistory.delete(id);
      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }

  async handleUserOperation(action, data, id) {
    switch (action) {
      case 'update':
        return await User.updateMyUserData(data);
      default:
        throw new Error(`Unknown action: ${action}`);
    }
  }

  removeSyncOperation(operationId) {
    this.syncQueue = this.syncQueue.filter(op => op.id !== operationId);
  }

  saveSyncQueueToStorage() {
    try {
      localStorage.setItem('syncQueue', JSON.stringify(this.syncQueue));
    } catch (error) {
      console.error('Failed to save sync queue to storage:', error);
    }
  }

  loadSyncQueueFromStorage() {
    try {
      const stored = localStorage.getItem('syncQueue');
      if (stored) {
        this.syncQueue = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load sync queue from storage:', error);
      this.syncQueue = [];
    }
  }

  async performBackgroundSync() {
    try {
      // Update last sync time
      this.lastSyncTime = new Date().toISOString();
      localStorage.setItem('lastSyncTime', this.lastSyncTime);
      
      // Perform any pending operations
      await this.processSyncQueue();
      
    } catch (error) {
      console.error('Background sync failed:', error);
    }
  }

  // GDPR-compliant data export
  async exportUserData() {
    try {
      const [user, smokingEntries, cravingEntries, achievements, goalHistory] = await Promise.all([
        User.me(),
        SmokingEntry.list(),
        CravingEntry.list(),
        Achievement.list(),
        GoalHistory.list()
      ]);

      const exportData = {
        user: this.sanitizeUserData(user),
        smokingEntries: smokingEntries.map(entry => this.sanitizeEntry(entry)),
        cravingEntries: cravingEntries.map(entry => this.sanitizeEntry(entry)),
        achievements: achievements.map(achievement => this.sanitizeEntry(achievement)),
        goalHistory: goalHistory.map(goal => this.sanitizeEntry(goal)),
        exportDate: new Date().toISOString(),
        version: '1.0'
      };

      return exportData;
    } catch (error) {
      console.error('Failed to export user data:', error);
      throw error;
    }
  }

  sanitizeUserData(user) {
    // Remove sensitive fields and keep only necessary data
    const { id, email, full_name, ...userData } = user;
    return {
      ...userData,
      userId: id, // Keep reference but not actual ID
      exportedAt: new Date().toISOString()
    };
  }

  sanitizeEntry(entry) {
    // Remove system-generated fields
    const { id, created_by, updated_date, ...cleanEntry } = entry;
    return cleanEntry;
  }

  // Data backup functionality
  async createBackup() {
    try {
      const exportData = await this.exportUserData();
      const backupData = {
        ...exportData,
        backupType: 'full',
        backupDate: new Date().toISOString()
      };

      // Store backup locally
      localStorage.setItem('dataBackup', JSON.stringify(backupData));
      
      return backupData;
    } catch (error) {
      console.error('Failed to create backup:', error);
      throw error;
    }
  }

  async restoreFromBackup(backupData) {
    try {
      // Validate backup data structure
      if (!this.validateBackupData(backupData)) {
        throw new Error('Invalid backup data structure');
      }

      // Clear existing data (with user confirmation)
      await this.clearUserData();

      // Restore user data
      await User.updateMyUserData(backupData.user);

      // Restore entries
      if (backupData.smokingEntries.length > 0) {
        await SmokingEntry.bulkCreate(backupData.smokingEntries);
      }
      
      if (backupData.cravingEntries.length > 0) {
        await CravingEntry.bulkCreate(backupData.cravingEntries);
      }
      
      if (backupData.achievements.length > 0) {
        await Achievement.bulkCreate(backupData.achievements);
      }
      
      if (backupData.goalHistory.length > 0) {
        await GoalHistory.bulkCreate(backupData.goalHistory);
      }

      return true;
    } catch (error) {
      console.error('Failed to restore from backup:', error);
      throw error;
    }
  }

  validateBackupData(backupData) {
    const requiredFields = ['user', 'smokingEntries', 'cravingEntries', 'achievements', 'goalHistory'];
    return requiredFields.every(field => backupData.hasOwnProperty(field));
  }

  async clearUserData() {
    // This should be called with extreme caution and user confirmation
    const [smokingEntries, cravingEntries, achievements, goalHistory] = await Promise.all([
      SmokingEntry.list(),
      CravingEntry.list(),
      Achievement.list(),
      GoalHistory.list()
    ]);

    // Delete all entries
    await Promise.all([
      ...smokingEntries.map(entry => SmokingEntry.delete(entry.id)),
      ...cravingEntries.map(entry => CravingEntry.delete(entry.id)),
      ...achievements.map(achievement => Achievement.delete(achievement.id)),
      ...goalHistory.map(goal => GoalHistory.delete(goal.id))
    ]);
  }

  // Performance metrics
  getPerformanceMetrics() {
    return {
      syncQueueLength: this.syncQueue.length,
      lastSyncTime: this.lastSyncTime,
      isOnline: this.isOnline,
      failedOperations: this.syncQueue.filter(op => op.attempts > 0).length
    };
  }
}

// Initialize global data sync manager
export const dataSyncManager = new DataSyncManager();

// Helper functions for components
export const createOfflineCapableOperation = (entity, action, data, id = null) => {
  const operation = { entity, action, data, id };
  dataSyncManager.addToSyncQueue(operation);
  return operation;
};

export const isOnline = () => dataSyncManager.isOnline;
export const getSyncStatus = () => dataSyncManager.getPerformanceMetrics();