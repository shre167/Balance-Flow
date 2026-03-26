import React from 'react';
import { useData } from '../contexts/DataContext';
import { Badge } from '../components/ui/badge';
import { 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  TrendingUp,
  Calendar,
  BarChart3,
  Sparkles
} from 'lucide-react';
import { format, isPast, isFuture, isToday, addDays } from 'date-fns';
import { motion } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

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

export function TaskDashboardPage() {
  const { tasks } = useData();

  // Group tasks by priority
  const highPriorityTasks = tasks.filter(t => t.priority === 'High');
  const mediumPriorityTasks = tasks.filter(t => t.priority === 'Medium');
  const lowPriorityTasks = tasks.filter(t => t.priority === 'Low');

  // Calculate statistics
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const totalTasks = tasks.length;
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Upcoming deadlines
  const upcomingTasks = tasks
    .filter(t => {
      if (!t.deadline) return false;
      const deadline = new Date(t.deadline);
      return isFuture(deadline) || isToday(deadline);
    })
    .sort((a, b) => {
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    })
    .slice(0, 5);

  // Overdue tasks
  const overdueTasks = tasks.filter(t => {
    if (!t.deadline) return false;
    const deadline = new Date(t.deadline);
    return isPast(deadline) && !isToday(deadline) && t.status !== 'Completed';
  });

  // Weekly completion stats for Recharts
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i - 6));
  const weeklyStats = weekDays.map(date => {
    const dayTasks = tasks.filter(t => {
      if (!t.deadline) return false;
      const taskDate = new Date(t.deadline);
      return taskDate.toDateString() === date.toDateString();
    });
    const completed = dayTasks.filter(t => t.status === 'Completed').length;
    return {
      day: format(date, 'EEE'),
      fullDate: format(date, 'MMM dd'),
      completed,
      total: dayTasks.length,
      percentage: dayTasks.length > 0 ? Math.round((completed / dayTasks.length) * 100) : 0
    };
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'border-l-rose-500 bg-rose-50/50 dark:bg-rose-500/10 hover:border-rose-400';
      case 'Medium': return 'border-l-amber-500 bg-amber-50/50 dark:bg-amber-500/10 hover:border-amber-400';
      case 'Low': return 'border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-500/10 hover:border-emerald-400';
      default: return 'border-l-slate-500 bg-slate-50/50 dark:bg-slate-500/10 hover:border-slate-400';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-rose-600 bg-rose-100 dark:bg-rose-500/20 dark:text-rose-300';
      case 'Medium': return 'text-amber-600 bg-amber-100 dark:bg-amber-500/20 dark:text-amber-300';
      case 'Low': return 'text-emerald-600 bg-emerald-100 dark:bg-emerald-500/20 dark:text-emerald-300';
      default: return 'text-slate-600 bg-slate-100 dark:bg-slate-500/20 dark:text-slate-300';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Completed': return 'text-emerald-600 bg-emerald-100 dark:bg-emerald-500/20 dark:text-emerald-300 shadow-sm';
      case 'In Progress': return 'text-indigo-600 bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-300 shadow-sm';
      case 'Not Started': return 'text-slate-600 bg-slate-100 dark:bg-slate-500/20 dark:text-slate-300 shadow-sm';
      default: return 'text-slate-600 bg-slate-100 dark:bg-slate-500/20 dark:text-slate-300 shadow-sm';
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-700 p-3 rounded-xl shadow-xl">
          <p className="font-semibold text-slate-900 dark:text-white mb-1">{label} ({payload[0].payload.fullDate})</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500" />
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Completed: <span className="font-bold text-indigo-600 dark:text-indigo-400">{payload[0].value}</span> / {payload[0].payload.total}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const renderTaskList = (taskList: typeof tasks, title: string, icon: React.ReactNode, emptyMessage: string) => (
    <motion.div 
      variants={itemVariants}
      className="p-6 rounded-3xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/50 dark:border-white/5 shadow-2xl shadow-indigo-500/5 dark:shadow-none transition-all flex flex-col h-full hover:shadow-indigo-500/10 duration-500 group relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-5 transition-opacity duration-700 pointer-events-none transform group-hover:scale-150">
        {icon}
      </div>
      
      <div className="flex items-center gap-3 mb-6 relative z-10">
        <div className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-inner">
          {icon}
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h2>
        <Badge className={`ml-auto font-medium ${getPriorityBadge(title.split(' ')[0])}`}>
          {taskList.length} Tasks
        </Badge>
      </div>
      
      <div className="space-y-4 flex-1 relative z-10">
        {taskList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 py-12">
            <CheckCircle2 className="size-10 mb-3 opacity-20" />
            <p className="text-center text-sm font-medium">{emptyMessage}</p>
          </div>
        ) : (
          taskList.map((task, idx) => (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={task.id} 
              className={`p-5 border-l-4 rounded-2xl transition-all duration-300 hover:translate-x-1 ${getPriorityColor(task.priority)} shadow-sm hover:shadow-md cursor-default`}
            >
              <div className="flex items-start justify-between mb-3 gap-2">
                <h3 className="font-semibold text-slate-900 dark:text-white flex-1 leading-tight">{task.title}</h3>
                <Badge className={getStatusBadge(task.status)}>
                  {task.status}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-sm font-medium text-slate-500 dark:text-slate-400 mt-2">
                <div className="flex items-center gap-1.5 bg-white/50 dark:bg-slate-950/30 px-2 py-1 rounded-md">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  {task.deadline ? format(new Date(task.deadline), 'MMM dd, yyyy') : 'No deadline'}
                </div>
              </div>
              {task.subtitle && (
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 pt-3 border-t border-slate-200/50 dark:border-slate-700/50 leading-relaxed max-h-20 overflow-hidden text-ellipsis line-clamp-2">{task.subtitle}</p>
              )}
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="relative space-y-10 z-0 pb-10"
    >
      {/* Background Ambient Orbs */}
      <div className="absolute top-[-5%] left-[-5%] w-[40%] h-[500px] bg-indigo-500/10 dark:bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none -z-10 mix-blend-screen" />
      <div className="absolute top-1/4 right-[-5%] w-[30%] h-[400px] bg-emerald-500/10 dark:bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none -z-10 mix-blend-screen" />

      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col gap-2">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-4">
          Task Overview <Sparkles className="size-8 text-indigo-500 animate-pulse" />
        </h1>
        <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">Comprehensive view of all your tasks and progress</p>
      </motion.div>

      {/* Statistics Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "Total Tasks", value: totalTasks, icon: <BarChart3 className="size-16" />, color: "indigo" },
          { title: "Completed", value: completedTasks, icon: <CheckCircle2 className="size-16" />, color: "emerald" },
          { title: "In Progress", value: inProgressTasks, icon: <Clock className="size-16" />, color: "blue" },
          { title: "Overdue", value: overdueTasks.length, icon: <AlertCircle className="size-16" />, color: "rose" }
        ].map((stat, i) => (
          <motion.div 
            whileHover={{ y: -5, scale: 1.02 }}
            key={i} 
            className={`p-6 rounded-3xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/50 dark:border-white/5 shadow-2xl shadow-${stat.color}-500/5 dark:shadow-none flex flex-col justify-between relative overflow-hidden transition-all duration-300 group`}
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
              {stat.icon}
            </div>
            <div className="flex items-center justify-between mb-4 z-10">
              <h3 className="font-medium text-slate-500 dark:text-slate-400">{stat.title}</h3>
              <div className={`p-2 bg-${stat.color}-50 dark:bg-${stat.color}-500/10 rounded-xl`}>
                {React.cloneElement(stat.icon as React.ReactElement, { className: `w-5 h-5 text-${stat.color}-600 dark:text-${stat.color}-400` } as any)}
              </div>
            </div>
            <p className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white z-10">{stat.value}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Overall Weekly Completion Chart */}
        <div className="lg:col-span-2 p-8 rounded-3xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/50 dark:border-white/5 shadow-2xl shadow-indigo-500/5 dark:shadow-none flex flex-col transition-all overflow-hidden relative group">
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl rounded-full pointer-events-none mix-blend-screen group-hover:scale-150 transition-transform duration-1000" />
          
          <div className="flex items-center gap-3 mb-8 relative z-10">
            <div className="p-2.5 bg-indigo-500/10 rounded-xl shadow-inner text-indigo-600 dark:text-indigo-400">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Productivity Velocity</h2>
            <div className="ml-auto text-right">
              <div className="flex items-baseline gap-1 justify-end">
                <span className="text-4xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">{completionPercentage}%</span>
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Progress</span>
            </div>
          </div>
          
          <div className="h-[250px] w-full mt-auto relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-200 dark:text-slate-800" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12 }} 
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="#6366f1" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorCompleted)" 
                  activeDot={{ r: 6, strokeWidth: 0, fill: '#6366f1' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="p-8 rounded-3xl bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200/50 dark:border-white/5 shadow-2xl shadow-blue-500/5 dark:shadow-none flex flex-col transition-all h-[420px] relative overflow-hidden group">
          <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-blue-500/10 dark:bg-blue-500/5 blur-3xl rounded-full pointer-events-none mix-blend-screen group-hover:scale-150 transition-transform duration-1000" />
          
          <div className="flex items-center gap-3 mb-6 relative z-10">
            <div className="p-2.5 bg-blue-500/10 rounded-xl shadow-inner">
              <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Upcoming</h2>
          </div>
          
          <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-1 relative z-10">
            {upcomingTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500">
                <Calendar className="size-10 mb-3 opacity-20" />
                <p className="text-center text-sm font-medium">No deadlines soon</p>
              </div>
            ) : (
              upcomingTasks.map((task, i) => (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  transition={{ delay: i * 0.1 }}
                  key={task.id} 
                  className="flex flex-col p-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm hover:shadow-md hover:border-indigo-500/30 transition-all cursor-default"
                >
                  <div className="flex items-start justify-between mb-2 gap-2">
                    <h3 className="font-semibold text-sm text-slate-900 dark:text-white leading-tight pr-2 line-clamp-2">{task.title}</h3>
                    <Badge className={`${getPriorityBadge(task.priority)} scale-90 origin-top-right shrink-0`}>
                      {task.priority}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      {task.deadline ? format(new Date(task.deadline), 'MMM dd') : ''}
                    </span>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </motion.div>

      {/* Tasks Grouped by Priority */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {renderTaskList(
          highPriorityTasks, 
          'High Priority',
          <AlertCircle className="w-6 h-6 text-rose-500" />,
          'No high priority tasks! Great job maintaining balance.'
        )}
        {renderTaskList(
          mediumPriorityTasks,
          'Medium Priority',
          <Clock className="w-6 h-6 text-amber-500" />,
          'No medium priority tasks scheduled.'
        )}
        {renderTaskList(
          lowPriorityTasks,
          'Low Priority',
          <CheckCircle2 className="w-6 h-6 text-emerald-500" />,
          'No low priority tasks at the moment.'
        )}
      </motion.div>
    </motion.div>
  );
}
