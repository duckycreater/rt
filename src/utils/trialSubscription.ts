// Trial Subscription Management System
export interface TrialSubscription {
  userId: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  features: string[];
}

const TRIAL_DURATION_DAYS = 7;
const TRIAL_STORAGE_KEY = 'trial_subscription';

// Start a new trial subscription
export const startTrialSubscription = async (userId: string): Promise<boolean> => {
  try {
    const existingTrial = getTrialData();
    
    // Check if user already had a trial
    if (existingTrial && existingTrial.userId === userId) {
      return false; // User already used their trial
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + TRIAL_DURATION_DAYS);

    const trialData: TrialSubscription = {
      userId,
      startDate,
      endDate,
      isActive: true,
      features: [
        'unlimited_pitches',
        'ai_tokens_1000',
        'advanced_analytics',
        'ai_coaching',
        'market_insights',
        'priority_support'
      ]
    };

    localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify({
      ...trialData,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString()
    }));

    return true;
  } catch (error) {
    console.error('Error starting trial subscription:', error);
    return false;
  }
};

// Check if trial is currently active
export const isTrialActive = (): boolean => {
  try {
    const trialData = getTrialData();
    if (!trialData) return false;

    const now = new Date();
    const endDate = new Date(trialData.endDate);
    
    return trialData.isActive && now < endDate;
  } catch (error) {
    console.error('Error checking trial status:', error);
    return false;
  }
};

// Get trial end date
export const getTrialEndDate = (): Date | null => {
  try {
    const trialData = getTrialData();
    if (!trialData) return null;

    return new Date(trialData.endDate);
  } catch (error) {
    console.error('Error getting trial end date:', error);
    return null;
  }
};

// Get trial start date
export const getTrialStartDate = (): Date | null => {
  try {
    const trialData = getTrialData();
    if (!trialData) return null;

    return new Date(trialData.startDate);
  } catch (error) {
    console.error('Error getting trial start date:', error);
    return null;
  }
};

// Get remaining days in trial
export const getTrialDaysRemaining = (): number => {
  try {
    const endDate = getTrialEndDate();
    if (!endDate) return 0;

    const now = new Date();
    const diffTime = endDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
  } catch (error) {
    console.error('Error calculating remaining days:', error);
    return 0;
  }
};

// Get trial hours remaining
export const getTrialHoursRemaining = (): number => {
  try {
    const endDate = getTrialEndDate();
    if (!endDate) return 0;

    const now = new Date();
    const diffTime = endDate.getTime() - now.getTime();
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    
    return Math.max(0, diffHours);
  } catch (error) {
    console.error('Error calculating remaining hours:', error);
    return 0;
  }
};

// Get trial time remaining in detailed format
export const getTrialTimeRemaining = (): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
} => {
  try {
    const endDate = getTrialEndDate();
    if (!endDate) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    }

    const now = new Date();
    const diffTime = endDate.getTime() - now.getTime();
    
    if (diffTime <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
    }

    const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diffTime % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffTime % (1000 * 60)) / 1000);

    return { days, hours, minutes, seconds, total: diffTime };
  } catch (error) {
    console.error('Error calculating time remaining:', error);
    return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
  }
};

// End trial subscription
export const endTrialSubscription = (): boolean => {
  try {
    const trialData = getTrialData();
    if (!trialData) return false;

    const updatedTrial = {
      ...trialData,
      isActive: false
    };

    localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(updatedTrial));
    return true;
  } catch (error) {
    console.error('Error ending trial subscription:', error);
    return false;
  }
};

// Check if user has used their trial
export const hasUsedTrial = (userId: string): boolean => {
  try {
    const trialData = getTrialData();
    return trialData?.userId === userId;
  } catch (error) {
    console.error('Error checking trial usage:', error);
    return false;
  }
};

// Get trial features
export const getTrialFeatures = (): string[] => {
  try {
    const trialData = getTrialData();
    return trialData?.features || [];
  } catch (error) {
    console.error('Error getting trial features:', error);
    return [];
  }
};

// Check if specific feature is available in trial
export const hasTrialFeature = (feature: string): boolean => {
  try {
    if (!isTrialActive()) return false;
    
    const features = getTrialFeatures();
    return features.includes(feature);
  } catch (error) {
    console.error('Error checking trial feature:', error);
    return false;
  }
};

// Get trial progress percentage
export const getTrialProgress = (): number => {
  try {
    const startDate = getTrialStartDate();
    const endDate = getTrialEndDate();
    
    if (!startDate || !endDate) return 0;

    const now = new Date();
    const totalDuration = endDate.getTime() - startDate.getTime();
    const elapsed = now.getTime() - startDate.getTime();
    
    return Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
  } catch (error) {
    console.error('Error calculating trial progress:', error);
    return 0;
  }
};

// Clear trial data (for testing or reset)
export const clearTrialData = (): void => {
  try {
    localStorage.removeItem(TRIAL_STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing trial data:', error);
  }
};

// Helper function to get trial data from localStorage
const getTrialData = (): TrialSubscription | null => {
  try {
    const data = localStorage.getItem(TRIAL_STORAGE_KEY);
    if (!data) return null;

    const parsed = JSON.parse(data);
    return {
      ...parsed,
      startDate: new Date(parsed.startDate),
      endDate: new Date(parsed.endDate)
    };
  } catch (error) {
    console.error('Error parsing trial data:', error);
    return null;
  }
};

// Export trial subscription status for components
export const getTrialStatus = () => {
  const isActive = isTrialActive();
  const endDate = getTrialEndDate();
  const daysRemaining = getTrialDaysRemaining();
  const progress = getTrialProgress();
  const timeRemaining = getTrialTimeRemaining();

  return {
    isActive,
    endDate,
    daysRemaining,
    progress,
    timeRemaining,
    features: getTrialFeatures()
  };
};