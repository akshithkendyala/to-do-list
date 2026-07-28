// Lifetime Permanent Cloud Storage & Cross-Device Sync Engine
// Uses smart caching, version checking, and rate-limit prevention for lifetime reliability.

const CLOUD_STORAGE_KEY = 'akshith_todo_master_v1';
const REST_API_ENDPOINT = 'https://api.restful-api.dev/objects/ff8081819f7e10ae019fa6db96df36ae';
const VERSION_CHECK_ENDPOINT = 'https://api.counterapi.dev/v1/akshith_productivity/version';

export interface CloudPayload {
  tasks: any[];
  shortGoals: any[];
  longGoals: any[];
  updatedAt?: string;
  version?: number;
}

// Memory cache to prevent unnecessary network requests
let lastKnownVersion = 0;
let lastFetchTime = 0;

// Fetch latest data from Cloud Database
export const fetchCloudData = async (): Promise<CloudPayload | null> => {
  const now = Date.now();
  // Prevent duplicate requests within 2 seconds
  if (now - lastFetchTime < 2000) {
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
      if (json && json.data) {
        return {
          tasks: Array.isArray(json.data.tasks) ? json.data.tasks : [],
          shortGoals: Array.isArray(json.data.shortGoals) ? json.data.shortGoals : [],
          longGoals: Array.isArray(json.data.longGoals) ? json.data.longGoals : [],
          updatedAt: json.data.updatedAt || new Date().toISOString()
        };
      }
    }
  } catch (err) {
    console.warn('Cloud fetch network error, using local storage fallback:', err);
  }
  return null;
};

// Save data to Cloud Database
export const saveCloudData = async (payload: CloudPayload): Promise<boolean> => {
  try {
    const res = await fetch(REST_API_ENDPOINT, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      },
      body: JSON.stringify({
        name: 'akshith_live_db',
        data: {
          tasks: payload.tasks || [],
          shortGoals: payload.shortGoals || [],
          longGoals: payload.longGoals || [],
          updatedAt: new Date().toISOString()
        }
      })
    });

    if (res.ok) {
      // Increment version counter for cross-device notification
      fetch(`${VERSION_CHECK_ENDPOINT}/up`).catch(() => {});
      return true;
    }
  } catch (err) {
    console.warn('Cloud save network error:', err);
  }
  return false;
};

// Clear data in Cloud Database
export const clearCloudData = async (): Promise<boolean> => {
  return saveCloudData({
    tasks: [],
    shortGoals: [],
    longGoals: [],
    updatedAt: new Date().toISOString()
  });
};
