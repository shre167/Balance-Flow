import { useState, useEffect, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { isPast, isToday, isTomorrow, startOfDay } from 'date-fns';

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  type: 'critical' | 'warning' | 'info';
  timestamp: string;
  link?: string;
  read: boolean;
}

export function useNotifications() {
  const { tasks, getBurnoutRisk } = useData();
  const [readIds, setReadIds] = useState<string[]>([]);

  // Load read status from local storage
  useEffect(() => {
    const saved = localStorage.getItem('balanceflow_read_notifications');
    if (saved) {
      try {
        setReadIds(JSON.parse(saved));
      } catch (e) {
        // Handle corrupt JSON
      }
    }
  }, []);

  const saveReadIds = (ids: string[]) => {
    setReadIds(ids);
    localStorage.setItem('balanceflow_read_notifications', JSON.stringify(ids));
  };

  const markAsRead = (id: string) => {
    if (!readIds.includes(id)) {
      saveReadIds([...readIds, id]);
    }
  };

  const markAllAsRead = () => {
    const newIds = [...readIds, ...derivedNotifications.map(n => n.id)];
    saveReadIds([...new Set(newIds)]); // Remove duplicates
  };

  const derivedNotifications = useMemo(() => {
    const alerts: AppNotification[] = [];
    const now = new Date();

    // 1. Burnout Risk Alert
    const burnoutRisk = getBurnoutRisk();
    if (burnoutRisk === 'High') {
      alerts.push({
        id: 'alert_burnout_risk_high',
        title: 'High Burnout Risk Detected',
        description: 'Your stress levels are elevated. Consider taking a break or rescheduling low-priority tasks.',
        type: 'critical',
        timestamp: new Date().toISOString(),
        link: 'burnout-analysis',
        read: readIds.includes('alert_burnout_risk_high')
      });
    }

    // Process tasks
    const pendingTasks = tasks.filter(t => t.status !== 'Completed');
    let overdueCount = 0;
    
    pendingTasks.forEach(task => {
      if (!task.deadline) return;
      const deadlineDate = startOfDay(new Date(task.deadline));
      const today = startOfDay(now);

      // 2. Overdue Tasks
      if (isPast(deadlineDate) && !isToday(deadlineDate)) {
        overdueCount++;
        alerts.push({
          id: `alert_overdue_${task.id}`,
          title: 'Task Overdue',
          description: `"${task.title}" was due recently.`,
          type: 'critical',
          timestamp: new Date().toISOString(),
          link: 'task-dashboard',
          read: readIds.includes(`alert_overdue_${task.id}`)
        });
      }
      
      // 3. Due Today/Tomorrow Tasks
      if (isToday(deadlineDate)) {
        alerts.push({
          id: `alert_due_today_${task.id}`,
          title: 'Due Today',
          description: `"${task.title}" is due by the end of the day.`,
          type: 'warning',
          timestamp: new Date().toISOString(),
          link: 'task-dashboard',
          read: readIds.includes(`alert_due_today_${task.id}`)
        });
      } else if (isTomorrow(deadlineDate)) {
        alerts.push({
          id: `alert_due_tom_${task.id}`,
          title: 'Due Tomorrow',
          description: `"${task.title}" is upcoming.`,
          type: 'info',
          timestamp: new Date().toISOString(),
          link: 'task-dashboard',
          read: readIds.includes(`alert_due_tom_${task.id}`)
        });
      }
    });

    // Info milestone if everything is clean and there are no overdue/high tasks
    if (overdueCount === 0 && pendingTasks.length > 0 && burnoutRisk !== 'High') {
      alerts.push({
        id: 'alert_milestone_track',
        title: 'On Track!',
        description: 'You have no overdue tasks. Keep up the great momentum.',
        type: 'info',
        timestamp: new Date().toISOString(),
        read: readIds.includes('alert_milestone_track')
      });
    }

    return alerts.sort((a, b) => {
      const typeRank = { 'critical': 0, 'warning': 1, 'info': 2 };
      return typeRank[a.type] - typeRank[b.type];
    });
  }, [tasks, getBurnoutRisk, readIds]);

  const unreadCount = derivedNotifications.filter(n => !n.read).length;

  return {
    notifications: derivedNotifications,
    unreadCount,
    markAsRead,
    markAllAsRead
  };
}
