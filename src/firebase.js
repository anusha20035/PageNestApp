import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
apiKey: "AIzaSyCr7rP_c4fFI02tlPTjJx_h-MOjibh0vzc",
  authDomain: "pagenest-b2e00.firebaseapp.com",
  projectId: "pagenest-b2e00",
  storageBucket: "pagenest-b2e00.firebasestorage.app",
  messagingSenderId: "376763057961",
  appId: "1:376763057961:web:555bd5b60481e9dfe7d938",
  measurementId: "G-GQ3MKDW4JB"
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
export const db = getFirestore(app);