// Non-Destructive Cloud Storage & Multi-Device Synchronization Engine
// Ensures 100% data preservation while permanently honoring task and goal deletions via tombstone tracking.

const REST_API_ENDPOINT = 'https://api.restful-api.dev/objects/ff8081819f7e10ae019fa6db96df36ae';
const VERSION_CHECK_ENDPOINT = 'https://api.counterapi.dev/v1/akshith_productivity/version';

export interface CloudPayload {
  tasks: any[];
  shortGoals: any[];
  longGoals: any[];
  deletedIds?: string[];
  updatedAt?: string;
}

let lastFetchTime = 0;

// Helper: Smart non-destructive union merge for array of items by ID, respecting tombstones (deletedIds)
export const smartMergeCollections = <T extends { id: string; updatedAt?: string; completed?: boolean }>(
  localItems: T[],
  remoteItems: T[],
  deletedIdsSet: Set<string> = new Set()
): T[] => {
  const map = new Map<string, T>();

  // Add local items (excluding deleted ones)
  for (const item of localItems || []) {
    if (item && item.id && !deletedIdsSet.has(item.id)) {
      map.set(item.id, { ...item });
    }
  }

  // Merge remote items (excluding deleted ones)
  for (const remoteItem of remoteItems || []) {
    if (!remoteItem || !remoteItem.id || deletedIdsSet.has(remoteItem.id)) continue;

    const localItem = map.get(remoteItem.id);
    if (!localItem) {
      // New item from remote -> add it
      map.set(remoteItem.id, { ...remoteItem });
    } else {
      // Exists in both -> non-destructive field merge
      map.set(remoteItem.id, {
        ...remoteItem,
        ...localItem,
        completed: localItem.completed || remoteItem.completed || false
      });
    }
  }

  return Array.from(map.values());
};

// Fetch latest cloud data
export const fetchCloudData = async (): Promise<CloudPayload | null> => {
  const now = Date.now();
  if (now - lastFetchTime < 1500) {
    return null;
  }
  lastFetchTime = now;

  try {
    const res = await fetch(`${REST_API_ENDPOINT}?t=${now}`, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }
    });

    if (res.ok) {
      const json = await res.json();
      if (json && json.data && (Array.isArray(json.data.tasks) || Array.isArray(json.data.shortGoals) || Array.isArray(json.data.longGoals))) {
        return {
          tasks: Array.isArray(json.data.tasks) ? json.data.tasks : [],
          shortGoals: Array.isArray(json.data.shortGoals) ? json.data.shortGoals : [],
          longGoals: Array.isArray(json.data.longGoals) ? json.data.longGoals : [],
          deletedIds: Array.isArray(json.data.deletedIds) ? json.data.deletedIds : [],
          updatedAt: json.data.updatedAt || new Date().toISOString()
        };
      }
    }
  } catch (err) {
    console.warn('[Cloud Sync] Network unavailable, retaining local database:', err);
  }
  return null;
};

// Safely fetch and merge cloud data into local data (respecting deletion tombstones)
export const fetchAndMergeCloudData = async (currentLocal: CloudPayload): Promise<{ merged: CloudPayload; changed: boolean }> => {
  const remote = await fetchCloudData();
  if (!remote) {
    return { merged: currentLocal, changed: false };
  }

  // Combine deleted IDs from both local & remote
  const combinedDeletedIds = Array.from(new Set([
    ...(currentLocal.deletedIds || []),
    ...(remote.deletedIds || [])
  ]));
  const deletedIdsSet = new Set(combinedDeletedIds);

  const mergedTasks = smartMergeCollections(currentLocal.tasks || [], remote.tasks || [], deletedIdsSet);
  const mergedShort = smartMergeCollections(currentLocal.shortGoals || [], remote.shortGoals || [], deletedIdsSet);
  const mergedLong = smartMergeCollections(currentLocal.longGoals || [], remote.longGoals || [], deletedIdsSet);

  const changed =
    mergedTasks.length !== (currentLocal.tasks || []).length ||
    mergedShort.length !== (currentLocal.shortGoals || []).length ||
    mergedLong.length !== (currentLocal.longGoals || []).length ||
    combinedDeletedIds.length !== (currentLocal.deletedIds || []).length;

  const merged: CloudPayload = {
    tasks: mergedTasks,
    shortGoals: mergedShort,
    longGoals: mergedLong,
    deletedIds: combinedDeletedIds,
    updatedAt: new Date().toISOString()
  };

  return { merged, changed };
};

// Save data to Cloud Database
export const saveCloudData = async (payload: CloudPayload): Promise<boolean> => {
  try {
    const deletedIdsSet = new Set(payload.deletedIds || []);
    const cleanTasks = (payload.tasks || []).filter(t => t && t.id && !deletedIdsSet.has(t.id));
    const cleanShort = (payload.shortGoals || []).filter(g => g && g.id && !deletedIdsSet.has(g.id));
    const cleanLong = (payload.longGoals || []).filter(g => g && g.id && !deletedIdsSet.has(g.id));

    const res = await fetch(REST_API_ENDPOINT, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      },
      body: JSON.stringify({
        name: 'akshith_live_db',
        data: {
          tasks: cleanTasks,
          shortGoals: cleanShort,
          longGoals: cleanLong,
          deletedIds: Array.from(deletedIdsSet),
          updatedAt: new Date().toISOString()
        }
      })
    });

    if (res.ok) {
      fetch(`${VERSION_CHECK_ENDPOINT}/up`).catch(() => {});
      return true;
    }
  } catch (err) {
    console.warn('[Cloud Sync] Save error (data saved locally):', err);
  }
  return false;
};

// Clear data in Cloud Database
export const clearCloudData = async (): Promise<boolean> => {
  return saveCloudData({
    tasks: [],
    shortGoals: [],
    longGoals: [],
    deletedIds: [],
    updatedAt: new Date().toISOString()
  });
};
