import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Trophy, Medal, Award, Crown, Star, Target, Zap, Shield, Play,
  TrendingUp, Users, Clock, BarChart3, Activity, Flame
} from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  level: number;
  totalXP: number;
  accuracy: number;
  kdr: number;
  missionsCompleted: number;
  favoriteWeapon: string;
  prestigeLevel: number;
  clan?: string;
  country: string;
  isOnline: boolean;
}

interface FPSLeaderboardProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
}

const FPSLeaderboard: React.FC<FPSLeaderboardProps> = ({ isOpen, onClose, currentUser }) => {
  const [selectedCategory, setSelectedCategory] = useState<'overall' | 'weekly' | 'accuracy' | 'missions'>('overall');
  const [selectedRegion, setSelectedRegion] = useState<'global' | 'regional' | 'friends'>('global');

  const leaderboardData: LeaderboardEntry[] = [
    {
      rank: 1,
      userId: '1',
      username: 'EliteTrader_Pro',
      level: 50,
      totalXP: 125000,
      accuracy: 94.5,
      kdr: 3.2,
      missionsCompleted: 89,
      favoriteWeapon: 'AWP Sniper',
      prestigeLevel: 2,
      clan: '[APEX]',
      country: 'US',
      isOnline: true
    },
    {
      rank: 2,
      userId: '2',
      username: 'MarketSniper',
      level: 48,
      totalXP: 118000,
      accuracy: 92.1,
      kdr: 2.8,
      missionsCompleted: 76,
      favoriteWeapon: 'M4A1 Carbine',
      prestigeLevel: 1,
      clan: '[WOLF]',
      country: 'UK',
      isOnline: false
    },
    {
      rank: 3,
      userId: '3',
      username: 'BusinessNinja',
      level: 45,
      totalXP: 110000,
      accuracy: 89.7,
      kdr: 2.5,
      missionsCompleted: 82,
      favoriteWeapon: 'AK-47',
      prestigeLevel: 1,
      country: 'CA',
      isOnline: true
    },
    // Add current user
    {
      rank: 15,
      userId: currentUser?.id || 'current',
      username: currentUser?.name || 'You',
      level: currentUser?.level || 1,
      totalXP: currentUser?.gamificationStats?.totalXP || 0,
      accuracy: 85.5,
      kdr: 1.2,
      missionsCompleted: 5,
      favoriteWeapon: 'M9 Beretta',
      prestigeLevel: 0,
      country: 'VN',
      isOnline: true
    }
  ];

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Trophy className="h-8 w-8 text-yellow-500" />;
      case 2: return <Medal className="h-8 w-8 text-gray-400" />;
      case 3: return <Award className="h-8 w-8 text-orange-500" />;
      default: return <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white font-bold">{rank}</div>;
    }
  };

  const getPrestigeIcon = (level: number) => {
    if (level === 0) return null;
    return <Crown className="h-4 w-4 text-purple-400" />;
  };

  if (!isOpen) return null;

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
        className="bg-gray-900 rounded-2xl p-8 max-w-6xl w-full max-h-[90vh] overflow-y-auto border-2 border-yellow-500"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-4xl font-bold text-white flex items-center">
            <Trophy className="h-8 w-8 mr-3 text-yellow-500" />
            GLOBAL LEADERBOARD
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex bg-gray-800 rounded-xl p-1">
            {[
              { id: 'overall', label: 'OVERALL' },
              { id: 'weekly', label: 'WEEKLY' },
              { id: 'accuracy', label: 'ACCURACY' },
              { id: 'missions', label: 'MISSIONS' }
            ].map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id as any)}
                className={`px-4 py-2 rounded-lg font-bold transition-all ${
                  selectedCategory === category.id
                    ? 'bg-yellow-500 text-black'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>

          <div className="flex bg-gray-800 rounded-xl p-1">
            {[
              { id: 'global', label: 'GLOBAL' },
              { id: 'regional', label: 'REGIONAL' },
              { id: 'friends', label: 'FRIENDS' }
            ].map(region => (
              <button
                key={region.id}
                onClick={() => setSelectedRegion(region.id as any)}
                className={`px-4 py-2 rounded-lg font-bold transition-all ${
                  selectedRegion === region.id
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {region.label}
              </button>
            ))}
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="bg-gray-800 rounded-2xl overflow-hidden">
          <div className="bg-gray-700 p-4 grid grid-cols-12 gap-4 text-xs font-bold text-gray-300 uppercase">
            <div className="col-span-1">Rank</div>
            <div className="col-span-3">Player</div>
            <div className="col-span-1">Level</div>
            <div className="col-span-2">XP</div>
            <div className="col-span-1">Accuracy</div>
            <div className="col-span-1">K/D</div>
            <div className="col-span-2">Missions</div>
            <div className="col-span-1">Status</div>
          </div>

          <div className="divide-y divide-gray-700">
            {leaderboardData.map((entry, index) => (
              <motion.div
                key={entry.userId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 grid grid-cols-12 gap-4 items-center hover:bg-gray-700/50 transition-colors ${
                  entry.userId === currentUser?.id ? 'bg-yellow-500/10 border-l-4 border-yellow-500' : ''
                }`}
              >
                <div className="col-span-1 flex items-center">
                  {getRankIcon(entry.rank)}
                </div>
                
                <div className="col-span-3">
                  <div className="flex items-center space-x-2">
                    {entry.clan && (
                      <span className="text-xs text-purple-400 font-bold">{entry.clan}</span>
                    )}
                    <span className="text-white font-bold">{entry.username}</span>
                    {getPrestigeIcon(entry.prestigeLevel)}
                    <span className="text-xs text-gray-400">{entry.country}</span>
                  </div>
                </div>
                
                <div className="col-span-1">
                  <span className="text-white font-bold">{entry.level}</span>
                  {entry.prestigeLevel > 0 && (
                    <div className="text-xs text-purple-400">P{entry.prestigeLevel}</div>
                  )}
                </div>
                
                <div className="col-span-2">
                  <span className="text-blue-400 font-bold">{entry.totalXP.toLocaleString()}</span>
                </div>
                
                <div className="col-span-1">
                  <span className={`font-bold ${
                    entry.accuracy >= 90 ? 'text-green-400' :
                    entry.accuracy >= 80 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {entry.accuracy.toFixed(1)}%
                  </span>
                </div>
                
                <div className="col-span-1">
                  <span className={`font-bold ${
                    entry.kdr >= 2 ? 'text-green-400' :
                    entry.kdr >= 1 ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {entry.kdr.toFixed(2)}
                  </span>
                </div>
                
                <div className="col-span-2">
                  <span className="text-white">{entry.missionsCompleted}</span>
                </div>
                
                <div className="col-span-1">
                  <div className={`w-2 h-2 rounded-full ${
                    entry.isOnline ? 'bg-green-400' : 'bg-gray-500'
                  }`} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Player Rank Card */}
        <div className="mt-8 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-2xl p-6 border-2 border-yellow-500">
          <h3 className="text-xl font-bold text-white mb-4">YOUR RANKING</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-500">#{leaderboardData.find(e => e.userId === currentUser?.id)?.rank || 'N/A'}</div>
              <div className="text-sm text-gray-400">Global Rank</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{currentUser?.level || 1}</div>
              <div className="text-sm text-gray-400">Level</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{(currentUser?.gamificationStats?.totalXP || 0).toLocaleString()}</div>
              <div className="text-sm text-gray-400">Total XP</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-400">85.5%</div>
              <div className="text-sm text-gray-400">Accuracy</div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default FPSLeaderboard;