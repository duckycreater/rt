import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import Hero from './components/Hero';
import PitchForm from './components/PitchForm';
import SharkTank from './components/SharkTank';
import Leaderboard from './components/Leaderboard';
import UserProfile from './components/UserProfile';
import Learning from './components/Learning';
import PrototypePitches from './components/PrototypePitches';
import BusinessSimulation from './components/BusinessSimulation';
import SubscriptionModal from './components/SubscriptionModal';
import AICoachingModal from './components/AICoachingModal';
import AITokenDisplay from './components/AITokenDisplay';
import SubscriptionSuccess from './components/SubscriptionSuccess';
import SubscriptionCancel from './components/SubscriptionCancel';
import Auth from "./components/Auth";
import LevelAssessment from './components/LevelAssessment';
import MobileAppPreview from './components/MobileAppPreview';
import InvestmentSimulator from './components/InvestmentSimulator';
import TrialSubscriptionBanner from './components/TrialSubscriptionBanner';
import AdvancedChatbot from './components/AdvancedChatbot';
import EnhancedTrialBanner from './components/EnhancedTrialBanner';
import BinanceStyleTradingDashboard from './components/BinanceStyleTradingDashboard';
import ProfessionalInvestmentDashboard from './components/ProfessionalInvestmentDashboard';
import AdvancedTrialCountdown from './components/AdvancedTrialCountdown';
import TrialAchievementSystem from './components/TrialAchievementSystem';
import { Pitch, User, Shark } from './types';
import { prototypePitches } from './data/prototypePitches';
import { Smartphone } from 'lucide-react';
import { calculateTokenRefill, getSubscriptionPlan, SUBSCRIPTION_PLANS, canUseFeature } from './utils/subscription';
import { advancedTrialManager, TRIAL_PLANS } from './utils/advancedTrialSystem';
import { 
  getCurrentSession, 
  updateUser, 
  savePitch, 
  updatePitch, 
  loadUserPitches, 
  loadAllPitches, 
  logout,
  uploadAttachment
} from './utils/auth';

// Check if we're on a subscription result page
const isSubscriptionSuccessPage = window.location.pathname === '/subscription-success';
const isSubscriptionCancelPage = window.location.pathname === '/subscription-cancel';

const initialSharks: Shark[] = [
  {
    id: '1',
    name: 'Shark Emma',
    avatar: '🦈',
    personality: 'Tech Enthusiast',
    expertise: ['Technology', 'AI', 'Software', 'Innovation'],
    scoreRange: [45, 95],
    feedback: ['Impressive innovation!', 'I love the tech approach!', 'This could be transformative!'],
    strictnessLevel: 7,
    image: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=400',
    bio: 'Former Silicon Valley executive with 15+ years in tech startups. Specializes in AI, machine learning, and scalable software solutions.',
    evaluationCriteria: {
      problemClarity: 0.15,
      solutionInnovation: 0.25,
      marketPotential: 0.20,
      feasibility: 0.15,
      presentation: 0.10,
      uniqueness: 0.10,
      targetAudienceFit: 0.05,
      scalability: 0.20
    }
  },
  {
    id: '2',
    name: 'Shark Alex',
    avatar: '🦈',
    personality: 'Business Guru',
    expertise: ['Business Strategy', 'Marketing', 'Finance', 'Scaling'],
    scoreRange: [35, 90],
    feedback: ['Strong business fundamentals!', 'I see real market potential!', 'Smart strategic thinking!'],
    strictnessLevel: 8,
    image: 'https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg?auto=compress&cs=tinysrgb&w=400',
    bio: 'Serial entrepreneur and business strategist. Built and sold 3 companies. Expert in scaling operations and market penetration.',
    evaluationCriteria: {
      problemClarity: 0.20,
      solutionInnovation: 0.10,
      marketPotential: 0.25,
      feasibility: 0.20,
      presentation: 0.15,
      uniqueness: 0.05,
      targetAudienceFit: 0.15,
      scalability: 0.25
    }
  },
  {
    id: '3',
    name: 'Shark Sam',
    avatar: '🦈',
    personality: 'Creative Visionary',
    expertise: ['Design', 'User Experience', 'Creative Solutions', 'Art'],
    scoreRange: [40, 85],
    feedback: ['Brilliantly creative!', 'I love the innovative concept!', 'Outstanding design thinking!'],
    strictnessLevel: 6,
    image: 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=400',
    bio: 'Award-winning designer and creative director. Focuses on user-centered design and innovative product experiences.',
    evaluationCriteria: {
      problemClarity: 0.15,
      solutionInnovation: 0.20,
      marketPotential: 0.15,
      feasibility: 0.10,
      presentation: 0.20,
      uniqueness: 0.25,
      targetAudienceFit: 0.20,
      scalability: 0.10
    }
  },
  {
    id: '4',
    name: 'Shark Jordan',
    avatar: '🦈',
    personality: 'Sustainability Expert',
    expertise: ['Environment', 'Sustainability', 'Social Impact', 'Green Tech'],
    scoreRange: [50, 100],
    feedback: ['Excellent environmental impact!', 'Perfect for sustainable future!', 'Meaningful social change!'],
    strictnessLevel: 7,
    image: 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=400',
    bio: 'Environmental scientist turned impact investor. Passionate about sustainable solutions and social entrepreneurship.',
    evaluationCriteria: {
      problemClarity: 0.25,
      solutionInnovation: 0.15,
      marketPotential: 0.20,
      feasibility: 0.20,
      presentation: 0.10,
      uniqueness: 0.15,
      targetAudienceFit: 0.20,
      scalability: 0.15
    }
  }
];

