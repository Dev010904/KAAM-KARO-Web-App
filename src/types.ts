export type TaskCategory = 'Study' | 'Work' | 'Business' | 'Personal';

export type DeadlineDanger = 'Safe' | 'AtRisk' | 'Critical' | 'Overdue';

export interface MicroAction {
  id: string;
  day: string;
  action: string;
  done: boolean;
}

export interface RescuePlan {
  first: string;
  skip: string;
  delegateOrExtension: string;
  summary: string;
}

export interface TaskReminder {
  id: string;
  type: 'deadline' | 'microAction';
  targetId?: string; // MicroAction id or string
  targetName: string; // The action or deadline label
  remindAt: string; // ISO string or local datetime
  triggered: boolean;
  message: string;
}

export interface Task {
  id: string;
  userId: string;
  name: string;
  deadline: string; // ISO string or datetime-local value
  category: TaskCategory;
  estimatedHours: number;
  status: 'pending' | 'completed';
  dailyPlan: MicroAction[];
  helpMeStart?: string[];
  rescuePlan?: RescuePlan;
  reminders?: TaskReminder[];
  completedAt?: string; // store when the task was completed
  createdAt: string;
}

export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

export const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' }
];

export const TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    appName: 'KAAM KARO',
    tagline: "India's AI-Powered Deadline Survival Companion",
    greetingGuest: 'Namaste! Aaj kya karna hai?',
    greetingUser: 'Namaste, {name}!',
    signinBanner: 'Sign in with Google to sync your tasks across all your devices.',
    signinBtn: 'Sign in with Google',
    guestUser: 'Guest User',
    todayTop3: "Today's Top 3 Focus Tasks",
    todayTop3Subtitle: 'AI selection based on upcoming deadlines and urgency',
    addFirstTask: 'Add your first task to get an AI breakdown!',
    allTasks: 'All Active Tasks',
    addTaskBtn: 'Add Task',
    createTaskTitle: 'Create New Task',
    taskNamePlaceholder: 'e.g., Submit Chemistry Assignment, File GST Return...',
    deadlineLabel: 'Deadline Date & Time',
    categoryLabel: 'Category',
    hoursLabel: 'Estimated Hours Needed',
    generatePlanBtn: 'Generate My Plan',
    generatingPlan: 'Developing your survival roadmap using Gemini...',
    dangerSafe: 'Safe',
    dangerAtRisk: 'At Risk',
    dangerCritical: 'Critical',
    dangerOverdue: 'Overdue',
    rescueModeActive: 'Rescue Mode',
    helpMeStartBtn: 'Help Me Start',
    rescueModeBtn: 'Rescue Mode 🚨',
    hoursRemaining: '{hours} hours left',
    completedLabel: 'Completed',
    pendingLabel: 'Pending',
    settingsTitle: 'Settings',
    languageLabel: 'UI Language',
    darkModeLabel: 'Dark Theme',
    themeLight: 'Light Mode',
    themeDark: 'Dark Mode',
    clearAllTasksBtn: 'Clear All Tasks',
    clearConfirm: 'Are you sure you want to clear all tasks? This action is irreversible.',
    anonymousToast: 'We detected your language as {lang}. You can change this anytime in Settings.',
    micError: 'Voice recognition is not supported or permission denied.',
    micListening: 'Listening to your voice...',
    saveBtn: 'Save',
    cancelBtn: 'Cancel',
    backBtn: 'Back',
    dailyPlanTitle: 'Daily Action Plan',
    helpMeStartTitle: '3 Immediate Actions (30 Mins)',
    rescueModeTitle: '🚨 Emergency Triage Plan',
    rescueFirst: 'CRITICAL FOCUS',
    rescueSkip: 'RUTHLESS CUTS (SKIP)',
    rescueDelegate: 'COMMUNICATION TRIAGE',
    rescueSummary: 'COACH ENCOURAGEMENT',
    noTasksYet: 'No deadlines logged yet. Breathe easy, or log a task below!',
    voiceInputBtn: 'Speak Task Name',
    categoryStudy: 'Study',
    categoryWork: 'Work',
    categoryBusiness: 'Business',
    categoryPersonal: 'Personal',
    taskHistoryTitle: 'Task History',
    taskHistorySubtitle: 'Track and analyze completed tasks',
    sortByDate: 'Completion Date',
    sortByCategory: 'Category',
    statsCompletedThisWeek: 'This Week',
    statsCompletedThisMonth: 'This Month',
    statsNoHistory: 'No completed tasks found yet. Start crossing things off!',
    weeklyProgress: 'Weekly Completed Tasks',
    monthlyProgress: 'Monthly Completed Tasks',
    categoryDistribution: 'Category Breakdown',
    remindersTitle: 'Deadline & Plan Reminders',
    addReminderBtn: 'Add Reminder',
    reminderTypeLabel: 'Reminder Type',
    reminderDeadline: 'Task Deadline',
    reminderMicroAction: 'Micro-action',
    reminderTimeLabel: 'Remind Me At',
    reminderSetSuccess: 'Reminder set successfully!',
    reminderPermissionRequired: 'Please enable notifications in your browser first.',
    onboardingTitle: 'Welcome to KAAM KARO',
    onboardingNext: 'Next',
    onboardingBack: 'Back',
    onboardingFinish: 'Chalo, Kaam Karein! 🚀',
    onboardingSkip: 'Skip',
    taskCountSingular: 'task',
    taskCountPlural: 'tasks'
  },
  hi: {
    appName: 'काम करो',
    tagline: 'भारत का एआई-संचालित डेडलाइन सर्वाइवल साथी',
    greetingGuest: 'नमस्ते! आज क्या करना है?',
    greetingUser: 'नमस्ते, {name}!',
    signinBanner: 'अपने सभी डिवाइस पर अपने कार्यों को सिंक करने के लिए Google के साथ साइन इन करें।',
    signinBtn: 'Google के साथ साइन इन करें',
    guestUser: 'अतिथि उपयोगकर्ता',
    todayTop3: 'आज के शीर्ष 3 प्राथमिकता वाले कार्य',
    todayTop3Subtitle: 'आगामी समय-सीमा और तात्कालिकता के आधार पर एआई चयन',
    addFirstTask: 'एआई द्वारा कार्यों का विभाजन देखने के लिए अपना पहला कार्य जोड़ें!',
    allTasks: 'सभी सक्रिय कार्य',
    addTaskBtn: 'कार्य जोड़ें',
    createTaskTitle: 'नया कार्य बनाएं',
    taskNamePlaceholder: 'उदा. रसायन विज्ञान असाइनमेंट जमा करें, जीएसटी रिटर्न भरें...',
    deadlineLabel: 'समय-सीमा तिथि और समय',
    categoryLabel: 'श्रेणी',
    hoursLabel: 'आवश्यक अनुमानित घंटे',
    generatePlanBtn: 'मेरी योजना बनाएं',
    generatingPlan: 'जेमिनी का उपयोग करके आपके लिए सर्वाइवल योजना तैयार की जा रही है...',
    dangerSafe: 'सुरक्षित',
    dangerAtRisk: 'जोखिम में',
    dangerCritical: 'गंभीर',
    dangerOverdue: 'समय सीमा समाप्त',
    rescueModeActive: 'रेस्क्यू मोड',
    helpMeStartBtn: 'शुरू करने में मदद करें',
    rescueModeBtn: 'रेस्क्यू मोड 🚨',
    hoursRemaining: '{hours} घंटे बचे हैं',
    completedLabel: 'पूरा हुआ',
    pendingLabel: 'लंबित',
    settingsTitle: 'सेटिंग्स',
    languageLabel: 'यूआई भाषा',
    darkModeLabel: 'डार्क थीम',
    themeLight: 'लाइट मोड',
    themeDark: 'डार्क मोड',
    clearAllTasksBtn: 'सभी कार्य हटा दें',
    clearConfirm: 'क्या आप निश्चित रूप से सभी कार्यों को हटाना चाहते हैं? यह क्रिया अपरिवर्तनीय है।',
    anonymousToast: 'हमने आपकी भाषा का {lang} के रूप में पता लगाया है। आप इसे सेटिंग्स में कभी भी बदल सकते हैं।',
    micError: 'आवाज पहचान समर्थित नहीं है या अनुमति अस्वीकृत है।',
    micListening: 'आपकी आवाज सुन रहा है...',
    saveBtn: 'सहेजें',
    cancelBtn: 'रद्द करें',
    backBtn: 'पीछे',
    dailyPlanTitle: 'दैनिक कार्य योजना',
    helpMeStartTitle: '3 तत्काल कदम (30 मिनट)',
    rescueModeTitle: '🚨 आपातकालीन ट्राइएज योजना',
    rescueFirst: 'महत्वपूर्ण फोकस',
    rescueSkip: 'इन्हें छोड़ें (स्किप)',
    rescueDelegate: 'संचार योजना',
    rescueSummary: 'कोच का प्रोत्साहन',
    noTasksYet: 'अभी तक कोई कार्य दर्ज नहीं किया गया है। आराम से सांस लें, या नीचे एक कार्य दर्ज करें!',
    voiceInputBtn: 'कार्य का नाम बोलें',
    categoryStudy: 'पढ़ाई',
    categoryWork: 'काम',
    categoryBusiness: 'व्यवसाय',
    categoryPersonal: 'व्यक्तिगत',
    taskHistoryTitle: 'कार्य इतिहास',
    taskHistorySubtitle: 'पूरे किए गए कार्यों को ट्रैक और विश्लेषण करें',
    sortByDate: 'पूरा होने की तिथि',
    sortByCategory: 'श्रेणी',
    statsCompletedThisWeek: 'इस सप्ताह',
    statsCompletedThisMonth: 'इस महीने',
    statsNoHistory: 'कोई पूरा कार्य नहीं मिला। काम पूरा करना शुरू करें!',
    weeklyProgress: 'साप्ताहिक पूरे कार्य',
    monthlyProgress: 'मासिक पूरे कार्य',
    categoryDistribution: 'श्रेणी विश्लेषण',
    remindersTitle: 'रिमाइंडर और सूचनाएं',
    addReminderBtn: 'रिमाइंडर जोड़ें',
    reminderTypeLabel: 'रिमाइंडर का प्रकार',
    reminderDeadline: 'कार्य की अंतिम तिथि',
    reminderMicroAction: 'माइक्रो-एक्शन कदम',
    reminderTimeLabel: 'मुझे इस समय याद दिलाएं',
    reminderSetSuccess: 'रिमाइंडर सफलतापूर्वक सेट किया गया!',
    reminderPermissionRequired: 'कृपया पहले अपने ब्राउज़र में सूचनाएं सक्षम करें।',
    onboardingTitle: 'काम करो में आपका स्वागत है',
    onboardingNext: 'आगे',
    onboardingBack: 'पीछे',
    onboardingFinish: 'चलो, काम करें! 🚀',
    onboardingSkip: 'छोड़ें',
    taskCountSingular: 'कार्य',
    taskCountPlural: 'कार्य'
  },
  gu: {
    appName: 'કામ કરો',
    tagline: 'ભારતનો AI-સંચાલિત ડેડલાઇન સર્વાઇવલ સાથી',
    greetingGuest: 'નમસ્તે! આજે શું કરવાનું છે?',
    greetingUser: 'નમસ્તે, {name}!',
    signinBanner: 'તમારા બધા ઉપકરણો પર તમારા કાર્યોને સિંક કરવા માટે Google સાથે સાઇન ઇન કરો.',
    signinBtn: 'Google સાથે સાઇન ઇન કરો',
    guestUser: 'અતિથિ વપરાશકર્તા',
    todayTop3: 'આજના ટોચના ૩ પ્રાથમિકતા કાર્યો',
    todayTop3Subtitle: 'આગામી સમયમર્યાદા અને તાકીદના આધારે AI પસંદગી',
    addFirstTask: 'AI વિશ્લેષણ મેળવવા માટે તમારું પ્રથમ કાર્ય ઉમેરો!',
    allTasks: 'બધા સક્રિય કાર્યો',
    addTaskBtn: 'કાર્ય ઉમેરો',
    createTaskTitle: 'નવું કાર્ય બનાવો',
    taskNamePlaceholder: 'દા.ત., કેમિસ્ટ્રી અસાઇનમેન્ટ સબમિટ કરો, GST રિટર્ન ફાઇલ કરો...',
    deadlineLabel: 'સમયમર્યાદા તારીખ અને સમય',
    categoryLabel: 'કેટેગરી',
    hoursLabel: 'જરૂરી અંદાજિત કલાકો',
    generatePlanBtn: 'મારો પ્લાન બનાવો',
    generatingPlan: 'જેમિનીનો ઉપયોગ કરીને તમારો સર્વાઇવલ રોડમેપ તૈયાર કરવામાં આવી રહ્યો છે...',
    dangerSafe: 'સુરક્ષિત',
    dangerAtRisk: 'જોખમમાં',
    dangerCritical: 'ગંભીર',
    dangerOverdue: 'સમય મર્યાદા સમાપ્ત',
    rescueModeActive: 'રેસ્ક્યૂ મોડ',
    helpMeStartBtn: 'મને શરૂ કરવામાં મદદ કરો',
    rescueModeBtn: 'રેસ્ક્યૂ મોડ 🚨',
    hoursRemaining: '{hours} કલાક બાકી',
    completedLabel: 'પૂર્ણ',
    pendingLabel: 'બાકી',
    settingsTitle: 'સેટિંગ્સ',
    languageLabel: 'UI ભાષા',
    darkModeLabel: 'ડાર્ક થીમ',
    themeLight: 'લાઇટ મોડ',
    themeDark: 'ડાર્ક મોડ',
    clearAllTasksBtn: 'બધા કાર્યો કાઢી નાખો',
    clearConfirm: 'શું તમે ખરેખર બધા કાર્યો કાઢી નાખવા માંગો છો? આ પ્રક્રિયા બદલી શકાશે નહીં.',
    anonymousToast: 'અમે તમારી ભાષા {lang} તરીકે શોધી કાઢી છે. તમે તેને સેટિંગ્સમાં ગમે ત્યારે બદલી શકો છો.',
    micError: 'વોઇસ ઓળખ સમર્થિત નથી અથવા પરવાનગી નકારી કાઢવામાં આવી છે.',
    micListening: 'તમારો અવાજ સાંભળી રહ્યા છીએ...',
    saveBtn: 'સાચવો',
    cancelBtn: 'રદ કરો',
    backBtn: 'પાછળ',
    dailyPlanTitle: 'દૈનિક એક્શન પ્લાન',
    helpMeStartTitle: '૩ તાત્કાલિક પગલાં (૩૦ મિનિટ)',
    rescueModeTitle: '🚨 ઇમરજન્સી ટ્રાયેજ પ્લાન',
    rescueFirst: 'મહત્વપૂર્ણ ફોકસ',
    rescueSkip: 'છોડી દેવા યોગ્ય (સ્કીપ)',
    rescueDelegate: 'વાતચીત ટ્રાયેજ',
    rescueSummary: 'કોચનું પ્રોત્સાહન',
    noTasksYet: 'હજી સુધી કોઈ સમયમર્યાદા નોંધાયેલ નથી. શાંતિથી શ્વાસ લો, અથવા નીચે એક કાર્ય ઉમેરો!',
    voiceInputBtn: 'કાર્યનું નામ બોલો',
    categoryStudy: 'અભ્યાસ',
    categoryWork: 'કામ',
    categoryBusiness: 'વ્યવસાય',
    categoryPersonal: 'વ્યક્તિગત',
    taskHistoryTitle: 'કાર્ય ઇતિહાસ',
    taskHistorySubtitle: 'પૂર્ણ થયેલા કાર્યોને ટ્રૅક અને વિશ્લેષણ કરો',
    sortByDate: 'પૂર્ણ થવાની તારીખ',
    sortByCategory: 'કેટેગરી',
    statsCompletedThisWeek: 'આ અઠવાડિયે',
    statsCompletedThisMonth: 'આ મહિને',
    statsNoHistory: 'કોઈ પૂર્ણ થયેલા કાર્યો મળ્યા નથી. કાર્યો પૂરા કરવાનું શરૂ કરો!',
    weeklyProgress: 'સાપ્તાહિક પૂર્ણ થયેલા કાર્યો',
    monthlyProgress: 'માસિક પૂર્ણ થયેલા કાર્યો',
    categoryDistribution: 'કેટેગરી વિશ્લેષણ',
    remindersTitle: 'રિમાઇન્ડર્સ અને નોટિફિકેશન',
    addReminderBtn: 'રિમાઇન્ડર ઉમેરો',
    reminderTypeLabel: 'રિમાઇન્ડર પ્રકાર',
    reminderDeadline: 'કાર્યની સમયમર્યાદા',
    reminderMicroAction: 'માઇક્રો-એક્શન',
    reminderTimeLabel: 'મને આ સમયે યાદ કરાવો',
    reminderSetSuccess: 'રિમાઇન્ડર સફળતાપૂર્વક સેટ થઈ ગયું!',
    reminderPermissionRequired: 'કૃપા કરીને પહેલા તમારા બ્રાઉઝરમાં નોટિફિકેશન સક્ષમ કરો.',
    onboardingTitle: 'કામ કરો માં તમારું સ્વાગત છે',
    onboardingNext: 'આગળ',
    onboardingBack: 'પાછળ',
    onboardingFinish: 'ચલો, કામ કરીએ! 🚀',
    onboardingSkip: 'છોડી દો',
    taskCountSingular: 'કાર્ય',
    taskCountPlural: 'કાર્યો'
  }
};

// Fallback translating helper for any Indian languages
export function getTranslation(langCode: string, key: string, params?: Record<string, string>): string {
  const dictionary = TRANSLATIONS[langCode] || TRANSLATIONS['en'];
  let text = dictionary[key] || TRANSLATIONS['en'][key] || key;
  if (params) {
    Object.keys(params).forEach(p => {
      text = text.replace(`{${p}}`, params[p]);
    });
  }
  return text;
}
