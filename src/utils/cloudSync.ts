// Real-Time Cloud Database Replication Module
// Uses a single fixed master cloud database ID across all devices (laptop, mobile phone, tablet)
// so that changes made on any device immediately sync to all other devices without copying links.

const MASTER_DB_URL = 'https://api.restful-api.dev/objects/ff8081819f7e10ae019fa6db96df36ae';

export interface CloudPayload {
  tasks: any[];
  shortGoals: any[];
  longGoals: any[];
  updatedAt?: string;
}

// Fetch latest data from Master Cloud Database
export const fetchCloudData = async (): Promise<CloudPayload | null> => {
  try {
    const res = await fetch(`${MASTER_DB_URL}?t=${Date.now()}`, {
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
    console.warn('Cloud fetch warning:', err);
  }
  return null;
};

// Save data to Master Cloud Database
export const saveCloudData = async (payload: CloudPayload): Promise<boolean> => {
  try {
    const res = await fetch(MASTER_DB_URL, {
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
      return true;
    }
  } catch (err) {
    console.warn('Cloud save warning:', err);
  }
  return false;
};

// Clear data in Master Cloud Database
export const clearCloudData = async (): Promise<boolean> => {
  return saveCloudData({
    tasks: [],
    shortGoals: [],
    longGoals: [],
    updatedAt: new Date().toISOString()
  });
};
