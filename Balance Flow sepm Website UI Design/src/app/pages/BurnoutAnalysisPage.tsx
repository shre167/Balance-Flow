import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { GaugeMeter } from '../components/GaugeMeter';
import { BurnoutBuddyChat } from '../components/BurnoutBuddyChat';
import { RelaxMusicPlayer } from '../components/RelaxMusicPlayer';
import { 
  Activity, 
  Brain, 
  TrendingUp, 
  Zap, 
  Calendar,
  MessageSquare,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface BurnoutAnalysisPageProps {
  onNavigate: (page: string) => void;
}

export function BurnoutAnalysisPage({ onNavigate }: BurnoutAnalysisPageProps) {
  const { getCurrentStressLevel, getBurnoutRisk, tasks } = useData();
  
  const stressLevel = getCurrentStressLevel();
  const burnoutRisk = getBurnoutRisk();
  const burnoutScore = Math.min(Math.round(stressLevel * 1.2), 100);
  
  // Generate weekly data
  const weeklyData = [
    { day: 'Mon', stress: 35, energy: 75 },
    { day: 'Tue', stress: 42, energy: 68 },
    { day: 'Wed', stress: stressLevel - 15, energy: 80 - (stressLevel - 15) },
    { day: 'Thu', stress: stressLevel - 10, energy: 80 - (stressLevel - 10) },
    { day: 'Fri', stress: stressLevel - 5, energy: 80 - (stressLevel - 5) },
    { day: 'Sat', stress: stressLevel, energy: 80 - stressLevel },
    { day: 'Sun', stress: stressLevel + 5, energy: 75 - stressLevel }
  ];

  const getStressColor = () => {
    if (stressLevel >= 70) return 'bg-[#EF4444]';
    if (stressLevel >= 40) return 'bg-[#F59E0B]';
    return 'bg-[#10B981]';
  };

  const getBurnoutColor = () => {
    if (burnoutScore >= 70) return 'bg-[#EF4444]';
    if (burnoutScore >= 40) return 'bg-[#F59E0B]';
    return 'bg-[#10B981]';
  };

  const getEnergyLevel = () => {
    return Math.max(20, 100 - stressLevel);
  };

  const getEnergyColor = () => {
    const energy = getEnergyLevel();
    if (energy >= 70) return 'bg-[#10B981]';
    if (energy >= 40) return 'bg-[#F59E0B]';
    return 'bg-[#EF4444]';
  };

  const highPriorityTasks = tasks.filter(t => t.priority === 'High' && t.status !== 'Completed');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl text-[#111827] dark:text-[#F9FAFB] mb-2">Burnout & Energy Analysis</h1>
          <p className="text-[#6B7280]">Monitor your mental health and energy levels</p>
        </div>
        <Button
          onClick={() => onNavigate('mental-health')}
          className="bg-[#10B981] hover:bg-[#059669] text-white"
        >
          <Brain className="w-4 h-4 mr-2" />
          Mental Health Check
        </Button>
      </div>

      {/* Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151] flex flex-col items-center">
          <GaugeMeter value={burnoutScore} size={180} label="Burnout Score" />
        </Card>

        <Card className="p-6 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151] flex flex-col items-center">
          <GaugeMeter value={stressLevel} size={180} label="Stress Score" />
        </Card>

        <Card className="p-6 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151] flex flex-col items-center">
          <GaugeMeter value={getEnergyLevel()} size={180} label="Energy Optimization" />
        </Card>
      </div>

      {/* Weekly Progress Graph */}
      <Card className="p-6 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
        <h2 className="text-xl text-[#111827] dark:text-[#F9FAFB] mb-6">Weekly Progress</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={weeklyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="day" stroke="#6B7280" />
            <YAxis stroke="#6B7280" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #E5E7EB',
                borderRadius: '8px'
              }}
            />
            <Line 
              type="monotone" 
              dataKey="stress" 
              stroke="#EF4444" 
              strokeWidth={2}
              name="Stress"
            />
            <Line 
              type="monotone" 
              dataKey="energy" 
              stroke="#10B981" 
              strokeWidth={2}
              name="Energy"
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      {/* Energy Optimization */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-[#4F46E5]" />
            <h2 className="text-xl text-[#111827] dark:text-[#F9FAFB]">Daily Energy Optimization</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-[#111827] dark:text-[#F9FAFB]">Morning (9 AM - 12 PM)</p>
                <p className="text-xs text-[#6B7280] mt-1">High energy - Schedule complex tasks</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-[#111827] dark:text-[#F9FAFB]">Afternoon (1 PM - 4 PM)</p>
                <p className="text-xs text-[#6B7280] mt-1">Moderate energy - Review and organize</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-[#EF4444] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-[#111827] dark:text-[#F9FAFB]">Evening (5 PM - 8 PM)</p>
                <p className="text-xs text-[#6B7280] mt-1">Lower energy - Light tasks and planning</p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-[#4F46E5]" />
            <h2 className="text-xl text-[#111827] dark:text-[#F9FAFB]">Weekly Energy Optimization</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-[#111827] dark:text-[#F9FAFB]">Monday - Wednesday</p>
                <p className="text-xs text-[#6B7280] mt-1">Peak performance - Handle priority tasks</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-[#111827] dark:text-[#F9FAFB]">Thursday - Friday</p>
                <p className="text-xs text-[#6B7280] mt-1">Sustained effort - Complete ongoing work</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
              <CheckCircle2 className="w-5 h-5 text-[#4F46E5] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-[#111827] dark:text-[#F9FAFB]">Weekend</p>
                <p className="text-xs text-[#6B7280] mt-1">Rest and recharge - Light review only</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Burnout Buddy & Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <BurnoutBuddyChat />
          <RelaxMusicPlayer burnoutLevel={burnoutRisk} />
        </div>

        <Card className="p-6 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
          <h3 className="text-sm text-[#6B7280] mb-4">High Priority Tasks</h3>
          <div className="space-y-2">
            {highPriorityTasks.length === 0 ? (
              <p className="text-sm text-[#6B7280] text-center py-4">No high priority tasks</p>
            ) : (
              highPriorityTasks.slice(0, 5).map((task) => (
                <div key={task.id} className="p-3 bg-[#FEF2F2] dark:bg-[#7F1D1D] rounded-lg">
                  <p className="text-sm text-[#111827] dark:text-[#F9FAFB] mb-1">{task.title}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#EF4444]">High Priority</span>
                    {task.stressImpact && (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        task.stressImpact === 'High' ? 'bg-[#EF4444] text-white' :
                        task.stressImpact === 'Medium' ? 'bg-[#F59E0B] text-white' :
                        'bg-[#10B981] text-white'
                      }`}>
                        {task.stressImpact} Stress
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}