import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../../firebase/firebaseConfig';
import { collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';

export interface Task {
  id: string;
  title: string;
  subtitle: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Not Started' | 'In Progress' | 'Completed';
  stressImpact: 'Low' | 'Medium' | 'High';
  deadline: string;
  createdAt: string;
}

export interface StressRecord {
  date: string;
  stressLevel: number;
  mood: string;
  sleepHours: string;
  workload: string;
  energyLevel: string;
}

export interface AdaptivePlan {
  date: string;
  tasks: string[];
  recommendations: string[];
}

interface DataContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  stressRecords: StressRecord[];
  addStressRecord: (record: StressRecord) => void;
  adaptivePlans: AdaptivePlan[];
  addAdaptivePlan: (plan: AdaptivePlan) => void;
  getCurrentStressLevel: () => number;
  getBurnoutRisk: () => 'Low' | 'Medium' | 'High';
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stressRecords, setStressRecords] = useState<StressRecord[]>([]);
  const [adaptivePlans, setAdaptivePlans] = useState<AdaptivePlan[]>([]);

  // Setup Firestore Real-time Listeners
  useEffect(() => {
    if (!user?.id) {
      setTasks([]);
      setStressRecords([]);
      setAdaptivePlans([]);
      return;
    }

    const unsubs: (() => void)[] = [];

    // Tasks listener
    const tasksRef = collection(db, 'users', user.id, 'tasks');
    unsubs.push(onSnapshot(tasksRef, (snapshot) => {
      setTasks(snapshot.docs.map(doc => doc.data() as Task));
    }));

    // Stress Records listener
    const stressRef = collection(db, 'users', user.id, 'stressRecords');
    unsubs.push(onSnapshot(stressRef, (snapshot) => {
      setStressRecords(snapshot.docs.map(doc => doc.data() as StressRecord));
    }));

    // Adaptive Plans listener
    const plansRef = collection(db, 'users', user.id, 'adaptivePlans');
    unsubs.push(onSnapshot(plansRef, (snapshot) => {
      setAdaptivePlans(snapshot.docs.map(doc => doc.data() as AdaptivePlan));
    }));

    return () => {
      // Clean up all listeners to avoid memory leaks when unmounting or swapping users
      unsubs.forEach(unsubscribe => unsubscribe());
    };
  }, [user?.id]);

  /* 
   * Actions
   * We apply updates optimistically to React state for ultra-fast UI, 
   * while pushing the canonical truth into Firestore simultaneously.
   */

  const addTask = async (task: Omit<Task, 'id' | 'createdAt'>) => {
    if (!user?.id) return;
    
    // Generate auto-ID and standard createdAt metadata
    const newTaskRef = doc(collection(db, 'users', user.id, 'tasks'));
    const newTask: Task = { 
      ...task, 
      id: newTaskRef.id, 
      createdAt: new Date().toISOString() 
    };
    
    setTasks(prev => [...prev, newTask]); // Optimistic
    try {
      await setDoc(newTaskRef, newTask);
    } catch (e) {
      console.error('Failed to add task to Firestore:', e);
    }
  };

  const updateTask = async (id: string, taskUpdate: Partial<Task>) => {
    if (!user?.id) return;
    
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...taskUpdate } : t)); // Optimistic
    try {
      await setDoc(doc(db, 'users', user.id, 'tasks', id), taskUpdate, { merge: true });
    } catch (e) {
      console.error('Failed to update task in Firestore:', e);
    }
  };

  const deleteTask = async (id: string) => {
    if (!user?.id) return;
    
    setTasks(prev => prev.filter(t => t.id !== id)); // Optimistic
    try {
      await deleteDoc(doc(db, 'users', user.id, 'tasks', id));
    } catch (e) {
      console.error('Failed to delete task from Firestore:', e);
    }
  };

  const addStressRecord = async (record: StressRecord) => {
    if (!user?.id) return;
    
    setStressRecords(prev => [...prev, record]); // Optimistic
    const newId = `stress_${Date.now()}`;
    try {
      await setDoc(doc(db, 'users', user.id, 'stressRecords', newId), record);
    } catch (e) {
      console.error('Failed to add stress record to Firestore:', e);
    }
  };

  const addAdaptivePlan = async (plan: AdaptivePlan) => {
    if (!user?.id) return;
    
    setAdaptivePlans(prev => [...prev.filter(p => p.date !== plan.date), plan]); // Optimistic
    const newId = `plan_${plan.date}`; // Unique per date to prevent duplicates
    try {
      await setDoc(doc(db, 'users', user.id, 'adaptivePlans', newId), plan);
    } catch (e) {
      console.error('Failed to save adaptive plan to Firestore:', e);
    }
  };

  // Derivative Calculations
  const getCurrentStressLevel = () => {
    if (stressRecords.length === 0) {
      const pendingTasks = tasks.filter(t => t.status !== 'Completed');
      const highPriorityCount = pendingTasks.filter(t => t.priority === 'High').length;
      const mediumPriorityCount = pendingTasks.filter(t => t.priority === 'Medium').length;
      
      const taskStress = Math.min(100, (highPriorityCount * 15) + (mediumPriorityCount * 8) + (pendingTasks.length * 3));
      
      const now = new Date();
      const overdueTasks = pendingTasks.filter(t => new Date(t.deadline) < now);
      const overdueStress = overdueTasks.length * 10;
      
      return Math.min(100, Math.round(taskStress + overdueStress));
    }
    
    const recentRecords = stressRecords.slice(-7);
    const average = recentRecords.reduce((sum, record) => sum + record.stressLevel, 0) / recentRecords.length;
    return Math.round(average);
  };

  const getBurnoutRisk = () => {
    const stressLevel = getCurrentStressLevel();
    const pendingTasks = tasks.filter(t => t.status !== 'Completed');
    const highStressTasks = tasks.filter(t => t.stressImpact === 'High' && t.status !== 'Completed').length;
    const now = new Date();
    const overdueTasks = pendingTasks.filter(t => new Date(t.deadline) < now).length;
    
    const burnoutScore = Math.min(100, stressLevel + (highStressTasks * 5) + (overdueTasks * 8));
    
    if (burnoutScore >= 70) return 'High';
    if (burnoutScore >= 40) return 'Medium';
    return 'Low';
  };

  return (
    <DataContext.Provider value={{
      tasks,
      addTask,
      updateTask,
      deleteTask,
      stressRecords,
      addStressRecord,
      adaptivePlans,
      addAdaptivePlan,
      getCurrentStressLevel,
      getBurnoutRisk
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}