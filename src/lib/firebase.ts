import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

export const firebaseConfig = {
    apiKey: "AIzaSyCG4RjBu7MUf478yZYMxwCm9PiWObovV48",
    authDomain: "evaanya-v3.firebaseapp.com",
    projectId: "evaanya-v3",
    storageBucket: "evaanya-v3.firebasestorage.app",
    messagingSenderId: "598123536274",
    appId: "1:598123536274:web:a9a9bc15619c15d5db2b4b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Auth, Firestore, and Storage instances
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;

