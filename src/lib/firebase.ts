import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

/* Explicitly pass firestoreDatabaseId as required by the provisioned database */
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/** Must match the email hard-coded in firestore.rules → isAdmin(). */
export const PRIMARY_ADMIN_EMAIL = 'ahmedmmohamed082@gmail.com';
