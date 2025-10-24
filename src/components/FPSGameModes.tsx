import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Target, Bomb, Map, Clock, Trophy, Star, Zap, Shield, Crosshair, Activity, BarChart3, Crown, Flame, Gamepad2, Radar, Telescope as Scope, Battery, Heart, AlertTriangle, Play } from 'lucide-react';
import { User } from '../types';

interface FPSGameModesProps {
  user: User;
  onUserUpdate: (user: User) => void;
  gameMode: 'campaign' | 'multiplayer' | 'training' | 'zombies';
  onModeChange: (mode: 'campaign' | 'multiplayer' | 'training' | 'zombies') => void;
}

interface MultiplayerMatch {
  id: string;
  mode: 'team_deathmatch' | 'capture_flag' | 'domination' | 'search_destroy';
  map: string;
  players: Player[];
  maxPlayers: number;
  timeLeft: number;
  status: 'waiting' | 'in_progress' | 'finished';
  subject: string;
}

interface Player {
  id: string;
  username: string;
  level: number;
  kills: number;
  deaths: number;
  score: number;
  ping: number;
  team: 'alpha' | 'bravo';
  isReady: boolean;
}

interface ZombieWave {
  wave: number;
  zombiesRemaining: number;
  totalZombies: number;
  difficulty: number;
  specialZombies: string[];
  rewards: {
    xp: number;
    tokens: number;
    powerUps: string[];
  };
}

