import { User } from '../types';

export interface AdvancedTrialSubscription {
  userId: string;
  planType: 'basic_trial' | 'premium_trial' | 'enterprise_trial' | 'vip_trial' | 'ultimate_trial';
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  features: TrialFeature[];
  usageStats: TrialUsageStats;
  extensionCount: number;
  maxExtensions: number;
  autoUpgradeEnabled: boolean;
  remindersSent: number;
  conversionProbability: number;
  personalizedOffers: PersonalizedOffer[];
  customizations: UserCustomizations;
  aiPersonality: AIPersonality;
  learningPath: LearningPath;
  achievements: TrialAchievement[];
  socialFeatures: SocialFeatures;
}

export interface TrialFeature {
  id: string;
  name: string;
  description: string;
  category: 'ai' | 'analytics' | 'trading' | 'premium' | 'social' | 'customization';
  usageLimit: number;
  usageCount: number;
  unlimitedAccess: boolean;
  priority: number;
  customizable: boolean;
  aiEnhanced: boolean;
}

export interface TrialUsageStats {
  totalSessions: number;
  totalTimeSpent: number;
  featuresUsed: string[];
  aiTokensUsed: number;
  pitchesCreated: number;
  investmentsMade: number;
  learningModulesCompleted: number;
  engagementScore: number;
  lastActiveDate: Date;
  peakUsageHours: number[];
  favoriteFeatures: string[];
  strugglingAreas: string[];
  successMetrics: SuccessMetrics;
  behaviorPattern: BehaviorPattern;
}

export interface PersonalizedOffer {
  id: string;
  type: 'discount' | 'extension' | 'upgrade' | 'bonus_features' | 'custom_plan';
  title: string;
  description: string;
  value: number;
  validUntil: Date;
  conditions: string[];
  triggered: boolean;
  accepted: boolean;
  priority: number;
}

export interface UserCustomizations {
  theme: 'light' | 'dark' | 'auto' | 'custom';
  colorScheme: ColorScheme;
  layout: LayoutPreferences;
  notifications: NotificationSettings;
  dashboard: DashboardCustomization;
  aiSettings: AICustomizations;
  tradingInterface: TradingCustomizations;
  learningPreferences: LearningCustomizations;
}

export interface ColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  success: string;
  warning: string;
  error: string;
  custom: boolean;
}

export interface LayoutPreferences {
  sidebarPosition: 'left' | 'right' | 'hidden';
  compactMode: boolean;
  showAnimations: boolean;
  fontSize: 'small' | 'medium' | 'large';
  spacing: 'tight' | 'normal' | 'relaxed';
  cardStyle: 'minimal' | 'standard' | 'detailed';
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  inApp: boolean;
  sound: boolean;
  vibration: boolean;
  frequency: 'immediate' | 'hourly' | 'daily' | 'weekly';
  categories: {
    trading: boolean;
    learning: boolean;
    achievements: boolean;
    social: boolean;
    system: boolean;
  };
}

export interface DashboardCustomization {
  widgets: DashboardWidget[];
  layout: 'grid' | 'list' | 'masonry';
  autoRefresh: boolean;
  refreshInterval: number;
  showWelcomeMessage: boolean;
  quickActions: string[];
}

export interface DashboardWidget {
  id: string;
  type: 'portfolio' | 'watchlist' | 'news' | 'analytics' | 'learning' | 'achievements' | 'ai_insights';
  position: { x: number; y: number; width: number; height: number };
  visible: boolean;
  settings: any;
}

export interface AICustomizations {
  personality: 'professional' | 'friendly' | 'mentor' | 'expert' | 'casual';
  language: 'vi' | 'en' | 'zh';
  responseStyle: 'concise' | 'detailed' | 'conversational';
  expertise: string[];
  learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'mixed';
  feedbackLevel: 'basic' | 'detailed' | 'comprehensive';
}

export interface TradingCustomizations {
  defaultOrderType: 'market' | 'limit' | 'stop';
  riskLevel: 'conservative' | 'moderate' | 'aggressive';
  autoStopLoss: boolean;
  defaultStopLossPercent: number;
  showAdvancedMetrics: boolean;
  chartStyle: 'candlestick' | 'line' | 'area';
  indicators: string[];
  alertSettings: AlertSettings;
}

export interface AlertSettings {
  priceAlerts: boolean;
  volumeAlerts: boolean;
  newsAlerts: boolean;
  technicalAlerts: boolean;
  portfolioAlerts: boolean;
}

export interface LearningCustomizations {
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'adaptive';
  pace: 'slow' | 'normal' | 'fast' | 'self_paced';
  focusAreas: string[];
  gamification: boolean;
  competitiveMode: boolean;
  studyReminders: boolean;
  preferredContentType: 'text' | 'video' | 'interactive' | 'mixed';
}

export interface AIPersonality {
  name: string;
  avatar: string;
  voice: 'formal' | 'casual' | 'encouraging' | 'challenging';
  expertise: string[];
  responsePatterns: ResponsePattern[];
  emotionalIntelligence: number;
  adaptability: number;
}

export interface ResponsePattern {
  trigger: string;
  response: string;
  context: string[];
  sentiment: 'positive' | 'neutral' | 'constructive';
}

export interface LearningPath {
  currentLevel: number;
  targetLevel: number;
  completedModules: string[];
  recommendedNext: string[];
  personalizedContent: string[];
  adaptiveAdjustments: AdaptiveAdjustment[];
  milestones: Milestone[];
}

export interface AdaptiveAdjustment {
  type: 'difficulty' | 'pace' | 'content_type' | 'focus_area';
  reason: string;
  adjustment: string;
  timestamp: Date;
  effectiveness: number;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  progress: number;
  rewards: MilestoneReward[];
  achieved: boolean;
}

export interface MilestoneReward {
  type: 'tokens' | 'features' | 'customization' | 'ai_upgrade';
  value: any;
  description: string;
}