// Helper for converting words to numbers (rule-based, extended for floats and more)
const Small = { 
  'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 
  'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15, 'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 
  'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90 
}; 

const Magnitude = {
  'thousand': 1000,
  'million': 1000000,
  'billion': 1000000000,
  'trillion': 1000000000000,
  'quadrillion': 1000000000000000,
  'quintillion': 1000000000000000000,
  'sextillion': 1000000000000000000000,
  'septillion': 1000000000000000000000000,
  'octillion': 1000000000000000000000000000,
  'nonillion': 1000000000000000000000000000000,
  'decillion': 1000000000000000000000000000000000,
};

let a, n, g, decimalPart = 0, isDecimal = false, decimalDivider = 1;

function text2num(s: string): number {
  a = s.toString().toLowerCase().split(/[\s-]+/);
  n = 0;
  g = 0;
  decimalPart = 0;
  isDecimal = false;
  decimalDivider = 1;
  a.forEach(feach);
  return n + g + (decimalPart / decimalDivider);
}

function feach(w: string) {
  if (w === 'point' || w === 'dot' || w === '.') {
    isDecimal = true;
    return;
  }
  let x;
  if (!isNaN(parseFloat(w))) {
    x = parseFloat(w);
  } else {
    x = Small[w];
  }
  if (x != null) {
    if (isDecimal) {
      decimalPart = decimalPart * 10 + x;
      decimalDivider *= 10;
    } else {
      g = g + x;
    }
  } else if (w == "hundred") {
    g = g * 100;
  } else {
    x = Magnitude[w];
    if (x != null) {
      n = n + g * x;
      g = 0;
    } else {
      // Handle other words or throw error if needed
      console.warn("Unknown number word: " + w);
    }
  }
}

// Local conversion function without external API
function localConvertValue(value: any, targetType: string) {
  const strValue = String(value).trim().toLowerCase();

  if (targetType === 'numeric' || targetType === 'double precision' || targetType === 'real') {
    // Try simple parse
    const simpleParse = parseFloat(strValue);
    if (!isNaN(simpleParse)) {
      return simpleParse;
    }
    // Try text2num for words
    try {
      return text2num(strValue);
    } catch (e) {
      // Failed, return undefined
      return undefined;
    }
  } else if (targetType === 'integer' || targetType === 'bigint' || targetType === 'smallint') {
    // Try simple parse
    const simpleParse = parseInt(strValue, 10);
    if (!isNaN(simpleParse)) {
      return simpleParse;
    }
    // Try text2num for words
    try {
      return Math.round(text2num(strValue));
    } catch (e) {
      // Failed, return undefined
      return undefined;
    }
  } else if (targetType === 'boolean') {
    const boolMap: { [key: string]: boolean } = {
      'true': true, 'yes': true, '1': true, 'on': true, 't': true, 'y': true,
      'false': false, 'no': false, '0': false, 'off': false, 'f': false, 'n': false
    };
    if (strValue in boolMap) {
      return boolMap[strValue];
    }
    // For other words, perhaps check if it contains 'true' or 'false', but keep simple
    if (strValue.includes('true') || strValue.includes('yes')) return true;
    if (strValue.includes('false') || strValue.includes('no')) return false;
    return undefined;
  } else if (targetType === 'string' || targetType === 'text' || targetType === 'varchar') {
    // For strings, just trim and return
    return strValue.trim() || strValue; // No toUpperCase to preserve original casing where possible
  } else {
    // For other types, like date, json, etc., add if needed
    // For now, assume main are number, int, bool, string
    return undefined;
  }
}

