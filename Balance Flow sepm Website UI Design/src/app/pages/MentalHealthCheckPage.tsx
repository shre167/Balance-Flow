import React, { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { Progress } from '../components/ui/progress';
import { 
  Brain, 
  Heart, 
  Moon, 
  Briefcase, 
  Battery,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  MessageSquare,
  Calendar as CalendarIcon
} from 'lucide-react';

interface MentalHealthCheckPageProps {
  onNavigate: (page: string) => void;
}

export function MentalHealthCheckPage({ onNavigate }: MentalHealthCheckPageProps) {
  const { addStressRecord, updateTask, tasks } = useData();
  const [step, setStep] = useState<'questionnaire' | 'analysis' | 'recommendations'>('questionnaire');
  const [answers, setAnswers] = useState({
    mood: '',
    sleep: '',
    workload: '',
    energy: ''
  });
  const [stressLevel, setStressLevel] = useState(0);
  const [stressCategory, setStressCategory] = useState<'Low' | 'Medium' | 'High'>('Low');

  const handleAnswerChange = (question: string, value: string) => {
    setAnswers(prev => ({ ...prev, [question]: value }));
  };

  const calculateStressLevel = () => {
    const moodScores: Record<string, number> = {
      'very-calm': 10,
      'slightly-stressed': 40,
      'overwhelmed': 70,
      'exhausted': 95
    };

    const sleepScores: Record<string, number> = {
      'less-4': 80,
      '4-6': 50,
      '6-8': 20,
      'more-8': 15
    };

    const workloadScores: Record<string, number> = {
      'very-manageable': 15,
      'somewhat-heavy': 45,
      'very-heavy': 75,
      'extremely-overwhelming': 95
    };

    const energyScores: Record<string, number> = {
      'high': 10,
      'moderate': 35,
      'low': 65,
      'very-low': 90
    };

    const totalScore = (
      (moodScores[answers.mood] || 0) +
      (sleepScores[answers.sleep] || 0) +
      (workloadScores[answers.workload] || 0) +
      (energyScores[answers.energy] || 0)
    ) / 4;

    const finalScore = Math.round(totalScore);
    setStressLevel(finalScore);

    let category: 'Low' | 'Medium' | 'High' = 'Low';
    if (finalScore >= 70) category = 'High';
    else if (finalScore >= 40) category = 'Medium';
    setStressCategory(category);

    // Save stress record
    addStressRecord({
      date: new Date().toISOString(),
      stressLevel: finalScore,
      mood: answers.mood,
      sleepHours: answers.sleep,
      workload: answers.workload,
      energyLevel: answers.energy
    });

    setStep('analysis');
  };

  const handleAnalyze = () => {
    if (!answers.mood || !answers.sleep || !answers.workload || !answers.energy) {
      alert('Please answer all questions before analyzing');
      return;
    }
    calculateStressLevel();
  };

  const getStressColor = () => {
    if (stressCategory === 'High') return 'bg-[#EF4444]';
    if (stressCategory === 'Medium') return 'bg-[#F59E0B]';
    return 'bg-[#10B981]';
  };

  const getStressTextColor = () => {
    if (stressCategory === 'High') return 'text-[#EF4444]';
    if (stressCategory === 'Medium') return 'text-[#F59E0B]';
    return 'text-[#10B981]';
  };

  const getRecommendations = () => {
    if (stressCategory === 'High') {
      return [
        'Pause all non-urgent tasks immediately',
        'Take a 20-30 minute break to rest and breathe',
        'Practice deep breathing exercises (4-7-8 technique)',
        'Reduce your workload for today by 50%',
        'Consider speaking with a counselor or trusted friend',
        'Get at least 7-8 hours of sleep tonight',
        'Avoid caffeine and practice relaxation techniques'
      ];
    } else if (stressCategory === 'Medium') {
      return [
        'Take a 10-15 minute break every 2 hours',
        'Complete one high-priority task first, then reassess',
        'Avoid multitasking - focus on one thing at a time',
        'Practice the Pomodoro Technique (25 min work, 5 min break)',
        'Stay hydrated and eat nutritious meals',
        'Do light stretching or take a short walk',
        'Set realistic goals for today'
      ];
    } else {
      return [
        'You are doing well! Continue with your priority tasks',
        'Maintain your current study rhythm and breaks',
        'Consider helping peers or mentoring others',
        'Use this energy to tackle challenging problems',
        'Keep practicing good sleep hygiene',
        'Stay consistent with healthy habits',
        'Plan ahead for the rest of the week'
      ];
    }
  };

  const handleAdjustWorkload = () => {
    // Update high priority tasks to medium if stress is high
    if (stressCategory === 'High') {
      tasks.forEach(task => {
        if (task.priority === 'High' && task.status !== 'Completed') {
          updateTask(task.id, { priority: 'Medium' });
        }
      });
      alert('Workload adjusted! High priority tasks have been reduced to medium priority.');
    }
    onNavigate('dashboard');
  };

  if (step === 'questionnaire') {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            onClick={() => onNavigate('burnout-analysis')}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-3xl text-[#111827] dark:text-[#F9FAFB]">Personalized Mental Health Check</h1>
            <p className="text-[#6B7280]">Answer a few questions to get personalized recommendations</p>
          </div>
        </div>

        <Card className="p-8 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
          <div className="space-y-8">
            {/* Question 1 */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[#EEF2FF] dark:bg-[#312E81] rounded-full flex items-center justify-center">
                  <Heart className="w-5 h-5 text-[#4F46E5]" />
                </div>
                <Label className="text-lg text-[#111827] dark:text-[#F9FAFB]">
                  How are you feeling today?
                </Label>
              </div>
              <RadioGroup value={answers.mood} onValueChange={(v) => handleAnswerChange('mood', v)}>
                <div className="space-y-3">
                  {[
                    { value: 'very-calm', label: 'Very Calm', emoji: '😊' },
                    { value: 'slightly-stressed', label: 'Slightly Stressed', emoji: '😐' },
                    { value: 'overwhelmed', label: 'Overwhelmed', emoji: '😰' },
                    { value: 'exhausted', label: 'Exhausted', emoji: '😫' }
                  ].map(option => (
                    <div key={option.value} className="flex items-center space-x-3 p-4 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] transition-colors cursor-pointer">
                      <RadioGroupItem value={option.value} id={`mood-${option.value}`} />
                      <Label htmlFor={`mood-${option.value}`} className="flex-1 cursor-pointer text-[#111827] dark:text-[#F9FAFB]">
                        <span className="mr-2">{option.emoji}</span>
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Question 2 */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[#EEF2FF] dark:bg-[#312E81] rounded-full flex items-center justify-center">
                  <Moon className="w-5 h-5 text-[#4F46E5]" />
                </div>
                <Label className="text-lg text-[#111827] dark:text-[#F9FAFB]">
                  How many hours did you sleep last night?
                </Label>
              </div>
              <RadioGroup value={answers.sleep} onValueChange={(v) => handleAnswerChange('sleep', v)}>
                <div className="space-y-3">
                  {[
                    { value: 'less-4', label: 'Less than 4 hours' },
                    { value: '4-6', label: '4-6 hours' },
                    { value: '6-8', label: '6-8 hours' },
                    { value: 'more-8', label: 'More than 8 hours' }
                  ].map(option => (
                    <div key={option.value} className="flex items-center space-x-3 p-4 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] transition-colors cursor-pointer">
                      <RadioGroupItem value={option.value} id={`sleep-${option.value}`} />
                      <Label htmlFor={`sleep-${option.value}`} className="flex-1 cursor-pointer text-[#111827] dark:text-[#F9FAFB]">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Question 3 */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[#EEF2FF] dark:bg-[#312E81] rounded-full flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-[#4F46E5]" />
                </div>
                <Label className="text-lg text-[#111827] dark:text-[#F9FAFB]">
                  How manageable is your workload today?
                </Label>
              </div>
              <RadioGroup value={answers.workload} onValueChange={(v) => handleAnswerChange('workload', v)}>
                <div className="space-y-3">
                  {[
                    { value: 'very-manageable', label: 'Very manageable' },
                    { value: 'somewhat-heavy', label: 'Somewhat heavy' },
                    { value: 'very-heavy', label: 'Very heavy' },
                    { value: 'extremely-overwhelming', label: 'Extremely overwhelming' }
                  ].map(option => (
                    <div key={option.value} className="flex items-center space-x-3 p-4 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] transition-colors cursor-pointer">
                      <RadioGroupItem value={option.value} id={`workload-${option.value}`} />
                      <Label htmlFor={`workload-${option.value}`} className="flex-1 cursor-pointer text-[#111827] dark:text-[#F9FAFB]">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>

            {/* Question 4 */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[#EEF2FF] dark:bg-[#312E81] rounded-full flex items-center justify-center">
                  <Battery className="w-5 h-5 text-[#4F46E5]" />
                </div>
                <Label className="text-lg text-[#111827] dark:text-[#F9FAFB]">
                  How is your energy level?
                </Label>
              </div>
              <RadioGroup value={answers.energy} onValueChange={(v) => handleAnswerChange('energy', v)}>
                <div className="space-y-3">
                  {[
                    { value: 'high', label: 'High' },
                    { value: 'moderate', label: 'Moderate' },
                    { value: 'low', label: 'Low' },
                    { value: 'very-low', label: 'Very low' }
                  ].map(option => (
                    <div key={option.value} className="flex items-center space-x-3 p-4 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg hover:bg-[#F3F4F6] dark:hover:bg-[#1F2937] transition-colors cursor-pointer">
                      <RadioGroupItem value={option.value} id={`energy-${option.value}`} />
                      <Label htmlFor={`energy-${option.value}`} className="flex-1 cursor-pointer text-[#111827] dark:text-[#F9FAFB]">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>

            <Button
              onClick={handleAnalyze}
              className="w-full bg-[#4F46E5] hover:bg-[#4338CA] text-white py-6 text-lg"
            >
              <Brain className="w-5 h-5 mr-2" />
              Analyze My Condition
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          onClick={() => setStep('questionnaire')}
          className="p-2"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl text-[#111827] dark:text-[#F9FAFB]">Your Stress Analysis</h1>
          <p className="text-[#6B7280]">Based on your responses, here's what we found</p>
        </div>
      </div>

      {/* Stress Level Display */}
      <Card className="p-8 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[#F3F4F6] dark:bg-[#374151] rounded-full mb-4">
            <AlertCircle className={`w-10 h-10 ${getStressTextColor()}`} />
          </div>
          <h2 className="text-2xl text-[#111827] dark:text-[#F9FAFB] mb-2">Detected Stress Level</h2>
          <p className={`text-5xl font-semibold mb-4 ${getStressTextColor()}`}>{stressCategory}</p>
          <p className="text-lg text-[#6B7280]">{stressLevel}% Stress Score</p>
        </div>

        <div className="mb-6">
          <div className="w-full h-4 bg-[#F3F4F6] dark:bg-[#374151] rounded-full overflow-hidden">
            <div 
              className={`h-full ${getStressColor()} transition-all duration-1000`}
              style={{ width: `${stressLevel}%` }}
            />
          </div>
        </div>
      </Card>

      {/* Personalized Suggestions */}
      <Card className="p-8 bg-white dark:bg-[#1F2937] border-[#E5E7EB] dark:border-[#374151]">
        <h2 className="text-2xl text-[#111827] dark:text-[#F9FAFB] mb-6">Personalized Recommendations</h2>
        <div className="space-y-3">
          {getRecommendations().map((recommendation, index) => (
            <div key={index} className="flex items-start gap-3 p-4 bg-[#F9FAFB] dark:bg-[#111827] rounded-lg">
              <CheckCircle2 className={`w-5 h-5 ${getStressTextColor()} flex-shrink-0 mt-0.5`} />
              <p className="text-[#111827] dark:text-[#F9FAFB]">{recommendation}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Button
          onClick={() => onNavigate('burnout-analysis')}
          variant="outline"
          className="border-[#E5E7EB] dark:border-[#374151] py-6"
        >
          <MessageSquare className="w-5 h-5 mr-2" />
          Talk to Burnout Buddy
        </Button>
        <Button
          onClick={handleAdjustWorkload}
          variant="outline"
          className="border-[#E5E7EB] dark:border-[#374151] py-6"
        >
          <CalendarIcon className="w-5 h-5 mr-2" />
          Adjust Today's Workload
        </Button>
        <Button
          onClick={() => onNavigate('dashboard')}
          className="bg-[#4F46E5] hover:bg-[#4338CA] text-white py-6"
        >
          Return to Dashboard
        </Button>
      </div>
    </div>
  );
}