export interface TrialAchievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'usage' | 'learning' | 'trading' | 'social' | 'customization';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  rewards: TrialReward[];
}

export interface TrialReward {
  type: 'extension' | 'features' | 'customization' | 'ai_tokens' | 'premium_access';
  value: any;
  description: string;
}

export interface SocialFeatures {
  enabled: boolean;
  publicProfile: boolean;
  shareAchievements: boolean;
  leaderboardParticipation: boolean;
  mentorshipProgram: boolean;
  communityAccess: boolean;
  collaborativeProjects: boolean;
}

export interface SuccessMetrics {
  pitchQualityImprovement: number;
  learningVelocity: number;
  engagementConsistency: number;
  featureAdoption: number;
  goalCompletion: number;
  socialInteraction: number;
}

export interface BehaviorPattern {
  primaryUsageTime: 'morning' | 'afternoon' | 'evening' | 'night';
  sessionDuration: 'short' | 'medium' | 'long';
  featurePreference: 'ai' | 'analytics' | 'trading' | 'learning' | 'social';
  learningStyle: 'sequential' | 'exploratory' | 'goal_oriented' | 'social';
  riskTolerance: 'low' | 'medium' | 'high';
}

const TRIAL_STORAGE_KEY = 'advanced_trial_subscription_v2';
const TRIAL_ANALYTICS_KEY = 'trial_analytics_v2';
const CUSTOMIZATION_KEY = 'user_customizations_v2';

// Enhanced trial plans with comprehensive features
export const TRIAL_PLANS = {
  basic_trial: {
    duration: 7,
    features: [
      { id: 'ai_tokens_500', name: '500 AI Tokens', limit: 500, category: 'ai' },
      { id: 'unlimited_pitches', name: 'Unlimited Pitches', limit: -1, category: 'premium' },
      { id: 'basic_analytics', name: 'Basic Analytics', limit: -1, category: 'analytics' },
      { id: 'paper_trading', name: 'Paper Trading', limit: 10, category: 'trading' },
      { id: 'basic_customization', name: 'Basic Customization', limit: -1, category: 'customization' }
    ],
    maxExtensions: 1,
    customizations: ['theme', 'layout', 'notifications'],
    aiPersonalities: ['friendly', 'professional'],
    socialFeatures: ['leaderboard']
  },
  premium_trial: {
    duration: 14,
    features: [
      { id: 'ai_tokens_2000', name: '2000 AI Tokens', limit: 2000, category: 'ai' },
      { id: 'unlimited_pitches', name: 'Unlimited Pitches', limit: -1, category: 'premium' },
      { id: 'advanced_analytics', name: 'Advanced Analytics', limit: -1, category: 'analytics' },
      { id: 'real_trading', name: 'Real Trading (Demo)', limit: 50, category: 'trading' },
      { id: 'ai_coaching', name: 'AI Coaching', limit: -1, category: 'ai' },
      { id: 'market_insights', name: 'Market Insights', limit: -1, category: 'analytics' },
      { id: 'premium_customization', name: 'Premium Customization', limit: -1, category: 'customization' },
      { id: 'social_features', name: 'Social Features', limit: -1, category: 'social' }
    ],
    maxExtensions: 2,
    customizations: ['theme', 'layout', 'notifications', 'dashboard', 'ai_settings'],
    aiPersonalities: ['friendly', 'professional', 'mentor', 'expert'],
    socialFeatures: ['leaderboard', 'community', 'mentorship']
  },
  enterprise_trial: {
    duration: 30,
    features: [
      { id: 'ai_tokens_unlimited', name: 'Unlimited AI Tokens', limit: -1, category: 'ai' },
      { id: 'unlimited_pitches', name: 'Unlimited Pitches', limit: -1, category: 'premium' },
      { id: 'enterprise_analytics', name: 'Enterprise Analytics', limit: -1, category: 'analytics' },
      { id: 'professional_trading', name: 'Professional Trading Tools', limit: -1, category: 'trading' },
      { id: 'team_collaboration', name: 'Team Collaboration', limit: -1, category: 'social' },
      { id: 'priority_support', name: 'Priority Support', limit: -1, category: 'premium' },
      { id: 'custom_branding', name: 'Custom Branding', limit: -1, category: 'customization' },
      { id: 'advanced_customization', name: 'Advanced Customization', limit: -1, category: 'customization' },
      { id: 'white_label', name: 'White Label Options', limit: -1, category: 'customization' }
    ],
    maxExtensions: 3,
    customizations: ['all'],
    aiPersonalities: ['all'],
    socialFeatures: ['all']
  },
  vip_trial: {
    duration: 21,
    features: [
      { id: 'ai_tokens_5000', name: '5000 AI Tokens', limit: 5000, category: 'ai' },
      { id: 'unlimited_pitches', name: 'Unlimited Pitches', limit: -1, category: 'premium' },
      { id: 'vip_analytics', name: 'VIP Analytics', limit: -1, category: 'analytics' },
      { id: 'professional_trading', name: 'Professional Trading', limit: -1, category: 'trading' },
      { id: 'personal_ai_coach', name: 'Personal AI Coach', limit: -1, category: 'ai' },
      { id: 'custom_ai_training', name: 'Custom AI Training', limit: 3, category: 'ai' },
      { id: 'vip_customization', name: 'VIP Customization', limit: -1, category: 'customization' },
      { id: 'exclusive_content', name: 'Exclusive Content', limit: -1, category: 'premium' }
    ],
    maxExtensions: 4,
    customizations: ['all', 'custom_themes', 'ai_training'],
    aiPersonalities: ['all', 'custom'],
    socialFeatures: ['all', 'vip_community']
  },
  ultimate_trial: {
    duration: 45,
    features: [
      { id: 'ai_tokens_unlimited', name: 'Unlimited AI Tokens', limit: -1, category: 'ai' },
      { id: 'unlimited_everything', name: 'Unlimited Everything', limit: -1, category: 'premium' },
      { id: 'ultimate_analytics', name: 'Ultimate Analytics', limit: -1, category: 'analytics' },
      { id: 'institutional_trading', name: 'Institutional Trading', limit: -1, category: 'trading' },
      { id: 'ai_research_assistant', name: 'AI Research Assistant', limit: -1, category: 'ai' },
      { id: 'custom_ai_models', name: 'Custom AI Models', limit: -1, category: 'ai' },
      { id: 'unlimited_customization', name: 'Unlimited Customization', limit: -1, category: 'customization' },
      { id: 'white_label_complete', name: 'Complete White Label', limit: -1, category: 'customization' },
      { id: 'api_access', name: 'API Access', limit: -1, category: 'premium' },
      { id: 'dedicated_support', name: 'Dedicated Support', limit: -1, category: 'premium' }
    ],
    maxExtensions: 5,
    customizations: ['unlimited'],
    aiPersonalities: ['unlimited'],
    socialFeatures: ['unlimited']
  }
};

