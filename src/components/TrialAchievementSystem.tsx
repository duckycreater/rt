import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, Star, Crown, Award, Target, Zap, Brain, Users,
  Sparkles, Gift, CheckCircle, Lock, Unlock, Flame, Diamond,
  Rocket, Heart, Lightbulb, Shield, Globe, Calendar, Clock,
  TrendingUp, X
} from 'lucide-react';
import { User } from '../types';
import { advancedTrialManager, TrialAchievement } from '../utils/advancedTrialSystem';

interface TrialAchievementSystemProps {
  user: User;
  onUserUpdate: (user: User) => void;
  isOpen: boolean;
  onClose: () => void;
}

const TrialAchievementSystem: React.FC<TrialAchievementSystemProps> = ({ 
  user, 
  onUserUpdate, 
  isOpen, 
  onClose 
}) => {
  const [achievements, setAchievements] = useState<TrialAchievement[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'usage' | 'learning' | 'trading' | 'social' | 'customization'>('all');
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<TrialAchievement | null>(null);
  const [newlyUnlocked, setNewlyUnlocked] = useState<TrialAchievement[]>([]);

  useEffect(() => {
    if (isOpen) {
      loadAchievements();
      checkForNewAchievements();
    }
  }, [isOpen, user]);

  const loadAchievements = () => {
    const trialAchievements = advancedTrialManager.getTrialAchievements();
    setAchievements(trialAchievements);
  };

  const checkForNewAchievements = () => {
    const trialData = advancedTrialManager.getTrialData();
    if (!trialData) return;

    const { usageStats } = trialData;
    const newUnlocked: TrialAchievement[] = [];
    const updatedAchievements = achievements.map(achievement => {
      if (achievement.unlocked) return achievement;

      let shouldUnlock = false;
      let newProgress = achievement.progress;

      switch (achievement.id) {
        case 'trial_starter':
          if (usageStats.totalSessions >= 1) {
            shouldUnlock = true;
            newProgress = 1;
          }
          break;
        case 'feature_explorer':
          newProgress = usageStats.featuresUsed.length;
          shouldUnlock = newProgress >= achievement.maxProgress;
          break;
        case 'ai_master':
          newProgress = usageStats.aiTokensUsed;
          shouldUnlock = newProgress >= achievement.maxProgress;
          break;
        case 'customization_guru':
          // Would track customization changes
          newProgress = Math.min(achievement.progress + 1, achievement.maxProgress);
          shouldUnlock = newProgress >= achievement.maxProgress;
          break;
        case 'social_butterfly':
          newProgress = Math.floor(usageStats.successMetrics.socialInteraction / 5);
          shouldUnlock = newProgress >= achievement.maxProgress;
          break;
        case 'trial_legend':
          shouldUnlock = usageStats.engagementScore >= 95 && 
                        usageStats.featuresUsed.length >= 10 &&
                        usageStats.successMetrics.goalCompletion >= 90;
          newProgress = shouldUnlock ? 1 : 0;
          break;
      }

      if (shouldUnlock) {
        const unlockedAchievement = { ...achievement, unlocked: true, progress: newProgress };
        newUnlocked.push(unlockedAchievement);
        advancedTrialManager.updateAchievementProgress(achievement.id, newProgress, true);
        return unlockedAchievement;
      } else if (newProgress !== achievement.progress) {
        advancedTrialManager.updateAchievementProgress(achievement.id, newProgress);
        return { ...achievement, progress: newProgress };
      }
      return achievement;
    });

    if (newUnlocked.length > 0) {
      setAchievements(updatedAchievements);
      setNewlyUnlocked(newUnlocked);
      setTimeout(() => setNewlyUnlocked([]), 5000);
      // Update user rewards or something
      onUserUpdate(user);
    } else if (updatedAchievements.some((a, i) => a.progress !== achievements[i].progress)) {
      setAchievements(updatedAchievements);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-gray-500 to-gray-600';
      case 'rare': return 'from-blue-500 to-blue-600';
      case 'epic': return 'from-purple-500 to-purple-600';
      case 'legendary': return 'from-yellow-500 to-orange-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getRarityGlow = (rarity: string) => {
    switch (rarity) {
      case 'epic': return 'shadow-purple-500/50';
      case 'legendary': return 'shadow-yellow-500/50';
      default: return '';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'usage': return Target;
      case 'learning': return Brain;
      case 'trading': return TrendingUp;
      case 'social': return Users;
      case 'customization': return Sparkles;
      default: return Star;
    }
  };

  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory);

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length;
  const completionPercentage = totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-3xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-duolingo-gray-200">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-duolingo-yellow to-duolingo-orange p-3 rounded-xl">
                  <Trophy className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-duolingo-gray-800">Trial Achievements</h2>
                  <p className="text-duolingo-gray-600">
                    {unlockedCount}/{totalCount} unlocked ({completionPercentage.toFixed(1)}%)
                  </p>
                </div>
              </div>
              
              <button
                onClick={onClose}
                className="p-2 text-duolingo-gray-500 hover:text-duolingo-gray-700 rounded-xl hover:bg-duolingo-gray-100 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Progress Overview */}
            <div className="p-6 bg-gradient-to-r from-duolingo-green/10 to-duolingo-blue/10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-duolingo-gray-800">Overall Progress</h3>
                <div className="text-2xl font-bold text-duolingo-green">
                  {completionPercentage.toFixed(1)}%
                </div>
              </div>
              
              <div className="w-full bg-duolingo-gray-200 rounded-full h-4 overflow-hidden">
                <motion.div
                  className="bg-gradient-to-r from-duolingo-green to-duolingo-blue h-full rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPercentage}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>

              <div className="grid grid-cols-4 gap-4 mt-4">
                {[
                  { label: 'Common', count: achievements.filter(a => a.rarity === 'common' && a.unlocked).length, total: achievements.filter(a => a.rarity === 'common').length, color: 'text-gray-600' },
                  { label: 'Rare', count: achievements.filter(a => a.rarity === 'rare' && a.unlocked).length, total: achievements.filter(a => a.rarity === 'rare').length, color: 'text-blue-600' },
                  { label: 'Epic', count: achievements.filter(a => a.rarity === 'epic' && a.unlocked).length, total: achievements.filter(a => a.rarity === 'epic').length, color: 'text-purple-600' },
                  { label: 'Legendary', count: achievements.filter(a => a.rarity === 'legendary' && a.unlocked).length, total: achievements.filter(a => a.rarity === 'legendary').length, color: 'text-yellow-600' }
                ].map(stat => (
                  <div key={stat.label} className="text-center">
                    <div className={`text-xl font-bold ${stat.color}`}>
                      {stat.count}/{stat.total}
                    </div>
                    <div className="text-sm text-duolingo-gray-600">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Filter */}
            <div className="p-6 border-b border-duolingo-gray-200">
              <div className="flex flex-wrap gap-3">
                {[
                  { id: 'all', name: 'All', icon: Star },
                  { id: 'usage', name: 'Usage', icon: Target },
                  { id: 'learning', name: 'Learning', icon: Brain },
                  { id: 'trading', name: 'Trading', icon: TrendingUp },
                  { id: 'social', name: 'Social', icon: Users },
                  { id: 'customization', name: 'Customization', icon: Sparkles }
                ].map(category => (
                  <motion.button
                    key={category.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedCategory(category.id as any)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all ${
                      selectedCategory === category.id
                        ? 'bg-duolingo-purple text-white'
                        : 'bg-duolingo-gray-100 text-duolingo-gray-600 hover:bg-duolingo-gray-200'
                    }`}
                  >
                    <category.icon className="h-4 w-4" />
                    <span>{category.name}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Achievements Grid */}
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {filteredAchievements.map((achievement, index) => (
                    <motion.div
                      key={achievement.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.05, y: -5 }}
                      onClick={() => {
                        setSelectedAchievement(achievement);
                        setShowRewardModal(true);
                      }}
                      className={`bg-gradient-to-br ${getRarityColor(achievement.rarity)} rounded-2xl p-6 cursor-pointer relative overflow-hidden ${
                        achievement.unlocked ? `shadow-lg ${getRarityGlow(achievement.rarity)}` : 'opacity-60'
                      }`}
                    >
                      {/* Rarity Badge */}
                      <div className="absolute top-3 right-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                          achievement.rarity === 'legendary' ? 'bg-yellow-400 text-black' :
                          achievement.rarity === 'epic' ? 'bg-purple-400 text-white' :
                          achievement.rarity === 'rare' ? 'bg-blue-400 text-white' :
                          'bg-gray-400 text-white'
                        }`}>
                          {achievement.rarity.toUpperCase()}
                        </span>
                      </div>

                      {/* Lock Overlay */}
                      {!achievement.unlocked && (
                        <div className="absolute inset-0 bg-black/30 rounded-2xl flex items-center justify-center">
                          <Lock className="h-8 w-8 text-white/80" />
                        </div>
                      )}

                      <div className="text-center text-white relative z-10">
                        <div className="text-4xl mb-3">{achievement.icon}</div>
                        <h3 className="text-lg font-bold mb-2">{achievement.title}</h3>
                        <p className="text-sm opacity-90 mb-4">{achievement.description}</p>

                        {/* Progress Bar */}
                        <div className="mb-4">
                          <div className="flex justify-between text-xs mb-1">
                            <span>Progress</span>
                            <span>{achievement.progress}/{achievement.maxProgress}</span>
                          </div>
                          <div className="w-full bg-black/30 rounded-full h-2">
                            <motion.div
                              className="bg-white h-2 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                            />
                          </div>
                        </div>

                        {/* Rewards Preview */}
                        <div className="bg-black/20 rounded-lg p-3">
                          <div className="text-xs opacity-80 mb-2">REWARDS</div>
                          <div className="flex flex-wrap justify-center gap-2 text-xs">
                            {achievement.rewards.map((reward, idx) => (
                              <div key={idx} className="flex items-center space-x-1">
                                {reward.type === 'ai_tokens' && <Zap className="h-3 w-3" />}
                                {reward.type === 'extension' && <Clock className="h-3 w-3" />}
                                {reward.type === 'features' && <Star className="h-3 w-3" />}
                                {reward.type === 'customization' && <Sparkles className="h-3 w-3" />}
                                <span>{reward.description}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {achievement.unlocked && (
                          <div className="absolute top-3 left-3">
                            <CheckCircle className="h-6 w-6 text-green-400" />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>

            {/* Newly Unlocked Achievements */}
            <AnimatePresence>
              {newlyUnlocked.map((achievement, index) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.5, y: 100 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, y: -100 }}
                  transition={{ delay: index * 0.5 }}
                  className="fixed bottom-6 right-6 bg-gradient-to-r from-duolingo-yellow to-duolingo-orange rounded-2xl p-6 shadow-2xl border-4 border-white z-60 max-w-sm"
                >
                  <div className="text-center text-white">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.5 }}
                      className="text-4xl mb-2"
                    >
                      {achievement.icon}
                    </motion.div>
                    <h3 className="text-lg font-bold mb-1">Achievement Unlocked!</h3>
                    <p className="text-sm opacity-90">{achievement.title}</p>
                    <div className="mt-3 bg-white/20 rounded-lg p-2">
                      <p className="text-xs">Rewards: {achievement.rewards.map(r => r.description).join(', ')}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Achievement Detail Modal */}
            <AnimatePresence>
              {showRewardModal && selectedAchievement && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60"
                  onClick={() => setShowRewardModal(false)}
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-white rounded-3xl p-8 max-w-md w-full mx-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="text-center">
                      <div className={`bg-gradient-to-r ${getRarityColor(selectedAchievement.rarity)} p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center`}>
                        <span className="text-3xl">{selectedAchievement.icon}</span>
                      </div>
                      
                      <h3 className="text-2xl font-bold text-duolingo-gray-800 mb-2">
                        {selectedAchievement.title}
                      </h3>
                      <p className="text-duolingo-gray-600 mb-4">
                        {selectedAchievement.description}
                      </p>

                      <div className="bg-duolingo-gray-50 rounded-2xl p-4 mb-6">
                        <h4 className="font-bold text-duolingo-gray-800 mb-3">Rewards</h4>
                        <div className="space-y-2">
                          {selectedAchievement.rewards.map((reward, index) => (
                            <div key={index} className="flex items-center justify-between p-2 bg-white rounded-lg">
                              <span className="text-sm text-duolingo-gray-700">{reward.description}</span>
                              <div className="flex items-center space-x-1">
                                {reward.type === 'ai_tokens' && <Zap className="h-4 w-4 text-duolingo-green" />}
                                {reward.type === 'extension' && <Clock className="h-4 w-4 text-duolingo-blue" />}
                                {reward.type === 'features' && <Star className="h-4 w-4 text-duolingo-purple" />}
                                {reward.type === 'customization' && <Sparkles className="h-4 w-4 text-duolingo-yellow" />}
                                <span className="font-bold text-duolingo-gray-800">{reward.value}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="bg-duolingo-blue/10 rounded-xl p-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-duolingo-gray-600">Progress:</span>
                            <span className="font-bold text-duolingo-blue">
                              {selectedAchievement.progress}/{selectedAchievement.maxProgress}
                            </span>
                          </div>
                          <div className="w-full bg-duolingo-gray-200 rounded-full h-2 mt-2">
                            <div 
                              className="bg-duolingo-blue h-2 rounded-full transition-all duration-500"
                              style={{ width: `${(selectedAchievement.progress / selectedAchievement.maxProgress) * 100}%` }}
                            />
                          </div>
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setShowRewardModal(false)}
                          className="w-full bg-gradient-to-r from-duolingo-purple to-duolingo-blue text-white py-3 rounded-xl font-bold"
                        >
                          {selectedAchievement.unlocked ? 'Awesome!' : 'Keep Going!'}
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TrialAchievementSystem;