import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

const TASKS_COLLECTION = "Tasks";

/**
 * Firestore schema (per document):
 * - taskId (string)
 * - userId (string)
 * - title (string)
 * - description (string)
 * - deadline (string, ISO date or yyyy-mm-dd)
 * - priority ("Low"|"Medium"|"High")
 * - status ("pending"|"completed")
 * - createdAt (timestamp)
 */

export async function addTask(userId, task) {
  const ref = await addDoc(collection(db, TASKS_COLLECTION), {
    userId,
    title: task.title,
    description: task.description || "",
    deadline: task.deadline || "",
    priority: task.priority || "Medium",
    status: task.status || "pending",
    createdAt: serverTimestamp(),
  });

  // Mirror taskId field to match requested schema.
  await updateDoc(ref, { taskId: ref.id });
  return ref.id;
}

export async function getTasksByUser(userId) {
  const q = query(
    collection(db, TASKS_COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateTaskStatus(taskId, status) {
  await updateDoc(doc(db, TASKS_COLLECTION, taskId), { status });
}

export async function deleteTask(taskId) {
  await deleteDoc(doc(db, TASKS_COLLECTION, taskId));
}

