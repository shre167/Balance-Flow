import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Send, Bot, User } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

export function BurnoutBuddyChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "👋 Hi! I'm your Burnout Buddy. I'm here to help you manage stress and prevent burnout. How are you feeling today?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    // Stress-related keywords
    if (lowerMessage.includes('stress') || lowerMessage.includes('overwhelm') || lowerMessage.includes('anxious')) {
      return "I understand you're feeling stressed. Here are some quick tips: 1) Take deep breaths for 2 minutes, 2) Break your tasks into smaller chunks, 3) Step away for a 5-minute walk. Would you like me to suggest some relaxation exercises?";
    }

    // Workload-related
    if (lowerMessage.includes('workload') || lowerMessage.includes('too much') || lowerMessage.includes('busy')) {
      return "It sounds like you have a lot on your plate. Try prioritizing your tasks - focus on high-priority items first and consider delegating or postponing less critical tasks. Have you checked your task dashboard to see what can be rescheduled?";
    }

    // Sleep-related
    if (lowerMessage.includes('sleep') || lowerMessage.includes('tired') || lowerMessage.includes('exhaust')) {
      return "Sleep is crucial for managing stress and preventing burnout. Try to maintain a consistent sleep schedule, avoid screens 1 hour before bed, and create a relaxing bedtime routine. Aim for 7-9 hours of quality sleep.";
    }

    // Break-related
    if (lowerMessage.includes('break') || lowerMessage.includes('rest')) {
      return "Taking regular breaks is essential! Try the Pomodoro Technique: work for 25 minutes, then take a 5-minute break. After 4 cycles, take a longer 15-30 minute break. Your brain needs time to recharge!";
    }

    // Motivation
    if (lowerMessage.includes('motivat') || lowerMessage.includes('give up') || lowerMessage.includes('can\'t do')) {
      return "You've got this! Remember why you started and how far you've come. Break your goals into small, achievable steps and celebrate each win. Small progress is still progress. I believe in you! 💪";
    }

    // Time management
    if (lowerMessage.includes('time') || lowerMessage.includes('deadline') || lowerMessage.includes('manage')) {
      return "Time management is key to reducing stress. Try: 1) Use the Eisenhower Matrix to prioritize tasks, 2) Block time for focused work, 3) Set realistic deadlines, 4) Learn to say 'no' to non-essential commitments. Check your task dashboard for better planning!";
    }

    // Exercise/health
    if (lowerMessage.includes('exercise') || lowerMessage.includes('health') || lowerMessage.includes('physical')) {
      return "Regular physical activity is a great stress reliever! Even 10-15 minutes of movement can boost your mood and energy. Try walking, yoga, stretching, or any activity you enjoy. Physical health directly impacts mental wellbeing.";
    }

    // Focus/concentration
    if (lowerMessage.includes('focus') || lowerMessage.includes('concentrate') || lowerMessage.includes('distract')) {
      return "Having trouble focusing? Try: 1) Eliminate distractions (phone on silent, close unnecessary tabs), 2) Use website blockers during work time, 3) Try the Pomodoro Technique, 4) Take short movement breaks. Your environment matters too - find a quiet space if possible.";
    }

    // Feeling good/positive
    if (lowerMessage.includes('good') || lowerMessage.includes('great') || lowerMessage.includes('happy') || lowerMessage.includes('fine')) {
      return "That's wonderful to hear! 😊 Keep up the good work! Remember to maintain healthy habits even when things are going well. Is there anything specific you'd like to discuss about maintaining your wellbeing?";
    }

    // Help request
    if (lowerMessage.includes('help') || lowerMessage.includes('what can you')) {
      return "I can help you with: stress management tips, time management strategies, workload planning, sleep advice, motivation, focus techniques, and general wellbeing support. I can also guide you through breathing exercises or suggest task prioritization strategies. What would you like to explore?";
    }

    // Thank you
    if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
      return "You're very welcome! I'm always here to help. Remember, taking care of your mental health is just as important as meeting deadlines. Feel free to chat anytime! 😊";
    }

    // Default responses
    const defaultResponses = [
      "That's interesting. Can you tell me more about how you're feeling? Are you experiencing any specific challenges right now?",
      "I see. Remember, it's important to take care of yourself. How can I support you today?",
      "Thanks for sharing. Have you tried checking your burnout analysis to see your current stress levels?",
      "I understand. Would you like some tips on managing stress or improving your work-life balance?",
      "Let's work together to find solutions. What aspect of your wellbeing would you like to focus on - stress management, time management, or something else?"
    ];

    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot typing delay
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: generateBotResponse(inputValue),
        sender: 'bot',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000); // Random delay between 1-2 seconds
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white dark:bg-[#1F2937] border border-[#E5E7EB] dark:border-[#374151] rounded-lg">
      {/* Chat Header */}
      <div className="p-4 border-b border-[#E5E7EB] dark:border-[#374151] bg-[#4F46E5] rounded-t-lg">
        <div className="flex items-center gap-2">
          <Bot className="w-6 h-6 text-white" />
          <div>
            <h3 className="text-white">Burnout Buddy</h3>
            <p className="text-xs text-[#C7D2FE]">Your personal wellbeing assistant</p>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              message.sender === 'bot' 
                ? 'bg-[#4F46E5]' 
                : 'bg-[#10B981]'
            }`}>
              {message.sender === 'bot' ? (
                <Bot className="w-4 h-4 text-white" />
              ) : (
                <User className="w-4 h-4 text-white" />
              )}
            </div>
            <div className={`flex-1 ${message.sender === 'user' ? 'flex justify-end' : ''}`}>
              <div className={`inline-block max-w-[80%] p-3 rounded-lg ${
                message.sender === 'bot'
                  ? 'bg-[#F3F4F6] dark:bg-[#111827] text-[#111827] dark:text-[#F9FAFB]'
                  : 'bg-[#4F46E5] text-white'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                <p className={`text-xs mt-1 ${
                  message.sender === 'bot' 
                    ? 'text-[#6B7280]' 
                    : 'text-[#C7D2FE]'
                }`}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#4F46E5] flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-[#F3F4F6] dark:bg-[#111827] p-3 rounded-lg">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-[#6B7280] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-[#6B7280] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-[#6B7280] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-[#E5E7EB] dark:border-[#374151]">
        <div className="flex gap-2">
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 bg-[#F9FAFB] dark:bg-[#111827] border-[#E5E7EB] dark:border-[#374151]"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isTyping}
            className="bg-[#4F46E5] hover:bg-[#4338CA] text-white"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-[#6B7280] mt-2">Press Enter to send • Shift+Enter for new line</p>
      </div>
    </div>
  );
}
