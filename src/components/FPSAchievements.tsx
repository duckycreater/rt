import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Target, Crown, Shield, Sword, Flame, Zap, Award, Medal, Crosshair, Telescope as Scope, Bomb, Heart, Activity, Users, Clock, BarChart3, TrendingUp, CheckCircle, Lock } from 'lucide-react';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  category: 'combat' | 'progression' | 'special' | 'mastery' | 'social';
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  progress: number;
  maxProgress: number;
  earned: boolean;
  dateEarned?: Date;
  rewards: {
    xp: number;
    tokens: number;
    title?: string;
    emblem?: string;
    weapon?: string;
  };
  requirements: string[];
}

interface FPSAchievementsProps {
  isOpen: boolean;
  onClose: () => void;
  userAchievements: Achievement[];
}

const FPSAchievements: React.FC<FPSAchievementsProps> = ({ isOpen, onClose, userAchievements }) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'combat' | 'progression' | 'special' | 'mastery' | 'social'>('all');

  const achievements: Achievement[] = [
    {
      id: 'first_blood',
      name: 'First Blood',
      description: 'Get your first elimination in any mission',
      icon: Target,
      category: 'combat',
      rarity: 'common',
      progress: 1,
      maxProgress: 1,
      earned: true,
      dateEarned: new Date(),
      rewards: { xp: 100, tokens: 25, title: 'Rookie' },
      requirements: ['Complete tutorial mission']
    },
    {
      id: 'headhunter',
      name: 'Headhunter',
      description: 'Achieve 50 headshot eliminations',
      icon: Crosshair,
      category: 'combat',
      rarity: 'rare',
      progress: 23,
      maxProgress: 50,
      earned: false,
      rewards: { xp: 500, tokens: 100, title: 'Marksman', weapon: 'sniper_elite' },
      requirements: ['50 headshot eliminations']
    },
    {
      id: 'unstoppable',
      name: 'Unstoppable',
      description: 'Achieve a 25 elimination streak',
      icon: Flame,
      category: 'combat',
      rarity: 'epic',
      progress: 8,
      maxProgress: 25,
      earned: false,
      rewards: { xp: 1000, tokens: 250, title: 'Unstoppable Force', emblem: 'flame_skull' },
      requirements: ['25 elimination streak without dying']
    },
    {
      id: 'prestige_master',
      name: 'Prestige Master',
      description: 'Reach Prestige Level 10',
      icon: Crown,
      category: 'progression',
      rarity: 'legendary',
      progress: 0,
      maxProgress: 10,
      earned: false,
      rewards: { xp: 5000, tokens: 1000, title: 'Prestige Master', emblem: 'golden_crown' },
      requirements: ['Reach max level 10 times']
    },
    {
      id: 'perfectionist',
      name: 'Perfectionist',
      description: 'Complete a mission with 100% accuracy',
      icon: Star,
      category: 'mastery',
      rarity: 'epic',
      progress: 0,
      maxProgress: 1,
      earned: false,
      rewards: { xp: 750, tokens: 200, title: 'Perfect Shot' },
      requirements: ['100% accuracy in any mission']
    },
    {
      id: 'team_player',
      name: 'Team Player',
      description: 'Win 10 multiplayer matches',
      icon: Users,
      category: 'social',
      rarity: 'rare',
      progress: 3,
      maxProgress: 10,
      earned: false,
      rewards: { xp: 600, tokens: 150, title: 'Team Leader' },
      requirements: ['Win 10 multiplayer matches']
    },
    {
      id: 'speed_demon',
      name: 'Speed Demon',
      description: 'Complete any mission in under 5 minutes',
      icon: Zap,
      category: 'special',
      rarity: 'rare',
      progress: 0,
      maxProgress: 1,
      earned: false,
      rewards: { xp: 400, tokens: 100, title: 'Speed Runner' },
      requirements: ['Complete mission under 5 minutes']
    },
    {
      id: 'survivor',
      name: 'Survivor',
      description: 'Survive 50 waves in Zombies mode',
      icon: Shield,
      category: 'special',
      rarity: 'epic',
      progress: 12,
      maxProgress: 50,
      earned: false,
      rewards: { xp: 1200, tokens: 300, title: 'Survivor', weapon: 'ray_gun' },
      requirements: ['Survive 50 zombie waves']
    },
    {
      id: 'legend',
      name: 'Living Legend',
      description: 'Reach the #1 spot on global leaderboard',
      icon: Crown,
      category: 'mastery',
      rarity: 'mythic',
      progress: 0,
      maxProgress: 1,
      earned: false,
      rewards: { xp: 10000, tokens: 2500, title: 'Living Legend', emblem: 'mythic_crown' },
      requirements: ['Reach #1 global rank']
    }
  ];

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-gray-500 to-gray-600';
      case 'rare': return 'from-blue-500 to-blue-600';
      case 'epic': return 'from-purple-500 to-purple-600';
      case 'legendary': return 'from-orange-500 to-orange-600';
      case 'mythic': return 'from-red-500 via-purple-500 to-blue-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getRarityGlow = (rarity: string) => {
    switch (rarity) {
      case 'epic': return 'shadow-purple-500/50';
      case 'legendary': return 'shadow-orange-500/50';
      case 'mythic': return 'shadow-red-500/50';
      default: return '';
    }
  };

  const filteredAchievements = selectedCategory === 'all' 
    ? achievements 
    : achievements.filter(a => a.category === selectedCategory);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/95 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gray-900 rounded-2xl p-8 max-w-7xl w-full max-h-[90vh] overflow-y-auto border-2 border-purple-500"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-4xl font-bold text-white flex items-center">
            <Award className="h-8 w-8 mr-3 text-purple-500" />
            ACHIEVEMENTS
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          {[
            { id: 'all', label: 'ALL', icon: Star },
            { id: 'combat', label: 'COMBAT', icon: Target },
            { id: 'progression', label: 'PROGRESSION', icon: TrendingUp },
            { id: 'special', label: 'SPECIAL', icon: Zap },
            { id: 'mastery', label: 'MASTERY', icon: Crown },
            { id: 'social', label: 'SOCIAL', icon: Users }
          ].map(category => (
            <motion.button
              key={category.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory(category.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-bold transition-all ${
                selectedCategory === category.id
                  ? 'bg-purple-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              <category.icon className="h-4 w-4" />
              <span>{category.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Achievements Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAchievements.map((achievement, index) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-gradient-to-br ${getRarityColor(achievement.rarity)} rounded-2xl p-6 relative overflow-hidden ${
                achievement.earned ? `shadow-lg ${getRarityGlow(achievement.rarity)}` : 'opacity-60'
              }`}
            >
              {/* Rarity Indicator */}
              <div className="absolute top-2 right-2">
                <div className={`px-2 py-1 rounded-full text-xs font-bold ${
                  achievement.rarity === 'mythic' ? 'bg-gradient-to-r from-red-400 to-purple-400 text-white' :
                  achievement.rarity === 'legendary' ? 'bg-orange-400 text-white' :
                  achievement.rarity === 'epic' ? 'bg-purple-400 text-white' :
                  achievement.rarity === 'rare' ? 'bg-blue-400 text-white' :
                  'bg-gray-400 text-white'
                }`}>
                  {achievement.rarity.toUpperCase()}
                </div>
              </div>

              {/* Lock Overlay */}
              {!achievement.earned && (
                <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
                  <Lock className="h-12 w-12 text-gray-400" />
                </div>
              )}

              <div className="text-center text-white">
                <div className="bg-white/20 p-4 rounded-full w-fit mx-auto mb-4">
                  <achievement.icon className="h-8 w-8" />
                </div>
                
                <h3 className="text-xl font-bold mb-2">{achievement.name}</h3>
                <p className="text-sm opacity-90 mb-4">{achievement.description}</p>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span>Progress</span>
                    <span>{achievement.progress}/{achievement.maxProgress}</span>
                  </div>
                  <div className="w-full bg-black/30 rounded-full h-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                      className="bg-white h-2 rounded-full"
                    />
                  </div>
                </div>

                {/* Rewards */}
                <div className="bg-black/30 rounded-lg p-3">
                  <div className="text-xs opacity-80 mb-2">REWARDS</div>
                  <div className="flex justify-center space-x-4 text-xs">
                    <div className="flex items-center space-x-1">
                      <Star className="h-3 w-3 text-blue-400" />
                      <span>{achievement.rewards.xp} XP</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Zap className="h-3 w-3 text-green-400" />
                      <span>{achievement.rewards.tokens} Tokens</span>
                    </div>
                  </div>
                  {achievement.rewards.title && (
                    <div className="text-xs text-yellow-400 mt-1">
                      Title: "{achievement.rewards.title}"
                    </div>
                  )}
                </div>

                {achievement.earned && (
                  <div className="absolute top-4 left-4">
                    <CheckCircle className="h-6 w-6 text-green-400" />
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Achievement Stats */}
        <div className="mt-8 bg-gray-800 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-white mb-4">ACHIEVEMENT PROGRESS</h3>
          <div className="grid md:grid-cols-5 gap-6 text-center">
            {[
              { label: 'Total Earned', value: achievements.filter(a => a.earned).length, total: achievements.length, color: 'text-green-400' },
              { label: 'Common', value: achievements.filter(a => a.earned && a.rarity === 'common').length, total: achievements.filter(a => a.rarity === 'common').length, color: 'text-gray-400' },
              { label: 'Rare', value: achievements.filter(a => a.earned && a.rarity === 'rare').length, total: achievements.filter(a => a.rarity === 'rare').length, color: 'text-blue-400' },
              { label: 'Epic', value: achievements.filter(a => a.earned && a.rarity === 'epic').length, total: achievements.filter(a => a.rarity === 'epic').length, color: 'text-purple-400' },
              { label: 'Legendary+', value: achievements.filter(a => a.earned && (a.rarity === 'legendary' || a.rarity === 'mythic')).length, total: achievements.filter(a => a.rarity === 'legendary' || a.rarity === 'mythic').length, color: 'text-orange-400' }
            ].map((stat, index) => (
              <div key={index}>
                <div className={`text-2xl font-bold ${stat.color}`}>
                  {stat.value}/{stat.total}
                </div>
                <div className="text-sm text-gray-400">{stat.label}</div>
                <div className="w-full bg-gray-700 rounded-full h-1 mt-2">
                  <div 
                    className={`h-1 rounded-full ${stat.color.replace('text-', 'bg-')}`}
                    style={{ width: `${(stat.value / stat.total) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default FPSAchievements;