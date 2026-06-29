import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Flame, LogIn, CheckCircle, ChevronRight, ChevronLeft, X, ShieldAlert, Zap } from 'lucide-react';
import { getTranslation } from '../types';

interface OnboardingProps {
  currentLang: string;
  onClose: () => void;
  onGoogleSignIn: () => void;
  user: any;
}

export default function Onboarding({ currentLang, onClose, onGoogleSignIn, user }: OnboardingProps) {
  const [step, setStep] = useState(0);

  const totalSteps = 3;

  const handleNext = () => {
    if (step < totalSteps - 1) {
      setStep((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep((prev) => prev - 1);
    }
  };

  // Onboarding content definitions
  const steps = [
    {
      title: currentLang === 'hi' ? 'डेडलाइन्स को हराएं, शांति से काम करें!' : 'Banish Deadline Anxiety',
      subtitle: currentLang === 'hi' 
        ? 'KAAM KARO आपका अपना एआई-संचालित साथी है जो भारी और कठिन समय-सीमाओं को आसान, दैनिक कदमों में बदल देता है।' 
        : 'KAAM KARO is your AI-powered companion designed to turn overwhelming timelines and academic stress into actionable daily victories.',
      bgGradient: 'from-[#1A73E8] to-[#8ab4f8]',
      icon: <Zap className="h-12 w-12 text-white" />,
      highlight: currentLang === 'hi' ? '• तनाव मुक्त रहें\n• योजनाबद्ध तरीके से काम करें\n• समय पर पूरा करें' : '• Action-Oriented\n• Tailored roadmaps\n• Multilingual Support'
    },
    {
      title: currentLang === 'hi' ? 'एआई टास्क ब्रेकडाउन और रेस्क्यू मोड' : 'AI Breakdown & Rescue Mode',
      subtitle: currentLang === 'hi'
        ? 'हम आपके असाइनमेंट या कार्यों को दैनिक सरल चरणों में विभाजित करते हैं। जब समय कम हो, तो "रेस्क्यू मोड" चालू करें और महत्वपूर्ण कार्यों पर ध्यान केंद्रित करें।'
        : 'Our Gemini AI engine breaks your custom tasks into a daily roadmap. When you are in a crunch (<24 hours remaining), activate Rescue Mode to get a triage list of critical actions, ruthless skips, and direct communication messages.',
      bgGradient: 'from-amber-500 to-rose-500',
      icon: <Flame className="h-12 w-12 text-white animate-pulse" />,
      highlight: currentLang === 'hi' ? '• ३० मिनट का क्विक स्टार्ट\n• २४ घंटे का क्राइसिस प्लान\n• महत्वपूर्ण बातों पर विशेष ध्यान' : '• 3 Immediate starter actions\n• Emergency triage plan\n• Intelligent priority sorting'
    },
    {
      title: currentLang === 'hi' ? 'क्लाउड सिंक और सुरक्षित अकाउंट' : 'Cloud Sync & Secure Account',
      subtitle: currentLang === 'hi'
        ? 'Google के साथ सुरक्षित रूप से साइन इन करें ताकि आपके कार्य और सेटिंग्स हमेशा सहेजे रहें, भले ही आप डिवाइस बदलें।'
        : 'Sign in with Google to sync your tasks instantly. Keep your customized companion roadmaps safe and access them across all your devices seamlessly.',
      bgGradient: 'from-emerald-500 to-teal-600',
      icon: <LogIn className="h-12 w-12 text-white" />,
      highlight: currentLang === 'hi' ? '• वन-क्लिक लॉगिन\n• ऑटो-सेव प्रोग्रेस\n• मल्टी-डिवाइस एक्सेस' : '• Instant migration\n• Real-time backups\n• Cross-device capability'
    }
  ];

  const currentStepData = steps[step];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-4 backdrop-blur-sm dark:bg-black/70" id="onboarding-modal-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800"
        id="onboarding-modal-content"
      >
        {/* Top bar with Skip option */}
        <div className="flex items-center justify-between px-6 pt-5">
          {/* Progress indicators dots */}
          <div className="flex gap-1.5">
            {steps.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === step ? 'w-6 bg-[#1A73E8]' : 'w-1.5 bg-gray-250 dark:bg-zinc-700'
                }`}
              />
            ))}
          </div>

          <button
            onClick={onClose}
            className="group flex items-center gap-1 rounded-xl bg-gray-50 px-3 py-1.5 text-xs font-extrabold text-gray-500 transition hover:bg-gray-100 hover:text-gray-800 dark:bg-zinc-850 dark:text-zinc-400 dark:hover:bg-zinc-800"
            id="onboarding-skip-btn"
          >
            <span>{getTranslation(currentLang, 'onboardingSkip')}</span>
            <X className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" />
          </button>
        </div>

        {/* Step Body */}
        <div className="p-6">
          <div className="flex flex-col items-center text-center">
            {/* Main Animated Icon Container */}
            <div className={`mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-tr ${currentStepData.bgGradient} shadow-md`}>
              {currentStepData.icon}
            </div>

            {/* Step Title */}
            <h2 className="text-xl font-black tracking-tight text-gray-800 dark:text-zinc-100 leading-snug">
              {currentStepData.title}
            </h2>

            {/* Step Subtitle */}
            <p className="mt-3 text-xs font-medium leading-relaxed text-gray-500 dark:text-zinc-400 px-2">
              {currentStepData.subtitle}
            </p>

            {/* Dynamic Highlight Box */}
            <div className="mt-5 w-full rounded-2xl bg-gray-50 p-4 text-left dark:bg-zinc-950 border border-gray-100/50 dark:border-zinc-900">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-zinc-500 mb-2">
                {currentLang === 'hi' ? 'विशेषताएं और लाभ' : 'Key Advantages'}
              </p>
              <div className="whitespace-pre-line text-xs font-bold text-gray-700 dark:text-zinc-350 leading-relaxed">
                {currentStepData.highlight}
              </div>
            </div>

            {/* Conditional Sign-in Option on last step */}
            {step === 2 && !user?.displayName && (
              <div className="mt-5 w-full">
                <button
                  onClick={onGoogleSignIn}
                  id="onboarding-google-signin"
                  className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-white border border-gray-200 py-3 text-xs font-extrabold text-gray-700 shadow-sm hover:bg-gray-50 transition dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-850"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="h-4 w-4" />
                  <span>{getTranslation(currentLang, 'signinBtn')}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Actions Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/50 px-6 py-4 dark:border-zinc-800/60 dark:bg-zinc-900/50">
          <button
            onClick={handleBack}
            disabled={step === 0}
            className={`flex items-center gap-1.5 text-xs font-extrabold transition-all duration-150 ${
              step === 0 
                ? 'text-gray-300 dark:text-zinc-700 cursor-not-allowed' 
                : 'text-gray-600 hover:text-gray-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
            id="onboarding-back-nav-btn"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{getTranslation(currentLang, 'onboardingBack')}</span>
          </button>

          <button
            onClick={handleNext}
            className="flex items-center gap-1.5 rounded-xl bg-[#1A73E8] px-5 py-2.5 text-xs font-black text-white shadow-sm hover:bg-blue-600 transition active:scale-95"
            id="onboarding-next-nav-btn"
          >
            <span>{step === totalSteps - 1 ? getTranslation(currentLang, 'onboardingFinish') : getTranslation(currentLang, 'onboardingNext')}</span>
            {step < totalSteps - 1 && <ChevronRight className="h-4 w-4" />}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
