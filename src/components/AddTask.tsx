import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Calendar, Clock, Sparkles, ChevronLeft, AlertCircle } from 'lucide-react';
import { getTranslation, TaskCategory } from '../types';

interface AddTaskProps {
  currentLang: string;
  onAddTask: (task: {
    name: string;
    deadline: string;
    category: TaskCategory;
    estimatedHours: number;
    dailyPlan: any[];
  }) => Promise<void>;
  onBack: () => void;
}

export default function AddTask({
  currentLang,
  onAddTask,
  onBack
}: AddTaskProps) {
  // Slider hours configuration boundaries
  const minHours = 1;
  const maxHours = 40;
  // NOTE: If minHours or maxHours ever change, the middle label's hour value must be recalculated to (minHours + maxHours) / 2 to stay visually centered.
  const midHours = Math.round((minHours + maxHours) / 2);

  const [taskName, setTaskName] = useState('');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Study');
  const [estimatedHours, setEstimatedHours] = useState<number>(3);
  
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [loading, setLoading] = useState(false);

  // Check speech recognition support
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
    }
  }, []);

  const handleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setErrorText(getTranslation(currentLang, 'micError'));
      return;
    }

    const recognition = new SpeechRecognition();
    
    // Map lang code to full locale
    let speechLocale = 'en-IN';
    const langLocales: Record<string, string> = {
      en: 'en-IN',
      hi: 'hi-IN',
      gu: 'gu-IN'
    };

    if (langLocales[currentLang]) {
      speechLocale = langLocales[currentLang];
    } else {
      speechLocale = `${currentLang}-IN`;
    }

    recognition.lang = speechLocale;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setErrorText('');
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event);
      setErrorText(getTranslation(currentLang, 'micError'));
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript;
      if (resultText) {
        setTaskName((prev) => (prev ? `${prev} ${resultText}` : resultText));
      }
    };

    try {
      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName.trim()) {
      setErrorText('Please enter a task name.');
      return;
    }
    if (!deadline) {
      setErrorText('Please select a deadline date and time.');
      return;
    }

    setLoading(true);
    setErrorText('');

    try {
      // Create Today's Date representation in UTC or User Local Time to send to server
      const todayISO = new Date().toISOString();

      // Call our server backend API to break task into daily action plan using Gemini
      const response = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          taskName,
          deadline,
          estimatedHours,
          selectedLanguage: currentLang,
          todayDate: todayISO
        })
      });

      if (!response.ok) {
        throw new Error('API server failed to generate a plan');
      }

      const planData = await response.json();
      const planItems = planData.plan || [];

      // Add ID and 'done: false' state for the client storage
      const formattedPlan = planItems.map((item: any, idx: number) => ({
        id: `act-${Date.now()}-${idx}`,
        day: item.day || `Day ${idx + 1}`,
        action: item.action,
        done: false
      }));

      await onAddTask({
        name: taskName,
        deadline,
        category,
        estimatedHours,
        dailyPlan: formattedPlan
      });

      onBack();
    } catch (err: any) {
      console.error('Error in plan generation:', err);
      setErrorText(getTranslation(currentLang, 'generatingPlan') + ' API error. Let me create a quick default plan for you instead!');
      
      // Fallback local plan if Gemini API fails
      const fallbackPlan = [
        { id: `act-${Date.now()}-1`, day: 'Day 1', action: 'Understand task parameters and gather materials', done: false },
        { id: `act-${Date.now()}-2`, day: 'Day 2', action: 'Complete the bulk of draft/development work', done: false },
        { id: `act-${Date.now()}-3`, day: 'Day 3', action: 'Final review, polish, and submit', done: false }
      ];

      await onAddTask({
        name: taskName,
        deadline,
        category,
        estimatedHours,
        dailyPlan: fallbackPlan
      });
      onBack();
    } finally {
      setLoading(false);
    }
  };

  // Set default deadline to tomorrow same time if empty
  useEffect(() => {
    if (!deadline) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      // Format to yyyy-MM-ddThh:mm
      const yyyy = tomorrow.getFullYear();
      const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
      const dd = String(tomorrow.getDate()).padStart(2, '0');
      const hh = String(tomorrow.getHours()).padStart(2, '0');
      const min = String(tomorrow.getMinutes()).padStart(2, '0');
      setDeadline(`${yyyy}-${mm}-${dd}T${hh}:${min}`);
    }
  }, [deadline]);

  return (
    <div className="mx-auto max-w-lg p-4 pb-24" id="add-task-screen">
      {/* Back Header */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition hover:bg-gray-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 focus:outline-none"
          id="add-task-back-btn"
          disabled={loading}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          {getTranslation(currentLang, 'createTaskTitle')}
        </h1>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="relative mb-6 h-16 w-16">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75"></span>
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#1A73E8] text-white">
              <Sparkles className="h-8 w-8 animate-pulse" />
            </div>
          </div>
          <p className="max-w-xs text-base font-semibold text-gray-800 dark:text-zinc-200">
            {getTranslation(currentLang, 'generatingPlan')}
          </p>
          <p className="mt-2 text-xs text-gray-400 dark:text-zinc-400">
            Analyzing task size, available hours, and optimal progression...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Task Name & Voice Input */}
          <div className="space-y-2">
            <label htmlFor="task-name-input" className="block text-sm font-semibold text-gray-700 dark:text-zinc-300">
              Task Description
            </label>
            <div className="relative">
              <input
                id="task-name-input"
                type="text"
                placeholder={getTranslation(currentLang, 'taskNamePlaceholder')}
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 py-4 pl-4 pr-12 text-sm text-gray-950 outline-none transition focus:border-[#1A73E8] focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-blue-500"
                required
              />
              {speechSupported && (
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  id="task-name-mic-btn"
                  className={`absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-2.5 transition ${
                    isListening
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'text-gray-500 hover:bg-gray-150 dark:hover:bg-zinc-800'
                  }`}
                  title={getTranslation(currentLang, 'voiceInputBtn')}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
              )}
            </div>
            {isListening && (
              <p className="text-xs font-medium text-rose-500 animate-pulse">
                {getTranslation(currentLang, 'micListening')}
              </p>
            )}
          </div>

          {/* Category Selector */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-700 dark:text-zinc-300">
              {getTranslation(currentLang, 'categoryLabel')}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['Study', 'Work', 'Business', 'Personal'] as TaskCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-xl border py-3 text-xs font-bold transition-all ${
                    category === cat
                      ? 'border-[#1A73E8] bg-blue-50 text-[#1A73E8] dark:border-blue-500 dark:bg-blue-950/40 dark:text-blue-300'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-350 dark:hover:bg-zinc-800'
                  }`}
                >
                  {getTranslation(currentLang, `category${cat}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Deadline Date/Time */}
          <div className="space-y-2">
            <label htmlFor="deadline-picker" className="block text-sm font-semibold text-gray-700 dark:text-zinc-300">
              {getTranslation(currentLang, 'deadlineLabel')}
            </label>
            <div className="relative">
              <input
                id="deadline-picker"
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-2xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-950 outline-none transition focus:border-[#1A73E8] focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-blue-500"
                required
              />
            </div>
          </div>

          {/* Estimated Hours Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-semibold text-gray-700 dark:text-zinc-300">
              <label htmlFor="hours-slider">
                {getTranslation(currentLang, 'hoursLabel')}
              </label>
              <span className="text-[#1A73E8] font-bold dark:text-blue-400">
                {estimatedHours} Hrs
              </span>
            </div>
            <input
              id="hours-slider"
              type="range"
              min={minHours}
              max={maxHours}
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(Number(e.target.value))}
              className="w-full h-2 rounded-lg bg-gray-250 appearance-none cursor-pointer accent-[#1A73E8] dark:bg-zinc-800"
            />
            <div className="flex justify-between text-[10px] text-gray-400 dark:text-zinc-500">
              <span>Quick Fix ({minHours} hr)</span>
              <span>Solid Effort ({midHours} hrs)</span>
              <span>Major Project ({maxHours} hrs)</span>
            </div>
          </div>

          {/* Error Banner */}
          {errorText && (
            <div className="flex items-start gap-2.5 rounded-xl bg-rose-50 p-3.5 text-xs font-medium text-rose-800 dark:bg-rose-950/30 dark:text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            id="add-task-submit-btn"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1A73E8] py-4 text-base font-bold text-white shadow-md hover:bg-blue-600 transition active:scale-[0.98] focus:outline-none"
          >
            <Sparkles className="h-5 w-5" />
            {getTranslation(currentLang, 'generatePlanBtn')}
          </button>
        </form>
      )}
    </div>
  );
}