const FPSGameModes: React.FC<FPSGameModesProps> = ({ user, onUserUpdate, gameMode, onModeChange }) => {
  const [selectedMatch, setSelectedMatch] = useState<MultiplayerMatch | null>(null);
  const [currentWave, setCurrentWave] = useState<ZombieWave | null>(null);
  const [playerStats, setPlayerStats] = useState({
    kills: 0,
    deaths: 0,
    assists: 0,
    score: 0,
    accuracy: 100,
    headshots: 0
  });

  // Multiplayer matches
  const [availableMatches] = useState<MultiplayerMatch[]>([
    {
      id: 'match1',
      mode: 'team_deathmatch',
      map: 'Business District',
      players: [
        { id: '1', username: 'ProTrader_99', level: 25, kills: 12, deaths: 8, score: 2400, ping: 45, team: 'alpha', isReady: true },
        { id: '2', username: 'MarketMaster', level: 18, kills: 9, deaths: 11, score: 1800, ping: 32, team: 'bravo', isReady: true },
        { id: '3', username: 'InvestorElite', level: 22, kills: 15, deaths: 6, score: 3000, ping: 28, team: 'alpha', isReady: false }
      ],
      maxPlayers: 12,
      timeLeft: 420,
      status: 'in_progress',
      subject: 'Financial Markets'
    },
    {
      id: 'match2',
      mode: 'capture_flag',
      map: 'Startup Headquarters',
      players: [
        { id: '4', username: 'TechNinja', level: 30, kills: 8, deaths: 4, score: 1600, ping: 15, team: 'alpha', isReady: true },
        { id: '5', username: 'CodeWarrior', level: 16, kills: 6, deaths: 7, score: 1200, ping: 55, team: 'bravo', isReady: true }
      ],
      maxPlayers: 8,
      timeLeft: 600,
      status: 'waiting',
      subject: 'Technology & Innovation'
    }
  ]);

  // Zombie survival setup
  useEffect(() => {
    if (gameMode === 'zombies') {
      setCurrentWave({
        wave: 1,
        zombiesRemaining: 10,
        totalZombies: 10,
        difficulty: 1,
        specialZombies: [],
        rewards: {
          xp: 100,
          tokens: 25,
          powerUps: ['double_xp', 'infinite_ammo']
        }
      });
    }
  }, [gameMode]);

  // Multiplayer Component
  const MultiplayerLobby: React.FC = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-4">MULTIPLAYER ARENA</h2>
        <p className="text-gray-300">Compete against other learners in real-time</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {availableMatches.map(match => (
          <motion.div
            key={match.id}
            whileHover={{ scale: 1.02 }}
            onClick={() => setSelectedMatch(match)}
            className="bg-gray-800 rounded-2xl p-6 border-2 border-gray-600 hover:border-yellow-500 cursor-pointer transition-all"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-white">{match.map}</h3>
                <p className="text-sm text-gray-400">{match.mode.replace('_', ' ').toUpperCase()}</p>
                <p className="text-xs text-blue-400">{match.subject}</p>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                match.status === 'waiting' ? 'bg-green-500 text-white' :
                match.status === 'in_progress' ? 'bg-yellow-500 text-black' :
                'bg-red-500 text-white'
              }`}>
                {match.status.replace('_', ' ').toUpperCase()}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Players:</span>
                <span className="text-white">{match.players.length}/{match.maxPlayers}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Time Left:</span>
                <span className="text-white">
                  {Math.floor(match.timeLeft / 60)}:{(match.timeLeft % 60).toString().padStart(2, '0')}
                </span>
              </div>
              
              <div className="bg-gray-700 rounded-lg p-3">
                <h4 className="text-xs text-gray-400 mb-2">TOP PLAYERS</h4>
                {match.players.slice(0, 3).map(player => (
                  <div key={player.id} className="flex justify-between text-xs">
                    <span className={`${player.team === 'alpha' ? 'text-blue-400' : 'text-red-400'}`}>
                      {player.username}
                    </span>
                    <span className="text-white">{player.score}</span>
                  </div>
                ))}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="w-full mt-4 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-500 transition-colors"
            >
              {match.status === 'waiting' ? 'JOIN MATCH' : 'SPECTATE'}
            </motion.button>
          </motion.div>
        ))}
      </div>
    </div>
  );

  // Training Range Component
  const TrainingRange: React.FC = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-4">TRAINING FACILITY</h2>
        <p className="text-gray-300">Hone your skills in controlled environments</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {[
          {
            name: 'Accuracy Challenge',
            description: 'Test your precision with business calculations',
            icon: Target,
            difficulty: 'Beginner',
            bestScore: 2450,
            color: 'from-green-500 to-green-600'
          },
          {
            name: 'Speed Reading',
            description: 'Rapid information processing under pressure',
            icon: Zap,
            difficulty: 'Intermediate',
            bestScore: 1890,
            color: 'from-yellow-500 to-yellow-600'
          },
          {
            name: 'Decision Making',
            description: 'Quick strategic choices in high-pressure scenarios',
            icon: Crosshair,
            difficulty: 'Advanced',
            bestScore: 3200,
            color: 'from-red-500 to-red-600'
          }
        ].map((training, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.05 }}
            className={`bg-gradient-to-br ${training.color} rounded-2xl p-6 cursor-pointer`}
          >
            <div className="text-center text-white">
              <training.icon className="h-12 w-12 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">{training.name}</h3>
              <p className="text-sm opacity-90 mb-4">{training.description}</p>
              <div className="bg-black/30 rounded-lg p-3">
                <div className="text-xs opacity-80">DIFFICULTY</div>
                <div className="font-bold">{training.difficulty}</div>
                <div className="text-xs opacity-80 mt-2">BEST SCORE</div>
                <div className="font-bold">{training.bestScore.toLocaleString()}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );

  // Zombies Mode Component
  const ZombiesMode: React.FC = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-4">SURVIVAL MODE</h2>
        <p className="text-gray-300">Survive endless waves of learning challenges</p>
      </div>

      {currentWave && (
        <div className="bg-gray-800 rounded-2xl p-8 border-2 border-purple-500">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-purple-500/20 p-4 rounded-xl w-fit mx-auto mb-4">
                <Bomb className="h-8 w-8 text-purple-400" />
              </div>
              <div className="text-3xl font-bold text-purple-400">WAVE {currentWave.wave}</div>
              <div className="text-sm text-gray-400">Current Challenge</div>
            </div>

            <div className="text-center">
              <div className="bg-red-500/20 p-4 rounded-xl w-fit mx-auto mb-4">
                <Target className="h-8 w-8 text-red-400" />
              </div>
              <div className="text-3xl font-bold text-red-400">{currentWave.zombiesRemaining}</div>
              <div className="text-sm text-gray-400">Challenges Remaining</div>
            </div>

            <div className="text-center">
              <div className="bg-green-500/20 p-4 rounded-xl w-fit mx-auto mb-4">
                <Trophy className="h-8 w-8 text-green-400" />
              </div>
              <div className="text-3xl font-bold text-green-400">{currentWave.rewards.xp}</div>
              <div className="text-sm text-gray-400">XP Reward</div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setCurrentWave(prev => prev ? {
                  ...prev,
                  wave: prev.wave + 1,
                  zombiesRemaining: prev.totalZombies + 5,
                  totalZombies: prev.totalZombies + 5,
                  difficulty: prev.difficulty + 0.2
                } : null);
              }}
              className="bg-purple-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-purple-500 transition-colors flex items-center space-x-2 mx-auto"
            >
              <Play className="h-6 w-6" />
              <span>START WAVE</span>
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );

  // Render based on game mode
  const renderGameMode = () => {
    switch (gameMode) {
      case 'multiplayer':
        return <MultiplayerLobby />;
      case 'training':
        return <TrainingRange />;
      case 'zombies':
        return <ZombiesMode />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="relative z-10">
        {renderGameMode()}
      </div>
    </div>
  );
};

export default FPSGameModes;