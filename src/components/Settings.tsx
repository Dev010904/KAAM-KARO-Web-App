import React, { useState } from 'react';
import { LogOut, Trash2, Shield, User as UserIcon, LogIn, ChevronLeft } from 'lucide-react';
import { LANGUAGES, getTranslation, Language } from '../types';

interface SettingsProps {
  currentLang: string;
  setCurrentLang: (lang: string) => void;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
  user: any;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onClearAllTasks: () => void;
  onShowOnboarding: () => void;
  onBack: () => void;
}

export default function Settings({
  currentLang,
  setCurrentLang,
  isDark,
  setIsDark,
  user,
  onGoogleSignIn,
  onSignOut,
  onClearAllTasks,
  onShowOnboarding,
  onBack
}: SettingsProps) {
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleClear = () => {
    onClearAllTasks();
    setShowClearConfirm(false);
  };

  return (
    <div className="mx-auto max-w-lg p-4 pb-24" id="settings-screen">
      {/* Back Header */}
      <div className="mb-6 flex items-center gap-3">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-700 transition hover:bg-gray-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800 focus:outline-none"
          id="settings-back-btn"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          {getTranslation(currentLang, 'settingsTitle')}
        </h1>
      </div>

      {/* User Profile Section */}
      <div className="mb-6 rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
        <h2 className="mb-4 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
          User Account
        </h2>
        {user && !user.isAnonymous ? (
          <div className="flex items-center gap-4">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Google Account'}
                referrerPolicy="no-referrer"
                className="h-14 w-14 rounded-full border border-gray-200 dark:border-zinc-700"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-zinc-800 dark:text-blue-400">
                <UserIcon className="h-7 w-7" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 dark:text-white truncate">
                {user.displayName}
              </p>
              <p className="text-xs text-gray-500 dark:text-zinc-400 truncate">
                {user.email}
              </p>
              <span className="mt-1 inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-950/30 dark:text-blue-300">
                <Shield className="h-3 w-3" /> Synced via Google
              </span>
            </div>
            <button
              onClick={onSignOut}
              id="settings-signout-btn"
              className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
              title="Sign Out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500 dark:bg-zinc-800 dark:text-zinc-400">
                <UserIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold text-gray-800 dark:text-white">
                  {getTranslation(currentLang, 'guestUser')}
                </p>
                <p className="text-xs text-gray-500 dark:text-zinc-400">
                  Data stored locally and in temp cloud
                </p>
              </div>
            </div>

            <button
              onClick={onGoogleSignIn}
              id="settings-signin-btn"
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#1A73E8] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-600 focus:outline-none"
            >
              <LogIn className="h-4 w-4" />
              {getTranslation(currentLang, 'signinBtn')}
            </button>
            <p className="mt-2 text-center text-[11px] text-gray-500 dark:text-zinc-400">
              Google sign-in links and migrates your tasks seamlessly!
            </p>
          </div>
        )}
      </div>

      {/* Language Selector Section */}
      <div className="mb-6 rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
        <label htmlFor="language-select" className="block mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
          {getTranslation(currentLang, 'languageLabel')}
        </label>
        <style>{`
          .dark #language-select option {
            background-color: #09090b !important;
            color: #ffffff !important;
          }
          #language-select option {
            background-color: #ffffff !important;
            color: #1f2937 !important;
          }
        `}</style>
        <select
          id="language-select"
          value={currentLang}
          onChange={(e) => setCurrentLang(e.target.value)}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-800 outline-none transition focus:border-[#1A73E8] focus:bg-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-white dark:focus:border-blue-500 [&_option]:bg-white [&_option]:text-gray-800 dark:[&_option]:bg-zinc-950 dark:[&_option]:text-white"
        >
          {LANGUAGES.map((lang: Language) => (
            <option key={lang.code} value={lang.code} className="bg-white text-gray-800 dark:bg-zinc-950 dark:text-white">
              {lang.nativeName} ({lang.name})
            </option>
          ))}
        </select>
      </div>

      {/* Theme Selection */}
      <div className="mb-6 rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
        <h2 className="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
          Appearance
        </h2>
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">
            {getTranslation(currentLang, 'darkModeLabel')}
          </span>
          <button
            onClick={() => setIsDark(!isDark)}
            id="settings-theme-toggle"
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {isDark ? getTranslation(currentLang, 'themeDark') : getTranslation(currentLang, 'themeLight')}
          </button>
        </div>
      </div>

      {/* Preferences & Alerts */}
      <div className="mb-6 rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm" id="preferences-card">
        <h2 className="mb-3 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
          Preferences & Alerts
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700 dark:text-zinc-300">
              Onboarding Tour
            </span>
            <button
              onClick={onShowOnboarding}
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
              id="settings-replay-onboarding-btn"
            >
              Replay Guide
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-gray-100 pt-3 dark:border-zinc-800/60">
            <div>
              <span className="block text-sm font-medium text-gray-700 dark:text-zinc-300">
                System Notifications
              </span>
              <span className="text-[10px] font-medium text-gray-400">
                Status: {('Notification' in window) ? Notification.permission : 'Not Supported'}
              </span>
            </div>
            {('Notification' in window) && Notification.permission !== 'granted' && (
              <button
                onClick={async () => {
                  const perm = await Notification.requestPermission();
                  alert(`Notification permission is now: ${perm}`);
                }}
                className="rounded-xl bg-blue-50 px-4 py-2 text-xs font-bold text-[#1A73E8] hover:bg-blue-100 transition dark:bg-blue-950/20 dark:text-blue-400"
                id="settings-request-notifications-btn"
              >
                Enable
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Data Operations */}
      <div className="rounded-2xl border border-gray-150 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
        <h2 className="mb-3 text-xs font-semibold tracking-wider text-rose-500 uppercase">
          Danger Zone
        </h2>
        {!showClearConfirm ? (
          <button
            onClick={() => setShowClearConfirm(true)}
            id="settings-clear-all-btn"
            className="flex items-center gap-2 text-sm font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400"
          >
            <Trash2 className="h-4 w-4" />
            {getTranslation(currentLang, 'clearAllTasksBtn')}
          </button>
        ) : (
          <div className="rounded-xl bg-rose-50 p-4 dark:bg-rose-950/20">
            <p className="text-xs font-medium text-rose-800 dark:text-rose-300 mb-3">
              {getTranslation(currentLang, 'clearConfirm')}
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleClear}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
                id="confirm-clear-btn"
              >
                Yes, Clear Everything
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                id="cancel-clear-btn"
              >
                {getTranslation(currentLang, 'cancelBtn')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
