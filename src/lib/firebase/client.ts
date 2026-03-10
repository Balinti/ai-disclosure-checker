import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signOut as firebaseSignOut } from 'firebase/auth';
import { firebaseConfig, APP_SLUG, COLLECTIONS } from './config';

let app: FirebaseApp;

export function getFirebaseApp() {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApps()[0];
  }
  return app;
}

export function getDb() {
  return getFirestore(getFirebaseApp());
}

export function getFirebaseAuth() {
  return getAuth(getFirebaseApp());
}

export interface UserInfo {
  uid: string;
  email: string;
  name: string;
  photo: string;
  token?: string;
}

export function getCurrentUser(): UserInfo | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('user_info');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function trackLogin(uid: string, email: string, name: string) {
  try {
    const db = getDb();
    const loginKey = `${APP_SLUG}_${uid}`;
    await setDoc(doc(db, COLLECTIONS.logins, loginKey), {
      uid,
      email,
      name,
      app: APP_SLUG,
      lastLogin: serverTimestamp(),
    }, { merge: true });
    await setDoc(doc(db, COLLECTIONS.users, uid), {
      uid,
      email,
      name,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (e) {
    console.error('trackLogin error', e);
  }
}

export async function signOut() {
  const auth = getFirebaseAuth();
  await firebaseSignOut(auth);
  localStorage.removeItem('user_info');
}
