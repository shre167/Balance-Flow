import { Task, StressRecord } from '../contexts/DataContext';
import { addDays, format } from 'date-fns';

export const initializeSampleData = () => {
  // Check if data already exists
  const existingTasks = localStorage.getItem('balanceflow_tasks');
  const existingStress = localStorage.getItem('balanceflow_stress');
  const existingUsers = localStorage.getItem('balanceflow_users');
  
  // Initialize demo user account
  if (!existingUsers) {
    const demoUsers = [
      {
        id: 'user_demo',
        email: 'demo@balanceflow.com',
        password: 'demo123',
        name: 'Demo Student',
        role: 'Student'
      }
    ];
    localStorage.setItem('balanceflow_users', JSON.stringify(demoUsers));
  }
  
  // Only initialize if no data exists
  if (!existingTasks) {
    const sampleTasks: Task[] = [
      {
        id: 'task_1',
        title: 'Complete Machine Learning Assignment',
        deadline: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
        priority: 'High',
        status: 'In Progress',
        subtitle: 'Implement neural network model and write analysis report',
        stressImpact: 'High',
        createdAt: new Date().toISOString()
      },
      {
        id: 'task_2',
        title: 'Study for Database Midterm',
        deadline: format(addDays(new Date(), 5), 'yyyy-MM-dd'),
        priority: 'High',
        status: 'Not Started',
        subtitle: 'Review chapters 5-8, focus on normalization and SQL queries',
        stressImpact: 'Medium',
        createdAt: new Date().toISOString()
      },
      {
        id: 'task_3',
        title: 'Group Project Meeting',
        deadline: format(addDays(new Date(), 1), 'yyyy-MM-dd'),
        priority: 'Medium',
        status: 'Not Started',
        subtitle: 'Discuss project timeline and divide tasks among team members',
        stressImpact: 'Medium',
        createdAt: new Date().toISOString()
      },
      {
        id: 'task_4',
        title: 'Read Research Paper',
        deadline: format(addDays(new Date(), 7), 'yyyy-MM-dd'),
        priority: 'Low',
        status: 'Not Started',
        subtitle: 'Paper on distributed systems for seminar discussion',
        stressImpact: 'Low',
        createdAt: new Date().toISOString()
      },
      {
        id: 'task_5',
        title: 'Weekly Lab Report',
        deadline: format(addDays(new Date(), 3), 'yyyy-MM-dd'),
        priority: 'Medium',
        status: 'In Progress',
        subtitle: 'Document experiment results and conclusions',
        stressImpact: 'Low',
        createdAt: new Date().toISOString()
      },
      {
        id: 'task_6',
        title: 'Update Resume',
        deadline: format(addDays(new Date(), 10), 'yyyy-MM-dd'),
        priority: 'Low',
        status: 'Not Started',
        subtitle: 'Add recent projects and skills for internship applications',
        stressImpact: 'Low',
        createdAt: new Date().toISOString()
      }
    ];
    
    localStorage.setItem('balanceflow_tasks', JSON.stringify(sampleTasks));
  }

  if (!existingStress) {
    const sampleStressRecords: StressRecord[] = [
      {
        date: format(addDays(new Date(), -6), 'yyyy-MM-dd'),
        stressLevel: 35,
        mood: 'very-calm',
        sleepHours: '6-8',
        workload: 'very-manageable',
        energyLevel: 'high'
      },
      {
        date: format(addDays(new Date(), -5), 'yyyy-MM-dd'),
        stressLevel: 42,
        mood: 'slightly-stressed',
        sleepHours: '6-8',
        workload: 'somewhat-heavy',
        energyLevel: 'moderate'
      },
      {
        date: format(addDays(new Date(), -4), 'yyyy-MM-dd'),
        stressLevel: 38,
        mood: 'very-calm',
        sleepHours: '6-8',
        workload: 'very-manageable',
        energyLevel: 'high'
      }
    ];
    
    localStorage.setItem('balanceflow_stress', JSON.stringify(sampleStressRecords));
  }
};