import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Crosshair, Zap, Trophy, Shield, Sword, Crown, Timer, Activity, BarChart3, Users, Map, Flame, Star, Award, Gamepad2, Telescope as Scope, Bomb, Heart, Battery, Radar, Lock, Unlock, ChevronUp, TrendingUp, AlertTriangle, Play, Pause, RotateCcw, Volume2, Settings, Maximize2 } from 'lucide-react';
import { User } from '../types';

interface FPSLearningSystemProps {
  user: User;
  onUserUpdate: (user: User) => void;
}

interface Weapon {
  id: string;
  name: string;
  type: 'assault' | 'sniper' | 'shotgun' | 'pistol' | 'smg';
  damage: number;
  accuracy: number;
  fireRate: number;
  range: number;
  unlockLevel: number;
  description: string;
  icon: string;
  upgrades: WeaponUpgrade[];
}

interface WeaponUpgrade {
  id: string;
  name: string;
  effect: string;
  cost: number;
  unlocked: boolean;
}

interface Mission {
  id: string;
  name: string;
  description: string;
  difficulty: 'recruit' | 'regular' | 'hardened' | 'veteran' | 'legendary';
  objectives: Objective[];
  rewards: MissionReward;
  unlockRequirements: UnlockRequirement;
  environment: string;
  estimatedTime: number;
  maxScore: number;
  leaderboard: LeaderboardEntry[];
}

interface Objective {
  id: string;
  description: string;
  type: 'eliminate' | 'survive' | 'collect' | 'defend' | 'escort';
  target: number;
  current: number;
  completed: boolean;
  bonus: boolean;
}

interface MissionReward {
  xp: number;
  tokens: number;
  weapons: string[];
  attachments: string[];
  titles: string[];
}

interface UnlockRequirement {
  level?: number;
  completedMissions?: string[];
  accuracy?: number;
  killStreak?: number;
}

interface LeaderboardEntry {
  userId: string;
  username: string;
  score: number;
  accuracy: number;
  completionTime: number;
  difficulty: string;
  rank: number;
}

interface PlayerStats {
  level: number;
  xp: number;
  nextLevelXP: number;
  totalKills: number;
  accuracy: number;
  headshots: number;
  longestStreak: number;
  missionsCompleted: number;
  totalPlayTime: number;
  kdr: number;
  favoriteWeapon: string;
  prestigeLevel: number;
}

interface HUDElement {
  health: number;
  armor: number;
  ammo: number;
  score: number;
  streak: number;
  accuracy: number;
  timeLeft: number;
  objectives: Objective[];
}

