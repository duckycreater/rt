import React from 'react';
import { motion } from 'framer-motion';
import { Rocket, TrendingUp, Users, Award, Zap, Star, Target, Plus, Clock } from 'lucide-react';
import { User, Pitch } from '../types';

interface HeroProps {
  onStartPitch: () => void;
  onAcceptChallenge: () => void;
  user?: User;
  recentPitches?: Pitch[];
  isLoading?: boolean;
}

const Hero: React.FC<HeroProps> = ({ 
  onStartPitch, 
  onAcceptChallenge, 
  user, 
  recentPitches = [],
  isLoading = false 
}) => {
  const lang = user?.language || 'en';
  const userName = user?.name || 'Guest';

  const getLanguageText = (key: string, language: 'en' | 'zh' | 'vi' = 'en') => {
    const texts = {
      en: {
        welcomeBack: 'Welcome back',
        readyToPitch: 'Ready to pitch your next amazing idea? Get scored by our virtual sharks!',
        startNewPitch: 'Start New Pitch',
        pitches: 'Pitches',
        score: 'Score',
        level: 'Level',
        badges: 'Badges',
        recentPitches: 'Your Recent Pitches',
        dailyChallenge: 'Daily Challenge',
        challengeDescription: 'Create a pitch about solving an environmental problem and earn bonus points!',
        acceptChallenge: 'Accept Challenge',
        noRecentPitches: 'No recent pitches yet. Start your first pitch!',
        timeAgo: 'ago',
        days: 'days',
        hours: 'hours',
        minutes: 'minutes'
      },
      zh: {
        welcomeBack: '欢迎回来',
        readyToPitch: '准备好展示您的下一个惊人想法了吗？让我们的虚拟鲨鱼为您评分！',
        startNewPitch: '开始新推介',
        pitches: '推介',
        score: '分数',
        level: '等级',
        badges: '徽章',
        recentPitches: '您最近的推介',
        dailyChallenge: '每日挑战',
        challengeDescription: '创建一个关于解决环境问题的推介并获得奖励积分！',
        acceptChallenge: '接受挑战',
        noRecentPitches: '还没有最近的推介。开始您的第一次推介！',
        timeAgo: '前',
        days: '天',
        hours: '小时',
        minutes: '分钟'
      },
      vi: {
        welcomeBack: 'Chào mừng trở lại',
        readyToPitch: 'Sẵn sàng thuyết trình ý tưởng tuyệt vời tiếp theo? Hãy để các cá mập ảo chấm điểm!',
        startNewPitch: 'Bắt Đầu Thuyết Trình Mới',
        pitches: 'Thuyết trình',
        score: 'Điểm',
        level: 'Cấp độ',
        badges: 'Huy hiệu',
        recentPitches: 'Thuyết Trình Gần Đây',
        dailyChallenge: 'Thử Thách Hàng Ngày',
        challengeDescription: 'Tạo một bài thuyết trình về giải quyết vấn đề môi trường và kiếm điểm thưởng!',
        acceptChallenge: 'Chấp Nhận Thử Thách',
        noRecentPitches: 'Chưa có bài thuyết trình nào. Bắt đầu ngay!',
        timeAgo: 'trước',
        days: 'ngày',
        hours: 'giờ',
        minutes: 'phút'
      }
    };
    return texts[language][key] || texts.en[key];
  };

  // Calculate time ago for recent pitches
  const getTimeAgo = (date: string, language: string) => {
    const now = new Date();
    const pitchDate = new Date(date);
    const diffInMs = now.getTime() - pitchDate.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));

    if (diffInDays > 0) {
      return `${diffInDays} ${getLanguageText('days', lang)} ${getLanguageText('timeAgo', lang)}`;
    } else if (diffInHours > 0) {
      return `${diffInHours} ${getLanguageText('hours', lang)} ${getLanguageText('timeAgo', lang)}`;
    } else {
      return `${diffInMinutes} ${getLanguageText('minutes', lang)} ${getLanguageText('timeAgo', lang)}`;
    }
  };

  const stats = [
    { 
      icon: Rocket, 
      label: getLanguageText('pitches', lang), 
      value: recentPitches.length, 
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50'
    },
    { 
      icon: TrendingUp, 
      label: getLanguageText('score', lang), 
      value: user?.totalScore ?? 0, 
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50'
    },
    { 
      icon: Users, 
      label: getLanguageText('level', lang), 
      value: user?.level ?? 1, 
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50'
    },
    { 
      icon: Award, 
      label: getLanguageText('badges', lang), 
      value: (user?.badges?.filter(b => b.earned).length ?? 0), 
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50'
    },
  ];

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="bg-gray-200 rounded-3xl p-6 h-40"></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-200 rounded-2xl p-4 h-24"></div>
          ))}
        </div>
        <div className="bg-gray-200 rounded-3xl p-6 h-48"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center space-y-6"
      >
        <div className="bg-white rounded-3xl p-6 shadow-lg border-4 border-green-100 hover:border-green-200 transition-all duration-300">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="text-5xl mb-4 inline-block"
          >
            🦈
          </motion.div>
          
          <motion.h1
            className="text-2xl md:text-3xl font-bold text-gray-800 mb-3 font-display"
            style={{
              background: 'linear-gradient(90deg, #1D9E6F, #057DCD, #1D9E6F)',
              backgroundSize: '200% 100%',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
            animate={{ 
              backgroundPositionX: ['0%', '100%', '0%'],
            }}
            transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
          >
            {getLanguageText('welcomeBack', lang)}, <span className="text-green-500">{userName}</span>! 🚀
          </motion.h1>
          
          <p className="text-lg text-gray-600 mb-6 font-medium leading-relaxed">
            {getLanguageText('readyToPitch', lang)}
          </p>

          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={onStartPitch}
            className="bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-4 rounded-2xl text-lg font-bold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1 w-full sm:w-auto min-w-[200px]"
          >
            <div className="flex items-center justify-center space-x-3">
              <Plus className="h-6 w-6" />
              <span>{getLanguageText('startNewPitch', lang)}</span>
              <Zap className="h-6 w-6" />
            </div>
          </motion.button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 + 0.3 }}
            whileHover={{ scale: 1.05, y: -5 }}
            className="bg-white rounded-2xl p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100"
          >
            <div className="flex flex-col items-center space-y-3">
              <div className={`${stat.bgColor} p-3 rounded-2xl shadow-sm`}>
                <div className={`bg-gradient-to-br ${stat.color} p-2 rounded-xl`}>
                  <stat.icon className="h-5 w-5 text-white" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-800 font-display">{stat.value}</p>
                <p className="text-xs text-gray-600 font-medium mt-1">{stat.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Pitches */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="space-y-4"
      >
        <h2 className="text-2xl font-bold text-gray-800 text-center font-display">
          {getLanguageText('recentPitches', lang)}
        </h2>
        
        {recentPitches.length > 0 ? (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {recentPitches.slice(0, 5).map((pitch, index) => (
              <motion.div
                key={pitch.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index + 0.6 }}
                whileHover={{ scale: 1.02, y: -2 }}
                className="bg-white rounded-2xl p-4 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 cursor-pointer"
                onClick={onStartPitch}
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-gray-800 text-lg font-display line-clamp-1 flex-1 mr-2">
                      {pitch.title}
                    </h3>
                    {pitch.createdAt && (
                      <div className="flex items-center space-x-1 text-gray-500 text-xs">
                        <Clock className="h-3 w-3" />
                        <span>{getTimeAgo(pitch.createdAt, lang)}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-600 line-clamp-2 text-sm leading-relaxed">
                    {pitch.description}
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                      {pitch.category}
                    </span>
                    {pitch.averageScore !== undefined && (
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="font-bold text-lg text-green-600">
                          {pitch.averageScore.toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center py-8 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200"
          >
            <div className="text-4xl mb-2">💡</div>
            <p className="text-gray-600 font-medium">
              {getLanguageText('noRecentPitches', lang)}
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Daily Challenge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.7 }}
        className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-3xl p-6 text-center text-white shadow-lg hover:shadow-xl transition-all duration-300"
      >
        <motion.div
          animate={{ 
            rotate: [0, 5, -5, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-4xl mb-4 inline-block"
        >
          🌟
        </motion.div>
        <h2 className="text-2xl font-bold mb-3 font-display">
          {getLanguageText('dailyChallenge', lang)}
        </h2>
        <p className="text-lg mb-6 opacity-95 leading-relaxed max-w-2xl mx-auto">
          {getLanguageText('challengeDescription', lang)}
        </p>
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={onAcceptChallenge}
          className="bg-white text-purple-600 px-8 py-3 rounded-2xl font-bold text-lg hover:bg-gray-50 transition-colors shadow-lg hover:shadow-xl w-full sm:w-auto min-w-[180px]"
        >
          <div className="flex items-center justify-center space-x-2">
            <Target className="h-5 w-5" />
            <span>{getLanguageText('acceptChallenge', lang)}</span>
          </div>
        </motion.button>
      </motion.div>
    </div>
  );
};

export default Hero;