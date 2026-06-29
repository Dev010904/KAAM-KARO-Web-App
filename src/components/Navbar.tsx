import React from 'react';
import { Sun, Moon, Settings as SettingsIcon, User as UserIcon } from 'lucide-react';
import { getTranslation } from '../types';

interface NavbarProps {
  currentLang: string;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
  user: any;
  onNavigate: (screen: 'dashboard' | 'addTask' | 'taskDetail' | 'settings' | 'history') => void;
}

export default function Navbar({
  currentLang,
  isDark,
  setIsDark,
  user,
  onNavigate
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95">
      <div className="mx-auto flex h-16 max-w-lg items-center justify-between px-4">
        {/* Profile icon at top-left */}
        <button
          onClick={() => onNavigate('settings')}
          id="nav-profile-btn"
          className="flex items-center gap-2 rounded-full p-1.5 transition-colors hover:bg-gray-100 dark:hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#1A73E8]"
          title={user?.isAnonymous ? 'Guest User' : user?.displayName || 'User Profile'}
        >
          {user && !user.isAnonymous && user.photoURL ? (
            <img
              src={user.photoURL}
              alt="Profile"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-full border border-gray-300 dark:border-zinc-700"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400">
              <UserIcon className="h-5 w-5" />
            </div>
          )}
        </button>

        {/* Title logo center */}
        <button
          onClick={() => onNavigate('dashboard')}
          id="nav-logo-btn"
          className="flex flex-col items-center justify-center text-center focus:outline-none"
        >
          <span className="font-sans text-xl font-black tracking-wider text-[#1A73E8]">
            {getTranslation(currentLang, 'appName')}
          </span>
          <span className="font-mono text-[9px] tracking-widest text-gray-500 uppercase dark:text-zinc-400">
            {getTranslation(currentLang, 'tagline')}
          </span>
        </button>

        {/* Action icons right */}
        <div className="flex items-center gap-1">
          {/* Light/Dark mode toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            id="nav-theme-toggle"
            className="rounded-full p-2 text-gray-600 hover:bg-gray-100 dark:text-zinc-300 dark:hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#1A73E8]"
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* Settings gear */}
          <button
            onClick={() => onNavigate('settings')}
            id="nav-settings-btn"
            className="rounded-full p-2 text-gray-600 hover:bg-gray-100 dark:text-zinc-300 dark:hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#1A73E8]"
            aria-label="Settings"
          >
            <SettingsIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
