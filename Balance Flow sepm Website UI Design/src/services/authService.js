import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebaseConfig";

const USERS_COLLECTION = "Users";

export async function signup({ name, email, password }) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const user = cred.user;

  // Keep displayName in Auth (nice-to-have).
  await updateProfile(user, { displayName: name });

  // Firestore profile (required by project schema).
  const userRef = doc(db, USERS_COLLECTION, user.uid);
  await setDoc(
    userRef,
    {
      userId: user.uid, // doc id mirrored for convenience
      name,
      email,
      role: "student",
      createdAt: serverTimestamp(),
    },
    { merge: true }
  );

  return user;
}

export async function login({ email, password }) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function logout() {
  await signOut(auth);
}

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, USERS_COLLECTION, uid));
  return snap.exists() ? snap.data() : null;
}

