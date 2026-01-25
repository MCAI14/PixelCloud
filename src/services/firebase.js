import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyA6F4G0yVFWNEaynsfDBM9qVbPWqc0bzrM",
  authDomain: "pixelcloudarchive.firebaseapp.com",
  projectId: "pixelcloudarchive",
  storageBucket: "pixelcloudarchive.firebasestorage.app",
  messagingSenderId: "587541372480",
  appId: "1:587541372480:web:f4ec190efcf9ebf9e189a5",
  measurementId: "G-05EHTT3899"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const storage = getStorage(app);
export const db = getFirestore(app);

export default app;