const FPSLearningSystem: React.FC<FPSLearningSystemProps> = ({ user, onUserUpdate }) => {
  const [currentMission, setCurrentMission] = useState<Mission | null>(null);
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    level: user.level || 1,
    xp: user.gamificationStats?.totalXP || 0,
    nextLevelXP: 1000,
    totalKills: 0,
    accuracy: 85.5,
    headshots: 0,
    longestStreak: 0,
    missionsCompleted: 0,
    totalPlayTime: 0,
    kdr: 1.2,
    favoriteWeapon: 'M4A1',
    prestigeLevel: 0
  });
  const [hudData, setHudData] = useState<HUDElement>({
    health: 100,
    armor: 100,
    ammo: 30,
    score: 0,
    streak: 0,
    accuracy: 100,
    timeLeft: 300,
    objectives: []
  });
  const [selectedWeapon, setSelectedWeapon] = useState<Weapon | null>(null);
  const [gameMode, setGameMode] = useState<'campaign' | 'multiplayer' | 'training' | 'zombies'>('campaign');
  const [isInMission, setIsInMission] = useState(false);
  const [showLoadout, setShowLoadout] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [killFeed, setKillFeed] = useState<string[]>([]);
  const [crosshairStyle, setCrosshairStyle] = useState('default');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showMinimap, setShowMinimap] = useState(true);

  const audioRef = useRef<HTMLAudioElement>(null);

  const weapons: Weapon[] = [
    {
      id: 'pistol_basic',
      name: 'M9 Beretta',
      type: 'pistol',
      damage: 35,
      accuracy: 75,
      fireRate: 400,
      range: 25,
      unlockLevel: 1,
      description: 'Standard issue sidearm. Reliable and accurate.',
      icon: '🔫',
      upgrades: [
        { id: 'extended_mag', name: 'Extended Magazine', effect: '+5 rounds', cost: 100, unlocked: false },
        { id: 'laser_sight', name: 'Laser Sight', effect: '+10% accuracy', cost: 150, unlocked: false }
      ]
    },
    {
      id: 'assault_m4',
      name: 'M4A1 Carbine',
      type: 'assault',
      damage: 45,
      accuracy: 85,
      fireRate: 750,
      range: 50,
      unlockLevel: 5,
      description: 'Versatile assault rifle. Excellent all-around performance.',
      icon: '🔫',
      upgrades: [
        { id: 'acog_scope', name: 'ACOG Scope', effect: '+15% range', cost: 200, unlocked: false },
        { id: 'suppressor', name: 'Suppressor', effect: 'Stealth kills', cost: 250, unlocked: false }
      ]
    },
    {
      id: 'sniper_awp',
      name: 'AWP Sniper',
      type: 'sniper',
      damage: 95,
      accuracy: 98,
      fireRate: 60,
      range: 100,
      unlockLevel: 15,
      description: 'One shot, one kill. Ultimate precision weapon.',
      icon: '🎯',
      upgrades: [
        { id: 'thermal_scope', name: 'Thermal Scope', effect: 'See through smoke', cost: 500, unlocked: false },
        { id: 'bipod', name: 'Bipod', effect: '+20% stability', cost: 300, unlocked: false }
      ]
    }
  ];

  const missions: Mission[] = [
    {
      id: 'tutorial_basics',
      name: 'Boot Camp: Business Basics',
      description: 'Learn fundamental business concepts through tactical training',
      difficulty: 'recruit',
      objectives: [
        { id: 'obj1', description: 'Eliminate 10 "Bad Business Ideas"', type: 'eliminate', target: 10, current: 0, completed: false, bonus: false },
        { id: 'obj2', description: 'Collect 5 Market Research Intel', type: 'collect', target: 5, current: 0, completed: false, bonus: false },
        { id: 'obj3', description: 'Survive 3 minutes of Competitor Analysis', type: 'survive', target: 180, current: 0, completed: false, bonus: true }
      ],
      rewards: { xp: 500, tokens: 50, weapons: ['assault_m4'], attachments: ['red_dot'], titles: ['Recruit'] },
      unlockRequirements: { level: 1 },
      environment: 'Training Facility',
      estimatedTime: 10,
      maxScore: 5000,
      leaderboard: []
    },
    {
      id: 'marketing_warfare',
      name: 'Operation: Marketing Warfare',
      description: 'Infiltrate competitor territory and execute marketing strategies',
      difficulty: 'regular',
      objectives: [
        { id: 'obj1', description: 'Neutralize 15 Competitor Campaigns', type: 'eliminate', target: 15, current: 0, completed: false, bonus: false },
        { id: 'obj2', description: 'Plant 3 Viral Marketing Bombs', type: 'collect', target: 3, current: 0, completed: false, bonus: false },
        { id: 'obj3', description: 'Defend Brand Reputation for 5 minutes', type: 'defend', target: 300, current: 0, completed: false, bonus: true }
      ],
      rewards: { xp: 1000, tokens: 100, weapons: ['sniper_awp'], attachments: ['acog_scope'], titles: ['Marketing Specialist'] },
      unlockRequirements: { level: 5, completedMissions: ['tutorial_basics'] },
      environment: 'Urban Marketplace',
      estimatedTime: 15,
      maxScore: 10000,
      leaderboard: []
    },
    {
      id: 'financial_fortress',
      name: 'Siege: Financial Fortress',
      description: 'Breach the walls of complex financial concepts',
      difficulty: 'hardened',
      objectives: [
        { id: 'obj1', description: 'Eliminate 20 Financial Misconceptions', type: 'eliminate', target: 20, current: 0, completed: false, bonus: false },
        { id: 'obj2', description: 'Secure 5 Investment Opportunities', type: 'collect', target: 5, current: 0, completed: false, bonus: false },
        { id: 'obj3', description: 'Escort Portfolio to Safety', type: 'escort', target: 1, current: 0, completed: false, bonus: true }
      ],
      rewards: { xp: 2000, tokens: 200, weapons: [], attachments: ['thermal_scope'], titles: ['Financial Warrior'] },
      unlockRequirements: { level: 10, accuracy: 80 },
      environment: 'Financial District',
      estimatedTime: 20,
      maxScore: 15000,
      leaderboard: []
    }
  ];

  const [availableMissions, setAvailableMissions] = useState(missions);
  const [unlockedWeapons, setUnlockedWeapons] = useState<string[]>(['pistol_basic']);

  // Real-time HUD updates
  useEffect(() => {
    if (isInMission && currentMission) {
      const interval = setInterval(() => {
        setHudData(prev => ({
          ...prev,
          timeLeft: Math.max(0, prev.timeLeft - 1),
          accuracy: Math.max(0, prev.accuracy - (Math.random() * 2 - 1))
        }));
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isInMission, currentMission]);

  // Kill feed system
  const addToKillFeed = useCallback((message: string) => {
    setKillFeed(prev => [message, ...prev.slice(0, 4)]);
    setTimeout(() => {
      setKillFeed(prev => prev.slice(0, -1));
    }, 5000);
  }, []);

  // Mission completion logic
  const completeMission = useCallback((mission: Mission, score: number) => {
    const xpGained = mission.rewards.xp * (score / mission.maxScore);
    const tokensGained = mission.rewards.tokens * (score / mission.maxScore);

    // Update player stats
    setPlayerStats(prev => ({
      ...prev,
      xp: prev.xp + xpGained,
      missionsCompleted: prev.missionsCompleted + 1,
      totalPlayTime: prev.totalPlayTime + (mission.estimatedTime * 60)
    }));

    // Unlock new weapons
    mission.rewards.weapons.forEach(weaponId => {
      if (!unlockedWeapons.includes(weaponId)) {
        setUnlockedWeapons(prev => [...prev, weaponId]);
        addToKillFeed(`🔓 New weapon unlocked: ${weapons.find(w => w.id === weaponId)?.name}`);
      }
    });

    // Update user
    const updatedUser = {
      ...user,
      gamificationStats: {
        ...user.gamificationStats,
        totalXP: user.gamificationStats.totalXP + xpGained,
        completedChallenges: user.gamificationStats.completedChallenges + 1
      },
      aiTokens: user.aiTokens + tokensGained
    };

    onUserUpdate(updatedUser);
    setIsInMission(false);
    setCurrentMission(null);
  }, [user, onUserUpdate, unlockedWeapons, addToKillFeed, weapons]);

  // FPS-style HUD Component
  const FPSHud: React.FC<{ hudData: HUDElement }> = ({ hudData }) => (
    <div className="fixed inset-0 pointer-events-none z-40">
      {/* Top HUD */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
        {/* Score & Streak */}
        <div className="bg-black/80 rounded-lg p-3 text-white font-mono">
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">{hudData.score.toLocaleString()}</div>
              <div className="text-xs text-gray-300">SCORE</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-red-400">{hudData.streak}</div>
              <div className="text-xs text-gray-300">STREAK</div>
            </div>
          </div>
        </div>

        {/* Timer */}
        <div className="bg-black/80 rounded-lg p-3 text-white font-mono">
          <div className="flex items-center space-x-2">
            <Timer className="h-5 w-5 text-blue-400" />
            <span className="text-xl font-bold">
              {Math.floor(hudData.timeLeft / 60)}:{(hudData.timeLeft % 60).toString().padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Objectives */}
        <div className="bg-black/80 rounded-lg p-3 text-white font-mono max-w-xs">
          <div className="text-xs text-gray-300 mb-2">OBJECTIVES</div>
          {hudData.objectives.map(obj => (
            <div key={obj.id} className={`text-xs flex items-center space-x-2 ${obj.completed ? 'text-green-400' : 'text-white'}`}>
              <div className={`w-2 h-2 rounded-full ${obj.completed ? 'bg-green-400' : 'bg-gray-500'}`} />
              <span>{obj.description} ({obj.current}/{obj.target})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
        {/* Health & Armor */}
        <div className="bg-black/80 rounded-lg p-3 text-white font-mono">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Heart className="h-4 w-4 text-red-400" />
              <div className="w-24 bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-red-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${hudData.health}%` }}
                />
              </div>
              <span className="text-sm">{hudData.health}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4 text-blue-400" />
              <div className="w-24 bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${hudData.armor}%` }}
                />
              </div>
              <span className="text-sm">{hudData.armor}</span>
            </div>
          </div>
        </div>

        {/* Ammo Counter */}
        <div className="bg-black/80 rounded-lg p-3 text-white font-mono">
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-400">{hudData.ammo}</div>
            <div className="text-xs text-gray-300">AMMO</div>
          </div>
        </div>

        {/* Accuracy */}
        <div className="bg-black/80 rounded-lg p-3 text-white font-mono">
          <div className="text-center">
            <div className="text-xl font-bold text-green-400">{hudData.accuracy.toFixed(1)}%</div>
            <div className="text-xs text-gray-300">ACCURACY</div>
          </div>
        </div>
      </div>

      {/* Crosshair */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <Crosshair className="h-8 w-8 text-red-500 opacity-80" />
      </div>

      {/* Kill Feed */}
      <div className="absolute top-20 right-4 space-y-1">
        {killFeed.map((kill, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="bg-black/80 text-white px-3 py-1 rounded text-sm font-mono"
          >
            {kill}
          </motion.div>
        ))}
      </div>

      {/* Minimap */}
      {showMinimap && (
        <div className="absolute top-4 right-4 w-32 h-32 bg-black/80 rounded-lg border-2 border-green-400">
          <div className="relative w-full h-full">
            <div className="absolute inset-2 bg-gray-800 rounded">
              {/* Player dot */}
              <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-blue-400 rounded-full transform -translate-x-1/2 -translate-y-1/2" />
              {/* Enemy dots */}
              <div className="absolute top-1/4 left-1/4 w-1 h-1 bg-red-400 rounded-full" />
              <div className="absolute top-3/4 right-1/4 w-1 h-1 bg-red-400 rounded-full" />
              {/* Objective markers */}
              <div className="absolute bottom-1/4 left-3/4 w-1 h-1 bg-yellow-400 rounded-full" />
            </div>
            <div className="absolute bottom-1 left-1 text-xs text-green-400 font-mono">MAP</div>
          </div>
        </div>
      )}
    </div>
  );

  // Weapon Loadout Component
  const WeaponLoadout: React.FC = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 bg-black/90 flex items-center justify-center z-50"
    >
      <div className="bg-gray-900 rounded-2xl p-8 max-w-6xl w-full max-h-[90vh] overflow-y-auto border-2 border-yellow-500">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-white flex items-center">
            <Sword className="h-8 w-8 mr-3 text-yellow-500" />
            WEAPON LOADOUT
          </h2>
          <button
            onClick={() => setShowLoadout(false)}
            className="text-gray-400 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {weapons.map(weapon => {
            const isUnlocked = unlockedWeapons.includes(weapon.id);
            const isSelected = selectedWeapon?.id === weapon.id;
            
            return (
              <motion.div
                key={weapon.id}
                whileHover={{ scale: isUnlocked ? 1.05 : 1 }}
                onClick={() => isUnlocked && setSelectedWeapon(weapon)}
                className={`bg-gray-800 rounded-xl p-6 border-2 cursor-pointer transition-all ${
                  isSelected ? 'border-yellow-500 bg-yellow-500/10' :
                  isUnlocked ? 'border-gray-600 hover:border-gray-500' :
                  'border-gray-700 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="text-center mb-4">
                  <div className="text-4xl mb-2">{weapon.icon}</div>
                  <h3 className={`font-bold ${isUnlocked ? 'text-white' : 'text-gray-500'}`}>
                    {weapon.name}
                  </h3>
                  <p className="text-sm text-gray-400">{weapon.type.toUpperCase()}</p>
                </div>

                {!isUnlocked && (
                  <div className="text-center mb-4">
                    <Lock className="h-6 w-6 text-gray-500 mx-auto mb-2" />
                    <p className="text-xs text-gray-500">Unlock at Level {weapon.unlockLevel}</p>
                  </div>
                )}

                {isUnlocked && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Damage:</span>
                      <div className="flex items-center space-x-1">
                        <div className="w-16 bg-gray-700 rounded-full h-1">
                          <div 
                            className="bg-red-500 h-1 rounded-full"
                            style={{ width: `${weapon.damage}%` }}
                          />
                        </div>
                        <span className="text-white text-xs">{weapon.damage}</span>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Accuracy:</span>
                      <div className="flex items-center space-x-1">
                        <div className="w-16 bg-gray-700 rounded-full h-1">
                          <div 
                            className="bg-green-500 h-1 rounded-full"
                            style={{ width: `${weapon.accuracy}%` }}
                          />
                        </div>
                        <span className="text-white text-xs">{weapon.accuracy}</span>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Range:</span>
                      <div className="flex items-center space-x-1">
                        <div className="w-16 bg-gray-700 rounded-full h-1">
                          <div 
                            className="bg-blue-500 h-1 rounded-full"
                            style={{ width: `${weapon.range}%` }}
                          />
                        </div>
                        <span className="text-white text-xs">{weapon.range}</span>
                      </div>
                    </div>
                  </div>
                )}

                {isSelected && (
                  <div className="mt-4 text-center">
                    <div className="bg-yellow-500 text-black px-4 py-2 rounded-lg font-bold">
                      EQUIPPED
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowLoadout(false)}
            className="bg-yellow-500 text-black px-8 py-3 rounded-xl font-bold hover:bg-yellow-400 transition-colors"
          >
            DEPLOY
          </motion.button>
        </div>
      </div>
    </motion.div>
  );

  // Mission Briefing Component
  const MissionBriefing: React.FC<{ mission: Mission }> = ({ mission }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 bg-black/95 flex items-center justify-center z-50"
    >
      <div className="bg-gray-900 rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto border-2 border-red-500">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-white mb-2">{mission.name}</h2>
          <div className={`inline-block px-4 py-2 rounded-full text-sm font-bold ${
            mission.difficulty === 'recruit' ? 'bg-green-500 text-white' :
            mission.difficulty === 'regular' ? 'bg-yellow-500 text-black' :
            mission.difficulty === 'hardened' ? 'bg-orange-500 text-white' :
            mission.difficulty === 'veteran' ? 'bg-red-500 text-white' :
            'bg-purple-500 text-white'
          }`}>
            {mission.difficulty.toUpperCase()}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <Target className="h-6 w-6 mr-2 text-red-500" />
              MISSION BRIEFING
            </h3>
            <p className="text-gray-300 mb-6">{mission.description}</p>
            
            <div className="bg-gray-800 rounded-lg p-4 mb-6">
              <h4 className="font-bold text-white mb-3">ENVIRONMENT</h4>
              <p className="text-gray-300">{mission.environment}</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-4">
              <h4 className="font-bold text-white mb-3">INTEL</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">Est. Time:</span>
                  <span className="text-white ml-2">{mission.estimatedTime} min</span>
                </div>
                <div>
                  <span className="text-gray-400">Max Score:</span>
                  <span className="text-white ml-2">{mission.maxScore.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <Crosshair className="h-6 w-6 mr-2 text-yellow-500" />
              OBJECTIVES
            </h3>
            <div className="space-y-3 mb-6">
              {mission.objectives.map(obj => (
                <div key={obj.id} className={`bg-gray-800 rounded-lg p-3 border-l-4 ${
                  obj.bonus ? 'border-yellow-500' : 'border-red-500'
                }`}>
                  <div className="flex items-center space-x-2 mb-1">
                    <Target className="h-4 w-4 text-red-500" />
                    <span className="text-white font-medium">{obj.description}</span>
                    {obj.bonus && <Star className="h-4 w-4 text-yellow-500" />}
                  </div>
                  <div className="text-xs text-gray-400">
                    {obj.type.toUpperCase()} • Target: {obj.target}
                    {obj.bonus && ' • BONUS OBJECTIVE'}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-gray-800 rounded-lg p-4">
              <h4 className="font-bold text-white mb-3">REWARDS</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">XP:</span>
                  <span className="text-blue-400 font-bold">+{mission.rewards.xp}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Tokens:</span>
                  <span className="text-green-400 font-bold">+{mission.rewards.tokens}</span>
                </div>
                {mission.rewards.weapons.length > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Weapons:</span>
                    <span className="text-yellow-400 font-bold">{mission.rewards.weapons.length}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center space-x-4 mt-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setCurrentMission(null)}
            className="bg-gray-700 text-white px-8 py-3 rounded-xl font-bold hover:bg-gray-600 transition-colors"
          >
            ABORT
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setIsInMission(true);
              setHudData(prev => ({ ...prev, objectives: mission.objectives }));
              addToKillFeed(`🎯 Mission started: ${mission.name}`);
            }}
            className="bg-red-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-500 transition-colors flex items-center space-x-2"
          >
            <Play className="h-5 w-5" />
            <span>DEPLOY</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );

  // Player Stats Component
  const PlayerStatsPanel: React.FC = () => (
    <div className="bg-gray-900 rounded-2xl p-6 text-white">
      <h3 className="text-2xl font-bold mb-6 flex items-center">
        <Trophy className="h-6 w-6 mr-2 text-yellow-500" />
        OPERATOR STATS
      </h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="text-center">
          <div className="bg-blue-500/20 p-3 rounded-xl w-fit mx-auto mb-2">
            <Crown className="h-6 w-6 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-blue-400">{playerStats.level}</div>
          <div className="text-sm text-gray-400">LEVEL</div>
          <div className="w-full bg-gray-700 rounded-full h-1 mt-2">
            <div 
              className="bg-blue-500 h-1 rounded-full"
              style={{ width: `${(playerStats.xp % 1000) / 10}%` }}
            />
          </div>
        </div>

        <div className="text-center">
          <div className="bg-red-500/20 p-3 rounded-xl w-fit mx-auto mb-2">
            <Target className="h-6 w-6 text-red-400" />
          </div>
          <div className="text-2xl font-bold text-red-400">{playerStats.accuracy.toFixed(1)}%</div>
          <div className="text-sm text-gray-400">ACCURACY</div>
        </div>

        <div className="text-center">
          <div className="bg-green-500/20 p-3 rounded-xl w-fit mx-auto mb-2">
            <Flame className="h-6 w-6 text-green-400" />
          </div>
          <div className="text-2xl font-bold text-green-400">{playerStats.longestStreak}</div>
          <div className="text-sm text-gray-400">BEST STREAK</div>
        </div>

        <div className="text-center">
          <div className="bg-purple-500/20 p-3 rounded-xl w-fit mx-auto mb-2">
            <Award className="h-6 w-6 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-400">{playerStats.missionsCompleted}</div>
          <div className="text-sm text-gray-400">MISSIONS</div>
        </div>
      </div>

      <div className="mt-8 grid md:grid-cols-2 gap-6">
        <div className="bg-gray-800 rounded-xl p-4">
          <h4 className="font-bold text-white mb-3">COMBAT STATS</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Total Eliminations:</span>
              <span className="text-white">{playerStats.totalKills}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Headshot Ratio:</span>
              <span className="text-yellow-400">{((playerStats.headshots / Math.max(playerStats.totalKills, 1)) * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">K/D Ratio:</span>
              <span className="text-green-400">{playerStats.kdr.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl p-4">
          <h4 className="font-bold text-white mb-3">PROGRESSION</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Total XP:</span>
              <span className="text-blue-400">{playerStats.xp.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Playtime:</span>
              <span className="text-white">{Math.floor(playerStats.totalPlayTime / 3600)}h {Math.floor((playerStats.totalPlayTime % 3600) / 60)}m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Prestige:</span>
              <span className="text-purple-400">{playerStats.prestigeLevel}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Main Menu Component
  const MainMenu: React.FC = () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 text-white">
      {/* Background Video Effect */}
      <div className="absolute inset-0 opacity-20">
        <div className="w-full h-full bg-gradient-to-r from-red-500/20 via-transparent to-blue-500/20 animate-pulse" />
      </div>

      <div className="relative z-10 p-8">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl font-bold mb-4 bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 bg-clip-text text-transparent"
          >
            LEARNING WARFARE
          </motion.h1>
          <p className="text-xl text-gray-300">Elite Educational Combat Training</p>
        </div>

        {/* Game Mode Selection */}
        <div className="grid md:grid-cols-4 gap-6 mb-12">
          {[
            { id: 'campaign', name: 'CAMPAIGN', desc: 'Story-driven learning missions', icon: Map, color: 'from-blue-500 to-blue-600' },
            { id: 'multiplayer', name: 'MULTIPLAYER', desc: 'Compete with other learners', icon: Users, color: 'from-red-500 to-red-600' },
            { id: 'training', name: 'TRAINING', desc: 'Practice and skill development', icon: Target, color: 'from-green-500 to-green-600' },
            { id: 'zombies', name: 'SURVIVAL', desc: 'Endless learning challenges', icon: Bomb, color: 'from-purple-500 to-purple-600' }
          ].map(mode => (
            <motion.div
              key={mode.id}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setGameMode(mode.id as any)}
              className={`bg-gradient-to-br ${mode.color} rounded-2xl p-6 cursor-pointer border-2 ${
                gameMode === mode.id ? 'border-yellow-500' : 'border-transparent'
              } transition-all`}
            >
              <div className="text-center">
                <mode.icon className="h-12 w-12 mx-auto mb-4 text-white" />
                <h3 className="text-xl font-bold text-white mb-2">{mode.name}</h3>
                <p className="text-sm text-white/80">{mode.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mission Selection */}
        <div className="space-y-6">
          <h2 className="text-3xl font-bold text-center">SELECT MISSION</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableMissions.map(mission => {
              const isUnlocked = !mission.unlockRequirements.level || 
                               playerStats.level >= mission.unlockRequirements.level;
              
              return (
                <motion.div
                  key={mission.id}
                  whileHover={{ scale: isUnlocked ? 1.02 : 1 }}
                  onClick={() => isUnlocked && setCurrentMission(mission)}
                  className={`bg-gray-800 rounded-2xl p-6 border-2 cursor-pointer transition-all ${
                    isUnlocked ? 'border-gray-600 hover:border-yellow-500' : 'border-gray-700 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="relative">
                    {!isUnlocked && (
                      <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
                        <Lock className="h-8 w-8 text-gray-500" />
                      </div>
                    )}
                    
                    <div className="mb-4">
                      <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${
                        mission.difficulty === 'recruit' ? 'bg-green-500 text-white' :
                        mission.difficulty === 'regular' ? 'bg-yellow-500 text-black' :
                        mission.difficulty === 'hardened' ? 'bg-orange-500 text-white' :
                        mission.difficulty === 'veteran' ? 'bg-red-500 text-white' :
                        'bg-purple-500 text-white'
                      }`}>
                        {mission.difficulty.toUpperCase()}
                      </div>
                      <h3 className="text-lg font-bold text-white">{mission.name}</h3>
                      <p className="text-sm text-gray-400">{mission.description}</p>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Objectives:</span>
                        <span className="text-white">{mission.objectives.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Max XP:</span>
                        <span className="text-blue-400">{mission.rewards.xp}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Tokens:</span>
                        <span className="text-green-400">{mission.rewards.tokens}</span>
                      </div>
                    </div>

                    {!isUnlocked && mission.unlockRequirements.level && (
                      <div className="mt-4 text-center">
                        <p className="text-xs text-red-400">
                          Requires Level {mission.unlockRequirements.level}
                        </p>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex justify-center space-x-6 mt-12">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowLoadout(true)}
            className="bg-yellow-600 text-black px-8 py-4 rounded-xl font-bold hover:bg-yellow-500 transition-colors flex items-center space-x-2"
          >
            <Sword className="h-6 w-6" />
            <span>LOADOUT</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowLeaderboard(true)}
            className="bg-purple-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-purple-500 transition-colors flex items-center space-x-2"
          >
            <Trophy className="h-6 w-6" />
            <span>LEADERBOARD</span>
          </motion.button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative">
      {!isInMission && !currentMission && <MainMenu />}
      
      {!isInMission && !currentMission && (
        <div className="max-w-6xl mx-auto p-8">
          <PlayerStatsPanel />
        </div>
      )}

      {currentMission && !isInMission && (
        <MissionBriefing mission={currentMission} />
      )}

      {isInMission && currentMission && (
        <>
          <FPSHud hudData={hudData} />
          <div className="min-h-screen bg-gradient-to-br from-gray-800 via-gray-900 to-black">
            {/* Mission Environment */}
            <div className="relative h-screen flex items-center justify-center">
              <div className="text-center text-white">
                <h2 className="text-4xl font-bold mb-4">{currentMission.name}</h2>
                <p className="text-xl mb-8">Mission in progress...</p>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => completeMission(currentMission, Math.floor(Math.random() * currentMission.maxScore))}
                  className="bg-red-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-red-500 transition-colors"
                >
                  COMPLETE MISSION
                </motion.button>
              </div>
            </div>
          </div>
        </>
      )}

      <AnimatePresence>
        {showLoadout && <WeaponLoadout />}
      </AnimatePresence>
    </div>
  );
};

export default FPSLearningSystem;