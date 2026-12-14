import { addDoc, collection, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { createAlert } from "./alertService";

const BURNOUT_COLLECTION = "BurnoutReports";

const BUDDY_MESSAGES = [
  "You’ve got this — tiny steps still count.",
  "Break time is part of productivity. Take 5 minutes now.",
  "Your future self says: thank you for resting today.",
  "One task at a time. Momentum beats perfection.",
  "Hydrate, stretch, breathe. Then come back stronger.",
];

export function calculateBurnoutRisk({ energyLevel, workloadManageability }) {
  const energy = Number(energyLevel);

  if (energy <= 3 && workloadManageability === "High") return "High";
  if (energy >= 4 && energy <= 6) return "Medium";
  return "Low";
}

export async function createBurnoutReportIfNeeded(userId, dailyLog) {
  const burnoutRisk = calculateBurnoutRisk(dailyLog);

  if (burnoutRisk !== "High") {
    return { burnoutRisk, reportId: null };
  }

  const suggestion = "Reduce workload, take breaks";
  const buddyMessage = BUDDY_MESSAGES[Math.floor(Math.random() * BUDDY_MESSAGES.length)];

  const ref = await addDoc(collection(db, BURNOUT_COLLECTION), {
    userId,
    date: dailyLog.date,
    burnoutRisk,
    suggestion,
    buddyMessage,
    createdAt: serverTimestamp(),
  });
  await updateDoc(ref, { reportId: ref.id });

  await createAlert(userId, {
    type: "burnout",
    message: `High burnout risk detected for ${dailyLog.date}. ${suggestion}`,
  });

  return { burnoutRisk, reportId: ref.id, suggestion, buddyMessage };
}

