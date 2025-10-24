import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Crown, Sparkles, Clock, Star, Zap, Gift, X, Minimize2, Maximize2,
  TrendingUp, Shield, Target, Brain, Award, Flame, Rocket, Diamond,
  Settings, Palette, Bell, BarChart3, Users, Lock, Unlock, Eye,
  Gamepad2, Trophy, Heart, Lightbulb, MessageCircle, Globe, CheckCircle
} from 'lucide-react';
import { User } from '../types';
import { advancedTrialManager, TRIAL_PLANS } from '../utils/advancedTrialSystem';
import AdvancedCustomizationPanel from './AdvancedCustomizationPanel';

interface EnhancedTrialBannerProps {
  user: User;
  onStartTrial: (planType: keyof typeof TRIAL_PLANS) => void;
  onUpgrade: () => void;
  onUserUpdate: (user: User) => void;
}

const EnhancedTrialBanner: React.FC<EnhancedTrialBannerProps> = ({ 
  user, 
  onStartTrial, 
  onUpgrade,
  onUserUpdate
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<keyof typeof TRIAL_PLANS>('premium_trial');
  const [showPlanSelector, setShowPlanSelector] = useState(false);
  const [trialActive, setTrialActive] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, percentage: 0 });
  const [showConfetti, setShowConfetti] = useState(false);
  const [conversionProbability, setConversionProbability] = useState(0);
  const [showCustomization, setShowCustomization] = useState(false);
  const [personalizedOffers, setPersonalizedOffers] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [usageStats, setUsageStats] = useState<any>(null);

  useEffect(() => {
    const updateTrialStatus = () => {
      const active = advancedTrialManager.isTrialActive();
      setTrialActive(active);
      
      if (active) {
        const remaining = advancedTrialManager.getTrialTimeRemaining();
        setTimeRemaining(remaining);
        
        const probability = advancedTrialManager.getConversionProbability();
        setConversionProbability(probability);
        
        const offers = advancedTrialManager.getPersonalizedOffers();
        setPersonalizedOffers(offers);
        
        const trialAchievements = advancedTrialManager.getTrialAchievements();
        setAchievements(trialAchievements);
        
        const trialData = advancedTrialManager.getTrialData();
        setUsageStats(trialData?.usageStats);
      }
    };

    updateTrialStatus();
    const interval = setInterval(updateTrialStatus, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleStartTrial = (planType: keyof typeof TRIAL_PLANS) => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
    onStartTrial(planType);
    setShowPlanSelector(false);
    
    // Track trial start and update usage stats
    advancedTrialManager.updateUsageStats({
      totalSessions: 1,
      featuresUsed: ['trial_activation'],
      lastActiveDate: new Date()
    });
  };

  const handleAcceptOffer = (offerId: string) => {
    const success = advancedTrialManager.acceptOffer(offerId);
    if (success) {
      const updatedOffers = personalizedOffers.map(offer =>
        offer.id === offerId ? { ...offer, accepted: true } : offer
      );
      setPersonalizedOffers(updatedOffers);
    }
  };
  const getUrgencyLevel = () => {
    const totalHours = timeRemaining.days * 24 + timeRemaining.hours;
    if (totalHours <= 24) return 'critical';
    if (totalHours <= 72) return 'warning';
    return 'normal';
  };

  const getUrgencyColors = () => {
    const urgency = getUrgencyLevel();
    switch (urgency) {
      case 'critical':
        return {
          bg: 'from-red-500 via-red-600 to-orange-500',
          glow: 'shadow-red-500/50',
          pulse: true
        };
      case 'warning':
        return {
          bg: 'from-orange-500 via-yellow-500 to-orange-600',
          glow: 'shadow-orange-500/30',
          pulse: false
        };
      default:
        return {
          bg: 'from-purple-500 via-blue-500 to-green-500',
          glow: 'shadow-blue-500/30',
          pulse: false
        };
    }
  };

  const trialPlans = [
    {
      id: 'basic_trial' as const,
      name: 'Basic Trial',
      duration: '7 ngày',
      icon: <Star className="h-6 w-6" />,
      color: 'from-blue-500 to-blue-600',
      features: ['500 AI Tokens', 'Unlimited Pitches', 'Basic Analytics', 'Paper Trading', 'Basic Customization'],
      highlight: 'Tốt cho người mới bắt đầu'
    },
    {
      id: 'premium_trial' as const,
      name: 'Premium Trial',
      duration: '14 ngày',
      icon: <Crown className="h-6 w-6" />,
      color: 'from-purple-500 to-purple-600',
      features: ['2000 AI Tokens', 'Advanced Analytics', 'AI Coaching', 'Real Trading Demo', 'Premium Customization', 'Social Features'],
      highlight: 'Phổ biến nhất',
      popular: true
    },
    {
      id: 'enterprise_trial' as const,
      name: 'Enterprise Trial',
      duration: '30 ngày',
      icon: <Diamond className="h-6 w-6" />,
      color: 'from-indigo-500 to-indigo-600',
      features: ['Unlimited Tokens', 'Professional Tools', 'Team Features', 'Priority Support', 'Advanced Customization', 'White Label'],
      highlight: 'Cho doanh nghiệp'
    },
    {
      id: 'vip_trial' as const,
      name: 'VIP Trial',
      duration: '21 ngày',
      icon: <Diamond className="h-6 w-6" />,
      color: 'from-pink-500 to-purple-600',
      features: ['5000 AI Tokens', 'VIP Analytics', 'Personal AI Coach', 'Custom AI Training', 'VIP Customization'],
      highlight: 'Trải nghiệm VIP'
    },
    {
      id: 'ultimate_trial' as const,
      name: 'Ultimate Trial',
      duration: '45 ngày',
      icon: <Crown className="h-6 w-6" />,
      color: 'from-yellow-500 via-orange-500 to-red-500',
      features: ['Unlimited Everything', 'Custom AI Models', 'API Access', 'Dedicated Support', 'Complete White Label'],
      highlight: 'Không giới hạn'
    }
  ];

  const colors = getUrgencyColors();

  // Don't show if user has premium subscription
  if (user.subscriptionStatus !== 'free') {
    return null;
  }

  // Show active trial countdown
  if (trialActive) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mb-6"
      >
        <motion.div
          className={`bg-gradient-to-r ${colors.bg} rounded-3xl shadow-2xl overflow-hidden relative p-6 ${colors.glow}`}
          animate={colors.pulse ? { boxShadow: ['0 0 0 0 rgba(239, 68, 68, 0.4)', '0 0 0 20px rgba(239, 68, 68, 0)', '0 0 0 0 rgba(239, 68, 68, 0)'] } : {}}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {/* Animated Background */}
          <div className="absolute inset-0 opacity-20">
            <motion.div
              animate={{ 
                backgroundPosition: ['0% 0%', '100% 100%'],
                rotate: [0, 360]
              }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-full h-full bg-gradient-to-r from-white/30 via-transparent to-white/30"
            />
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="bg-white/20 backdrop-blur-sm p-3 rounded-2xl"
                >
                  <Crown className="h-8 w-8 text-yellow-300" />
                </motion.div>
                
                <div className="text-white">
                  <h3 className="text-2xl font-bold font-display">
                    Premium Trial Active! 🚀
                  </h3>
                  <p className="opacity-90 font-medium">
                    {getUrgencyLevel() === 'critical' && '🔥 Sắp hết hạn! Nâng cấp ngay để không mất quyền truy cập'}
                    {getUrgencyLevel() === 'warning' && '⚡ Còn ít thời gian! Cân nhắc nâng cấp'}
                    {getUrgencyLevel() === 'normal' && '✨ Đang tận hưởng tất cả tính năng premium'}
                  </p>
                </div>
              </div>

              <div className="text-right text-white">
                <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
                  <div className="text-3xl font-bold font-mono">
                    {timeRemaining.days}d {timeRemaining.hours}h {timeRemaining.minutes}m
                  </div>
                  <div className="text-sm opacity-80">Thời gian còn lại</div>
                  
                  {/* Progress Bar */}
                  <div className="w-32 bg-white/20 rounded-full h-2 mt-2">
                    <motion.div
                      className="bg-white h-2 rounded-full"
                      style={{ width: `${100 - timeRemaining.percentage}%` }}
                      animate={{ width: `${100 - timeRemaining.percentage}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Conversion Probability Indicator */}
            {conversionProbability > 0.7 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 bg-white/15 backdrop-blur-sm rounded-2xl p-4 border border-white/20"
              >
                <div className="flex items-center space-x-3">
                  <Target className="h-5 w-5 text-yellow-300" />
                  <div className="flex-1">
                    <div className="text-white font-bold">
                      🎯 Bạn là ứng viên lý tưởng cho Premium!
                    </div>
                    <div className="text-white/80 text-sm">
                      Dựa trên hoạt động của bạn, có {(conversionProbability * 100).toFixed(0)}% khả năng bạn sẽ yêu thích Premium
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={onUpgrade}
                    className="bg-white text-purple-600 px-4 py-2 rounded-xl font-bold hover:bg-gray-100 transition-colors"
                  >
                    Nâng Cấp Ngay
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Quick Stats */}
            <div className="mt-4 grid grid-cols-4 gap-4">
              {[
                { icon: Zap, label: 'AI Tokens', value: '2000', color: 'text-yellow-300' },
                { icon: TrendingUp, label: 'Analytics', value: 'Advanced', color: 'text-green-300' },
                { icon: Brain, label: 'AI Coach', value: 'Active', color: 'text-blue-300' },
                { icon: Shield, label: 'Trading', value: 'Pro Tools', color: 'text-purple-300' }
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/20"
                >
                  <stat.icon className={`h-5 w-5 mx-auto mb-1 ${stat.color}`} />
                  <div className="text-white font-bold text-sm">{stat.value}</div>
                  <div className="text-white/70 text-xs">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // Show trial selection
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative mb-6"
    >
      {/* Confetti Effect */}
      <AnimatePresence>
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none z-10">
            {[...Array(50)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  opacity: 1, 
                  y: -20, 
                  x: Math.random() * 800,
                  rotate: 0,
                  scale: 1
                }}
                animate={{ 
                  opacity: 0, 
                  y: 200, 
                  rotate: 360,
                  scale: 0
                }}
                transition={{ 
                  duration: 3, 
                  delay: Math.random() * 0.5,
                  ease: "easeOut"
                }}
                className="absolute text-2xl"
              >
                {['🎉', '✨', '🎊', '⭐', '💎', '🚀', '🔥', '💫', '👑', '⚡'][Math.floor(Math.random() * 10)]}
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      <motion.div
        className="bg-gradient-to-r from-purple-600 via-blue-600 to-green-600 rounded-3xl shadow-2xl overflow-hidden relative p-6"
        whileHover={{ scale: 1.02 }}
      >
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-30">
          <motion.div
            animate={{ 
              backgroundPosition: ['0% 0%', '100% 100%'],
              scale: [1, 1.1, 1]
            }}
            transition={{ 
              duration: 15, 
              repeat: Infinity, 
              ease: "linear" 
            }}
            className="w-full h-full bg-gradient-to-r from-white/20 via-transparent to-white/20"
            style={{
              backgroundImage: 'radial-gradient(circle at 25% 25%, white 2px, transparent 2px), radial-gradient(circle at 75% 75%, white 2px, transparent 2px)',
              backgroundSize: '50px 50px'
            }}
          />
        </div>

        {/* Floating Elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [-30, -50, -30],
                x: [0, 15, 0],
                rotate: [0, 180, 360],
                opacity: [0.2, 0.6, 0.2]
              }}
              transition={{
                duration: 5 + Math.random() * 3,
                repeat: Infinity,
                delay: Math.random() * 3,
                ease: "easeInOut"
              }}
              className="absolute text-white/30"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                fontSize: `${16 + Math.random() * 12}px`
              }}
            >
              {['⭐', '✨', '💎', '🚀', '⚡', '🔥', '💫', '🌟', '👑', '🎯'][Math.floor(Math.random() * 10)]}
            </motion.div>
          ))}
        </div>

        <div className="relative z-10">
          <div className="text-center mb-6">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="text-6xl mb-4"
            >
              👑
            </motion.div>
            
            <h2 className="text-4xl font-bold text-white mb-2 font-display">
              Trải Nghiệm Premium Miễn Phí!
            </h2>
            <p className="text-xl text-white/90 font-medium">
              Chọn gói trial phù hợp với nhu cầu của bạn
            </p>
          </div>

          {/* Trial Plans Grid */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {trialPlans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                onClick={() => setSelectedPlan(plan.id)}
                className={`bg-white/15 backdrop-blur-sm rounded-2xl p-6 cursor-pointer border-2 transition-all ${
                  selectedPlan === plan.id 
                    ? 'border-yellow-400 bg-white/25' 
                    : 'border-white/20 hover:border-white/40'
                } ${plan.popular ? 'ring-2 ring-yellow-400 ring-opacity-50' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-yellow-400 text-black px-3 py-1 rounded-full text-sm font-bold">
                      Phổ Biến Nhất
                    </span>
                  </div>
                )}

                <div className="text-center">
                  <div className={`bg-gradient-to-r ${plan.color} p-3 rounded-xl mb-4 inline-block`}>
                    {plan.icon}
                  </div>
                  
                  <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                  <div className="text-2xl font-bold text-yellow-300 mb-2">{plan.duration}</div>
                  <p className="text-sm text-white/80 mb-4">{plan.highlight}</p>
                  
                  <div className="space-y-2">
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center space-x-2 text-sm text-white/90">
                        <CheckCircle className="h-4 w-4 text-green-300" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleStartTrial(selectedPlan)}
              className="bg-white text-purple-600 px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center space-x-3 text-lg"
            >
              <Rocket className="h-6 w-6" />
              <span>Bắt Đầu {trialPlans.find(p => p.id === selectedPlan)?.name}</span>
              <Sparkles className="h-6 w-6" />
            </motion.button>

            <div className="text-center">
              <div className="text-white/80 text-sm">
                ✅ Không cần thẻ tín dụng • ✅ Hủy bất cứ lúc nào
              </div>
            </div>
          </div>

          {/* Personalized Offers */}
          {personalizedOffers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 space-y-3"
            >
              {personalizedOffers.filter(offer => !offer.accepted).slice(0, 2).map(offer => (
                <div key={offer.id} className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="text-white font-bold">{offer.title}</h4>
                      <p className="text-white/80 text-sm">{offer.description}</p>
                      <p className="text-yellow-300 text-xs mt-1">
                        Valid until {offer.validUntil.toLocaleDateString()}
                      </p>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAcceptOffer(offer.id)}
                      className="bg-yellow-400 text-black px-4 py-2 rounded-xl font-bold hover:bg-yellow-300 transition-colors"
                    >
                      Accept
                    </motion.button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
          {/* Trial Features & Customization Access */}
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowCustomization(true)}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/20 hover:border-white/40 transition-all"
            >
              <Settings className="h-5 w-5 mx-auto mb-1 text-yellow-300" />
              <div className="text-white font-bold text-sm">Customize</div>
              <div className="text-white/70 text-xs">Personalize UI</div>
            </motion.button>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/20">
              <Zap className="h-5 w-5 mx-auto mb-1 text-yellow-300" />
              <div className="text-white font-bold text-sm">{usageStats?.aiTokensUsed || 0}</div>
              <div className="text-white/70 text-xs">AI Tokens Used</div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/20">
              <Trophy className="h-5 w-5 mx-auto mb-1 text-yellow-300" />
              <div className="text-white font-bold text-sm">{achievements.filter(a => a.unlocked).length}</div>
              <div className="text-white/70 text-xs">Achievements</div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/20">
              <BarChart3 className="h-5 w-5 mx-auto mb-1 text-yellow-300" />
              <div className="text-white font-bold text-sm">{usageStats?.engagementScore || 0}</div>
              <div className="text-white/70 text-xs">Engagement</div>
            </div>
          </div>
          {/* Feature Highlights */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { icon: Brain, label: 'AI Coach', value: 'Active', color: 'text-blue-300', desc: '98.1% accuracy' },
              { icon: TrendingUp, label: 'Trading', value: 'Pro Tools', color: 'text-green-300', desc: 'Binance-style' },
              { icon: Shield, label: 'Security', value: 'Enterprise', color: 'text-purple-300', desc: 'Bank-grade' },
              { icon: Award, label: 'Hỗ Trợ 24/7', desc: 'Priority support' },
              { icon: Settings, label: 'Tùy Chỉnh Cao Cấp', desc: 'Unlimited customization' }
            ].map((feature, index) => (
              <motion.div
                key={feature.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.1 }}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center border border-white/20"
              >
                <feature.icon className={`h-6 w-6 ${feature.color || 'text-yellow-300'} mx-auto mb-2`} />
                <div className="text-white font-bold text-sm">{feature.label}</div>
                <div className="text-white/70 text-xs">{feature.desc}</div>
              </motion.div>
            ))}
          </div>

          {/* Social Proof */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6 flex items-center justify-center space-x-8 text-white/80 text-sm"
          >
            <div className="flex items-center space-x-2">
              <Star className="h-4 w-4 text-yellow-300" />
              <span>100,000+ users</span>
            </div>
            <div className="flex items-center space-x-2">
              <Award className="h-4 w-4 text-yellow-300" />
              <span>4.9/5 rating</span>
            </div>
            <div className="flex items-center space-x-2">
              <Flame className="h-4 w-4 text-yellow-300" />
              <span>98.1% AI accuracy</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-yellow-300" />
              <span>Enterprise security</span>
            </div>
            <div className="flex items-center space-x-2">
              <Settings className="h-4 w-4 text-yellow-300" />
              <span>Unlimited customization</span>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Advanced Customization Panel */}
      <AdvancedCustomizationPanel
        user={user}
        onUserUpdate={onUserUpdate}
        isOpen={showCustomization}
        onClose={() => setShowCustomization(false)}
      />
    </motion.div>
  );
};

export default EnhancedTrialBanner;