import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);

/**
 * The single admin account (Firebase Email/Password). The admin only types the password;
 * this email is filled in behind the scenes. Must match isAdmin() in firestore.rules.
 */
export const ADMIN_EMAIL = 'admin@bikefast.shop';
