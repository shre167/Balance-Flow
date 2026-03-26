import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { createBurnoutReportIfNeeded } from "./burnoutService";

const DAILY_LOGS_COLLECTION = "DailyLogs";

/**
 * One log per day per user:
 * docId = `${userId}_${date}` where date is yyyy-mm-dd
 *
 * Schema:
 * - logId
 * - userId
 * - date
 * - sleepHours
 * - energyLevel (1-10)
 * - workloadManageability ("Low"|"Medium"|"High")
 * - createdAt
 */
export async function submitDailyLog(userId, log) {
  const date = log.date; // expected yyyy-mm-dd
  const logId = `${userId}_${date}`;
  const ref = doc(db, DAILY_LOGS_COLLECTION, logId);

  const payload = {
    logId,
    userId,
    date,
    sleepHours: Number(log.sleepHours),
    energyLevel: Number(log.energyLevel),
    workloadManageability: log.workloadManageability,
    createdAt: serverTimestamp(),
  };

  await setDoc(ref, payload, { merge: true });

  // "Trigger" burnout analysis on submit (client-side).
  const analysis = await createBurnoutReportIfNeeded(userId, payload);
  return { logId, ...analysis };
}