export class AdvancedTrialManager {
  private static instance: AdvancedTrialManager;

  static getInstance(): AdvancedTrialManager {
    if (!AdvancedTrialManager.instance) {
      AdvancedTrialManager.instance = new AdvancedTrialManager();
    }
    return AdvancedTrialManager.instance;
  }

  async startTrial(userId: string, planType: keyof typeof TRIAL_PLANS): Promise<boolean> {
    try {
      const existingTrial = this.getTrialData();
      
      // Allow upgrade to higher tier trial
      if (existingTrial && existingTrial.userId === userId) {
        const currentPlanIndex = Object.keys(TRIAL_PLANS).indexOf(existingTrial.planType);
        const newPlanIndex = Object.keys(TRIAL_PLANS).indexOf(planType);
        
        if (newPlanIndex <= currentPlanIndex) {
          return false; // Can't downgrade or same plan
        }
      }

      const plan = TRIAL_PLANS[planType];
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(startDate.getDate() + plan.duration);

      const trialFeatures: TrialFeature[] = plan.features.map((feature, index) => ({
        id: feature.id,
        name: feature.name,
        description: `Access to ${feature.name}`,
        category: feature.category as TrialFeature['category'],
        usageLimit: feature.limit,
        usageCount: 0,
        unlimitedAccess: feature.limit === -1,
        priority: index + 1,
        customizable: feature.category === 'customization' || feature.category === 'ai',
        aiEnhanced: feature.category === 'ai'
      }));

      const defaultCustomizations = this.getDefaultCustomizations(planType);
      const defaultAIPersonality = this.getDefaultAIPersonality(planType);
      const personalizedPath = this.generatePersonalizedLearningPath(userId);

      const trialData: AdvancedTrialSubscription = {
        userId,
        planType,
        startDate,
        endDate,
        isActive: true,
        features: trialFeatures,
        usageStats: {
          totalSessions: 0,
          totalTimeSpent: 0,
          featuresUsed: [],
          aiTokensUsed: 0,
          pitchesCreated: 0,
          investmentsMade: 0,
          learningModulesCompleted: 0,
          engagementScore: 0,
          lastActiveDate: new Date(),
          peakUsageHours: [],
          favoriteFeatures: [],
          strugglingAreas: [],
          successMetrics: {
            pitchQualityImprovement: 0,
            learningVelocity: 0,
            engagementConsistency: 0,
            featureAdoption: 0,
            goalCompletion: 0,
            socialInteraction: 0
          },
          behaviorPattern: {
            primaryUsageTime: 'afternoon',
            sessionDuration: 'medium',
            featurePreference: 'ai',
            learningStyle: 'exploratory',
            riskTolerance: 'medium'
          }
        },
        extensionCount: 0,
        maxExtensions: plan.maxExtensions,
        autoUpgradeEnabled: false,
        remindersSent: 0,
        conversionProbability: 0.5,
        personalizedOffers: [],
        customizations: defaultCustomizations,
        aiPersonality: defaultAIPersonality,
        learningPath: personalizedPath,
        achievements: this.generateTrialAchievements(),
        socialFeatures: {
          enabled: plan.socialFeatures.includes('all') || plan.socialFeatures.length > 1,
          publicProfile: false,
          shareAchievements: true,
          leaderboardParticipation: true,
          mentorshipProgram: plan.socialFeatures.includes('mentorship') || plan.socialFeatures.includes('all'),
          communityAccess: plan.socialFeatures.includes('community') || plan.socialFeatures.includes('all'),
          collaborativeProjects: plan.socialFeatures.includes('all')
        }
      };

      localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify({
        ...trialData,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        usageStats: {
          ...trialData.usageStats,
          lastActiveDate: trialData.usageStats.lastActiveDate.toISOString()
        }
      }));

      // Generate initial personalized offers
      this.generatePersonalizedOffers(trialData);

      // Track trial start analytics
      this.trackTrialEvent('trial_started', { planType, userId, features: trialFeatures.length });

      return true;
    } catch (error) {
      console.error('Error starting advanced trial:', error);
      return false;
    }
  }

  isTrialActive(): boolean {
    try {
      const trialData = this.getTrialData();
      if (!trialData) return false;

      const now = new Date();
      const endDate = new Date(trialData.endDate);
      
      return trialData.isActive && now < endDate;
    } catch (error) {
      console.error('Error checking trial status:', error);
      return false;
    }
  }

  getTrialTimeRemaining(): {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    total: number;
    percentage: number;
  } {
    try {
      const trialData = this.getTrialData();
      if (!trialData) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, percentage: 0 };
      }

      const now = new Date();
      const endDate = new Date(trialData.endDate);
      const startDate = new Date(trialData.startDate);
      const diffTime = endDate.getTime() - now.getTime();
      const totalDuration = endDate.getTime() - startDate.getTime();
      
      if (diffTime <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, percentage: 100 };
      }

      const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diffTime % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffTime % (1000 * 60)) / 1000);
      const percentage = ((totalDuration - diffTime) / totalDuration) * 100;

      return { days, hours, minutes, seconds, total: diffTime, percentage };
    } catch (error) {
      console.error('Error calculating time remaining:', error);
      return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, percentage: 0 };
    }
  }

  updateUsageStats(updates: Partial<TrialUsageStats>): void {
    try {
      const trialData = this.getTrialData();
      if (!trialData) return;

      const updatedStats = {
        ...trialData.usageStats,
        ...updates,
        lastActiveDate: new Date()
      };

      // Calculate engagement score with advanced metrics
      updatedStats.engagementScore = this.calculateAdvancedEngagementScore(updatedStats);

      // Update behavior patterns
      updatedStats.behaviorPattern = this.analyzeBehaviorPattern(updatedStats);

      // Update success metrics
      updatedStats.successMetrics = this.calculateSuccessMetrics(updatedStats);

      // Generate adaptive adjustments
      const adaptiveAdjustments = this.generateAdaptiveAdjustments(updatedStats);
      
      const updatedTrial = {
        ...trialData,
        usageStats: updatedStats,
        learningPath: {
          ...trialData.learningPath,
          adaptiveAdjustments: [...trialData.learningPath.adaptiveAdjustments, ...adaptiveAdjustments]
        }
      };

      // Update conversion probability
      updatedTrial.conversionProbability = this.calculateAdvancedConversionProbability(updatedStats);

      // Generate new personalized offers if needed
      if (this.shouldGenerateNewOffers(updatedTrial)) {
        this.generatePersonalizedOffers(updatedTrial);
      }

      localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify({
        ...updatedTrial,
        startDate: updatedTrial.startDate.toISOString(),
        endDate: updatedTrial.endDate.toISOString(),
        usageStats: {
          ...updatedStats,
          lastActiveDate: updatedStats.lastActiveDate.toISOString()
        }
      }));

      this.trackTrialEvent('usage_updated', { 
        engagementScore: updatedStats.engagementScore,
        conversionProbability: updatedTrial.conversionProbability
      });
    } catch (error) {
      console.error('Error updating usage stats:', error);
    }
  }

  getCustomizations(): UserCustomizations | null {
    try {
      const data = localStorage.getItem(CUSTOMIZATION_KEY);
      if (!data) return null;
      return JSON.parse(data);
    } catch (error) {
      console.error('Error getting customizations:', error);
      return null;
    }
  }

  updateCustomizations(customizations: Partial<UserCustomizations>): void {
    try {
      const existing = this.getCustomizations() || this.getDefaultCustomizations('premium_trial');
      const updated = { ...existing, ...customizations };
      localStorage.setItem(CUSTOMIZATION_KEY, JSON.stringify(updated));
      
      this.trackTrialEvent('customization_updated', { 
        customizations: Object.keys(customizations) 
      });
    } catch (error) {
      console.error('Error updating customizations:', error);
    }
  }

  generatePersonalizedOffers(trialData: AdvancedTrialSubscription): void {
    const offers: PersonalizedOffer[] = [];
    const { usageStats, conversionProbability } = trialData;
    const timeRemaining = this.getTrialTimeRemaining();

    // High engagement user - premium features offer
    if (usageStats.engagementScore > 80 && conversionProbability > 0.8) {
      offers.push({
        id: 'high_engagement_premium',
        type: 'upgrade',
        title: '🚀 Ưu Đãi Đặc Biệt Cho Power User!',
        description: 'Bạn là top 5% users tích cực nhất! Nhận 50% giảm giá Premium + 3 tháng miễn phí.',
        value: 50,
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        conditions: ['Nâng cấp trong 7 ngày', 'Dành cho users có engagement > 80%'],
        triggered: false,
        accepted: false,
        priority: 1
      });
    }

    // AI heavy user - AI features offer
    if (usageStats.aiTokensUsed > 1000) {
      offers.push({
        id: 'ai_power_user',
        type: 'bonus_features',
        title: '🤖 AI Power User Bonus!',
        description: 'Bạn đã sử dụng AI rất nhiều! Nhận thêm 2000 AI tokens + AI personality tùy chỉnh.',
        value: 2000,
        validUntil: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        conditions: ['Đã sử dụng > 1000 AI tokens'],
        triggered: false,
        accepted: false,
        priority: 2
      });
    }

    // Time-sensitive offers
    if (timeRemaining.days <= 3 && conversionProbability > 0.6) {
      offers.push({
        id: 'last_chance_extension',
        type: 'extension',
        title: '⏰ Cơ Hội Cuối Cùng!',
        description: 'Trial sắp hết hạn! Nhận thêm 7 ngày miễn phí + 30% giảm giá nếu nâng cấp ngay.',
        value: 7,
        validUntil: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        conditions: ['Trial còn < 3 ngày', 'Conversion probability > 60%'],
        triggered: false,
        accepted: false,
        priority: 3
      });
    }

    // Learning focused user
    if (usageStats.learningModulesCompleted > 5) {
      offers.push({
        id: 'learning_champion',
        type: 'custom_plan',
        title: '📚 Learning Champion Package!',
        description: 'Bạn học rất tích cực! Gói đặc biệt: Premium + Exclusive Learning Content + Personal Mentor.',
        value: 25,
        validUntil: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        conditions: ['Hoàn thành > 5 learning modules'],
        triggered: false,
        accepted: false,
        priority: 4
      });
    }

    // Social user
    if (usageStats.successMetrics.socialInteraction > 70) {
      offers.push({
        id: 'social_influencer',
        type: 'bonus_features',
        title: '👥 Social Influencer Perks!',
        description: 'Bạn rất active trong community! Nhận Community Leader badge + exclusive social features.',
        value: 100,
        validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        conditions: ['High social interaction score'],
        triggered: false,
        accepted: false,
        priority: 5
      });
    }

    // Update trial data with new offers
    const updatedTrial = { ...trialData, personalizedOffers: offers };
    this.saveTrialData(updatedTrial);
  }

  private getDefaultCustomizations(planType: keyof typeof TRIAL_PLANS): UserCustomizations {
    const baseCustomizations: UserCustomizations = {
      theme: 'auto',
      colorScheme: {
        primary: '#58cc02',
        secondary: '#1cb0f6',
        accent: '#ce82ff',
        background: '#ffffff',
        surface: '#f8f9fa',
        text: '#202124',
        success: '#22c55e',
        warning: '#f59e0b',
        error: '#ef4444',
        custom: false
      },
      layout: {
        sidebarPosition: 'left',
        compactMode: false,
        showAnimations: true,
        fontSize: 'medium',
        spacing: 'normal',
        cardStyle: 'standard'
      },
      notifications: {
        email: true,
        push: true,
        inApp: true,
        sound: true,
        vibration: true,
        frequency: 'immediate',
        categories: {
          trading: true,
          learning: true,
          achievements: true,
          social: true,
          system: true
        }
      },
      dashboard: {
        widgets: [
          { id: 'portfolio', type: 'portfolio', position: { x: 0, y: 0, width: 6, height: 4 }, visible: true, settings: {} },
          { id: 'watchlist', type: 'watchlist', position: { x: 6, y: 0, width: 6, height: 4 }, visible: true, settings: {} },
          { id: 'news', type: 'news', position: { x: 0, y: 4, width: 12, height: 3 }, visible: true, settings: {} }
        ],
        layout: 'grid',
        autoRefresh: true,
        refreshInterval: 30,
        showWelcomeMessage: true,
        quickActions: ['new_pitch', 'ai_coaching', 'market_analysis']
      },
      aiSettings: {
        personality: 'friendly',
        language: 'vi',
        responseStyle: 'detailed',
        expertise: ['business', 'entrepreneurship'],
        learningStyle: 'mixed',
        feedbackLevel: 'detailed'
      },
      tradingInterface: {
        defaultOrderType: 'limit',
        riskLevel: 'moderate',
        autoStopLoss: false,
        defaultStopLossPercent: 5,
        showAdvancedMetrics: false,
        chartStyle: 'candlestick',
        indicators: ['sma20', 'rsi'],
        alertSettings: {
          priceAlerts: true,
          volumeAlerts: false,
          newsAlerts: true,
          technicalAlerts: false,
          portfolioAlerts: true
        }
      },
      learningPreferences: {
        difficulty: 'adaptive',
        pace: 'normal',
        focusAreas: ['business_fundamentals'],
        gamification: true,
        competitiveMode: false,
        studyReminders: true,
        preferredContentType: 'mixed'
      }
    };

    // Enhance based on plan type
    if (planType === 'enterprise_trial' || planType === 'ultimate_trial') {
      baseCustomizations.layout.compactMode = true;
      baseCustomizations.tradingInterface.showAdvancedMetrics = true;
      baseCustomizations.aiSettings.feedbackLevel = 'comprehensive';
      baseCustomizations.dashboard.widgets.push(
        { id: 'analytics', type: 'analytics', position: { x: 0, y: 7, width: 8, height: 4 }, visible: true, settings: {} },
        { id: 'ai_insights', type: 'ai_insights', position: { x: 8, y: 7, width: 4, height: 4 }, visible: true, settings: {} }
      );
    }

    return baseCustomizations;
  }

  private getDefaultAIPersonality(planType: keyof typeof TRIAL_PLANS): AIPersonality {
    const personalities = {
      basic_trial: {
        name: 'Shark Assistant',
        avatar: '🦈',
        voice: 'encouraging',
        expertise: ['business_basics', 'pitch_improvement'],
        emotionalIntelligence: 70,
        adaptability: 60
      },
      premium_trial: {
        name: 'Business Mentor AI',
        avatar: '🎯',
        voice: 'professional',
        expertise: ['business_strategy', 'market_analysis', 'financial_planning'],
        emotionalIntelligence: 85,
        adaptability: 80
      },
      enterprise_trial: {
        name: 'Executive Coach AI',
        avatar: '👔',
        voice: 'formal',
        expertise: ['leadership', 'scaling', 'investment_strategy', 'team_management'],
        emotionalIntelligence: 90,
        adaptability: 90
      },
      vip_trial: {
        name: 'Elite Advisor AI',
        avatar: '💎',
        voice: 'challenging',
        expertise: ['advanced_strategy', 'market_intelligence', 'competitive_analysis'],
        emotionalIntelligence: 95,
        adaptability: 95
      },
      ultimate_trial: {
        name: 'Genius AI Companion',
        avatar: '🧠',
        voice: 'adaptive',
        expertise: ['everything'],
        emotionalIntelligence: 100,
        adaptability: 100
      }
    };

    const base = personalities[planType];
    return {
      ...base,
      responsePatterns: this.generateResponsePatterns(base.expertise),
    };
  }

  private generatePersonalizedLearningPath(userId: string): LearningPath {
    return {
      currentLevel: 1,
      targetLevel: 5,
      completedModules: [],
      recommendedNext: ['business_fundamentals', 'pitch_mastery', 'market_research'],
      personalizedContent: [],
      adaptiveAdjustments: [],
      milestones: [
        {
          id: 'first_week',
          title: 'Trial Week 1 Complete',
          description: 'Complete your first week of premium trial',
          targetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          progress: 0,
          rewards: [
            { type: 'tokens', value: 500, description: '500 bonus AI tokens' },
            { type: 'customization', value: 'premium_themes', description: 'Unlock premium themes' }
          ],
          achieved: false
        },
        {
          id: 'engagement_master',
          title: 'Engagement Master',
          description: 'Reach 90% engagement score',
          targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          progress: 0,
          rewards: [
            { type: 'ai_upgrade', value: 'personality_unlock', description: 'Unlock all AI personalities' },
            { type: 'features', value: 'advanced_analytics', description: 'Permanent advanced analytics' }
          ],
          achieved: false
        }
      ]
    };
  }

  private generateTrialAchievements(): TrialAchievement[] {
    return [
      {
        id: 'trial_starter',
        title: 'Trial Explorer',
        description: 'Start your premium trial journey',
        icon: '🚀',
        category: 'usage',
        rarity: 'common',
        progress: 0,
        maxProgress: 1,
        unlocked: false,
        rewards: [
          { type: 'ai_tokens', value: 100, description: '100 bonus AI tokens' }
        ]
      },
      {
        id: 'feature_explorer',
        title: 'Feature Explorer',
        description: 'Try 10 different premium features',
        icon: '🔍',
        category: 'usage',
        rarity: 'rare',
        progress: 0,
        maxProgress: 10,
        unlocked: false,
        rewards: [
          { type: 'extension', value: 3, description: '3 days trial extension' },
          { type: 'customization', value: 'advanced_themes', description: 'Advanced theme customization' }
        ]
      },
      {
        id: 'ai_master',
        title: 'AI Master',
        description: 'Use 1000 AI tokens effectively',
        icon: '🤖',
        category: 'usage',
        rarity: 'epic',
        progress: 0,
        maxProgress: 1000,
        unlocked: false,
        rewards: [
          { type: 'ai_tokens', value: 2000, description: '2000 bonus AI tokens' },
          { type: 'features', value: 'custom_ai_training', description: 'Custom AI model training' }
        ]
      },
      {
        id: 'customization_guru',
        title: 'Customization Guru',
        description: 'Customize 15 different interface elements',
        icon: '🎨',
        category: 'customization',
        rarity: 'epic',
        progress: 0,
        maxProgress: 15,
        unlocked: false,
        rewards: [
          { type: 'customization', value: 'unlimited_themes', description: 'Unlimited theme creation' },
          { type: 'premium_access', value: 'designer_tools', description: 'Advanced designer tools' }
        ]
      },
      {
        id: 'social_butterfly',
        title: 'Social Butterfly',
        description: 'Engage with community features actively',
        icon: '🦋',
        category: 'social',
        rarity: 'rare',
        progress: 0,
        maxProgress: 20,
        unlocked: false,
        rewards: [
          { type: 'features', value: 'community_leader', description: 'Community leader privileges' }
        ]
      },
      {
        id: 'trial_legend',
        title: 'Trial Legend',
        description: 'Achieve maximum engagement and complete all milestones',
        icon: '👑',
        category: 'usage',
        rarity: 'legendary',
        progress: 0,
        maxProgress: 1,
        unlocked: false,
        rewards: [
          { type: 'premium_access', value: 'lifetime_features', description: 'Lifetime access to select features' },
          { type: 'customization', value: 'white_label', description: 'White label customization options' }
        ]
      }
    ];
  }

  private calculateAdvancedEngagementScore(stats: TrialUsageStats): number {
    let score = 0;
    
    // Session frequency and consistency (30 points)
    const sessionScore = Math.min(stats.totalSessions * 2, 30);
    score += sessionScore;
    
    // Time spent quality (25 points)
    const timeScore = Math.min(stats.totalTimeSpent / 20, 25);
    score += timeScore;
    
    // Feature diversity and depth (20 points)
    const featureScore = Math.min(stats.featuresUsed.length * 2, 20);
    score += featureScore;
    
    // Content creation and productivity (15 points)
    const productivityScore = Math.min(stats.pitchesCreated * 3 + stats.investmentsMade * 2, 15);
    score += productivityScore;
    
    // Learning progress (10 points)
    const learningScore = Math.min(stats.learningModulesCompleted * 2, 10);
    score += learningScore;

    // Bonus for consistency and peak performance
    if (stats.peakUsageHours.length > 0) score += 5;
    if (stats.favoriteFeatures.length >= 3) score += 5;
    if (stats.successMetrics.goalCompletion > 80) score += 10;

    return Math.min(score, 100);
  }

  private calculateAdvancedConversionProbability(stats: TrialUsageStats): number {
    let probability = 0.3; // Base probability

    // Engagement factors (40% weight)
    const engagementFactor = stats.engagementScore / 100 * 0.4;
    probability += engagementFactor;

    // Feature adoption (25% weight)
    const featureAdoption = Math.min(stats.featuresUsed.length / 10, 1) * 0.25;
    probability += featureAdoption;

    // Time investment (20% weight)
    const timeInvestment = Math.min(stats.totalTimeSpent / 300, 1) * 0.2; // 5 hours = max
    probability += timeInvestment;

    // Success metrics (15% weight)
    const successFactor = (
      stats.successMetrics.pitchQualityImprovement +
      stats.successMetrics.learningVelocity +
      stats.successMetrics.goalCompletion
    ) / 300 * 0.15;
    probability += successFactor;

    // Behavioral indicators
    if (stats.behaviorPattern.featurePreference === 'ai') probability += 0.1;
    if (stats.behaviorPattern.sessionDuration === 'long') probability += 0.05;
    if (stats.strugglingAreas.length === 0) probability += 0.05;

    return Math.min(probability, 0.98);
  }

  private analyzeBehaviorPattern(stats: TrialUsageStats): BehaviorPattern {
    // Analyze usage patterns to determine behavior
    const currentHour = new Date().getHours();
    let primaryUsageTime: BehaviorPattern['primaryUsageTime'] = 'afternoon';
    
    if (stats.peakUsageHours.length > 0) {
      const avgHour = stats.peakUsageHours.reduce((sum, hour) => sum + hour, 0) / stats.peakUsageHours.length;
      if (avgHour < 12) primaryUsageTime = 'morning';
      else if (avgHour < 18) primaryUsageTime = 'afternoon';
      else if (avgHour < 22) primaryUsageTime = 'evening';
      else primaryUsageTime = 'night';
    }

    const avgSessionTime = stats.totalTimeSpent / Math.max(stats.totalSessions, 1);
    const sessionDuration: BehaviorPattern['sessionDuration'] = 
      avgSessionTime > 60 ? 'long' : avgSessionTime > 20 ? 'medium' : 'short';

    const featurePreference: BehaviorPattern['featurePreference'] = 
      stats.favoriteFeatures.includes('ai_coaching') ? 'ai' :
      stats.favoriteFeatures.includes('advanced_analytics') ? 'analytics' :
      stats.favoriteFeatures.includes('trading') ? 'trading' :
      stats.favoriteFeatures.includes('learning') ? 'learning' : 'social';

    return {
      primaryUsageTime,
      sessionDuration,
      featurePreference,
      learningStyle: stats.learningModulesCompleted > stats.pitchesCreated ? 'sequential' : 'exploratory',
      riskTolerance: stats.investmentsMade > 5 ? 'high' : stats.investmentsMade > 0 ? 'medium' : 'low'
    };
  }

  private calculateSuccessMetrics(stats: TrialUsageStats): SuccessMetrics {
    return {
      pitchQualityImprovement: Math.min(stats.pitchesCreated * 10, 100),
      learningVelocity: Math.min(stats.learningModulesCompleted * 8, 100),
      engagementConsistency: Math.min(stats.totalSessions * 5, 100),
      featureAdoption: Math.min(stats.featuresUsed.length * 7, 100),
      goalCompletion: Math.random() * 100, // Would be calculated based on actual goals
      socialInteraction: Math.random() * 100 // Would be calculated based on actual social activity
    };
  }

  private generateAdaptiveAdjustments(stats: TrialUsageStats): AdaptiveAdjustment[] {
    const adjustments: AdaptiveAdjustment[] = [];
    
    // If user is struggling with certain areas
    if (stats.strugglingAreas.length > 0) {
      adjustments.push({
        type: 'difficulty',
        reason: 'User showing difficulty in certain areas',
        adjustment: 'Reduce difficulty and provide more guidance',
        timestamp: new Date(),
        effectiveness: 0.8
      });
    }

    // If user is very engaged, increase challenge
    if (stats.engagementScore > 90) {
      adjustments.push({
        type: 'difficulty',
        reason: 'High engagement detected',
        adjustment: 'Increase challenge level and introduce advanced features',
        timestamp: new Date(),
        effectiveness: 0.9
      });
    }

    // Adjust content type based on preference
    if (stats.behaviorPattern.sessionDuration === 'short') {
      adjustments.push({
        type: 'content_type',
        reason: 'User prefers shorter sessions',
        adjustment: 'Provide bite-sized content and quick wins',
        timestamp: new Date(),
        effectiveness: 0.85
      });
    }

    return adjustments;
  }

  private generateResponsePatterns(expertise: string[]): ResponsePattern[] {
    const patterns: ResponsePattern[] = [
      {
        trigger: 'pitch_feedback',
        response: 'Dựa trên phân tích AI chuyên sâu, tôi thấy pitch của bạn có những điểm mạnh về {strengths} và cần cải thiện {weaknesses}.',
        context: ['pitch_analysis', 'feedback'],
        sentiment: 'constructive'
      },
      {
        trigger: 'encouragement',
        response: 'Bạn đang làm rất tốt! Với {progress}% tiến độ, bạn đã vượt qua {milestone} người dùng khác.',
        context: ['progress', 'motivation'],
        sentiment: 'positive'
      },
      {
        trigger: 'learning_guidance',
        response: 'Dựa trên learning pattern của bạn, tôi recommend focus vào {focus_areas} để tối ưu hóa kết quả.',
        context: ['learning', 'guidance'],
        sentiment: 'neutral'
      }
    ];

    return patterns;
  }

  private shouldGenerateNewOffers(trialData: AdvancedTrialSubscription): boolean {
    const { usageStats, personalizedOffers } = trialData;
    const timeRemaining = this.getTrialTimeRemaining();
    
    // Generate new offers if:
    // 1. High engagement but no recent offers
    // 2. Trial ending soon and high conversion probability
    // 3. User achieved significant milestones
    
    return (
      (usageStats.engagementScore > 80 && personalizedOffers.length === 0) ||
      (timeRemaining.days <= 2 && trialData.conversionProbability > 0.8) ||
      (usageStats.successMetrics.goalCompletion > 90)
    );
  }

  getTrialData(): AdvancedTrialSubscription | null {
    try {
      const data = localStorage.getItem(TRIAL_STORAGE_KEY);
      if (!data) return null;

      const parsed = JSON.parse(data);
      return {
        ...parsed,
        startDate: new Date(parsed.startDate),
        endDate: new Date(parsed.endDate),
        usageStats: {
          ...parsed.usageStats,
          lastActiveDate: new Date(parsed.usageStats.lastActiveDate)
        }
      };
    } catch (error) {
      console.error('Error parsing trial data:', error);
      return null;
    }
  }

  private saveTrialData(trialData: AdvancedTrialSubscription): void {
    try {
      localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify({
        ...trialData,
        startDate: trialData.startDate.toISOString(),
        endDate: trialData.endDate.toISOString(),
        usageStats: {
          ...trialData.usageStats,
          lastActiveDate: trialData.usageStats.lastActiveDate.toISOString()
        }
      }));
    } catch (error) {
      console.error('Error saving trial data:', error);
    }
  }

  private trackTrialEvent(event: string, data: any): void {
    const analytics = JSON.parse(localStorage.getItem(TRIAL_ANALYTICS_KEY) || '[]');
    analytics.push({
      event,
      data,
      timestamp: new Date().toISOString(),
      sessionId: Date.now().toString()
    });
    
    // Keep only last 1000 events
    if (analytics.length > 1000) {
      analytics.splice(0, analytics.length - 1000);
    }
    
    localStorage.setItem(TRIAL_ANALYTICS_KEY, JSON.stringify(analytics));
  }

  // Public methods for external use
  getPersonalizedOffers(): PersonalizedOffer[] {
    const trialData = this.getTrialData();
    return trialData?.personalizedOffers || [];
  }

  acceptOffer(offerId: string): boolean {
    try {
      const trialData = this.getTrialData();
      if (!trialData) return false;

      const updatedOffers = trialData.personalizedOffers.map(offer =>
        offer.id === offerId ? { ...offer, accepted: true, triggered: true } : offer
      );

      const updatedTrial = { ...trialData, personalizedOffers: updatedOffers };
      this.saveTrialData(updatedTrial);

      this.trackTrialEvent('offer_accepted', { offerId });
      return true;
    } catch (error) {
      console.error('Error accepting offer:', error);
      return false;
    }
  }

  getTrialAchievements(): TrialAchievement[] {
    const trialData = this.getTrialData();
    return trialData?.achievements || [];
  }

  updateAchievementProgress(achievementId: string, progress: number): void {
    try {
      const trialData = this.getTrialData();
      if (!trialData) return;

      const updatedAchievements = trialData.achievements.map(achievement => {
        if (achievement.id === achievementId) {
          const newProgress = Math.min(progress, achievement.maxProgress);
          const unlocked = newProgress >= achievement.maxProgress;
          
          if (unlocked && !achievement.unlocked) {
            this.trackTrialEvent('achievement_unlocked', { achievementId, rarity: achievement.rarity });
          }
          
          return { ...achievement, progress: newProgress, unlocked };
        }
        return achievement;
      });

      const updatedTrial = { ...trialData, achievements: updatedAchievements };
      this.saveTrialData(updatedTrial);
    } catch (error) {
      console.error('Error updating achievement progress:', error);
    }
  }

  getConversionProbability(): number {
    const trialData = this.getTrialData();
    return trialData?.conversionProbability || 0;
  }

  shouldShowUpgradePrompt(): boolean {
    const trialData = this.getTrialData();
    if (!trialData) return false;

    const timeRemaining = this.getTrialTimeRemaining();
    const conversionProb = this.getConversionProbability();
    
    return (
      timeRemaining.days <= 3 ||
      (conversionProb > 0.8 && timeRemaining.days <= 7) ||
      trialData.usageStats.engagementScore > 85
    );
  }

  clearTrialData(): void {
    localStorage.removeItem(TRIAL_STORAGE_KEY);
    localStorage.removeItem(TRIAL_ANALYTICS_KEY);
    localStorage.removeItem(CUSTOMIZATION_KEY);
  }

  // Advanced analytics methods
  getDetailedAnalytics(): any {
    const analytics = JSON.parse(localStorage.getItem(TRIAL_ANALYTICS_KEY) || '[]');
    const trialData = this.getTrialData();
    
    if (!trialData) return null;

    return {
      trialData,
      events: analytics,
      insights: this.generateInsights(trialData, analytics),
      recommendations: this.generateRecommendations(trialData),
      conversionFactors: this.analyzeConversionFactors(trialData)
    };
  }

  private generateInsights(trialData: AdvancedTrialSubscription, events: any[]): any {
    return {
      mostUsedFeatures: trialData.usageStats.favoriteFeatures,
      peakUsageTimes: trialData.usageStats.peakUsageHours,
      learningVelocity: trialData.usageStats.successMetrics.learningVelocity,
      engagementTrend: this.calculateEngagementTrend(events),
      conversionIndicators: this.identifyConversionIndicators(trialData)
    };
  }

  private generateRecommendations(trialData: AdvancedTrialSubscription): string[] {
    const recommendations = [];
    const { usageStats, conversionProbability } = trialData;

    if (conversionProbability > 0.8) {
      recommendations.push('🎯 High conversion probability - perfect time for upgrade offer');
    }

    if (usageStats.engagementScore > 90) {
      recommendations.push('🚀 Super engaged user - consider VIP trial upgrade');
    }

    if (usageStats.strugglingAreas.length > 0) {
      recommendations.push('💡 Provide additional support for struggling areas');
    }

    if (usageStats.favoriteFeatures.includes('ai_coaching')) {
      recommendations.push('🤖 AI-focused user - highlight AI premium features');
    }

    return recommendations;
  }

  private analyzeConversionFactors(trialData: AdvancedTrialSubscription): any {
    return {
      positiveFactors: [
        { factor: 'High engagement', weight: trialData.usageStats.engagementScore },
        { factor: 'Feature adoption', weight: trialData.usageStats.featuresUsed.length * 10 },
        { factor: 'Time investment', weight: trialData.usageStats.totalTimeSpent / 10 }
      ],
      negativeFactors: [
        { factor: 'Struggling areas', weight: trialData.usageStats.strugglingAreas.length * 20 },
        { factor: 'Low session frequency', weight: trialData.usageStats.totalSessions < 5 ? 30 : 0 }
      ],
      neutralFactors: [
        { factor: 'Learning preference', weight: 50 },
        { factor: 'Social interaction', weight: trialData.usageStats.successMetrics.socialInteraction }
      ]
    };
  }

  private calculateEngagementTrend(events: any[]): number[] {
    // Calculate engagement trend over time
    const dailyEngagement = [];
    const last7Days = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayEvents = events.filter(e => 
        new Date(e.timestamp).toDateString() === date.toDateString()
      );
      dailyEngagement.push(dayEvents.length);
    }
    
    return dailyEngagement;
  }

  private identifyConversionIndicators(trialData: AdvancedTrialSubscription): string[] {
    const indicators = [];
    const { usageStats, conversionProbability } = trialData;

    if (usageStats.totalSessions > 10) indicators.push('High session frequency');
    if (usageStats.featuresUsed.length > 8) indicators.push('Diverse feature usage');
    if (usageStats.aiTokensUsed > 500) indicators.push('Heavy AI usage');
    if (usageStats.pitchesCreated > 3) indicators.push('Active content creation');
    if (conversionProbability > 0.7) indicators.push('Strong conversion signals');

    return indicators;
  }
}

export const advancedTrialManager = AdvancedTrialManager.getInstance();