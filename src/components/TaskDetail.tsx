import React, { useState } from 'react';
import { Calendar, Clock, Sparkles, Flame, CheckSquare, Square, ChevronLeft, Lightbulb, AlertTriangle, Play, HelpCircle, Bell, Trash2 } from 'lucide-react';
import { getTranslation, Task, MicroAction, RescuePlan, TaskReminder } from '../types';
import { calculateDangerScore, calculateHoursLeft, formatDate } from '../utils';

interface TaskDetailProps {
  currentLang: string;
  task: Task;
  onUpdateTask: (updatedTask: Task) => Promise<void>;
  onBack: () => void;
}

export default function TaskDetail({
  currentLang,
  task,
  onUpdateTask,
  onBack
}: TaskDetailProps) {
  const [loadingHelp, setLoadingHelp] = useState(false);
  const [loadingRescue, setLoadingRescue] = useState(false);
  const [errorText, setErrorText] = useState('');

  const [reminderType, setReminderType] = useState<'deadline' | 'microAction'>('deadline');
  const [selectedActionId, setSelectedActionId] = useState('');
  const [remindAt, setRemindAt] = useState('');
  const [reminderSuccessText, setReminderSuccessText] = useState('');

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support desktop notifications.');
      return false;
    }
    if (Notification.permission === 'granted') {
      return true;
    }
    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remindAt) return;
    setErrorText('');

    const hasPermission = await requestNotificationPermission();
    if (!hasPermission) {
      setErrorText(getTranslation(currentLang, 'reminderPermissionRequired'));
      return;
    }

    let targetName = getTranslation(currentLang, 'reminderDeadline');
    let targetId = '';

    if (reminderType === 'microAction') {
      const matchedAction = task.dailyPlan.find(a => a.id === selectedActionId);
      if (matchedAction) {
        targetName = matchedAction.action;
        targetId = matchedAction.id;
      } else {
        setErrorText(currentLang === 'hi' ? 'कृपया एक माइक्रो-एक्शन कदम चुनें।' : 'Please select a micro-action step.');
        return;
      }
    }

    const newReminder: TaskReminder = {
      id: `rem-${Date.now()}`,
      type: reminderType,
      targetId,
      targetName,
      remindAt,
      triggered: false,
      message: `${task.name}: ${targetName}`
    };

    const updatedTask: Task = {
      ...task,
      reminders: [...(task.reminders || []), newReminder]
    };

    await onUpdateTask(updatedTask);
    setRemindAt('');
    setReminderSuccessText(getTranslation(currentLang, 'reminderSetSuccess'));
    setTimeout(() => setReminderSuccessText(''), 3000);
  };

  const handleDeleteReminder = async (reminderId: string) => {
    const updatedReminders = (task.reminders || []).filter(r => r.id !== reminderId);
    const updatedTask: Task = {
      ...task,
      reminders: updatedReminders
    };
    await onUpdateTask(updatedTask);
  };

  const dangerInfo = calculateDangerScore(task.deadline);
  const hoursLeft = calculateHoursLeft(task.deadline);
  
  // Show Rescue Mode button only if hoursLeft <= 24 hours
  const isRescueEligible = hoursLeft <= 24 && hoursLeft > 0;

  // Toggle micro action checkbox
  const handleToggleAction = async (actionId: string) => {
    const updatedPlan = task.dailyPlan.map((act) => {
      if (act.id === actionId) {
        return { ...act, done: !act.done };
      }
      return act;
    });

    const isAllDone = updatedPlan.every((act) => act.done);
    const updatedTask: Task = {
      ...task,
      dailyPlan: updatedPlan,
      status: isAllDone ? 'completed' : 'pending'
    };

    await onUpdateTask(updatedTask);
  };

  // Trigger Gemini API for Help Me Start
  const handleHelpMeStart = async () => {
    setLoadingHelp(true);
    setErrorText('');
    try {
      const response = await fetch('/api/help-me-start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          taskName: task.name,
          selectedLanguage: currentLang
        })
      });

      if (!response.ok) {
        throw new Error('API server error');
      }

      const data = await response.json();
      if (data.actions) {
        const updatedTask: Task = {
          ...task,
          helpMeStart: data.actions
        };
        await onUpdateTask(updatedTask);
      }
    } catch (err: any) {
      console.error(err);
      setErrorText('Could not contact Gemini. Take a small breath, set a 10-minute timer, and do the absolute simplest starting task.');
    } finally {
      setLoadingHelp(false);
    }
  };

  // Trigger Gemini API for Rescue Mode
  const handleRescueMode = async () => {
    setLoadingRescue(true);
    setErrorText('');
    try {
      const response = await fetch('/api/rescue-mode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          taskName: task.name,
          hoursLeft,
          selectedLanguage: currentLang
        })
      });

      if (!response.ok) {
        throw new Error('API server error');
      }

      const data = await response.json();
      const rescuePlan: RescuePlan = {
        first: data.first || 'Do the main deliverable now.',
        skip: data.skip || 'Skip formatting and side quests.',
        delegateOrExtension: data.delegateOrExtension || 'Ask for direct feedback or a grace extension.',
        summary: data.summary || 'Stay calm. You can handle this.'
      };

      const updatedTask: Task = {
        ...task,
        rescuePlan
      };
      await onUpdateTask(updatedTask);
    } catch (err: any) {
      console.error(err);
      setErrorText('Could not contact Gemini. Focus solely on completing the core submission first!');
    } finally {
      setLoadingRescue(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg p-4 pb-24 animate-fade-in" id="task-detail-screen">
      {/* Header back */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition hover:bg-gray-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 focus:outline-none"
          id="task-detail-back-btn"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-gray-900 dark:text-white">
          Survival Planner
        </h1>
      </div>

      {/* Task Basic Card */}
      <div className="mb-6 rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
        <div className="mb-3 flex items-start justify-between gap-4">
          <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1A73E8] dark:bg-zinc-800 dark:text-blue-400">
            {task.category}
          </span>
          {/* Danger Score Badge */}
          <span className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${dangerInfo.colorClass}`}>
            <span className={`h-2 w-2 rounded-full ${dangerInfo.bgClass}`} />
            {getTranslation(currentLang, `danger${dangerInfo.score}`)}
          </span>
        </div>

        <h2 className="text-xl font-extrabold text-gray-900 dark:text-white leading-snug">
          {task.name}
        </h2>

        {/* Deadline specs */}
        <div className="mt-4 flex flex-col gap-2 border-t border-gray-100 pt-3 text-xs font-medium text-gray-500 dark:border-zinc-800 dark:text-zinc-400">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span>Deadline: <strong className="text-gray-800 dark:text-zinc-200">{formatDate(task.deadline)}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <span>Time Left: <strong className={hoursLeft <= 24 ? 'text-orange-500 animate-pulse' : 'text-gray-800 dark:text-zinc-200'}>
              {hoursLeft > 0 ? getTranslation(currentLang, 'hoursRemaining', { hours: String(hoursLeft) }) : 'Overdue'}
            </strong></span>
          </div>
        </div>
      </div>

      {/* Quick rescue/help triggers */}
      <div className="mb-6 grid grid-cols-2 gap-3">
        {/* Help Me Start */}
        <button
          onClick={handleHelpMeStart}
          disabled={loadingHelp || loadingRescue}
          id="detail-help-me-start-btn"
          className="flex flex-col items-center justify-center rounded-2xl border border-blue-200 bg-blue-50/50 p-4 text-center hover:bg-blue-50 transition dark:border-blue-900/30 dark:bg-blue-950/10 focus:outline-none"
        >
          <Lightbulb className="mb-2 h-6 w-6 text-blue-600 dark:text-blue-400 animate-bounce" />
          <span className="text-xs font-bold text-gray-800 dark:text-zinc-200">
            {getTranslation(currentLang, 'helpMeStartBtn')}
          </span>
          <span className="mt-1 text-[10px] text-gray-400">
            3 actions for the next 30m
          </span>
        </button>

        {/* Rescue Mode */}
        <button
          onClick={handleRescueMode}
          disabled={loadingHelp || loadingRescue || !isRescueEligible}
          id="detail-rescue-mode-btn"
          className={`flex flex-col items-center justify-center rounded-2xl border p-4 text-center transition focus:outline-none ${
            isRescueEligible
              ? 'border-red-200 bg-rose-50/50 hover:bg-rose-50 dark:border-red-900/30 dark:bg-rose-950/10 cursor-pointer'
              : 'border-gray-200 bg-gray-50 text-gray-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-600 cursor-not-allowed'
          }`}
          title={!isRescueEligible ? 'Rescue mode activates when deadline is <24 hours away!' : 'Emergency backup plan!'}
        >
          <Flame className={`mb-2 h-6 w-6 ${isRescueEligible ? 'text-rose-600 dark:text-rose-400 animate-pulse' : 'text-gray-300 dark:text-zinc-700'}`} />
          <span className={`text-xs font-bold ${isRescueEligible ? 'text-gray-800 dark:text-zinc-200' : 'text-gray-400 dark:text-zinc-600'}`}>
            {getTranslation(currentLang, 'rescueModeBtn')}
          </span>
          <span className="mt-1 text-[10px] text-gray-400 dark:text-zinc-500">
            {isRescueEligible ? 'Emergency triage plan' : 'Requires <24 hrs left'}
          </span>
        </button>
      </div>

      {/* Error banner */}
      {errorText && (
        <div className="mb-6 rounded-xl bg-amber-50 p-3.5 text-xs font-medium text-amber-800 dark:bg-amber-950/30 dark:text-amber-400">
          {errorText}
        </div>
      )}

      {/* Loading AI State */}
      {(loadingHelp || loadingRescue) && (
        <div className="mb-6 flex flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900 shadow-sm animate-pulse">
          <Sparkles className="mb-3 h-8 w-8 animate-spin text-[#1A73E8]" />
          <p className="text-sm font-semibold text-gray-800 dark:text-zinc-200">
            {getTranslation(currentLang, 'generatingPlan')}
          </p>
        </div>
      )}

      {/* Immediate Help actions (Gemini Cache) */}
      {task.helpMeStart && task.helpMeStart.length > 0 && !loadingHelp && (
        <div className="mb-6 rounded-2xl border border-blue-150 bg-blue-50/20 p-5 dark:border-blue-900/40 dark:bg-blue-950/5">
          <div className="mb-3 flex items-center gap-2 text-blue-800 dark:text-blue-300">
            <Lightbulb className="h-5 w-5 shrink-0" />
            <h3 className="text-sm font-bold uppercase tracking-wider">
              {getTranslation(currentLang, 'helpMeStartTitle')}
            </h3>
          </div>
          <ol className="space-y-3">
            {task.helpMeStart.map((act, index) => (
              <li key={index} className="flex gap-3 text-xs leading-relaxed text-gray-700 dark:text-zinc-300">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[11px] font-extrabold text-blue-700 dark:bg-blue-900 dark:text-blue-200">
                  {index + 1}
                </span>
                <span className="font-medium">{act}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Emergency Rescue Triage (Gemini Cache) */}
      {task.rescuePlan && !loadingRescue && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50/20 p-5 dark:border-rose-900/40 dark:bg-rose-950/5">
          <div className="mb-4 flex items-center gap-2 text-rose-800 dark:text-rose-400">
            <Flame className="h-5 w-5 shrink-0 animate-bounce" />
            <h3 className="text-sm font-extrabold uppercase tracking-wider">
              {getTranslation(currentLang, 'rescueModeTitle')}
            </h3>
          </div>
          <div className="space-y-4">
            {/* First Priority */}
            <div>
              <span className="mb-1 inline-block rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-extrabold text-rose-800 dark:bg-rose-900 dark:text-rose-200">
                {getTranslation(currentLang, 'rescueFirst')}
              </span>
              <p className="text-xs font-semibold leading-relaxed text-gray-800 dark:text-zinc-200">
                {task.rescuePlan.first}
              </p>
            </div>

            {/* Skip */}
            <div>
              <span className="mb-1 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                {getTranslation(currentLang, 'rescueSkip')}
              </span>
              <p className="text-xs font-medium leading-relaxed text-gray-700 dark:text-zinc-350">
                {task.rescuePlan.skip}
              </p>
            </div>

            {/* Communication/Delegate */}
            <div>
              <span className="mb-1 inline-block rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-extrabold text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                {getTranslation(currentLang, 'rescueDelegate')}
              </span>
              <p className="text-xs font-medium leading-relaxed text-gray-700 dark:text-zinc-350">
                {task.rescuePlan.delegateOrExtension}
              </p>
            </div>

            {/* Summary */}
            <div className="border-t border-rose-100 pt-3 dark:border-rose-900/20">
              <span className="text-[10px] font-extrabold text-rose-500 uppercase">
                {getTranslation(currentLang, 'rescueSummary')}
              </span>
              <p className="text-xs italic leading-relaxed text-gray-600 dark:text-zinc-400">
                "{task.rescuePlan.summary}"
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Daily Roadmap plan */}
      <div className="rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
        <h3 className="mb-4 text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <CheckSquare className="h-4 w-4 text-[#1A73E8]" />
          {getTranslation(currentLang, 'dailyPlanTitle')}
        </h3>

        <div className="space-y-4">
          {task.dailyPlan && task.dailyPlan.length > 0 ? (
            task.dailyPlan.map((act) => (
              <button
                key={act.id}
                onClick={() => handleToggleAction(act.id)}
                className="flex w-full items-start gap-3 rounded-xl border border-transparent p-2 text-left transition hover:bg-gray-50 hover:border-gray-100 dark:hover:bg-zinc-850 dark:hover:border-zinc-800"
                id={`plan-item-btn-${act.id}`}
              >
                <span className="mt-0.5 shrink-0 text-[#1A73E8] transition">
                  {act.done ? (
                    <CheckSquare className="h-5 w-5 text-emerald-500 fill-emerald-50 dark:fill-emerald-950/20" />
                  ) : (
                    <Square className="h-5 w-5 text-gray-400 dark:text-zinc-600" />
                  )}
                </span>
                <div className="flex-1">
                  <span className="block text-[11px] font-extrabold tracking-wider text-gray-400 uppercase dark:text-zinc-500">
                    {act.day}
                  </span>
                  <p className={`text-xs font-semibold leading-relaxed ${act.done ? 'line-through text-gray-400 dark:text-zinc-500' : 'text-gray-800 dark:text-zinc-200'}`}>
                    {act.action}
                  </p>
                </div>
              </button>
            ))
          ) : (
            <p className="text-center text-xs text-gray-400 py-4">
              AI plan is currently empty. Re-generate in the Add Task window.
            </p>
          )}
        </div>
      </div>

      {/* Reminders & Alerts section */}
      <div className="mt-6 rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm" id="reminders-card">
        <h3 className="mb-4 text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Bell className="h-4 w-4 text-[#1A73E8]" />
          {getTranslation(currentLang, 'remindersTitle')}
        </h3>

        {/* Success / Error notification */}
        {reminderSuccessText && (
          <div className="mb-3 rounded-lg bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400">
            {reminderSuccessText}
          </div>
        )}

        {/* Create Reminder Form */}
        <form onSubmit={handleAddReminder} className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-zinc-500 mb-1.5">
                {getTranslation(currentLang, 'reminderTypeLabel')}
              </label>
              <select
                value={reminderType}
                onChange={(e) => setReminderType(e.target.value as any)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 p-2.5 text-xs font-bold text-gray-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
                id="reminder-type-select"
              >
                <option value="deadline">{getTranslation(currentLang, 'reminderDeadline')}</option>
                {task.dailyPlan && task.dailyPlan.length > 0 && (
                  <option value="microAction">{getTranslation(currentLang, 'reminderMicroAction')}</option>
                )}
              </select>
            </div>

            {reminderType === 'microAction' && task.dailyPlan && task.dailyPlan.length > 0 && (
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-zinc-500 mb-1.5">
                  Choose Plan Step
                </label>
                <select
                  value={selectedActionId}
                  onChange={(e) => setSelectedActionId(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 p-2.5 text-xs font-bold text-gray-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
                  id="reminder-step-select"
                >
                  <option value="">-- Select step --</option>
                  {task.dailyPlan.map(act => (
                    <option key={act.id} value={act.id}>{act.day}: {act.action.substring(0, 30)}...</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-zinc-500 mb-1.5">
              {getTranslation(currentLang, 'reminderTimeLabel')}
            </label>
            <input
              type="datetime-local"
              required
              value={remindAt}
              onChange={(e) => setRemindAt(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 p-2.5 text-xs font-bold text-gray-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-[#1A73E8]"
              id="reminder-time-input"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#1A73E8] py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-blue-600 transition active:scale-95 flex items-center justify-center gap-1.5"
            id="add-reminder-submit-btn"
          >
            <Bell className="h-4 w-4" />
            <span>{getTranslation(currentLang, 'addReminderBtn')}</span>
          </button>
        </form>

        {/* Existing active/triggered reminders */}
        {task.reminders && task.reminders.length > 0 && (
          <div className="mt-5 border-t border-gray-100 pt-4 dark:border-zinc-800/60">
            <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-zinc-500 mb-3">
              Active Alerts ({task.reminders.length})
            </h4>
            <div className="space-y-2.5">
              {task.reminders.map((rem) => (
                <div
                  key={rem.id}
                  className="flex items-center justify-between rounded-xl bg-gray-50/50 border border-gray-100 p-3 dark:bg-zinc-950 dark:border-zinc-900"
                  id={`reminder-item-${rem.id}`}
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`rounded-full px-1.5 py-0.5 text-[8px] font-extrabold uppercase ${
                        rem.type === 'deadline' 
                          ? 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400' 
                          : 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400'
                      }`}>
                        {rem.type === 'deadline' ? 'Deadline' : 'Step'}
                      </span>
                      {rem.triggered && (
                        <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[8px] font-extrabold text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 uppercase">
                          Triggered
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs font-semibold text-gray-700 dark:text-zinc-300 font-sans">
                      {rem.targetName}
                    </p>
                    <p className="text-[10px] text-gray-400 font-medium">
                      At: {formatDate(rem.remindAt)}
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteReminder(rem.id)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-500 transition dark:hover:bg-zinc-850"
                    id={`delete-reminder-btn-${rem.id}`}
                    title="Delete Reminder"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
