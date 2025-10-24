import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Sparkles, Clock, Star, Zap, Gift, X, Minimize2, Maximize2 } from 'lucide-react';
import { User } from '../types';
import { isTrialActive, getTrialEndDate, getTrialDaysRemaining } from '../utils/trialSubscription';
import TrialCountdownTimer from './TrialCountdownTimer';

interface TrialSubscriptionBannerProps {
  user: User;
  onStartTrial: () => void;
}

const TrialSubscriptionBanner: React.FC<TrialSubscriptionBannerProps> = ({ user, onStartTrial }) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [trialActive, setTrialActive] = useState(false);
  const [trialEndDate, setTrialEndDate] = useState<Date | null>(null);

  useEffect(() => {
    const active = isTrialActive();
    setTrialActive(active);
    if (active) {
      setTrialEndDate(getTrialEndDate());
    }
  }, []);

  const handleStartTrial = () => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 3000);
    onStartTrial();
    setTrialActive(true);
    setTrialEndDate(getTrialEndDate());
  };

  const handleTrialExpire = () => {
    setTrialActive(false);
    setTrialEndDate(null);
  };

  // Add this check to prevent errors if user is undefined (e.g., during loading)
  if (!user) {
    return null; // Or render a loading spinner/fallback UI if needed
  }

  // Don't show banner if user already has premium subscription
  if (user.subscriptionStatus !== 'free') {
    return null;
  }

  // Show trial countdown if trial is active
  if (trialActive && trialEndDate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mb-6"
      >
        <TrialCountdownTimer
          endDate={trialEndDate}
          onExpire={handleTrialExpire}
          size="medium"
          showProgress={true}
          animated={true}
        />
      </motion.div>
    );
  }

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
            {[...Array(30)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  opacity: 1, 
                  y: -20, 
                  x: Math.random() * 400,
                  rotate: 0,
                  scale: 1
                }}
                animate={{ 
                  opacity: 0, 
                  y: 100, 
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
                {['🎉', '✨', '🎊', '⭐', '💎', '🚀', '🔥', '💫'][Math.floor(Math.random() * 8)]}
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      <motion.div
        layout
        className={`bg-gradient-to-r from-duolingo-purple via-duolingo-blue to-duolingo-green rounded-3xl shadow-2xl overflow-hidden relative ${
          isMinimized ? 'p-4' : 'p-6'
        }`}
      >
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <motion.div
            animate={{ 
              backgroundPosition: ['0% 0%', '100% 100%'],
              rotate: [0, 360]
            }}
            transition={{ 
              duration: 20, 
              repeat: Infinity, 
              ease: "linear" 
            }}
            className="w-full h-full bg-gradient-to-r from-white/30 via-transparent to-white/30"
            style={{
              backgroundImage: 'radial-gradient(circle at 20% 50%, white 2px, transparent 2px), radial-gradient(circle at 80% 50%, white 2px, transparent 2px)',
              backgroundSize: '30px 30px'
            }}
          />
        </div>

        {/* Floating Particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(15)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                y: [-20, -40, -20],
                x: [0, 10, 0],
                rotate: [0, 180, 360],
                opacity: [0.3, 0.7, 0.3]
              }}
              transition={{
                duration: 4 + Math.random() * 2,
                repeat: Infinity,
                delay: Math.random() * 2,
                ease: "easeInOut"
              }}
              className="absolute text-white/40"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                fontSize: `${12 + Math.random() * 8}px`
              }}
            >
              {['⭐', '✨', '💎', '🚀', '⚡', '🔥', '💫', '🌟'][Math.floor(Math.random() * 8)]}
            </motion.div>
          ))}
        </div>

        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div className={`flex items-center space-x-4 ${isMinimized ? 'flex-1' : ''}`}>
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="bg-white/20 backdrop-blur-sm p-3 rounded-2xl"
              >
                <Crown className="h-8 w-8 text-duolingo-yellow" />
              </motion.div>
              
              <div className="text-white">
                <motion.h3 
                  className={`font-bold font-display ${isMinimized ? 'text-lg' : 'text-2xl'}`}
                  animate={{ 
                    backgroundPosition: ['0%', '100%', '0%'],
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  🎉 Dùng Thử Premium 7 Ngày Miễn Phí!
                </motion.h3>
                {!isMinimized && (
                  <p className="opacity-90 font-medium">
                    Trải nghiệm tất cả tính năng AI cao cấp - Không cần thẻ tín dụng
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {!isMinimized && (
                <div className="text-white text-center">
                  <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-center">
                        <Zap className="h-5 w-5 mx-auto mb-1 text-duolingo-yellow" />
                        <div className="font-bold">1000</div>
                        <div className="text-xs opacity-80">AI Tokens</div>
                      </div>
                      <div className="text-center">
                        <Star className="h-5 w-5 mx-auto mb-1 text-duolingo-yellow" />
                        <div className="font-bold">∞</div>
                        <div className="text-xs opacity-80">Pitches</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleStartTrial}
                className="bg-white text-duolingo-purple px-6 py-3 rounded-2xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
              >
                <Gift className="h-5 w-5" />
                <span>Bắt Đầu Ngay</span>
              </motion.button>

              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
              >
                {isMinimized ? <Maximize2 className="h-5 w-5" /> : <Minimize2 className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {!isMinimized && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4"
            >
              {[
                { icon: Zap, title: '1000 AI Tokens', desc: '20x nhiều hơn' },
                { icon: Star, title: 'Unlimited Pitches', desc: 'Không giới hạn' },
                { icon: Crown, title: 'Premium Analytics', desc: 'Phân tích chuyên sâu' },
                { icon: Sparkles, title: 'AI Coaching', desc: 'Tư vấn cá nhân' }
              ].map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/15 backdrop-blur-sm rounded-2xl p-4 text-center border border-white/20"
                >
                  <feature.icon className="h-6 w-6 text-white mx-auto mb-2" />
                  <div className="text-sm font-bold text-white">{feature.title}</div>
                  <div className="text-xs text-white/80">{feature.desc}</div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {!isMinimized && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-6 flex items-center justify-center space-x-6 text-white/90 text-sm"
            >
              <div className="flex items-center space-x-1">
                <Star className="h-4 w-4 text-duolingo-yellow" />
                <span>10,000+ người dùng</span>
              </div>
              <div className="flex items-center space-x-1">
                <Crown className="h-4 w-4 text-duolingo-yellow" />
                <span>4.9/5 đánh giá</span>
              </div>
              <div className="flex items-center space-x-1">
                <Zap className="h-4 w-4 text-duolingo-yellow" />
                <span>98.1% AI accuracy</span>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default TrialSubscriptionBanner;