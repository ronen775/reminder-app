
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getMessaging } from "firebase/messaging";

// TODO: Replace with your project's config object
// You can find this in your Firebase Console -> Project Settings -> General
const firebaseConfig = {
    apiKey: "AIzaSyAp1cOypjIyoBWkDVHbF_oMw3gm0HERpEY",
    authDomain: "reminderapp-9df86.firebaseapp.com",
    projectId: "reminderapp-9df86",
    storageBucket: "reminderapp-9df86.firebasestorage.app",
    messagingSenderId: "91752654757",
    appId: "1:91752654757:web:e8efe2896f1f13c7ecea4c"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Messaging is only supported in secure contexts (HTTPS) or localhost
let messaging = null;
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    try {
        messaging = getMessaging(app);
    } catch (e) {
        console.warn("Firebase Messaging failed to initialize", e);
    }
}

export { messaging };
