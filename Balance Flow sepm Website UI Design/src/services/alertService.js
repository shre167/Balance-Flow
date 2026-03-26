import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  doc,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

const ALERTS_COLLECTION = "Alerts";

/**
 * Schema:
 * - alertId
 * - userId
 * - message
 * - type ("workload"|"burnout")
 * - read (boolean)
 * - createdAt
 */

export async function createAlert(userId, { message, type }) {
  const ref = await addDoc(collection(db, ALERTS_COLLECTION), {
    userId,
    message,
    type,
    read: false,
    createdAt: serverTimestamp(),
  });
  await updateDoc(ref, { alertId: ref.id });
  return ref.id;
}

export async function getAlertsByUser(userId) {
  const q = query(
    collection(db, ALERTS_COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function markAlertRead(alertId, read = true) {
  await updateDoc(doc(db, ALERTS_COLLECTION, alertId), { read });
}

