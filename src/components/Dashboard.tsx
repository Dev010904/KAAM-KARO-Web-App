import React, { useState, useEffect } from 'react';
import { Sparkles, Plus, AlertCircle, RefreshCw, Star, CheckCircle, Calendar, Play, LogIn, X, ChevronRight, History } from 'lucide-react';
import { getTranslation, Task } from '../types';
import { calculateDangerScore, formatDate } from '../utils';

interface DashboardProps {
  currentLang: string;
  tasks: Task[];
  user: any;
  onGoogleSignIn: () => void;
  onSelectTask: (task: Task) => void;
  onNavigateToAddTask: () => void;
  onNavigateToHistory: () => void;
}

export interface Suggestion {
  taskId: string;
  taskName: string;
  reason: string;
}

export default function Dashboard({
  currentLang,
  tasks,
  user,
  onGoogleSignIn,
  onSelectTask,
  onNavigateToAddTask,
  onNavigateToHistory
}: DashboardProps) {
  const [top3Suggestions, setTop3Suggestions] = useState<Suggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSyncBanner, setShowSyncBanner] = useState(true);

  // Load / Fetch AI Recommendations
  const fetchTop3Recommendations = async () => {
    // If no active/pending tasks exist, no need to trigger AI selection
    const pendingTasks = tasks.filter((t) => t.status === 'pending');
    if (pendingTasks.length === 0) {
      setTop3Suggestions([]);
      return;
    }

    setLoadingSuggestions(true);
    try {
      const response = await fetch('/api/daily-top-3', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          tasks: pendingTasks,
          selectedLanguage: currentLang,
          todayDate: new Date().toISOString()
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.suggestions) {
          setTop3Suggestions(data.suggestions);
        }
      }
    } catch (err) {
      console.error('Error fetching top 3 suggestions:', err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  // Create a fingerprint of tasks to detect edits, deletions, or status completions
  const tasksFingerprint = JSON.stringify(
    tasks.map((t) => ({
      id: t.id,
      status: t.status,
      name: t.name,
      deadline: t.deadline,
      category: t.category
    }))
  );

  // Re-fetch when tasks fingerprint or language changes
  useEffect(() => {
    fetchTop3Recommendations();
  }, [tasksFingerprint, currentLang]);

  // Greeting parser
  const getGreeting = () => {
    if (user && !user.isAnonymous && user.displayName) {
      const firstName = user.displayName.split(' ')[0];
      return getTranslation(currentLang, 'greetingUser', { name: firstName });
    }
    return getTranslation(currentLang, 'greetingGuest');
  };

  return (
    <div className="mx-auto max-w-lg p-4 pb-32 animate-fade-in" id="dashboard-screen">
      
      {/* Soft dismissible sync banner for guests */}
      {user?.isAnonymous && showSyncBanner && (
        <div
          id="google-sync-banner"
          className="relative mb-5 flex flex-col gap-3 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50 p-4 shadow-sm dark:border-blue-950/40 dark:from-zinc-900 dark:to-zinc-850"
        >
          <button
            onClick={() => setShowSyncBanner(false)}
            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:text-zinc-500 dark:hover:text-zinc-300"
            aria-label="Close banner"
          >
            <X className="h-4 w-4" />
          </button>
          
          <div className="pr-6">
            <h3 className="text-xs font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider mb-1">
              Cloud Sync Available
            </h3>
            <p className="text-xs text-gray-600 dark:text-zinc-300">
              {getTranslation(currentLang, 'signinBanner')}
            </p>
          </div>
          
          <button
            onClick={onGoogleSignIn}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#1A73E8] px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-blue-600 focus:outline-none w-full sm:w-auto self-start"
          >
            <LogIn className="h-3.5 w-3.5" />
            {getTranslation(currentLang, 'signinBtn')}
          </button>
        </div>
      )}

      {/* Greeting Title */}
      <div className="mb-6">
        <h1 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
          {getGreeting()}
        </h1>
        <p className="text-xs font-medium text-gray-500 dark:text-zinc-400">
          {getTranslation(currentLang, 'tagline')}
        </p>
      </div>

      {/* Today's Top 3 Tasks Card */}
      <div className="mb-6 rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
            <Star className="h-4 w-4 fill-current text-amber-500" />
            <h2 className="text-sm font-extrabold tracking-wide uppercase text-gray-800 dark:text-zinc-100">
              {getTranslation(currentLang, 'todayTop3')}
            </h2>
          </div>
          {tasks.filter(t => t.status === 'pending').length > 0 && (
            <button
              onClick={fetchTop3Recommendations}
              disabled={loadingSuggestions}
              className="flex items-center gap-1 text-[11px] font-bold text-gray-400 hover:text-[#1A73E8] transition"
              title="Refresh AI suggestions"
            >
              <RefreshCw className={`h-3 w-3 ${loadingSuggestions ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
        <p className="mb-4 text-[11px] text-gray-400 dark:text-zinc-400 leading-snug">
          {getTranslation(currentLang, 'todayTop3Subtitle')}
        </p>

        {loadingSuggestions ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <Sparkles className="h-6 w-6 animate-spin text-[#1A73E8] mb-2" />
            <span className="text-[11px] font-semibold text-gray-500">Gemini is curating your survival priorities...</span>
          </div>
        ) : top3Suggestions.length > 0 ? (
          <div className="space-y-3">
            {top3Suggestions.map((sug, idx) => {
              const matchedTask = tasks.find((t) => t.id === sug.taskId);
              return (
                <div
                  key={sug.taskId || idx}
                  onClick={() => matchedTask && onSelectTask(matchedTask)}
                  className="group flex items-start gap-3 rounded-xl bg-gray-50 p-3.5 hover:bg-blue-50/40 dark:bg-zinc-950 dark:hover:bg-zinc-850 cursor-pointer transition border border-transparent hover:border-blue-100 dark:hover:border-zinc-800"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1A73E8] text-[10px] font-extrabold text-white">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-gray-800 dark:text-zinc-200 truncate group-hover:text-[#1A73E8] dark:group-hover:text-blue-400">
                      {sug.taskName}
                    </h4>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-gray-500 dark:text-zinc-400 font-medium">
                      {sug.reason}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400 shrink-0 self-center" />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-200 py-6 text-center dark:border-zinc-800">
            <p className="text-xs font-medium text-gray-400">
              {tasks.length === 0 ? getTranslation(currentLang, 'addFirstTask') : 'Zero pending deadlines today! Sip some Chai. ☕'}
            </p>
          </div>
        )}
      </div>

      {/* Task List Header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-zinc-500">
          {getTranslation(currentLang, 'allTasks')} ({tasks.length})
        </h2>
        <span className="text-[10px] font-semibold text-gray-400">
          Tap task to view AI plan
        </span>
      </div>

      {/* List of Tasks */}
      <div className="space-y-3">
        {tasks.length > 0 ? (
          tasks.map((task) => {
            const danger = calculateDangerScore(task.deadline);
            const totalActions = task.dailyPlan?.length || 0;
            const completedActions = task.dailyPlan?.filter((a) => a.done).length || 0;
            const isCompleted = task.status === 'completed';

            return (
              <div
                key={task.id}
                onClick={() => onSelectTask(task)}
                id={`task-card-${task.id}`}
                className={`group relative flex items-center justify-between rounded-2xl border bg-white p-4 transition-all hover:border-[#1A73E8] hover:shadow-md cursor-pointer dark:bg-zinc-900 ${
                  isCompleted
                    ? 'border-gray-100 opacity-60 dark:border-zinc-800/50'
                    : 'border-gray-150 dark:border-zinc-800'
                }`}
              >
                <div className="flex-1 min-w-0 pr-4">
                  {/* Category and danger badge */}
                  <div className="mb-2 flex items-center gap-2">
                    <span className="text-[9px] font-extrabold tracking-wide text-gray-400 uppercase dark:text-zinc-500">
                      {task.category}
                    </span>
                    {!isCompleted && (
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold ${danger.colorClass}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${danger.bgClass}`} />
                        {getTranslation(currentLang, `danger${danger.score}`)}
                      </span>
                    )}
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 px-2 py-0.5 text-[9px] font-bold dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400">
                        <CheckCircle className="h-2.5 w-2.5" /> Complete
                      </span>
                    )}
                  </div>

                  {/* Task Name */}
                  <h3 className={`text-sm font-extrabold text-gray-900 dark:text-white truncate group-hover:text-[#1A73E8] dark:group-hover:text-blue-400 ${
                    isCompleted ? 'line-through text-gray-400 dark:text-zinc-500' : ''
                  }`}>
                    {task.name}
                  </h3>

                  {/* Progress Indicator and Date */}
                  <div className="mt-3 flex items-center gap-3 text-[10px] text-gray-400 dark:text-zinc-500 font-medium">
                    <div className="flex items-center gap-1 shrink-0">
                      <Calendar className="h-3 w-3 text-gray-300" />
                      <span>{formatDate(task.deadline)}</span>
                    </div>

                    {totalActions > 0 && (
                      <div className="flex items-center gap-2 w-24">
                        <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-zinc-800 overflow-hidden">
                          <div
                            className="h-full bg-blue-500 rounded-full transition-all duration-300"
                            style={{ width: `${(completedActions / totalActions) * 100}%` }}
                          />
                        </div>
                        <span className="shrink-0 text-[9px] font-bold">
                          {completedActions}/{totalActions}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-gray-50 p-1.5 text-gray-400 group-hover:bg-blue-50 group-hover:text-[#1A73E8] transition dark:bg-zinc-950 dark:group-hover:bg-zinc-800 dark:group-hover:text-blue-400">
                    <ChevronRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center dark:border-zinc-800">
            <p className="text-xs font-semibold text-gray-400">
              {getTranslation(currentLang, 'noTasksYet')}
            </p>
          </div>
        )}
      </div>

      {/* View Task History Button */}
      <div className="mt-6 text-center">
        <button
          onClick={onNavigateToHistory}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-250 bg-white px-4 py-2.5 text-xs font-bold text-gray-600 shadow-sm hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-850"
          id="dashboard-view-history-btn"
        >
          <History className="h-4 w-4 text-[#1A73E8]" />
          <span>{getTranslation(currentLang, 'taskHistoryTitle')}</span>
        </button>
      </div>

      {/* Huge Add Task floating or bottom-docked button */}
      <div className="fixed bottom-6 left-1/2 z-30 w-full max-w-lg -translate-x-1/2 px-4">
        <button
          onClick={onNavigateToAddTask}
          id="dashboard-add-task-btn"
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1A73E8] py-4 text-sm font-black text-white shadow-xl hover:bg-blue-600 transition active:scale-[0.98] focus:outline-none"
        >
          <Plus className="h-5 w-5" />
          {getTranslation(currentLang, 'addTaskBtn')}
        </button>
      </div>

    </div>
  );
}
