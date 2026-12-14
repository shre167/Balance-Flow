import React, { useState, useEffect, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Calendar } from '../components/ui/calendar';
import { GaugeMeter } from '../components/GaugeMeter';
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Calendar as CalendarIcon,
  Sparkles,
  Zap,
  Brain,
  Target,
  TrendingUp
} from 'lucide-react';
import { format, addDays, isSameDay } from 'date-fns';
import { motion } from 'motion/react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants: any = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export function DashboardPage() {
  const { tasks, getCurrentStressLevel, getBurnoutRisk, adaptivePlans, addAdaptivePlan } = useData();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [showCalendar, setShowCalendar] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState<string | null>(null);

  const stressLevel = getCurrentStressLevel();
  const burnoutRisk = getBurnoutRisk();

  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const totalTasks = tasks.length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const todayTasks = tasks.filter(t => {
    if (!t.deadline) return false;
    const taskDate = new Date(t.deadline);
    return isSameDay(taskDate, new Date());
  });

  // Generate adaptive plan seamlessly without spamming Firestore
  useEffect(() => {
    if (!selectedDate) return;

    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    
    // Safety lock to prevent infinite Firestore loops across network latency
    if (generatingPlan === dateStr) return;
    
    const existingPlan = adaptivePlans.find(p => p.date === dateStr);
    if (existingPlan) return;

    const generate = async () => {
      setGeneratingPlan(dateStr);
      
      const relevantTasks = tasks.filter(t => {
        if (!t.deadline) return false;
        const taskDate = new Date(t.deadline);
        return taskDate <= selectedDate && t.status !== 'Completed';
      });

      const highPriorityTasks = relevantTasks.filter(t => t.priority === 'High');
      const mediumPriorityTasks = relevantTasks.filter(t => t.priority === 'Medium');

      const taskList = [
        ...highPriorityTasks.slice(0, 2).map(t => t.title),
        ...mediumPriorityTasks.slice(0, 2).map(t => t.title)
      ];

      const recommendations = [];
      if (stressLevel > 60) {
        recommendations.push('Take a 20-minute break every 2 hours');
        recommendations.push('Focus on only 2-3 high-priority tasks today');
        recommendations.push('Practice deep breathing exercises');
      } else if (stressLevel > 40) {
        recommendations.push('Start with your most challenging task');
        recommendations.push('Take short 10-minute breaks');
        recommendations.push('Stay hydrated and maintain good posture');
      } else {
        recommendations.push('Great energy! Tackle high-priority items first');
        recommendations.push('Consider helping peers or learning something new');
        recommendations.push('Maintain your current productive rhythm');
      }

      const newPlan = {
        date: dateStr,
        tasks: taskList.length > 0 ? taskList : ['No pending tasks mapped for this date. Take a break!'],
        recommendations
      };

      await addAdaptivePlan(newPlan);
      setGeneratingPlan(null);
    };

    generate();
  }, [selectedDate, tasks, stressLevel, adaptivePlans, addAdaptivePlan, generatingPlan]);

  const selectedPlan = useMemo(() => {
    if (!selectedDate) return null;
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    return adaptivePlans.find(p => p.date === dateStr) || null;
  }, [selectedDate, adaptivePlans]);

  const weekDates = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));
  const weekCompleted = weekDates.map(date => {
    const dateTasks = tasks.filter(t => {
      if (!t.deadline) return false;
      const taskDate = new Date(t.deadline);
      return isSameDay(taskDate, date);
    });
    const completed = dateTasks.filter(t => t.status === 'Completed').length;
    const total = dateTasks.length;
    return { date: format(date, 'EEE'), shortDate: format(date, 'MMM d'), completed, total };
  });

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="relative space-y-10 z-0"
    >
      {/* Background Ambient Orbs */}
      <div className="absolute top-[-5%] left-[-5%] w-[40%] h-[400px] bg-indigo-500/10 dark:bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none -z-10 mix-blend-screen" />
      <div className="absolute top-1/4 right-[-5%] w-[30%] h-[400px] bg-purple-500/10 dark:bg-purple-500/5 blur-[120px] rounded-full pointer-events-none -z-10 mix-blend-screen" />

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col gap-2">
        <h1 className="text-4xl md:text-5xl font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-4">
          Dashboard <Sparkles className="size-8 text-indigo-500 animate-pulse" />
        </h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">Your personal productivity and wellbeing overview</p>
      </motion.div>

      {/* Glassmorphic Summary Metrics */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Stress Card */}
        <div className="p-6 rounded-3xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 shadow-2xl shadow-indigo-500/5 dark:shadow-none flex flex-col items-center justify-center relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-indigo-500/10 duration-500 group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Brain className="size-16" />
          </div>
          <GaugeMeter value={stressLevel} size={150} label="Stress Score" />
        </div>

        {/* Burnout Risk Card */}
        <div className="p-6 rounded-3xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 shadow-2xl shadow-purple-500/5 dark:shadow-none flex flex-col items-center justify-center relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-purple-500/10 duration-500 group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity flex">
            <AlertTriangle className="size-16 text-rose-500" />
          </div>
          <GaugeMeter 
            value={burnoutRisk === 'High' ? 85 : burnoutRisk === 'Medium' ? 55 : 25} 
            size={150} 
            label="Burnout Risk" 
          />
        </div>

        {/* Workload Completion Card */}
        <div className="p-6 rounded-3xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 shadow-2xl shadow-emerald-500/5 dark:shadow-none flex flex-col items-center justify-center relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-emerald-500/10 duration-500 group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <CheckCircle2 className="size-16 text-emerald-500" />
          </div>
          <GaugeMeter value={completionPercentage} size={150} label="Workload Completion" />
        </div>

        {/* Active Tasks Highlight Context */}
        <div className="p-8 rounded-3xl bg-gradient-to-br from-indigo-600 to-purple-700 text-white shadow-2xl shadow-indigo-600/30 flex flex-col justify-between relative overflow-hidden transition-all hover:-translate-y-1 duration-500 group">
          <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-white/10 blur-[40px] rounded-full mix-blend-overlay group-hover:scale-110 transition-transform duration-700" />
          
          <div className="flex items-center justify-between z-10">
            <h3 className="text-indigo-100 font-medium tracking-wide">Today's Agenda</h3>
            <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md">
              <Clock className="w-5 h-5 text-white" />
            </div>
          </div>

          <div className="mt-8 z-10">
            <p className="text-6xl font-bold tracking-tighter drop-shadow-sm">{todayTasks.length}</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white rounded-full transition-all duration-1000"
                  style={{ width: `${todayTasks.length > 0 ? Math.round((todayTasks.filter(t => t.status === 'Completed').length / todayTasks.length) * 100) : 0}%` }}
                />
              </div>
              <span className="text-sm font-medium whitespace-nowrap">
                {todayTasks.filter(t => t.status === 'Completed').length} done
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Adaptive Workload Plan - Spans 2 columns */}
        <div className="lg:col-span-2 p-8 rounded-3xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 shadow-2xl shadow-indigo-500/5 dark:shadow-none flex flex-col transition-all">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-500/10 rounded-xl">
                <Target className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Adaptive Plan</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">AI-driven actionable recommendations</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-200/50 dark:border-white/5">
              <Button
                variant={isSameDay(selectedDate || new Date(), new Date()) ? "default" : "ghost"}
                size="sm"
                onClick={() => {
                  setSelectedDate(new Date());
                  setShowCalendar(false);
                }}
                className={`rounded-lg transition-all ${isSameDay(selectedDate || new Date(), new Date()) ? "bg-indigo-600 hover:bg-indigo-700 shadow-md" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}
              >
                Today
              </Button>
              <Button
                variant={showCalendar ? "default" : "ghost"}
                size="sm"
                onClick={() => setShowCalendar(!showCalendar)}
                className={`rounded-lg transition-all ${showCalendar ? "bg-indigo-600 hover:bg-indigo-700 shadow-md text-white" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}
              >
                <CalendarIcon className="w-4 h-4 mr-2" />
                {selectedDate ? format(selectedDate, 'MMM dd') : 'Select'}
              </Button>
            </div>
          </div>

          {showCalendar && (
            <div className="mb-8 flex justify-center animate-in fade-in slide-in-from-top-4">
              <div className="p-4 bg-white dark:bg-slate-950 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    setSelectedDate(date);
                    setShowCalendar(false);
                  }}
                  className="rounded-md"
                />
              </div>
            </div>
          )}

          {selectedPlan ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
              <div className="space-y-4 bg-indigo-50/50 dark:bg-indigo-950/20 p-6 rounded-2xl border border-indigo-100/50 dark:border-indigo-500/10">
                <h3 className="text-sm font-semibold tracking-wider uppercase text-indigo-600 dark:text-indigo-400 mb-4 flex items-center gap-2">
                  <Activity className="size-4" /> Recommended Tasks
                </h3>
                <div className="space-y-3">
                  {selectedPlan.tasks.map((task, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 hover:border-indigo-500/30 transition-colors">
                      <div className="w-6 h-6 shrink-0 flex items-center justify-center bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-full text-xs font-bold mt-0.5">
                        {index + 1}
                      </div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">{task}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4 bg-emerald-50/50 dark:bg-emerald-950/20 p-6 rounded-2xl border border-emerald-100/50 dark:border-emerald-500/10">
                <h3 className="text-sm font-semibold tracking-wider uppercase text-emerald-600 dark:text-emerald-400 mb-4 flex items-center gap-2">
                  <Zap className="size-4" /> Wellness Strategy
                </h3>
                <div className="space-y-3">
                  {selectedPlan.recommendations.map((rec, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
              <div className="size-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-4" />
              <p>Generating optimal plan...</p>
            </div>
          )}
        </div>

        {/* Weekly Progress - 1 Column */}
        <div className="p-8 rounded-3xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/50 dark:border-white/10 shadow-2xl shadow-indigo-500/5 dark:shadow-none flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2.5 bg-blue-500/10 rounded-xl">
              <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Velocity</h2>
          </div>

          <div className="flex-1 flex flex-col justify-between gap-4">
            {weekCompleted.map((day, index) => {
              const isToday = isSameDay(new Date(), weekDates[index]);
              const ratio = day.total > 0 ? day.completed / day.total : 0;
              
              return (
                <div key={index} className="flex items-center gap-4 group">
                  <div className="w-12 text-right">
                    <p className={`text-xs font-semibold ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>
                      {day.date}
                    </p>
                  </div>
                  <div className="flex-1 h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
                    <div 
                      className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ${isToday ? 'bg-indigo-500' : 'bg-slate-400 dark:bg-slate-500'}`}
                      style={{ width: `${ratio * 100}%` }}
                    />
                  </div>
                  <div className="w-12 text-left">
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {day.completed}/{day.total}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200/50 dark:border-white/10 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <div className="size-2 rounded-full bg-indigo-500" /> Current mapping timeline
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}