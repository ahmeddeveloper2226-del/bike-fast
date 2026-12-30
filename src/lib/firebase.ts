import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

/* Local testing only: `firebase emulators:start` + VITE_USE_EMULATORS=1. Left out of normal builds. */
if (import.meta.env.VITE_USE_EMULATORS === '1') {
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
}

/**
 * The single admin account (Firebase Email/Password). The admin only types the password;
 * this email is filled in behind the scenes. Must match isAdmin() in firestore.rules.
 */
export const ADMIN_EMAIL = 'admin@bikefast.shop';
