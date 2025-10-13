// src/utils/userMigration.ts
import { userStorage } from './userStorage';
import { jsonStorage } from './jsonStorage';

const MIGRATION_VERSION_KEY = 'coffee-shop-user-migration-version';
const CURRENT_VERSION = '1.0.0';

interface MigrationStep {
  version: string;
  description: string;
  migrate: () => void;
}

// Migration steps for user data
const migrations: MigrationStep[] = [
  {
    version: '1.0.0',
    description: 'Initialize user storage with default users',
    migrate: () => {
      // This will automatically initialize with default users if none exist
      userStorage.load();
    }
  }
];

// Get current migration version
const getCurrentMigrationVersion = (): string => {
  return jsonStorage.load(MIGRATION_VERSION_KEY, '0.0.0');
};

// Set migration version
const setMigrationVersion = (version: string): void => {
  jsonStorage.save(MIGRATION_VERSION_KEY, version);
};

// Run migrations
export const runUserMigrations = (): void => {
  const currentVersion = getCurrentMigrationVersion();
  
  if (currentVersion === CURRENT_VERSION) {
    return; // Already up to date
  }

  console.log(`[User Migration] Starting migration from ${currentVersion} to ${CURRENT_VERSION}`);

  // Run all migrations that haven't been applied yet
  migrations.forEach(migration => {
    if (migration.version > currentVersion) {
      console.log(`[User Migration] Running migration ${migration.version}: ${migration.description}`);
      try {
        migration.migrate();
        setMigrationVersion(migration.version);
        console.log(`[User Migration] Successfully applied migration ${migration.version}`);
      } catch (error) {
        console.error(`[User Migration] Failed to apply migration ${migration.version}:`, error);
        throw error;
      }
    }
  });

  console.log(`[User Migration] All migrations completed successfully`);
};

// Initialize user data on app startup
export const initializeUserData = (): void => {
  try {
    runUserMigrations();
    console.log('[User Data] User data initialized successfully');
  } catch (error) {
    console.error('[User Data] Failed to initialize user data:', error);
    // Reset to default state if migration fails
    userStorage.reset();
    setMigrationVersion(CURRENT_VERSION);
  }
};

// Export user data for backup
export const exportUserData = (): string => {
  return userStorage.export();
};

// Import user data from backup
export const importUserData = (data: string): void => {
  userStorage.import(data);
  setMigrationVersion(CURRENT_VERSION);
};

// Reset user data to defaults
export const resetUserData = (): void => {
  userStorage.reset();
  setMigrationVersion(CURRENT_VERSION);
};
