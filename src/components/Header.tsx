import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, PlusCircle, Trophy, User as UserIcon, Zap, BookOpen, Lightbulb, LogOut, Crown, Menu, Building2, TrendingUp } from 'lucide-react';
import { User as UserType } from '../types';
import { MessageCircle } from "lucide-react";

interface HeaderProps {
  currentView: 'home' | 'pitch' | 'leaderboard' | 'profile' | 'learning' | 'prototypes' | 'simulation' | 'investment';
  onViewChange: (view: 'home' | 'pitch' | 'leaderboard' | 'profile' | 'learning' | 'prototypes' | 'simulation' | 'investment') => void;
  user: UserType;
  onLogout: () => void;
  onShowSubscription?: () => void;
  onShowAICoaching?: () => void;
  onShowChatbot?: () => void;
  onShowAchievements?: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  currentView, 
  onViewChange, 
  user, 
  onLogout, 
  onShowSubscription, 
  onShowAICoaching,
  onShowChatbot,
  onShowAchievements
}) => {
  const getLanguageText = (key: string, lang: 'en' | 'zh' | 'vi') => {
    const texts = {
      en: {
        home: 'Home',
        pitch: 'Pitch',
        examples: 'Examples',
        learn: 'Learn',
        ranks: 'Ranks',
        profile: 'Profile',
        logout: 'Logout',
        simulation: 'Business',
        investment: 'Pro Trading',
        more: 'More'
      },
      zh: {
        home: '首页',
        pitch: '推介',
        examples: '示例',
        learn: '学习',
        ranks: '排名',
        profile: '个人',
        logout: '登出',
        simulation: '商业',
        investment: '专业交易',
        more: '更多'
      },
      vi: {
        home: 'Trang chủ',
        pitch: 'Thuyết trình',
        examples: 'Ví dụ',
        learn: 'Học tập',
        ranks: 'Xếp hạng',
        profile: 'Hồ sơ',
        logout: 'Đăng xuất',
        simulation: 'Kinh doanh',
        investment: 'Giao dịch Chuyên nghiệp',
        more: 'Thêm'
      }
    };
    return texts[lang][key] || texts.en[key];
  };

  const navItems = [
    { key: 'home', icon: Home, label: getLanguageText('home', user.language), color: 'text-duolingo-green', bgColor: 'bg-duolingo-green' },
    { key: 'pitch', icon: PlusCircle, label: getLanguageText('pitch', user.language), color: 'text-duolingo-blue', bgColor: 'bg-duolingo-blue' },
    { key: 'prototypes', icon: Lightbulb, label: getLanguageText('examples', user.language), color: 'text-duolingo-purple', bgColor: 'bg-duolingo-purple' },
    { key: 'simulation', icon: Building2, label: getLanguageText('simulation', user.language), color: 'text-duolingo-orange', bgColor: 'bg-duolingo-orange' },
    { key: 'investment', icon: TrendingUp, label: getLanguageText('investment', user.language), color: 'text-duolingo-yellow', bgColor: 'bg-duolingo-yellow' },
    { key: 'learning', icon: BookOpen, label: getLanguageText('learn', user.language), color: 'text-duolingo-orange', bgColor: 'bg-duolingo-orange' },
    { key: 'leaderboard', icon: Trophy, label: getLanguageText('ranks', user.language), color: 'text-duolingo-red', bgColor: 'bg-duolingo-red' },
    { key: 'profile', icon: UserIcon, label: getLanguageText('profile', user.language), color: 'text-duolingo-red', bgColor: 'bg-duolingo-red' },
  ] as const;

  const mainKeys = ['home', 'pitch', 'leaderboard', 'profile'] as const;
  const secondaryKeys = ['prototypes', 'simulation', 'investment', 'learning'] as const;

  const mainNavItems = navItems.filter(item => mainKeys.includes(item.key));
  const secondaryNavItems = navItems.filter(item => secondaryKeys.includes(item.key));

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const buttonVariants = {
    hover: { scale: 1.05 },
    tap: { scale: 0.95 }
  };

  const menuVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } }
  };

  return (
    <>
      {/* Main Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="bg-white shadow-lg border-b-4 border-duolingo-green sticky top-0 z-40"
      >
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <motion.div
              variants={buttonVariants}
              whileHover="hover"
              className="flex items-center space-x-2 cursor-pointer"
              onClick={() => onViewChange('home')}
            >
              <div className="bg-gradient-to-br from-duolingo-green to-duolingo-green-dark p-2 rounded-xl shadow-duolingo">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold text-duolingo-gray-800 font-display">
                  Shark Tank
                </h1>
                <p className="text-xs text-duolingo-gray-600 font-medium">Teen Edition</p>
              </div>
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4 overflow-x-auto">
              {navItems.map(({ key, icon: Icon, label, color, bgColor }) => (
                <motion.button
                  key={key}
                  variants={buttonVariants}
                  whileHover="hover"
                  whileTap="tap"
                  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                  onClick={() => onViewChange(key)}
                  title={label}
                  className={`p-2 rounded-xl flex items-center transition-colors duration-200 ${
                    currentView === key
                      ? `${bgColor} text-white shadow-duolingo`
                      : `${color} hover:bg-duolingo-gray-100`
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </motion.button>
              ))}
            </div>

            {/* User Info */}
            <div className="flex items-center space-x-3">
              {/* Points Display */}
              <div className="flex items-center space-x-1 bg-duolingo-yellow/10 px-3 py-1 rounded-xl">
                <Crown className="h-4 w-4 text-duolingo-yellow" />
                <span className="font-bold text-duolingo-gray-800 text-sm">{user.totalScore}</span>
              </div>

              {/* User Actions and Avatar */}
              <div className="flex items-center space-x-2">
                {/* Subscription Button */}
                {onShowSubscription && (
                  <motion.button
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                    onClick={onShowSubscription}
                    className="p-2 bg-gradient-to-r from-duolingo-green to-duolingo-yellow text-white rounded-xl shadow-duolingo hover:shadow-duolingo-hover transition-shadow duration-200"
                    title="Subscription"
                  >
                    <Crown className="h-5 w-5" />
                  </motion.button>
                )}

                {/* AI Coaching Button */}
                {onShowAICoaching && (
                  <motion.button
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                    onClick={onShowAICoaching}
                    className="p-2 bg-gradient-to-r from-duolingo-purple to-duolingo-blue text-white rounded-xl shadow-duolingo hover:shadow-duolingo-hover transition-shadow duration-200"
                    title="AI Coaching"
                  >
                    <Lightbulb className="h-5 w-5" />
                  </motion.button>
                )}

                {/* AI Chatbot Button */}
                {onShowChatbot && (
                  <motion.button
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                    onClick={onShowChatbot}
                    className="p-2 bg-gradient-to-r from-duolingo-blue to-duolingo-purple text-white rounded-xl shadow-duolingo hover:shadow-duolingo-hover transition-shadow duration-200"
                    title="AI Business Coach"
                  >
                    <MessageCircle className="h-5 w-5" />
                  </motion.button>
                )}

                {/* Achievements Button */}
                {onShowAchievements && (
                  <motion.button
                    variants={buttonVariants}
                    whileHover="hover"
                    whileTap="tap"
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                    onClick={onShowAchievements}
                    className="p-2 bg-gradient-to-r from-duolingo-yellow to-duolingo-orange text-white rounded-xl shadow-duolingo hover:shadow-duolingo-hover transition-shadow duration-200"
                    title="Achievements"
                  >
                    <Trophy className="h-5 w-5" />
                  </motion.button>
                )}

                {/* User Details */}
                <div className="text-right hidden sm:block">
                  <p className="font-bold text-duolingo-gray-800 text-sm">{user.name}</p>
                  <p className="text-xs text-duolingo-gray-600">
                    Level {user.level} • {user.subscriptionStatus === 'free' ? 'Free' : user.subscriptionStatus?.charAt(0).toUpperCase() + user.subscriptionStatus?.slice(1) || 'Free'}
                  </p>
                </div>

                {/* Avatar */}
                <div className="bg-gradient-to-br from-duolingo-blue to-duolingo-blue-dark p-2 rounded-xl text-lg shadow-card">
                  {user.avatar}
                </div>
              </div>

              {/* Logout Button */}
              <motion.button
                variants={buttonVariants}
                whileHover="hover"
                whileTap="tap"
                transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                onClick={onLogout}
                className="p-2 text-duolingo-gray-600 hover:text-duolingo-red hover:bg-duolingo-red/10 rounded-xl transition-colors duration-200"
                title={getLanguageText('logout', user.language)}
              >
                <LogOut className="h-5 w-5" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t-4 border-duolingo-green shadow-lg z-40">
        <div className="flex justify-around items-center py-2 px-2 overflow-x-auto">
          {mainNavItems.map(({ key, icon: Icon, label, color, bgColor }) => (
            <motion.button
              key={key}
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 17 }}
              onClick={() => onViewChange(key)}
              title={label}
              className={`p-2 rounded-xl transition-all duration-200 min-w-0 flex-1 ${
                currentView === key
                  ? `${bgColor} text-white shadow-duolingo transform -translate-y-1`
                  : 'text-duolingo-gray-600 hover:bg-duolingo-gray-100'
              }`}
            >
              <Icon 
                className={`h-5 w-5 flex-shrink-0 ${currentView === key ? 'text-white' : color}`} 
              />
            </motion.button>
          ))}
          <div className="relative min-w-0 flex-1">
            <motion.button
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 17 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              title={getLanguageText('more', user.language)}
              className={`p-2 rounded-xl transition-all duration-200 min-w-0 flex-1 ${
                secondaryKeys.includes(currentView)
                  ? 'bg-duolingo-blue text-white shadow-duolingo transform -translate-y-1'
                  : 'text-duolingo-gray-600 hover:bg-duolingo-gray-100'
              }`}
            >
              <Menu 
                className={`h-5 w-5 flex-shrink-0 ${secondaryKeys.includes(currentView) ? 'text-white' : 'text-duolingo-blue'}`} 
              />
            </motion.button>
            {isMenuOpen && (
              <motion.div
                variants={menuVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="absolute left-1/2 top-0 -translate-y-full -translate-x-1/2 mb-[-8px] bg-white shadow-lg rounded-xl p-2 border border-duolingo-gray-200 w-48 z-50"
              >
                {secondaryNavItems.map(({ key, icon: Icon, label, bgColor }) => (
                  <motion.button
                    key={key}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                    onClick={() => {
                      onViewChange(key);
                      setIsMenuOpen(false);
                    }}
                    className={`w-full px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-duolingo-gray-100 transition-colors duration-200 ${
                      currentView === key ? `${bgColor} text-white` : 'text-duolingo-gray-800'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{label}</span>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;