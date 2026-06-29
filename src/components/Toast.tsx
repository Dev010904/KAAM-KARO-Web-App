import React, { useEffect } from 'react';
import { X, Languages } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ToastProps {
  message: string;
  show: boolean;
  onClose: () => void;
  onAction?: () => void;
  actionText?: string;
}

export default function Toast({
  message,
  show,
  onClose,
  onAction,
  actionText
}: ToastProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose();
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          className="fixed bottom-6 left-4 right-4 z-50 mx-auto max-w-sm rounded-xl border border-gray-200 bg-white p-4 shadow-xl dark:border-zinc-800 dark:bg-zinc-800"
          id="lang-detection-toast"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1A73E8] dark:bg-zinc-700/50 dark:text-blue-400">
              <Languages className="h-5 w-5" />
            </div>
            
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800 dark:text-zinc-150">
                {message}
              </p>
              
              {onAction && actionText && (
                <button
                  onClick={onAction}
                  className="mt-2 text-xs font-semibold text-[#1A73E8] hover:underline dark:text-blue-400"
                >
                  {actionText}
                </button>
              )}
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-200"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
