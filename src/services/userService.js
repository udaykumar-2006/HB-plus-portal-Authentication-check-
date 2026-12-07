import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const USERS_COLLECTION = 'users';

function ensureDb() {
  if (!db) {
    throw new Error('Firebase is not configured. Check your .env settings.');
  }
  return db;
}

export async function syncUserProfile(firebaseUser) {
  const firestore = ensureDb();
  const userRef = doc(firestore, USERS_COLLECTION, firebaseUser.uid);
  const snapshot = await getDoc(userRef);

  const normalizedEmail = (firebaseUser.email || '').trim().toLowerCase();
  const displayName =
    firebaseUser.displayName?.trim() ||
    normalizedEmail.split('@')[0] ||
    'HB+ Member';
  const photoURL = firebaseUser.photoURL || null;

  if (!snapshot.exists()) {
    const newProfile = {
      uid: firebaseUser.uid,
      name: displayName,
      email: normalizedEmail,
      photoURL,
      role: 'user',
      createdAt: serverTimestamp(),
      lastLogin: serverTimestamp(),
    };

    await setDoc(userRef, newProfile);
    const created = await getDoc(userRef);
    return created.exists() ? created.data() : { ...newProfile, role: 'user' };
  }

  // Only refresh profile metadata and lastLogin; never overwrite role or createdAt.
  await updateDoc(userRef, {
    name: displayName,
    email: normalizedEmail,
    photoURL,
    lastLogin: serverTimestamp(),
  });

  const existing = snapshot.data();
  return {
    ...existing,
    name: displayName,
    email: normalizedEmail,
    photoURL,
    role: existing.role === 'admin' ? 'admin' : 'user',
  };
}

export async function getUserProfile(uid) {
  const firestore = ensureDb();
  const snapshot = await getDoc(doc(firestore, USERS_COLLECTION, uid));
  return snapshot.exists() ? snapshot.data() : null;
}

export async function fetchAllUsers() {
  const firestore = ensureDb();
  const usersQuery = query(
    collection(firestore, USERS_COLLECTION),
    orderBy('name', 'asc')
  );
  const snapshot = await getDocs(usersQuery);
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function updateUserRole(targetUid, nextRole) {
  if (nextRole !== 'admin' && nextRole !== 'user') {
    throw new Error(`Invalid role "${nextRole}". Expected "admin" or "user".`);
  }

  const firestore = ensureDb();
  const userRef = doc(firestore, USERS_COLLECTION, targetUid);
  await updateDoc(userRef, { role: nextRole });
}
