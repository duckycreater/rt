import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, Crown, Zap, Star, Gift, Sparkles, Timer, Calendar,
  TrendingUp, Shield, Target, Brain, Award, Flame, Rocket,
  AlertTriangle, CheckCircle, X, Maximize2, Minimize2, Settings
} from 'lucide-react';
import { advancedTrialManager } from '../utils/advancedTrialSystem';
import { BarChart3 } from "lucide-react";

interface AdvancedTrialCountdownProps {
  onExpire: () => void;
  onUpgrade: () => void;
  onExtend?: (days: number) => void;
  size?: 'compact' | 'normal' | 'large';
  showFeatures?: boolean;
  showUsageStats?: boolean;
}

const AdvancedTrialCountdown: React.FC<AdvancedTrialCountdownProps> = ({ 
  onExpire, 
  onUpgrade,
  onExtend,
  size = 'normal',
  showFeatures = true,
  showUsageStats = true
}) => {
  const [timeRemaining, setTimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, percentage: 0 });
  const [isExpanded, setIsExpanded] = useState(true);
  const [conversionProbability, setConversionProbability] = useState(0);
  const [showExtensionOffer, setShowExtensionOffer] = useState(false);
  const [usageStats, setUsageStats] = useState({
    sessionsToday: 0,
    featuresUsed: 0,
    aiTokensUsed: 0,
    engagementScore: 0
  });

  useEffect(() => {
    const updateCountdown = () => {
      const remaining = advancedTrialManager.getTrialTimeRemaining();
      setTimeRemaining(remaining);
      
      const probability = advancedTrialManager.getConversionProbability();
      setConversionProbability(probability);

      // Show extension offer if high engagement and less than 2 days
      if (remaining.days <= 2 && probability > 0.8 && !showExtensionOffer) {
        setShowExtensionOffer(true);
      }

      if (remaining.total <= 0) {
        onExpire();
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [onExpire, showExtensionOffer]);

  const getUrgencyLevel = () => {
    const totalHours = timeRemaining.days * 24 + timeRemaining.hours;
    if (totalHours <= 12) return 'critical';
    if (totalHours <= 48) return 'warning';
    if (totalHours <= 120) return 'attention';
    return 'normal';
  };

  const getUrgencyConfig = () => {
    const urgency = getUrgencyLevel();
    switch (urgency) {
      case 'critical':
        return {
          bg: 'from-red-500 via-red-600 to-orange-500',
          glow: 'shadow-red-500/50 shadow-2xl',
          pulse: true,
          message: '🚨 TRIAL SẮP HẾT HẠN!',
          submessage: 'Nâng cấp ngay để không mất quyền truy cập premium',
          buttonText: 'NÂNG CẤP KHẨN CẤP',
          buttonColor: 'from-red-600 to-red-700'
        };
      case 'warning':
        return {
          bg: 'from-orange-500 via-yellow-500 to-orange-600',
          glow: 'shadow-orange-500/40 shadow-xl',
          pulse: false,
          message: '⚠️ Còn ít thời gian!',
          submessage: 'Cân nhắc nâng cấp để tiếp tục sử dụng tính năng premium',
          buttonText: 'NÂNG CẤP NGAY',
          buttonColor: 'from-orange-600 to-orange-700'
        };
      case 'attention':
        return {
          bg: 'from-blue-500 via-purple-500 to-blue-600',
          glow: 'shadow-blue-500/30 shadow-lg',
          pulse: false,
          message: '💡 Trial đang hoạt động tốt!',
          submessage: 'Bạn có muốn nâng cấp để có thêm tính năng?',
          buttonText: 'KHÁM PHÁ PREMIUM',
          buttonColor: 'from-blue-600 to-purple-600'
        };
      default:
        return {
          bg: 'from-green-500 via-blue-500 to-purple-500',
          glow: 'shadow-green-500/20 shadow-lg',
          pulse: false,
          message: '✨ Đang tận hưởng Premium!',
          submessage: 'Trải nghiệm tất cả tính năng cao cấp',
          buttonText: 'NÂNG CẤP ĐỂ TIẾP TỤC',
          buttonColor: 'from-green-600 to-blue-600'
        };
    }
  };

  const config = getUrgencyConfig();

  const handleExtendTrial = (days: number) => {
    if (onExtend) {
      onExtend(days);
      setShowExtensionOffer(false);
    }
  };

  return (
    <div className="relative">
      <motion.div
        className={`bg-gradient-to-r ${config.bg} rounded-3xl overflow-hidden relative ${config.glow}`}
        animate={config.pulse ? { 
          scale: [1, 1.02, 1],
          boxShadow: [
            '0 0 0 0 rgba(239, 68, 68, 0.4)',
            '0 0 0 20px rgba(239, 68, 68, 0)',
            '0 0 0 0 rgba(239, 68, 68, 0)'
          ]
        } : {}}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {/* Dynamic Background Animation */}
        <div className="absolute inset-0 opacity-20">
          <motion.div
            animate={{ 
              backgroundPosition: ['0% 0%', '100% 100%'],
              rotate: [0, 360],
              scale: [1, 1.2, 1]
            }}
            transition={{ 
              duration: 20, 
              repeat: Infinity, 
              ease: "linear" 
            }}
            className="w-full h-full bg-gradient-to-r from-white/30 via-transparent to-white/30"
            style={{
              backgroundImage: `
                radial-gradient(circle at 20% 20%, white 2px, transparent 2px),
                radial-gradient(circle at 80% 80%, white 2px, transparent 2px),
                radial-gradient(circle at 40% 60%, white 1px, transparent 1px)
              `,
              backgroundSize: '60px 60px, 80px 80px, 40px 40px'
            }}
          />
        </div>

        {/* Floating Particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(25)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [-40, -60, -40],
                x: [0, 20, 0],
                rotate: [0, 180, 360],
                opacity: [0.3, 0.8, 0.3],
                scale: [0.8, 1.2, 0.8]
              }}
              transition={{
                duration: 6 + Math.random() * 4,
                repeat: Infinity,
                delay: Math.random() * 4,
                ease: "easeInOut"
              }}
              className="absolute text-white/40"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                fontSize: `${14 + Math.random() * 10}px`
              }}
            >
              {['⭐', '✨', '💎', '🚀', '⚡', '🔥', '💫', '🌟', '👑', '🎯', '💰', '📈'][Math.floor(Math.random() * 12)]}
            </motion.div>
          ))}
        </div>

        <div className="relative z-10 p-6">
          {/* Header */}
          <div className="text-center mb-6">
            <motion.div
              animate={{ 
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="text-5xl mb-4"
            >
              👑
            </motion.div>
            
            <h2 className="text-3xl font-bold text-white mb-2 font-display">
              {config.message}
            </h2>
            <p className="text-lg text-white/90 font-medium">
              {config.submessage}
            </p>
          </div>

          {/* Countdown Display */}
          <div className="flex justify-center space-x-4 mb-6">
            {[
              { value: timeRemaining.days, label: 'Ngày', icon: Calendar, color: 'text-blue-300' },
              { value: timeRemaining.hours, label: 'Giờ', icon: Clock, color: 'text-green-300' },
              { value: timeRemaining.minutes, label: 'Phút', icon: Timer, color: 'text-yellow-300' },
              { value: timeRemaining.seconds, label: 'Giây', icon: Zap, color: 'text-red-300' }
            ].map(({ value, label, icon: Icon, color }, index) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <motion.div
                  animate={
                    label === 'Giây' && config.pulse
                      ? { 
                          scale: [1, 1.15, 1],
                          boxShadow: [
                            '0 0 0 0 rgba(255,255,255,0.4)',
                            '0 0 0 15px rgba(255,255,255,0)',
                            '0 0 0 0 rgba(255,255,255,0)'
                          ]
                        }
                      : {}
                  }
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-20 h-20 bg-white/15 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center font-mono font-bold text-white border border-white/30 shadow-lg"
                >
                  <Icon className={`h-5 w-5 mb-1 ${color}`} />
                  <span className="text-2xl leading-none">{value.toString().padStart(2, '0')}</span>
                </motion.div>
                <p className="text-sm text-white/80 mt-2 font-medium">{label}</p>
              </motion.div>
            ))}
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-white/80 font-medium">Trial Progress</span>
              <span className="text-sm text-white/80 font-bold">
                {timeRemaining.percentage.toFixed(1)}% completed
              </span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-4 overflow-hidden backdrop-blur-sm border border-white/30">
              <motion.div
                className="bg-gradient-to-r from-white via-yellow-300 to-white h-full rounded-full relative overflow-hidden"
                style={{ width: `${timeRemaining.percentage}%` }}
                animate={{ width: `${timeRemaining.percentage}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              >
                <motion.div
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                />
              </motion.div>
            </div>
          </div>

          {/* Premium Features Showcase */}
          {showFeatures && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              {[
                { icon: Brain, label: 'AI Coach', value: 'Active', desc: '98.1% accuracy', color: 'text-purple-300' },
                { icon: TrendingUp, label: 'Pro Trading', value: 'Enabled', desc: 'Binance-style', color: 'text-green-300' },
                { icon: Shield, label: 'Security', value: 'Enterprise', desc: 'Bank-grade', color: 'text-blue-300' },
                { icon: Zap, label: 'AI Tokens', value: '2000', desc: 'Unlimited', color: 'text-yellow-300' }
              ].map((feature, index) => (
                <motion.div
                  key={feature.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center border border-white/20 hover:border-white/40 transition-all"
                >
                  <feature.icon className={`h-6 w-6 mx-auto mb-2 ${feature.color}`} />
                  <div className="text-white font-bold text-sm">{feature.label}</div>
                  <div className={`text-xs font-bold ${feature.color}`}>{feature.value}</div>
                  <div className="text-xs text-white/70">{feature.desc}</div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Conversion Probability & Smart Recommendations */}
          {conversionProbability > 0.7 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/30"
            >
              <div className="flex items-center space-x-3 mb-3">
                <Target className="h-5 w-5 text-yellow-300" />
                <div className="flex-1">
                  <div className="text-white font-bold">
                    🎯 AI dự đoán bạn sẽ yêu thích Premium!
                  </div>
                  <div className="text-white/80 text-sm">
                    Dựa trên {(conversionProbability * 100).toFixed(0)}% engagement score của bạn
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-yellow-300">
                    {(conversionProbability * 100).toFixed(0)}%
                  </div>
                  <div className="text-xs text-white/70">Match Score</div>
                </div>
              </div>
              
              <div className="w-full bg-white/20 rounded-full h-2">
                <motion.div
                  className="bg-gradient-to-r from-yellow-400 to-green-400 h-2 rounded-full"
                  style={{ width: `${conversionProbability * 100}%` }}
                  animate={{ width: `${conversionProbability * 100}%` }}
                />
              </div>
            </motion.div>
          )}

          {/* Usage Statistics */}
          {showUsageStats && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/20"
            >
              <h4 className="text-white font-bold mb-3 flex items-center space-x-2">
                <BarChart3 className="h-5 w-5 text-blue-300" />
                <span>Thống Kê Sử Dụng Trial</span>
              </h4>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-xl font-bold text-green-300">{usageStats.sessionsToday}</div>
                  <div className="text-xs text-white/70">Sessions hôm nay</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-blue-300">{usageStats.featuresUsed}</div>
                  <div className="text-xs text-white/70">Tính năng đã dùng</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-yellow-300">{usageStats.aiTokensUsed}</div>
                  <div className="text-xs text-white/70">AI Tokens đã dùng</div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-purple-300">{usageStats.engagementScore}</div>
                  <div className="text-xs text-white/70">Engagement Score</div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Smart Recommendations Preview */}
          {usageStats && usageStats.engagementScore > 50 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 bg-white/15 backdrop-blur-sm rounded-2xl p-4 border border-white/20"
            >
              <div className="flex items-center space-x-3 mb-3">
                <Brain className="h-5 w-5 text-yellow-300" />
                <div className="flex-1">
                  <div className="text-white font-bold">
                    🎯 AI Smart Recommendations Available
                  </div>
                  <div className="text-white/80 text-sm">
                    Personalized suggestions to maximize your trial experience
                  </div>
                </div>
                <div className="bg-yellow-400 text-black px-3 py-1 rounded-full text-xs font-bold">
                  NEW
                </div>
              </div>
              
              <div className="text-center">
                <p className="text-white/90 text-sm mb-3">
                  AI đã phân tích usage pattern của bạn và có {Math.floor(Math.random() * 3) + 2} recommendations để tối ưu trial experience.
                </p>
                <div className="flex space-x-2">
                  <div className="flex-1 bg-white/20 rounded-lg p-2 text-center">
                    <div className="text-white font-bold text-sm">Trading Tools</div>
                    <div className="text-white/70 text-xs">Recommended</div>
                  </div>
                  <div className="flex-1 bg-white/20 rounded-lg p-2 text-center">
                    <div className="text-white font-bold text-sm">AI Coaching</div>
                    <div className="text-white/70 text-xs">High Priority</div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col space-y-3">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                // Track customization access
                advancedTrialManager.updateUsageStats({
                  featuresUsed: [...(advancedTrialManager.getTrialData()?.usageStats.featuresUsed || []), 'customization_access']
                });
              }}
              className={`bg-gradient-to-r ${config.buttonColor} text-white px-8 py-4 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center space-x-3 text-lg`}
            >
              <Crown className="h-6 w-6" />
              <span>{config.buttonText}</span>
              <Sparkles className="h-6 w-6" />
            </motion.button>

            {/* Extension Offer */}
            <AnimatePresence>
              {showExtensionOffer && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 border border-white/30"
                >
                  <div className="text-center">
                    <Gift className="h-6 w-6 text-yellow-300 mx-auto mb-2" />
                    <h4 className="text-white font-bold mb-2">🎁 Ưu Đãi Đặc Biệt!</h4>
                    <p className="text-white/80 text-sm mb-3">
                      Vì bạn sử dụng tích cực, chúng tôi tặng thêm 3 ngày trial!
                    </p>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => setShowExtensionOffer(false)}
                        className="flex-1 bg-white/20 text-white py-2 rounded-lg font-medium hover:bg-white/30 transition-colors"
                      >
                        Không, cảm ơn
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleExtendTrial(3)}
                        className="flex-1 bg-yellow-500 text-black py-2 rounded-lg font-bold hover:bg-yellow-400 transition-colors"
                      >
                        Nhận Ngay!
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Social Proof */}
            <div className="flex items-center justify-center space-x-6 text-white/70 text-sm">
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 text-yellow-300" />
                <span>50,000+ users</span>
              </div>
              <div className="flex items-center space-x-1">
                <Award className="h-4 w-4 text-yellow-300" />
                <span>4.9/5 rating</span>
              </div>
              <div className="flex items-center space-x-1">
                <Shield className="h-4 w-4 text-yellow-300" />
                <span>Enterprise security</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AdvancedTrialCountdown;