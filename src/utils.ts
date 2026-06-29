import { DeadlineDanger, LANGUAGES, Task } from './types';

// Detect and match browser language with 22 Indian languages
export function detectBrowserLanguage(): string {
  const navLang = navigator.language.toLowerCase();
  
  const matched = LANGUAGES.find((lang) => {
    // Check if the code (e.g. 'hi') is a prefix or exact match of navigator.language (e.g. 'hi-IN')
    return navLang === lang.code || navLang.startsWith(lang.code + '-');
  });

  return matched ? matched.code : 'en';
}

// Calculate Deadline Danger Score
// Calculate daily:
// - Safe (>7 days)
// - AtRisk (3-7 days)
// - Critical (0-3 days)
// - Overdue (<0 days)
export function calculateDangerScore(deadlineStr: string): { score: DeadlineDanger; colorClass: string; textClass: string; bgClass: string; borderClass: string } {
  const now = new Date();
  const deadline = new Date(deadlineStr);
  
  // Difference in milliseconds
  const diffTime = deadline.getTime() - now.getTime();
  // Convert to days
  const diffDays = diffTime / (1000 * 60 * 60 * 24);

  if (diffTime < 0) {
    return {
      score: 'Overdue',
      colorClass: 'danger-overdue border text-rose-600 bg-rose-50 border-rose-200 dark:bg-rose-950/30 dark:border-rose-900/40 dark:text-rose-400',
      textClass: 'text-rose-600 dark:text-rose-400',
      bgClass: 'bg-rose-500',
      borderClass: 'border-rose-300 dark:border-rose-800'
    };
  } else if (diffDays <= 3) {
    return {
      score: 'Critical',
      colorClass: 'danger-critical border text-orange-600 bg-orange-50 border-orange-200 dark:bg-orange-950/30 dark:border-orange-900/40 dark:text-orange-400',
      textClass: 'text-orange-600 dark:text-orange-400',
      bgClass: 'bg-orange-500',
      borderClass: 'border-orange-300 dark:border-orange-800'
    };
  } else if (diffDays <= 7) {
    return {
      score: 'AtRisk',
      colorClass: 'danger-risk border text-amber-600 bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-900/40 dark:text-amber-400',
      textClass: 'text-amber-600 dark:text-amber-400',
      bgClass: 'bg-amber-500',
      borderClass: 'border-amber-300 dark:border-amber-800'
    };
  } else {
    return {
      score: 'Safe',
      colorClass: 'danger-safe border text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900/40 dark:text-emerald-400',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      bgClass: 'bg-emerald-500',
      borderClass: 'border-emerald-300 dark:border-emerald-800'
    };
  }
}

// Calculate hours left for Rescue Mode
export function calculateHoursLeft(deadlineStr: string): number {
  const now = new Date();
  const deadline = new Date(deadlineStr);
  const diffTime = deadline.getTime() - now.getTime();
  const diffHours = diffTime / (1000 * 60 * 60);
  return diffHours > 0 ? Math.ceil(diffHours) : 0;
}

// Format Date nicely
export function formatDate(dateStr: string, locale: string = 'en-IN'): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch (e) {
    return dateStr;
  }
}
