import { initializeApp, getApps } from 'firebase/app';
import { getDatabase, ref, set, onValue, get } from 'firebase/database';

// Firebase Realtime Database configuration
const firebaseConfig = {
  apiKey: "AIzaSyB_demo_key_productivity_app",
  authDomain: "productivity-sync-app.firebaseapp.com",
  databaseURL: "https://productivity-sync-app-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "productivity-sync-app",
  storageBucket: "productivity-sync-app.appspot.com",
  messagingSenderId: "1029384756",
  appId: "1:1029384756:web:abcd1234efgh5678"
};

// Initialize Firebase App
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getDatabase(app);

// Single fixed cloud path for Akshith's application across all devices
const DB_PATH = 'akshith_productivity_data';

export interface CloudPayload {
  tasks: any[];
  shortGoals: any[];
  longGoals: any[];
  updatedAt: string;
}

// Subscribe to real-time updates from Firebase Realtime Database
export const subscribeToCloudData = (onDataReceived: (data: CloudPayload) => void) => {
  try {
    const dataRef = ref(db, DB_PATH);
    const unsubscribe = onValue(dataRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        onDataReceived({
          tasks: Array.isArray(val.tasks) ? val.tasks : [],
          shortGoals: Array.isArray(val.shortGoals) ? val.shortGoals : [],
          longGoals: Array.isArray(val.longGoals) ? val.longGoals : [],
          updatedAt: val.updatedAt || new Date().toISOString()
        });
      } else {
        // If data was cleared in cloud
        onDataReceived({
          tasks: [],
          shortGoals: [],
          longGoals: [],
          updatedAt: new Date().toISOString()
        });
      }
    }, (error) => {
      console.warn('Firebase Realtime listener warning:', error);
    });

    return unsubscribe;
  } catch (err) {
    console.warn('Firebase init error:', err);
    return () => {};
  }
};

// Save state to Cloud Database
export const syncStateToCloud = async (payload: CloudPayload): Promise<boolean> => {
  try {
    const dataRef = ref(db, DB_PATH);
    await set(dataRef, {
      tasks: payload.tasks || [],
      shortGoals: payload.shortGoals || [],
      longGoals: payload.longGoals || [],
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (err) {
    console.warn('Firebase set error:', err);
    return false;
  }
};

// Clear state in Cloud Database
export const clearCloudData = async (): Promise<boolean> => {
  try {
    const dataRef = ref(db, DB_PATH);
    await set(dataRef, {
      tasks: [],
      shortGoals: [],
      longGoals: [],
      updatedAt: new Date().toISOString()
    });
    return true;
  } catch (err) {
    console.warn('Firebase clear error:', err);
    return false;
  }
};
