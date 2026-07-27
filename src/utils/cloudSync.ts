// Cloud Storage & Cross-Device Sync Module
// Connects to Cloud API to sync Tasks, Short Goals, and Long Goals in real time across devices (laptop, mobile, tablet).

const DEFAULT_CLOUD_KEY = 'akshith_productivity_sync_v1';
const API_URL = 'https://api.restful-api.dev/objects';

export interface CloudPayload {
  tasks: any[];
  shortGoals: any[];
  longGoals: any[];
  updatedAt: string;
}

// Get or initialize Cloud Sync ID
export const getSyncCode = (): string => {
  try {
    const saved = localStorage.getItem('aurafocus_cloud_sync_id');
    if (saved) return saved;
  } catch (e) {
    console.error('Error reading sync code:', e);
  }
  return DEFAULT_CLOUD_KEY;
};

export const setSyncCode = (code: string): void => {
  try {
    localStorage.setItem('aurafocus_cloud_sync_id', code.trim());
  } catch (e) {
    console.error('Error setting sync code:', e);
  }
};

// Fetch data from Cloud Database
export const fetchFromCloud = async (syncId: string): Promise<CloudPayload | null> => {
  try {
    const storedObjectId = localStorage.getItem(`cloud_obj_id_${syncId}`);
    if (storedObjectId) {
      const res = await fetch(`${API_URL}/${storedObjectId}`);
      if (res.ok) {
        const json = await res.json();
        if (json && json.data) {
          return json.data as CloudPayload;
        }
      }
    }

    // Search by syncId name if object ID is missing
    const listRes = await fetch(API_URL);
    if (listRes.ok) {
      const list = await listRes.json();
      const found = Array.isArray(list) ? list.find((item: any) => item.name === `prod_${syncId}`) : null;
      if (found && found.data) {
        localStorage.setItem(`cloud_obj_id_${syncId}`, found.id);
        return found.data as CloudPayload;
      }
    }
  } catch (err) {
    console.warn('Cloud fetch network error, using local data fallback:', err);
  }
  return null;
};

// Push data to Cloud Database
export const saveToCloud = async (syncId: string, payload: CloudPayload): Promise<boolean> => {
  try {
    const storedObjectId = localStorage.getItem(`cloud_obj_id_${syncId}`);

    if (storedObjectId) {
      // Update existing object
      const res = await fetch(`${API_URL}/${storedObjectId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `prod_${syncId}`,
          data: payload
        })
      });
      if (res.ok) return true;
    }

    // Create new object if not exists or update failed
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `prod_${syncId}`,
        data: payload
      })
    });

    if (res.ok) {
      const json = await res.json();
      if (json && json.id) {
        localStorage.setItem(`cloud_obj_id_${syncId}`, json.id);
        return true;
      }
    }
  } catch (err) {
    console.warn('Cloud save network error:', err);
  }
  return false;
};