// Mobile-optimized Achievement popup component
const AchievementPopup: React.FC<{ badge: any; onClose: () => void }> = ({ badge, onClose }) => (
  <AnimatePresence>
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.5, opacity: 0, y: 50 }}
        className="bg-white rounded-3xl p-6 max-w-sm w-full text-center border-4 border-duolingo-yellow shadow-card-hover mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: 'spring' }}
          className="text-5xl mb-4"
        >
          {badge.icon}
        </motion.div>
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-2xl font-bold text-duolingo-gray-800 mb-2 font-display">🎉 Achievement!</h3>
          <h4 className="text-xl font-bold text-duolingo-green mb-3 font-display">{badge.name}</h4>
          <p className="text-duolingo-gray-600 mb-6 font-medium text-sm">{badge.description}</p>
          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className="bg-gradient-to-r from-duolingo-green to-duolingo-green-dark text-white px-6 py-3 rounded-2xl font-bold text-lg shadow-duolingo hover:shadow-duolingo-hover transition-all w-full"
          >
            Awesome! 🎯
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  </AnimatePresence>
);

// New Message Popup component
const MessagePopup: React.FC<{ type: 'success' | 'error'; message: string; onClose: () => void }> = ({ type, message, onClose }) => {
  const isSuccess = type === 'success';
  const title = isSuccess ? 'Thành công!' : 'Lỗi!';
  const icon = isSuccess ? '✅' : '❌';
  const borderColor = isSuccess ? 'border-duolingo-green' : 'border-duolingo-red';
  const textColor = isSuccess ? 'text-duolingo-green' : 'text-duolingo-red';
  const buttonBg = isSuccess ? 'from-duolingo-green to-duolingo-green-dark' : 'from-duolingo-red to-duolingo-red-dark';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.5, opacity: 0, y: 50 }}
          className={`bg-white rounded-3xl p-6 max-w-sm w-full text-center border-4 ${borderColor} shadow-card-hover mx-4`}
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: 'spring' }}
            className="text-5xl mb-4"
          >
            {icon}
          </motion.div>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className={`text-2xl font-bold text-duolingo-gray-800 mb-2 font-display`}>{title}</h3>
            <p className={`text-duolingo-gray-600 mb-6 font-medium text-sm ${textColor}`}>{message}</p>
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className={`bg-gradient-to-r ${buttonBg} text-white px-6 py-3 rounded-2xl font-bold text-lg shadow-duolingo hover:shadow-duolingo-hover transition-all w-full`}
            >
              OK
            </motion.button>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

