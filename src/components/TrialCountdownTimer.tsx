import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Zap, Star, Crown, Gift, Sparkles, Timer, Calendar } from 'lucide-react';
import { BarChart3 } from "lucide-react";


interface TrialCountdownTimerProps {
  endDate: Date;
  onExpire: () => void;
  size?: 'small' | 'medium' | 'large';
  showProgress?: boolean;
  animated?: boolean;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

const TrialCountdownTimer: React.FC<TrialCountdownTimerProps> = ({ 
  endDate, 
  onExpire, 
  size = 'medium',
  showProgress = true,
  animated = true
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 });
  const [isExpired, setIsExpired] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const end = endDate.getTime();
      const difference = end - now;

      if (difference <= 0) {
        setIsExpired(true);
        onExpire();
        return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((difference % (1000 * 60)) / 1000),
        total: difference
      };
    };

    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);

      // Show confetti effect when starting
      if (newTimeLeft.total > 0 && timeLeft.total === 0) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }
    }, 1000);

    // Initial calculation
    setTimeLeft(calculateTimeLeft());

    return () => clearInterval(timer);
  }, [endDate, onExpire]);

  const getUrgencyLevel = () => {
    const totalHours = timeLeft.days * 24 + timeLeft.hours;
    if (totalHours <= 24) return 'critical';
    if (totalHours <= 72) return 'warning';
    return 'normal';
  };

  const getUrgencyColors = () => {
    const urgency = getUrgencyLevel();
    switch (urgency) {
      case 'critical':
        return {
          bg: 'from-duolingo-red via-duolingo-red-dark to-duolingo-orange',
          text: 'text-white',
          glow: 'shadow-red-500/50',
          pulse: true
        };
      case 'warning':
        return {
          bg: 'from-duolingo-orange via-duolingo-yellow to-duolingo-orange-dark',
          text: 'text-white',
          glow: 'shadow-orange-500/30',
          pulse: false
        };
      default:
        return {
          bg: 'from-duolingo-green via-duolingo-blue to-duolingo-purple',
          text: 'text-white',
          glow: 'shadow-blue-500/30',
          pulse: false
        };
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return {
          container: 'p-3',
          timeBox: 'w-12 h-12 text-lg',
          label: 'text-xs',
          title: 'text-lg'
        };
      case 'large':
        return {
          container: 'p-8',
          timeBox: 'w-20 h-20 text-3xl',
          label: 'text-sm',
          title: 'text-3xl'
        };
      default:
        return {
          container: 'p-6',
          timeBox: 'w-16 h-16 text-xl',
          label: 'text-xs',
          title: 'text-2xl'
        };
    }
  };

  const colors = getUrgencyColors();
  const sizeClasses = getSizeClasses();
  const progressPercent = Math.max(0, Math.min(100, (timeLeft.total / (7 * 24 * 60 * 60 * 1000)) * 100));

  if (isExpired) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-r from-duolingo-gray-400 to-duolingo-gray-600 rounded-2xl p-6 text-center"
      >
        <div className="text-white">
          <Clock className="h-8 w-8 mx-auto mb-2" />
          <h3 className="text-xl font-bold">Trial Expired</h3>
          <p className="text-sm opacity-90">Upgrade to continue using premium features</p>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="relative">
      {/* Confetti Effect */}
      <AnimatePresence>
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none z-10">
            {[...Array(20)].map((_, i) => (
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
                {['🎉', '✨', '🎊', '⭐', '💎', '🚀'][Math.floor(Math.random() * 6)]}
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`bg-gradient-to-r ${colors.bg} rounded-3xl ${sizeClasses.container} ${colors.glow} shadow-2xl relative overflow-hidden`}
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
        {animated && (
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(8)].map((_, i) => (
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
        )}

        <div className="relative z-10">
          {/* Header */}
          <div className="text-center mb-6">
            <motion.div
              animate={colors.pulse ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 1, repeat: Infinity }}
              className="flex items-center justify-center space-x-2 mb-2"
            >
              <Crown className="h-6 w-6 text-duolingo-yellow" />
              <h3 className={`${sizeClasses.title} font-bold ${colors.text} font-display`}>
                Premium Trial
              </h3>
              <Sparkles className="h-6 w-6 text-duolingo-yellow" />
            </motion.div>
            <p className={`${colors.text} opacity-90 font-medium`}>
              Unlimited access to all premium features
            </p>
          </div>

          {/* Countdown Display */}
          <div className="flex justify-center space-x-3 mb-6">
            {[
              { value: timeLeft.days, label: 'Days', icon: Calendar },
              { value: timeLeft.hours, label: 'Hours', icon: Clock },
              { value: timeLeft.minutes, label: 'Min', icon: Timer },
              { value: timeLeft.seconds, label: 'Sec', icon: Zap }
            ].map(({ value, label, icon: Icon }, index) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <motion.div
                  animate={
                    label === 'Sec' && colors.pulse
                      ? { scale: [1, 1.1, 1], boxShadow: ['0 0 0 0 rgba(255,255,255,0.4)', '0 0 0 10px rgba(255,255,255,0)', '0 0 0 0 rgba(255,255,255,0)'] }
                      : {}
                  }
                  transition={{ duration: 1, repeat: Infinity }}
                  className={`${sizeClasses.timeBox} bg-white/20 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center font-mono font-bold ${colors.text} border border-white/30 shadow-lg`}
                >
                  <Icon className="h-4 w-4 mb-1 opacity-80" />
                  <span className="leading-none">{value.toString().padStart(2, '0')}</span>
                </motion.div>
                <p className={`${sizeClasses.label} ${colors.text} opacity-80 mt-2 font-medium`}>
                  {label}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Progress Bar */}
          {showProgress && (
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className={`text-sm ${colors.text} opacity-90 font-medium`}>
                  Trial Progress
                </span>
                <span className={`text-sm ${colors.text} opacity-90 font-bold`}>
                  {(100 - progressPercent).toFixed(1)}% used
                </span>
              </div>
              <div className="w-full bg-white/20 rounded-full h-3 overflow-hidden backdrop-blur-sm">
                <motion.div
                  initial={{ width: '100%' }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="bg-gradient-to-r from-white via-duolingo-yellow to-white h-full rounded-full relative overflow-hidden"
                >
                  <motion.div
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  />
                </motion.div>
              </div>
            </div>
          )}

          {/* Premium Features Highlight */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { icon: Zap, label: '1000 AI Tokens', value: '20x more' },
              { icon: Star, label: 'Unlimited Pitches', value: 'No limits' },
              { icon: Gift, label: 'Premium Analytics', value: 'Advanced' },
              { icon: Crown, label: 'AI Coaching', value: 'Personal' }
            ].map(({ icon: Icon, label, value }, index) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center border border-white/20"
              >
                <Icon className={`h-5 w-5 ${colors.text} mx-auto mb-1`} />
                <p className={`text-xs ${colors.text} font-medium opacity-90`}>{label}</p>
                <p className={`text-xs ${colors.text} font-bold opacity-80`}>{value}</p>
              </motion.div>
            ))}
          </div>

          {/* Urgency Message */}
          <motion.div
            animate={colors.pulse ? { opacity: [0.8, 1, 0.8] } : {}}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-center"
          >
            <p className={`${colors.text} font-bold opacity-95`}>
              {getUrgencyLevel() === 'critical' && '🔥 Trial ending soon! Don\'t miss out!'}
              {getUrgencyLevel() === 'warning' && '⚡ Limited time remaining!'}
              {getUrgencyLevel() === 'normal' && '✨ Enjoying your premium trial?'}
            </p>
          </motion.div>

          {/* Floating Action Hint */}
          {getUrgencyLevel() === 'critical' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 text-center"
            >
              <motion.div
                animate={{ y: [-2, 2, -2] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full border border-white/30"
              >
                <Gift className="h-4 w-4 text-duolingo-yellow" />
                <span className="text-sm font-medium text-white">
                  Upgrade now to keep premium features!
                </span>
              </motion.div>
            </motion.div>
          )}
        </div>

        {/* Animated Border */}
        {animated && (
          <motion.div
            animate={{ 
              background: [
                'linear-gradient(0deg, transparent, rgba(255,255,255,0.3), transparent)',
                'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
                'linear-gradient(180deg, transparent, rgba(255,255,255,0.3), transparent)',
                'linear-gradient(270deg, transparent, rgba(255,255,255,0.3), transparent)'
              ]
            }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-3xl"
            style={{ padding: '2px' }}
          />
        )}
      </motion.div>
    </div>
  );
};

export default TrialCountdownTimer;