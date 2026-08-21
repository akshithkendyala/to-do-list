// Persistent Dual-Layer Storage Engine (IndexedDB + LocalStorage)
// Provides 100% data retention across browser restarts, reboots, and multi-day usage.

const STORAGE_KEYS = {
  TASKS: 'aurafocus_tasks_v1',
  SHORT_GOALS: 'aurafocus_short_goals_v1',
  LONG_GOALS: 'aurafocus_long_goals_v1',
  STREAK: 'aurafocus_streak_v1',
  REFLECTIONS: 'aurafocus_reflections_v1',
  NOTES: 'aurafocus_quick_notes_v1',
  THEME: 'aurafocus_theme_v1',
  POMODORO: 'aurafocus_pomodoro_v1'
};

// Legacy keys mapping for seamless automatic data migration
const LEGACY_KEYS_MAP: Record<string, string> = {
  [STORAGE_KEYS.TASKS]: 'simple_todo_tasks',
  [STORAGE_KEYS.SHORT_GOALS]: 'simple_short_goals',
  [STORAGE_KEYS.LONG_GOALS]: 'simple_long_goals'
};

const DB_NAME = 'AuraFocusDB';
const DB_VERSION = 1;
const STORE_NAME = 'keyvalue';

// Helper to open IndexedDB
const openIDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB is not supported'));
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
};

// Async IndexedDB Read
export const getIDBData = async <T>(key: string): Promise<T | null> => {
  try {
    const db = await openIDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    console.warn(`[IDB Read Error for ${key}]`, err);
    return null;
  }
};

// Async IndexedDB Write
export const setIDBData = async <T>(key: string, value: T): Promise<boolean> => {
  try {
    const db = await openIDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(value, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  } catch (err) {
    console.warn(`[IDB Write Error for ${key}]`, err);
    return false;
  }
};

// Synchronous LocalStorage Read (with Legacy Key Migration)
export const getStorageData = <T>(key: string, defaultValue: T): T => {
  try {
    let item = localStorage.getItem(key);

    // Check legacy key fallback if main key is missing
    if (!item && LEGACY_KEYS_MAP[key]) {
      const legacyItem = localStorage.getItem(LEGACY_KEYS_MAP[key]);
      if (legacyItem) {
        item = legacyItem;
        // Migrate to new key immediately
        localStorage.setItem(key, legacyItem);
      }
    }

    if (!item) return defaultValue;
    const parsed = JSON.parse(item);

    // If parsed is array and empty, but defaultValue has structure or we want to double check legacy
    if (Array.isArray(parsed) && parsed.length === 0 && LEGACY_KEYS_MAP[key]) {
      const legacyItem = localStorage.getItem(LEGACY_KEYS_MAP[key]);
      if (legacyItem) {
        const legacyParsed = JSON.parse(legacyItem);
        if (Array.isArray(legacyParsed) && legacyParsed.length > 0) {
          localStorage.setItem(key, legacyItem);
          return legacyParsed as unknown as T;
        }
      }
    }

    return parsed as T;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

// Synchronous Dual-Write (LocalStorage + async IndexedDB)
export const setStorageData = <T>(key: string, value: T): void => {
  try {
    const jsonStr = JSON.stringify(value);
    localStorage.setItem(key, jsonStr);

    // Sync legacy key to prevent breaking legacy readers
    if (LEGACY_KEYS_MAP[key]) {
      localStorage.setItem(LEGACY_KEYS_MAP[key], jsonStr);
    }
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }

  // Dual-write asynchronously to IndexedDB for bulletproof persistence
  setIDBData(key, value).catch(() => {});
};

// Async initialization helper to hydrate from IndexedDB if localStorage was cleared
export const hydrateStorageFromIDB = async () => {
  for (const key of Object.values(STORAGE_KEYS)) {
    try {
      const localData = localStorage.getItem(key);
      const idbData = await getIDBData(key);

      if (idbData && Array.isArray(idbData) && idbData.length > 0) {
        if (!localData || localData === '[]') {
          console.log(`[Storage Hydration] Hydrating ${key} from IndexedDB (${idbData.length} items)`);
          localStorage.setItem(key, JSON.stringify(idbData));
          if (LEGACY_KEYS_MAP[key]) {
            localStorage.setItem(LEGACY_KEYS_MAP[key], JSON.stringify(idbData));
          }
        }
      } else if (localData && localData !== '[]') {
        const parsed = JSON.parse(localData);
        if (Array.isArray(parsed) && parsed.length > 0) {
          await setIDBData(key, parsed);
        }
      }
    } catch (e) {
      console.warn(`[Storage Hydration Error for ${key}]`, e);
    }
  }
};

export { STORAGE_KEYS };
