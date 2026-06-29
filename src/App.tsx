import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
  writeBatch,
  getDocs
} from 'firebase/firestore';
import { auth, db, ensureAnonymousUser, signInWithGoogleAndMigrate, logOut } from './firebase';
import { Task, LANGUAGES, getTranslation, TaskCategory } from './types';
import { detectBrowserLanguage, calculateHoursLeft } from './utils';
import { LayoutDashboard, PlusCircle, Settings as SettingsIcon, Sparkles, Flame, User as UserIcon, ChevronRight, History } from 'lucide-react';

// Component Imports
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import Dashboard from './components/Dashboard';
import AddTask from './components/AddTask';
import TaskDetail from './components/TaskDetail';
import Settings from './components/Settings';
import TaskHistory from './components/TaskHistory';
import Onboarding from './components/Onboarding';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Derivation: Rescue Mode active if there is at least one pending task with <24 hours remaining
  const hasRescueTask = tasks.some(t => {
    if (t.status !== 'pending') return false;
    const hoursLeft = calculateHoursLeft(t.deadline);
    return hoursLeft > 0 && hoursLeft <= 24;
  });

  // Screen selection routing
  const [activeScreen, setActiveScreen] = useState<'dashboard' | 'addTask' | 'taskDetail' | 'settings' | 'history'>('dashboard');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Language & Theme states
  const [currentLang, setCurrentLang] = useState<string>('en');
  const [isDark, setIsDark] = useState<boolean>(false);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('');

  // 1. Authenticate user on load and listen to auth state changes
  useEffect(() => {
    let activeUserUnsubscribe: (() => void) | null = null;
    let isInitialAuthCheck = true;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      if (activeUserUnsubscribe) {
        activeUserUnsubscribe();
        activeUserUnsubscribe = null;
      }

      if (currentUser) {
        setUser(currentUser);
        // Once authenticated, sync user custom language settings if saved in their Firestore doc
        const userDocRef = doc(db, 'users', currentUser.uid);
        activeUserUnsubscribe = onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) {
            const userData = docSnap.data();
            if (userData.language) {
              setCurrentLang(userData.language);
            }
          }
        });
      } else {
        // If there's no active authenticated user, try to establish guest auth (anonymously)
        if (isInitialAuthCheck) {
          isInitialAuthCheck = false;
          try {
            const anonUser = await ensureAnonymousUser();
            setUser(anonUser);
          } catch (error) {
            console.log('Guest auth setup resolved (local-guest fallback active).');
            // Fallback to local guest user if anonymous auth is restricted
            setUser({
              uid: 'local-guest',
              isAnonymous: true,
              email: null,
              displayName: 'Local Guest'
            } as any);
          }
        } else {
          // If we logged out and there is no active user, try to establish guest auth
          try {
            const anonUser = await ensureAnonymousUser();
            setUser(anonUser);
          } catch (error) {
            console.log('Post-logout guest auth setup resolved (local-guest fallback active).');
            setUser({
              uid: 'local-guest',
              isAnonymous: true,
              email: null,
              displayName: 'Local Guest'
            } as any);
          }
        }
      }
    });

    return () => {
      unsubscribeAuth();
      if (activeUserUnsubscribe) {
        activeUserUnsubscribe();
      }
    };
  }, []);

  // 3. Sync and Listen to user's Tasks in real-time
  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    if (user.uid === 'local-guest') {
      // Load tasks from localStorage for local guest
      setLoading(true);
      try {
        const localTasksStr = localStorage.getItem('kaam_karo_local_tasks');
        const localTasks = localTasksStr ? (JSON.parse(localTasksStr) as Task[]) : [];
        localTasks.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
        setTasks(localTasks);
      } catch (err) {
        console.error('Error loading tasks from localStorage:', err);
      }
      setLoading(false);
      return;
    }

    // Otherwise, load tasks from Firestore
    setLoading(true);
    const tasksRef = collection(db, 'tasks');
    const q = query(tasksRef, where('userId', '==', user.uid));

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const fetchedTasks: Task[] = [];
        querySnapshot.forEach((doc) => {
          fetchedTasks.push({ id: doc.id, ...doc.data() } as Task);
        });
        
        // Sort tasks by deadline date ascending so most urgent are first
        fetchedTasks.sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());
        setTasks(fetchedTasks);
        setLoading(false);
      },
      (error) => {
        console.error('Error listening to tasks:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // 3b. Check onboarding on mount
  useEffect(() => {
    const onboarded = localStorage.getItem('kaam_karo_onboarded');
    if (!onboarded) {
      setShowOnboarding(true);
    }
  }, []);

  // 3c. Background reminder checker
  useEffect(() => {
    const checkReminders = async () => {
      if (tasks.length === 0) return;

      const now = new Date();
      for (const t of tasks) {
        if (!t.reminders || t.reminders.length === 0) continue;

        let taskUpdated = false;
        const updatedReminders = t.reminders.map((rem) => {
          const remindTime = new Date(rem.remindAt);
          if (remindTime <= now && !rem.triggered) {
            // Trigger browser notification
            if ('Notification' in window) {
              if (Notification.permission === 'granted') {
                const title = currentLang === 'hi' ? 'काम करो रिमाइंडर! 🚨' : 'KAAM KARO Alert! 🚨';
                new Notification(title, {
                  body: rem.message,
                  icon: '/assets/favicon.ico'
                });
              }
            }
            taskUpdated = true;
            return { ...rem, triggered: true };
          }
          return rem;
        });

        if (taskUpdated) {
          try {
            if (user && user.uid === 'local-guest') {
              const updatedTasks = tasks.map(item => item.id === t.id ? { ...item, reminders: updatedReminders } : item);
              setTasks(updatedTasks);
              localStorage.setItem('kaam_karo_local_tasks', JSON.stringify(updatedTasks));
            } else {
              await setDoc(doc(db, 'tasks', t.id), {
                ...t,
                reminders: updatedReminders
              });
            }
          } catch (e) {
            console.error('Failed to update triggered reminder:', e);
          }
        }
      }
    };

    const interval = setInterval(checkReminders, 12000);
    return () => clearInterval(interval);
  }, [tasks, currentLang, user]);

  // 4. Handle Language auto-detection on first visit
  useEffect(() => {
    const savedLang = localStorage.getItem('kaam_karo_lang');
    if (savedLang) {
      setCurrentLang(savedLang);
    } else {
      // Auto-detect browser/device language
      const detected = detectBrowserLanguage();
      setCurrentLang(detected);
      localStorage.setItem('kaam_karo_lang', detected);

      const matchedLang = LANGUAGES.find((l) => l.code === detected);
      const langName = matchedLang ? matchedLang.name : 'English';
      
      // Setup friendly toast message
      setToastMessage(getTranslation(detected, 'anonymousToast', { lang: langName }));
      setShowToast(true);
    }
  }, []);

  // Sync language selection back to local/cloud storage
  const handleSetCurrentLang = async (lang: string) => {
    setCurrentLang(lang);
    localStorage.setItem('kaam_karo_lang', lang);

    if (user && user.uid !== 'local-guest') {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        await setDoc(userDocRef, { language: lang }, { merge: true });
      } catch (err) {
        console.error('Failed to sync language to Firestore:', err);
      }
    }
  };

  // 5. Dark Mode class toggling
  useEffect(() => {
    const savedTheme = localStorage.getItem('kaam_karo_theme');
    if (savedTheme === 'dark') {
      setIsDark(true);
    } else if (savedTheme === 'light') {
      setIsDark(false);
    } else {
      // Default light theme
      setIsDark(false);
    }
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('kaam_karo_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('kaam_karo_theme', 'light');
    }
  }, [isDark]);

  // 6. Google Sign-In trigger with task migration
  const handleGoogleSignIn = async () => {
    try {
      const googleUser = await signInWithGoogleAndMigrate();
      // If user had a chosen language, sync it to Google account settings too
      const userDocRef = doc(db, 'users', googleUser.uid);
      await setDoc(userDocRef, { language: currentLang }, { merge: true });

      // Migrate tasks from localStorage if they exist
      const localTasksStr = localStorage.getItem('kaam_karo_local_tasks');
      if (localTasksStr) {
        try {
          const localTasks = JSON.parse(localTasksStr) as Task[];
          if (localTasks.length > 0) {
            const batch = writeBatch(db);
            localTasks.forEach((task) => {
              const newTaskRef = doc(db, 'tasks', task.id);
              batch.set(newTaskRef, {
                ...task,
                userId: googleUser.uid
              });
            });
            await batch.commit();
            localStorage.removeItem('kaam_karo_local_tasks');
            console.log(`Successfully migrated ${localTasks.length} local-guest tasks to Google User ${googleUser.uid}`);
          }
        } catch (migrationErr) {
          console.error('Failed to migrate local-guest tasks:', migrationErr);
        }
      }
      
      setToastMessage(`Welcome ${googleUser.displayName || 'to KAAM KARO'}! Your tasks are synced.`);
      setShowToast(true);
    } catch (error: any) {
      console.error('Google Sign In failed:', error);
      alert('Google Sign-In failed or was blocked by third-party cookie filters. Try opening the preview in a new tab!');
    }
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      // Try to create a fresh anonymous guest user on log out, or fallback to local-guest
      try {
        const freshAnon = await ensureAnonymousUser();
        setUser(freshAnon);
      } catch (e) {
        setUser({
          uid: 'local-guest',
          isAnonymous: true,
          email: null,
          displayName: 'Local Guest'
        } as any);
      }
      setActiveScreen('dashboard');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  // 7. Core CRUD triggers using Firebase Client SDK
  const handleAddTask = async (taskData: {
    name: string;
    deadline: string;
    category: TaskCategory;
    estimatedHours: number;
    dailyPlan: any[];
  }) => {
    if (!user) return;

    const taskId = `task-${Date.now()}`;
    const newTask: Task = {
      id: taskId,
      userId: user.uid,
      name: taskData.name,
      deadline: taskData.deadline,
      category: taskData.category,
      estimatedHours: taskData.estimatedHours,
      status: 'pending',
      dailyPlan: taskData.dailyPlan,
      createdAt: new Date().toISOString()
    };

    if (user.uid === 'local-guest') {
      const updatedTasks = [...tasks, newTask];
      setTasks(updatedTasks);
      localStorage.setItem('kaam_karo_local_tasks', JSON.stringify(updatedTasks));
      return;
    }

    try {
      await setDoc(doc(db, 'tasks', taskId), newTask);
    } catch (err) {
      console.error('Failed to write task to Firestore:', err);
    }
  };

  const handleUpdateTask = async (updatedTask: Task) => {
    const taskCopy = { ...updatedTask };
    if (taskCopy.status === 'completed' && !taskCopy.completedAt) {
      taskCopy.completedAt = new Date().toISOString();
    } else if (taskCopy.status !== 'completed' && taskCopy.completedAt) {
      // If reverted to pending, remove completedAt
      delete taskCopy.completedAt;
    }

    if (user && user.uid === 'local-guest') {
      const updatedTasks = tasks.map(t => t.id === taskCopy.id ? taskCopy : t);
      setTasks(updatedTasks);
      localStorage.setItem('kaam_karo_local_tasks', JSON.stringify(updatedTasks));
      if (selectedTask?.id === taskCopy.id) {
        setSelectedTask(taskCopy);
      }
      return;
    }

    try {
      await setDoc(doc(db, 'tasks', taskCopy.id), taskCopy);
      
      // Keep selectedTask reference fresh
      if (selectedTask?.id === taskCopy.id) {
        setSelectedTask(taskCopy);
      }
    } catch (err) {
      console.error('Failed to update task:', err);
    }
  };

  const handleClearAllTasks = async () => {
    if (!user) return;

    if (user.uid === 'local-guest') {
      setTasks([]);
      localStorage.removeItem('kaam_karo_local_tasks');
      setActiveScreen('dashboard');
      return;
    }

    try {
      const tasksRef = collection(db, 'tasks');
      const q = query(tasksRef, where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);

      const batch = writeBatch(db);
      querySnapshot.forEach((d) => {
        batch.delete(doc(db, 'tasks', d.id));
      });
      await batch.commit();

      setTasks([]);
      setActiveScreen('dashboard');
    } catch (err) {
      console.error('Failed to clear tasks:', err);
    }
  };

  // Navigation router helper
  const renderScreen = () => {
    if (loading) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-t-[#1A73E8] border-gray-100"></div>
          <p className="mt-4 text-xs font-semibold text-gray-400">Loading your companion workspace...</p>
        </div>
      );
    }

    switch (activeScreen) {
      case 'dashboard':
        return (
          <Dashboard
            currentLang={currentLang}
            tasks={tasks}
            user={user}
            onGoogleSignIn={handleGoogleSignIn}
            onSelectTask={(task) => {
              setSelectedTask(task);
              setActiveScreen('taskDetail');
            }}
            onNavigateToAddTask={() => setActiveScreen('addTask')}
            onNavigateToHistory={() => setActiveScreen('history')}
          />
        );
      case 'addTask':
        return (
          <AddTask
            currentLang={currentLang}
            onAddTask={handleAddTask}
            onBack={() => setActiveScreen('dashboard')}
          />
        );
      case 'taskDetail':
        return selectedTask ? (
          <TaskDetail
            currentLang={currentLang}
            task={selectedTask}
            onUpdateTask={handleUpdateTask}
            onBack={() => {
              setSelectedTask(null);
              setActiveScreen('dashboard');
            }}
          />
        ) : (
          <div className="py-20 text-center">No task selected.</div>
        );
      case 'settings':
        return (
          <Settings
            currentLang={currentLang}
            setCurrentLang={handleSetCurrentLang}
            isDark={isDark}
            setIsDark={setIsDark}
            user={user}
            onGoogleSignIn={handleGoogleSignIn}
            onSignOut={handleSignOut}
            onClearAllTasks={handleClearAllTasks}
            onShowOnboarding={() => setShowOnboarding(true)}
            onBack={() => setActiveScreen('dashboard')}
          />
        );
      case 'history':
        return (
          <TaskHistory
            currentLang={currentLang}
            tasks={tasks}
            onBack={() => setActiveScreen('dashboard')}
            onSelectTask={(task) => {
              setSelectedTask(task);
              setActiveScreen('taskDetail');
            }}
          />
        );
      default:
        return <div className="py-20 text-center">Screen not found.</div>;
    }
  };

  const getFirstName = () => {
    if (user && !user.isAnonymous && user.displayName) {
      return user.displayName.split(' ')[0];
    }
    return '';
  };

  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const sidebarPriorityTasks = [...pendingTasks]
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 transition-colors duration-200 dark:bg-[#202124] dark:text-zinc-100">
      {/* Universal header / navigation */}
      <Navbar
        currentLang={currentLang}
        isDark={isDark}
        setIsDark={setIsDark}
        user={user}
        onNavigate={(screen) => {
          setSelectedTask(null);
          setActiveScreen(screen);
        }}
      />

      {/* Two-column layout container */}
      <div className="mx-auto max-w-7xl px-4 py-6 lg:grid lg:grid-cols-12 lg:gap-8">
        
        {/* Left Column: Glass Sidebar (Only on large screens) */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 space-y-6 rounded-2xl border border-gray-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/80">
            {/* User welcome */}
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                {currentLang === 'hi' ? 'आपका स्वागत है' : 'Welcome'}
              </p>
              <h2 className="text-lg font-black tracking-tight text-gray-800 dark:text-zinc-100">
                {getFirstName() ? `Namaste, ${getFirstName()}!` : 'Namaste, Guest!'}
              </h2>
            </div>

            {/* AI Focus Card */}
            <div className="ai-gradient rounded-xl p-4 text-white shadow-sm relative overflow-hidden">
              <div className="absolute -right-6 -bottom-6 opacity-10">
                <Flame className="h-24 w-24" />
              </div>
              <div className="relative z-10">
                <div className="mb-2 flex items-center gap-1.5 text-blue-100">
                  <Sparkles className="h-4 w-4 text-amber-300 fill-amber-300 animate-pulse" />
                  <span className="text-xs font-black uppercase tracking-wider">
                    Today's AI Focus
                  </span>
                </div>
                
                {sidebarPriorityTasks.length > 0 ? (
                  <div className="mt-3 space-y-2.5">
                    {sidebarPriorityTasks.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => {
                          setSelectedTask(t);
                          setActiveScreen('taskDetail');
                        }}
                        className="group flex items-center justify-between rounded-lg bg-white/10 p-2 cursor-pointer hover:bg-white/20 transition-colors"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="truncate text-xs font-extrabold text-white">
                            {t.name}
                          </p>
                          <p className="text-[9px] text-blue-100 font-medium">
                            {t.category}
                          </p>
                        </div>
                        <ChevronRight className="h-3 w-3 text-white/70 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-blue-100/80 font-medium leading-relaxed">
                    Zero pending deadlines! You're completely up to date. Sip some Chai! ☕
                  </p>
                )}

                {/* Rescue mode indicator */}
                {hasRescueTask && (
                  <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-200">
                      RESCUE MODE: ACTIVE
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar Navigation Options */}
            <div className="space-y-1 pt-2">
              <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-zinc-500">
                Navigation
              </p>
              
              <button
                onClick={() => {
                  setSelectedTask(null);
                  setActiveScreen('dashboard');
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-all duration-150 ${
                  activeScreen === 'dashboard'
                    ? 'bg-[#1A73E8]/10 text-[#1A73E8] dark:bg-blue-950/40 dark:text-blue-400'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-zinc-400 dark:hover:bg-zinc-850 dark:hover:text-zinc-200'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </button>

              <button
                onClick={() => {
                  setSelectedTask(null);
                  setActiveScreen('addTask');
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-all duration-150 ${
                  activeScreen === 'addTask'
                    ? 'bg-[#1A73E8]/10 text-[#1A73E8] dark:bg-blue-950/40 dark:text-blue-400'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-zinc-400 dark:hover:bg-zinc-850 dark:hover:text-zinc-200'
                }`}
              >
                <PlusCircle className="h-4 w-4" />
                Add New Task
              </button>

              <button
                onClick={() => {
                  setSelectedTask(null);
                  setActiveScreen('history');
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-all duration-150 ${
                  activeScreen === 'history'
                    ? 'bg-[#1A73E8]/10 text-[#1A73E8] dark:bg-blue-950/40 dark:text-blue-400'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-zinc-400 dark:hover:bg-zinc-850 dark:hover:text-zinc-200'
                }`}
              >
                <History className="h-4 w-4" />
                {getTranslation(currentLang, 'taskHistoryTitle')}
              </button>

              <button
                onClick={() => {
                  setSelectedTask(null);
                  setActiveScreen('settings');
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-all duration-150 ${
                  activeScreen === 'settings'
                    ? 'bg-[#1A73E8]/10 text-[#1A73E8] dark:bg-blue-950/40 dark:text-blue-400'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-zinc-400 dark:hover:bg-zinc-850 dark:hover:text-zinc-200'
                }`}
              >
                <SettingsIcon className="h-4 w-4" />
                Settings
              </button>
            </div>
          </div>
        </aside>

        {/* Right Column / Main Container */}
        <main className="relative pb-12 col-span-12 lg:col-span-9">
          {renderScreen()}
        </main>
      </div>

      {/* Onboarding Flow Overlay Modal */}
      {showOnboarding && (
        <Onboarding
          currentLang={currentLang}
          onClose={() => {
            localStorage.setItem('kaam_karo_onboarded', 'true');
            setShowOnboarding(false);
          }}
          onGoogleSignIn={() => {
            handleGoogleSignIn();
            localStorage.setItem('kaam_karo_onboarded', 'true');
            setShowOnboarding(false);
          }}
          user={user}
        />
      )}

      {/* One-time automated browser language toast */}
      <Toast
        message={toastMessage}
        show={showToast}
        onClose={() => setShowToast(false)}
        onAction={() => setActiveScreen('settings')}
        actionText="Adjust Language"
      />
    </div>
  );
}
