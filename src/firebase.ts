import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  GoogleAuthProvider,
  signInWithPopup,
  linkWithCredential,
  signOut,
  User,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  where,
  writeBatch,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { Task } from './types';
import appletConfig from '../firebase-applet-config.json';

// Web app's Firebase configuration loaded from environment variables with local config fallbacks
const firebaseConfig = {
  apiKey: (import.meta as any).env.VITE_FIREBASE_API_KEY || appletConfig.apiKey,
  authDomain: (import.meta as any).env.VITE_FIREBASE_AUTH_DOMAIN || appletConfig.authDomain,
  projectId: (import.meta as any).env.VITE_FIREBASE_PROJECT_ID || appletConfig.projectId,
  storageBucket: (import.meta as any).env.VITE_FIREBASE_STORAGE_BUCKET || appletConfig.storageBucket,
  messagingSenderId: (import.meta as any).env.VITE_FIREBASE_MESSAGING_SENDER_ID || appletConfig.messagingSenderId,
  appId: (import.meta as any).env.VITE_FIREBASE_APP_ID || appletConfig.appId
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = (import.meta as any).env.VITE_FIREBASE_DATABASE_ID ? getFirestore(app, (import.meta as any).env.VITE_FIREBASE_DATABASE_ID) : getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Standard Anonymous Sign In for Guests
export async function ensureAnonymousUser(): Promise<User> {
  if (auth.currentUser) {
    return auth.currentUser;
  }
  return new Promise((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();
      if (user) {
        resolve(user);
      } else {
        try {
          const credential = await signInAnonymously(auth);
          resolve(credential.user);
        } catch (error) {
          reject(error);
        }
      }
    });
  });
}

// Migrate anonymous tasks to Google Sign In
export async function signInWithGoogleAndMigrate(): Promise<User> {
  const anonymousUser = auth.currentUser;
  const isAnonymous = anonymousUser?.isAnonymous;
  const anonymousUid = anonymousUser?.uid;

  // Sign in with Google Popup
  const result = await signInWithPopup(auth, googleProvider);
  const googleUser = result.user;

  // If the user was anonymous prior to signing in, migrate their tasks
  if (isAnonymous && anonymousUid && googleUser.uid !== anonymousUid) {
    try {
      // 1. Fetch all tasks belonging to the anonymous user
      const tasksRef = collection(db, 'tasks');
      const q = query(tasksRef, where('userId', '==', anonymousUid));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const batch = writeBatch(db);
        querySnapshot.docs.forEach((taskDoc) => {
          const taskData = taskDoc.data() as Task;
          // Create a new document reference with the same task ID but owned by the new Google user
          const newTaskRef = doc(db, 'tasks', taskDoc.id);
          batch.set(newTaskRef, {
            ...taskData,
            userId: googleUser.uid
          });
        });
        await batch.commit();
        console.log(`Successfully migrated ${querySnapshot.size} tasks to Google User ${googleUser.uid}`);
      }
    } catch (migrationError) {
      console.error('Error migrating anonymous user tasks to Google account:', migrationError);
    }
  }

  return googleUser;
}

export async function logOut(): Promise<void> {
  await signOut(auth);
}