function App() {
  const [currentView, setCurrentView] = useState<'home' | 'pitch' | 'tank' | 'leaderboard' | 'profile' | 'learning' | 'prototypes' | 'simulation' | 'investment'>('home');
  const [user, setUser] = useState<User | null>(null);
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [allPitches, setAllPitches] = useState<Pitch[]>([]);
  const [currentPitch, setCurrentPitch] = useState<Pitch | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAchievement, setShowAchievement] = useState(false);
  const [newAchievement, setNewAchievement] = useState<any>(null);
  const [availablePrototypePitches, setAvailablePrototypePitches] = useState(prototypePitches);
  const [showLevelAssessment, setShowLevelAssessment] = useState(false);
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [showAICoaching, setShowAICoaching] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [messageType, setMessageType] = useState<'success' | 'error'>('error');
  const [messageContent, setMessageContent] = useState('');
  const [showChatbot, setShowChatbot] = useState(false);
  const [advancedTrialActive, setAdvancedTrialActive] = useState(false);
  const [showProfessionalTrading, setShowProfessionalTrading] = useState(false);
  const [showTrialAchievements, setShowTrialAchievements] = useState(false);

  // Mobile-specific state
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Check for existing session on app load
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check advanced trial status
        const advancedTrialStatus = advancedTrialManager.isTrialActive();
        setAdvancedTrialActive(advancedTrialStatus);

        const session = await getCurrentSession();
        if (session) {
          // Check for token refill
          const tokenRefill = calculateTokenRefill(session);
          if (tokenRefill > 0) {
            const updatedUser = {
              ...session,
              aiTokens: tokenRefill,
              tokenResetDate: new Date()
            };
            const savedUser = await updateUser(updatedUser);
            setUser(savedUser);
          } else {
            setUser(session);
          }
          
          // Check if user needs level assessment (new users or level 1 with no completed lessons)
          if (session.level === 1 && session.learningProgress.totalLessonsCompleted === 0) {
            setShowLevelAssessment(true);
          }
          
          const userPitches = await loadUserPitches(session.id);
          setPitches(userPitches);
          const allPitchesData = await loadAllPitches();
          setAllPitches(allPitchesData);
        }
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();

    // Mobile-specific event listeners
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Prevent zoom on double tap
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function (event) {
      const now = (new Date()).getTime();
      if (now - lastTouchEnd <= 300) {
        event.preventDefault();
      }
      lastTouchEnd = now;
    }, false);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const showAchievementPopup = (badge: any) => {
    setNewAchievement(badge);
    setShowAchievement(true);
  };

  const handleAuthSuccess = async (authenticatedUser: User) => {
    setUser(authenticatedUser);
    
    // Check if new user needs level assessment
    if (authenticatedUser.level === 1 && authenticatedUser.learningProgress.totalLessonsCompleted === 0) {
      setShowLevelAssessment(true);
    }
    
    const userPitches = await loadUserPitches(authenticatedUser.id);
    setPitches(userPitches);
    const allPitchesData = await loadAllPitches();
    setAllPitches(allPitchesData);
  };

  const handleLevelAssessmentComplete = async (level: number, updatedUser: User) => {
    setShowLevelAssessment(false);
    const savedUser = await updateUser(updatedUser);
    setUser(savedUser);
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setPitches([]);
      setAllPitches([]);
      setCurrentView('home');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const sanitizePitch = (pitch: Pitch): Pitch => {
    // Basic sanitization: trim strings and remove potential script tags
    // Adjust fields based on actual Pitch type properties (e.g., title, description, category, etc.)
    const sanitized = { ...pitch };

    const sanitizeString = (str: string | undefined) => {
      if (!str) return '';
      return str
        .replace(/<script.*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, '') // Remove HTML tags
        .trim();
    };

    // Assuming common fields; expand as needed based on Pitch type
    if (sanitized.title) sanitized.title = sanitizeString(sanitized.title);
    if (sanitized.description) sanitized.description = sanitizeString(sanitized.description);
    if (sanitized.category) sanitized.category = sanitizeString(sanitized.category);
    if (sanitized.problem) sanitized.problem = sanitizeString(sanitized.problem);
    if (sanitized.solution) sanitized.solution = sanitizeString(sanitized.solution);
    // Add more fields like market, feasibility, etc., if present in Pitch type

    return sanitized;
  };

  const handleSubmitPitch = async (pitch: Pitch, attachment?: File) => {
    if (!user) return;

    // Reload latest user pitches for accurate monthly limit check (prevents race conditions in multi-tab scenarios)
    let currentUserPitches = pitches;
    let pitchesThisMonth = 0;
    const plan = getSubscriptionPlan(user.subscriptionStatus);
    if (plan && plan.features.maxPitchesPerMonth !== -1) {
      try {
        currentUserPitches = await loadUserPitches(user.id);
        setPitches(currentUserPitches); // Sync local state
      } catch (err) {
        console.warn('Failed to reload user pitches for limit check, using local cache', err);
        // Proceed with local pitches if reload fails (offline/graceful degradation)
      }

      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      pitchesThisMonth = currentUserPitches.filter(p => {
        const created = new Date(p.createdAt);
        return created.getMonth() === currentMonth && created.getFullYear() === currentYear;
      }).length;

      if (pitchesThisMonth >= plan.features.maxPitchesPerMonth) {
        setMessageType('error');
        setMessageContent(`Bạn đã đạt giới hạn số ý tưởng hàng tháng là ${plan.features.maxPitchesPerMonth}. Hãy nâng cấp gói để có thêm.`);
        setShowMessage(true);
        return;
      }
    }

    // Sanitize pitch first (immutably)
    let processedPitch: Pitch = sanitizePitch(pitch);

    // Handle attachment upload separately with dedicated error handling
    if (attachment) {
      try {
        const attachmentUrl = await uploadAttachment(attachment, user.id);
        processedPitch = { ...processedPitch, attachmentUrl };
      } catch (err: any) {
        setMessageType('error');
        setMessageContent(`Lỗi tải lên tệp đính kèm: ${err.message || 'Vui lòng thử lại.'}`);
        setShowMessage(true);
        return;
      }
    }

    // Auto-fix loop for Supabase type errors (22P02) - retries up to 10 times (one fix per attempt)
    const fixMessages: string[] = [];
    let attempts = 0;
    const maxAttempts = 10; // Sufficient for ~10 mismatched fields
    let success = false;
    let lastError: any = null;
    let currentPitch: Pitch = processedPitch;

    while (attempts < maxAttempts && !success) {
      try {
        await savePitch(currentPitch);
        success = true;
      } catch (error: any) {
        lastError = error;
        if (error.code === '22P02' && attempts < maxAttempts - 1) {
          const match = error.message.match(/invalid input syntax for type ([\w\s]+): "(.+?)"/i);
          if (match) {
            const typeStr = match[1].trim();
            const invalidValue = match[2];
            let targetType = typeStr.toLowerCase().replace(/\s+/g, ' ');
            if (targetType.includes('int')) targetType = 'integer';
            else if (['numeric', 'double precision', 'real'].includes(targetType)) targetType = 'numeric';
            else if (targetType === 'boolean') targetType = 'boolean';

            let fixed = false;
            for (const key in currentPitch) {
              const value = (currentPitch as any)[key];
              if (String(value) === invalidValue) {
                const newValue = localConvertValue(invalidValue, targetType);
                if (newValue !== undefined) {
                  currentPitch = { ...currentPitch, [key]: newValue };
                  fixMessages.push(`"${key}": "${invalidValue}" → ${newValue}`);
                  fixed = true;
                }
                break; // One fix per retry to allow Supabase to report the next error
              }
            }
            if (fixed) {
              attempts++;
              continue;
            }
          }
        }
        // Non-fixable error or other code - break out
        break;
      }
    }

    if (success) {
      // Update local pitches optimistically (immutable update)
      setPitches(prev => [...prev, currentPitch]);
      setCurrentPitch(currentPitch);
      setCurrentView('tank');

      // Async reload all pitches (fire-and-forget, with error swallow to avoid UI disruption)
      loadAllPitches().then(setAllPitches).catch(err => console.warn('Failed to reload all pitches', err));

      // Show success popup only if auto-fixes were applied (mirrors original behavior but more detailed/multi-field)
      if (fixMessages.length > 0) {
        setMessageType('success');
        setMessageContent(`Đã gửi ý tưởng thành công! Đã tự động sửa lỗi định dạng: ${fixMessages.join('; ')}. Giữ nguyên ý chính của bạn.`);
        setShowMessage(true);
      }
      // No popup if no fixes needed (clean submission)
    } else {
      setMessageType('error');
      setMessageContent(`Đã xảy ra lỗi khi gửi ý tưởng sau ${attempts} lần thử sửa tự động. Vui lòng kiểm tra định dạng các trường (số, boolean, v.v.). Chi tiết: ${lastError?.message || 'Unknown error'}`);
      setShowMessage(true);
      console.error('Supabase pitch submission failed after auto-fix attempts:', lastError);
    }
  };

  const handlePitchScored = async (scoredPitch: Pitch) => {
    try {
      await updatePitch(scoredPitch);
      setPitches(prev => prev.map(p => p.id === scoredPitch.id ? scoredPitch : p));
      setCurrentPitch(scoredPitch);
      
      // Reload all pitches
      const allPitchesData = await loadAllPitches();
      setAllPitches(allPitchesData);
      
      // Award points and update user only if score is above 50%
      if (user && scoredPitch.averageScore && scoredPitch.averageScore >= 50) {
        const pointsEarned = Math.round(scoredPitch.averageScore * 2); // 2 points per score point
        const updatedUser = {
          ...user,
          totalScore: user.totalScore + pointsEarned,
          level: Math.floor((user.totalScore + pointsEarned) / 500) + 1
        };
        
        // Update badges
        const updatedBadges = updatedUser.badges.map(badge => {
          if (!badge.earned) {
            switch (badge.id) {
              case '1': // First Pitch
                if (pitches.length === 0) {
                  showAchievementPopup(badge);
                  return { ...badge, earned: true, dateEarned: new Date() };
                }
                break;
              case '2': // High Scorer
                if (scoredPitch.averageScore >= 80) {
                  showAchievementPopup(badge);
                  return { ...badge, earned: true, dateEarned: new Date() };
                }
                break;
              case '3': // Eco Warrior
                if (scoredPitch.category.toLowerCase() === 'environment') {
                  showAchievementPopup(badge);
                  return { ...badge, earned: true, dateEarned: new Date() };
                }
                break;
              case '4': // Tech Genius
                if (scoredPitch.category.toLowerCase() === 'technology') {
                  showAchievementPopup(badge);
                  return { ...badge, earned: true, dateEarned: new Date() };
                }
                break;
              case '5': // Social Impact
                if (scoredPitch.category.toLowerCase() === 'social impact') {
                  showAchievementPopup(badge);
                  return { ...badge, earned: true, dateEarned: new Date() };
                }
                break;
              case '6': // Perfect Score
                if (scoredPitch.averageScore >= 95) {
                  showAchievementPopup(badge);
                  return { ...badge, earned: true, dateEarned: new Date() };
                }
                break;
            }
          }
          return badge;
        });
        
        updatedUser.badges = updatedBadges;
        scoredPitch.pointsEarned = pointsEarned;
        
        const savedUser = await updateUser(updatedUser);
        setUser(savedUser);
      }
    } catch (error) {
      console.error('Error updating scored pitch:', error);
    }
  };

  const handlePitchRejected = async (rejectedPitch: Pitch, reason: string) => {
    const updatedPitch = {
      ...rejectedPitch,
      rejected: true,
      rejectionReason: reason
    };
    
    try {
      await updatePitch(updatedPitch);
      setPitches(prev => prev.map(p => p.id === rejectedPitch.id ? updatedPitch : p));
      setCurrentPitch(updatedPitch);
      
      // Reload all pitches
      const allPitchesData = await loadAllPitches();
      setAllPitches(allPitchesData);
    } catch (error) {
      console.error('Error updating rejected pitch:', error);
    }
  };

  const handleInvestment = (pitchId: string, amount: number) => {
    if (!user) return;

    // Handle investment returns (negative amounts)
    if (amount < 0) {
      const returnAmount = Math.abs(amount);
      const updatedUser = {
        ...user,
        totalScore: user.totalScore + returnAmount
      };
      
      updateUser(updatedUser).then(savedUser => {
        setUser(savedUser);
      });
      return;
    }

    // Handle regular investments
    if (user.totalScore < amount) return;

    const pitch = availablePrototypePitches.find(p => p.id === pitchId);
    if (!pitch) return;

    // Calculate expected return based on pitch performance
    const baseReturn = pitch.averageScore ? pitch.averageScore / 100 : 0.5;
    const riskMultiplier = pitch.difficulty === 'advanced' ? 1.5 : pitch.difficulty === 'intermediate' ? 1.2 : 1.0;
    const expectedReturn = Math.round(amount * baseReturn * riskMultiplier);

    // Create investment
    const investment = {
      id: Date.now().toString(),
      pitchId,
      amount,
      dateInvested: new Date(),
      expectedReturn,
      status: 'active' as const
    };

    // Update user (deduct investment amount)
    const updatedUser = {
      ...user,
      totalScore: user.totalScore - amount,
      investments: [...(user.investments || []), investment]
    };

    // Update pitch funding
    setAvailablePrototypePitches(prev => prev.map(p => {
      if (p.id === pitchId) {
        return {
          ...p,
          currentFunding: p.currentFunding + amount,
          investors: [...p.investors, user.id]
        };
      }
      return p;
    }));

    updateUser(updatedUser).then(savedUser => {
      setUser(savedUser);
    });
  };

  const handlePitchGoalReached = (pitchId: string) => {
    // Remove the funded pitch and add a new one
    setAvailablePrototypePitches(prev => {
      const filteredPitches = prev.filter(p => p.id !== pitchId);
      // In a real app, you would fetch new pitches from the backend
      return filteredPitches;
    });
  };

  const handleLearningComplete = (pointsEarned: number) => {
    if (user) {
      const updatedUser = {
        ...user,
        totalScore: user.totalScore + pointsEarned,
        level: Math.floor((user.totalScore + pointsEarned) / 500) + 1,
        learningProgress: {
          ...user.learningProgress,
          pointsFromLearning: user.learningProgress.pointsFromLearning + pointsEarned
        }
      };

      // Check for learning badges
      const updatedBadges = updatedUser.badges.map(badge => {
        if (!badge.earned) {
          if (badge.id === '7' && updatedUser.learningProgress.totalLessonsCompleted >= 15) { // Learning Enthusiast
            showAchievementPopup(badge);
            return { ...badge, earned: true, dateEarned: new Date() };
          }
          if (badge.id === '8' && updatedUser.streakDays >= 7) { // Streak Master
            showAchievementPopup(badge);
            return { ...badge, earned: true, dateEarned: new Date() };
          }
          if (badge.id === '9' && updatedUser.learningProgress.perfectQuizzes >= 3) { // Quiz Champion
            showAchievementPopup(badge);
            return { ...badge, earned: true, dateEarned: new Date() };
          }
        }
        return badge;
      });

      updatedUser.badges = updatedBadges;
      updateUser(updatedUser).then(savedUser => {
        setUser(savedUser);
      });
    }
  };

  const handleUserUpdate = (updatedUser: User) => {
    updateUser(updatedUser).then(savedUser => {
      setUser(savedUser);
    });
  };

  const handleSubscriptionUpgrade = async (planId: string) => {
    if (!user) return;
    
    const plan = getSubscriptionPlan(planId);
    if (!plan) return;
    
    // In a real app, this would integrate with Stripe
    // For now, we'll simulate the upgrade
    const updatedUser = {
      ...user,
      subscriptionStatus: planId as any,
      subscriptionFeatures: plan.features,
      maxAiTokens: plan.features.aiTokensPerMonth,
      aiTokens: plan.features.aiTokensPerMonth,
      tokenResetDate: new Date(),
      subscriptionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
    };
    
    const savedUser = await updateUser(updatedUser);
    setUser(savedUser);
    setShowSubscriptionModal(false);
    
    setMessageType('success');
    setMessageContent(`Successfully upgraded to ${plan.name} plan!`);
    setShowMessage(true);
  };

  const handleStartTrial = async () => {
    if (!user) return;
    
    const success = await advancedTrialManager.startTrial(user.id, 'premium_trial');
    if (success) {
      setAdvancedTrialActive(true);
      setMessageType('success');
      setMessageContent('🎉 Premium trial activated! Enjoy 14 days of unlimited access with professional trading tools.');
      setShowMessage(true);
    }
  };

  const handleAdvancedTrialStart = async (planType: keyof typeof TRIAL_PLANS) => {
    if (!user) return;
    
    const success = await advancedTrialManager.startTrial(user.id, planType);
    if (success) {
      setAdvancedTrialActive(true);
      const plan = TRIAL_PLANS[planType];
      setMessageType('success');
      setMessageContent(`🎉 ${planType.replace('_', ' ')} activated! Enjoy ${plan.duration} days of premium access.`);
      setShowMessage(true);
    }
  };

  const handleAdvancedTrialExpire = () => {
    setAdvancedTrialActive(false);
    setMessageType('error');
    setMessageContent('Your advanced trial has expired. Upgrade to continue using professional features.');
    setShowMessage(true);
  };

  const handleUseAITokens = async (action: string, tokensUsed: number) => {
    if (!user) return;
    
    const updatedUser = {
      ...user,
      aiTokens: Math.max(0, user.aiTokens - tokensUsed)
    };
    
    const savedUser = await updateUser(updatedUser);
    setUser(savedUser);
  };
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-duolingo-green/10 via-white to-duolingo-blue/10 flex items-center justify-center">
        <div className="text-center px-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-duolingo-green border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-duolingo-gray-600 font-medium text-lg">Loading your shark tank...</p>
          {!isOnline && (
            <p className="text-duolingo-red text-sm mt-2">📶 Offline mode - Some features may be limited</p>
          )}
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  // Show subscription result pages
  if (isSubscriptionSuccessPage) {
    return <SubscriptionSuccess />;
  }

  if (isSubscriptionCancelPage) {
    return <SubscriptionCancel />;
  }

  if (showLevelAssessment) {
    return <LevelAssessment user={user} onComplete={handleLevelAssessmentComplete} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-duolingo-green/5 via-white to-duolingo-blue/5">
      {/* Offline indicator */}
      {!isOnline && (
        <div className="bg-duolingo-red text-white text-center py-2 text-sm font-medium">
          📶 You're offline - Some features may not work
        </div>
      )}
      
      {/* Mobile App Preview Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowMobilePreview(true)}
        className="fixed top-4 right-4 z-30 bg-gradient-to-r from-duolingo-green to-duolingo-green-dark text-white p-3 rounded-2xl shadow-duolingo hover:shadow-duolingo-hover transition-all"
      >
        <Smartphone className="h-6 w-6" />
      </motion.button>
      
      
      {/* Enhanced Trial Banner */}
      {user && !advancedTrialActive && (
        <EnhancedTrialBanner 
          user={user} 
          onStartTrial={handleAdvancedTrialStart}
          onUpgrade={() => setShowSubscriptionModal(true)}
          onUserUpdate={handleUserUpdate}
        />
      )}
      
      {/* Advanced Trial Countdown */}
      {user && advancedTrialActive && (
        <AdvancedTrialCountdown
          onExpire={handleAdvancedTrialExpire}
          onUpgrade={() => setShowSubscriptionModal(true)}
        />
      )}

      {/* Header */}
      <Header
        user={user}
        onLogout={handleLogout}
        onViewChange={setCurrentView}
        currentView={currentView}
        onShowSubscription={() => setShowSubscriptionModal(true)}
        onShowAICoaching={() => setShowAICoaching(true)}
        onShowChatbot={() => setShowChatbot(true)}
        onShowAchievements={() => setShowTrialAchievements(true)}
      />

      {/* AI Token Display (fixed position) */}
      <AITokenDisplay user={user} />

      {/* Main Content */}
      <AnimatePresence mode="wait">
        <motion.main
          key={currentView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className="container mx-auto px-4 py-8"
        >
          {currentView === 'home' && (
            <>
              <Hero setCurrentView={setCurrentView} />
              <TrialSubscriptionBanner onStartTrial={handleStartTrial} />
            </>
          )}
          {currentView === 'pitch' && (
            <PitchForm onSubmit={handleSubmitPitch} user={user} />
          )}
          {currentView === 'tank' && currentPitch && (
            <SharkTank
              pitch={currentPitch}
              sharks={initialSharks}
              onPitchScored={handlePitchScored}
              onPitchRejected={handlePitchRejected}
            />
          )}
          {currentView === 'leaderboard' && (
            <Leaderboard pitches={allPitches} />
          )}
          {currentView === 'profile' && (
            <UserProfile
              user={user}
              onUpdate={handleUserUpdate}
              pitches={pitches}
            />
          )}
          {currentView === 'learning' && (
            <Learning
              user={user}
              onComplete={handleLearningComplete}
            />
          )}
          {currentView === 'prototypes' && (
            <PrototypePitches
              pitches={availablePrototypePitches}
              onInvest={handleInvestment}
              onGoalReached={handlePitchGoalReached}
              user={user}
            />
          )}
          {currentView === 'simulation' && (
            <BusinessSimulation
              user={user}
              onUpdate={handleUserUpdate}
            />
          )}
          {currentView === 'investment' && (
            <ProfessionalInvestmentDashboard
              user={user}
              onUserUpdate={handleUserUpdate}
              isDemo={!advancedTrialActive}
            />
          )}

          {/* Professional Trading Interface (overlay or conditional) */}
          {showProfessionalTrading && (
            <BinanceStyleTradingDashboard
              user={user}
              onUserUpdate={handleUserUpdate}
              isDemo={true}
            />
          )}
        </motion.main>
      </AnimatePresence>

      {/* Mobile App Preview Modal */}
      <MobileAppPreview 
        isOpen={showMobilePreview}
        onClose={() => setShowMobilePreview(false)}
      />

      {/* Subscription Modal */}
      <SubscriptionModal
        isOpen={showSubscriptionModal}
        onClose={() => setShowSubscriptionModal(false)}
        user={user}
        onUpgrade={(planId: string) => {
          // The actual upgrade will be handled by Stripe
          setShowSubscriptionModal(false);
        }}
      />

      {/* AI Coaching Modal */}
      <AICoachingModal
        isOpen={showAICoaching}
        onClose={() => setShowAICoaching(false)}
        user={user}
        pitch={currentPitch}
        onUseTokens={handleUseAITokens}
      />

      {/* Advanced Chatbot */}
      <AdvancedChatbot
        isOpen={showChatbot}
        onClose={() => setShowChatbot(false)}
        user={user}
        onUseTokens={handleUseAITokens}
        position="bottom-right"
        theme="gradient"
      />

      {/* Trial Achievement System */}
      <TrialAchievementSystem
        user={user}
        onUserUpdate={handleUserUpdate}
        isOpen={showTrialAchievements}
        onClose={() => setShowTrialAchievements(false)}
      />
      {/* Achievement Popup */}
      {showAchievement && newAchievement && (
        <AchievementPopup
          badge={newAchievement}
          onClose={() => {
            setShowAchievement(false);
            setNewAchievement(null);
          }}
        />
      )}

      {/* Message Popup */}
      {showMessage && (
        <MessagePopup
          type={messageType}
          message={messageContent}
          onClose={() => setShowMessage(false)}
        />
      )}
    </div>
  );
}

export default App;