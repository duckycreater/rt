import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Crown, Zap, Star, Target, BarChart3, Users, Shield, 
  Sparkles, Gift, ArrowRight, CheckCircle, Play, Pause,
  TrendingUp, Brain, Award, Lightbulb, MessageCircle
} from 'lucide-react';

interface PremiumFeatureShowcaseProps {
  isTrialActive: boolean;
  onStartTrial: () => void;
  onUpgrade: () => void;
}

interface Feature {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  category: 'ai' | 'analytics' | 'collaboration' | 'support';
  demoComponent?: React.ComponentType;
  benefits: string[];
  comparison: {
    free: string;
    premium: string;
  };
}

const PremiumFeatureShowcase: React.FC<PremiumFeatureShowcaseProps> = ({ 
  isTrialActive, 
  onStartTrial, 
  onUpgrade 
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'ai' | 'analytics' | 'collaboration' | 'support'>('ai');
  const [activeDemo, setActiveDemo] = useState<string | null>(null);

  const features: Feature[] = [
    {
      id: 'ai_coaching',
      title: 'AI Business Coach',
      description: 'Tư vấn kinh doanh cá nhân hóa với AI siêu thông minh',
      icon: Brain,
      category: 'ai',
      benefits: [
        'Phân tích pitch chi tiết với 98.1% độ chính xác',
        'Tư vấn chiến lược kinh doanh real-time',
        'Dự đoán thành công với AI models đỉnh cao',
        'Coaching cá nhân 24/7'
      ],
      comparison: {
        free: 'Không có',
        premium: 'Unlimited AI coaching'
      }
    },
    {
      id: 'advanced_analytics',
      title: 'Advanced Analytics',
      description: 'Dashboard phân tích chuyên sâu với insights thông minh',
      icon: BarChart3,
      category: 'analytics',
      benefits: [
        'Real-time market intelligence',
        'Competitor analysis tự động',
        'Performance tracking chi tiết',
        'Predictive analytics'
      ],
      comparison: {
        free: 'Basic stats',
        premium: 'Advanced dashboard + AI insights'
      }
    },
    {
      id: 'unlimited_tokens',
      title: '1000 AI Tokens',
      description: 'Gấp 20 lần tokens để sử dụng tất cả tính năng AI',
      icon: Zap,
      category: 'ai',
      benefits: [
        '1000 tokens mỗi tháng',
        'Pitch analysis không giới hạn',
        'AI coaching premium',
        'Market insights advanced'
      ],
      comparison: {
        free: '50 tokens/tháng',
        premium: '1000 tokens/tháng'
      }
    },
    {
      id: 'team_collaboration',
      title: 'Team Collaboration',
      description: 'Làm việc nhóm hiệu quả với tools chuyên nghiệp',
      icon: Users,
      category: 'collaboration',
      benefits: [
        'Shared workspaces',
        'Real-time collaboration',
        'Team analytics',
        'Project management tools'
      ],
      comparison: {
        free: 'Cá nhân only',
        premium: 'Team collaboration tools'
      }
    }
  ];

  const categories = [
    { id: 'ai', label: 'AI Features', icon: Brain, color: 'from-duolingo-purple to-duolingo-blue' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, color: 'from-duolingo-green to-duolingo-blue' },
    { id: 'collaboration', label: 'Collaboration', icon: Users, color: 'from-duolingo-blue to-duolingo-purple' },
    { id: 'support', label: 'Support', icon: Shield, color: 'from-duolingo-orange to-duolingo-red' }
  ] as const;

  const filteredFeatures = features.filter(f => f.category === selectedCategory);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-3xl shadow-2xl overflow-hidden border-4 border-duolingo-purple/20"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-duolingo-purple to-duolingo-blue p-6 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <motion.div
            animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
            transition={{ duration: 10, repeat: Infinity }}
            className="w-full h-full bg-gradient-to-r from-white/20 via-transparent to-white/20"
          />
        </div>
        
        <div className="relative z-10 text-center">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-4xl mb-4"
          >
            👑
          </motion.div>
          <h2 className="text-3xl font-bold mb-2 font-display">Premium Features</h2>
          <p className="text-lg opacity-90">Khám phá sức mạnh của AI và analytics cao cấp</p>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="p-6 border-b border-duolingo-gray-200">
        <div className="flex flex-wrap gap-3 justify-center">
          {categories.map(category => (
            <motion.button
              key={category.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-2xl font-bold transition-all ${
                selectedCategory === category.id
                  ? `bg-gradient-to-r ${category.color} text-white shadow-lg`
                  : 'bg-duolingo-gray-100 text-duolingo-gray-600 hover:bg-duolingo-gray-200'
              }`}
            >
              <category.icon className="h-5 w-5" />
              <span>{category.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div className="p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid md:grid-cols-2 gap-6"
          >
            {filteredFeatures.map((feature, index) => (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                className="bg-duolingo-gray-50 rounded-2xl p-6 border-2 border-duolingo-gray-100 hover:border-duolingo-purple/30 transition-all"
              >
                <div className="flex items-center space-x-3 mb-4">
                  <div className="bg-gradient-to-r from-duolingo-purple to-duolingo-blue p-3 rounded-xl">
                    <feature.icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-duolingo-gray-800">{feature.title}</h3>
                    <p className="text-sm text-duolingo-gray-600">{feature.description}</p>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  {feature.benefits.map((benefit, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-duolingo-green" />
                      <span className="text-sm text-duolingo-gray-700">{benefit}</span>
                    </div>
                  ))}
                </div>

                {/* Comparison */}
                <div className="bg-white rounded-xl p-4 border border-duolingo-gray-200">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium text-duolingo-gray-600 mb-1">Free Plan</div>
                      <div className="text-duolingo-red">{feature.comparison.free}</div>
                    </div>
                    <div>
                      <div className="font-medium text-duolingo-gray-600 mb-1">Premium</div>
                      <div className="text-duolingo-green font-bold">{feature.comparison.premium}</div>
                    </div>
                  </div>
                </div>

                {/* Demo Button */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveDemo(activeDemo === feature.id ? null : feature.id)}
                  className="w-full mt-4 bg-duolingo-blue text-white py-2 rounded-xl font-medium hover:bg-duolingo-blue-dark transition-colors flex items-center justify-center space-x-2"
                >
                  {activeDemo === feature.id ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span>{activeDemo === feature.id ? 'Hide Demo' : 'View Demo'}</span>
                </motion.button>

                {/* Demo Content */}
                <AnimatePresence>
                  {activeDemo === feature.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 bg-duolingo-purple/10 rounded-xl p-4 border border-duolingo-purple/20"
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-2">🎯</div>
                        <h4 className="font-bold text-duolingo-purple mb-2">Live Demo</h4>
                        <p className="text-sm text-duolingo-gray-600 mb-3">
                          Đây là demo tương tác cho {feature.title}
                        </p>
                        
                        {/* Simulated Demo Interface */}
                        <div className="bg-white rounded-lg p-3 border border-duolingo-gray-200">
                          <div className="flex items-center space-x-2 mb-2">
                            <div className="w-2 h-2 bg-duolingo-green rounded-full animate-pulse"></div>
                            <span className="text-xs text-duolingo-gray-600">AI đang phân tích...</span>
                          </div>
                          <div className="text-left text-xs text-duolingo-gray-700">
                            {feature.id === 'ai_coaching' && (
                              <>
                                <div className="mb-1">🤖 AI: "Pitch của bạn có điểm mạnh về innovation..."</div>
                                <div className="mb-1">📊 Confidence: 94.7%</div>
                                <div>💡 Suggestion: "Tăng cường market analysis..."</div>
                              </>
                            )}
                            {feature.id === 'advanced_analytics' && (
                              <>
                                <div className="mb-1">📈 Market Trend: +15.3% growth</div>
                                <div className="mb-1">🎯 Success Rate: 87.2%</div>
                                <div>💰 ROI Prediction: +234%</div>
                              </>
                            )}
                            {feature.id === 'unlimited_tokens' && (
                              <>
                                <div className="mb-1">⚡ Available: 1000 tokens</div>
                                <div className="mb-1">🔥 Usage: 45 tokens today</div>
                                <div>📊 Efficiency: 95.8%</div>
                              </>
                            )}
                            {feature.id === 'team_collaboration' && (
                              <>
                                <div className="mb-1">👥 Team Members: 5 active</div>
                                <div className="mb-1">📝 Shared Projects: 12</div>
                                <div>💬 Messages: 234 today</div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Call to Action */}
      <div className="p-6 bg-gradient-to-r from-duolingo-gray-50 to-duolingo-blue/5 border-t border-duolingo-gray-200">
        <div className="text-center space-y-4">
          <h3 className="text-xl font-bold text-duolingo-gray-800">
            Sẵn sàng trải nghiệm sức mạnh Premium?
          </h3>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {!isTrialActive ? (
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={onStartTrial}
                className="bg-gradient-to-r from-duolingo-green to-duolingo-green-dark text-white px-8 py-4 rounded-2xl font-bold shadow-duolingo hover:shadow-duolingo-hover transition-all flex items-center justify-center space-x-2"
              >
                <Gift className="h-6 w-6" />
                <span>Dùng Thử 7 Ngày Miễn Phí</span>
                <Sparkles className="h-6 w-6" />
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={onUpgrade}
                className="bg-gradient-to-r from-duolingo-purple to-duolingo-purple-dark text-white px-8 py-4 rounded-2xl font-bold shadow-duolingo hover:shadow-duolingo-hover transition-all flex items-center justify-center space-x-2"
              >
                <Crown className="h-6 w-6" />
                <span>Nâng Cấp Ngay</span>
                <ArrowRight className="h-6 w-6" />
              </motion.button>
            )}
          </div>

          <div className="flex items-center justify-center space-x-6 text-sm text-duolingo-gray-600">
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 text-duolingo-yellow" />
              <span>10,000+ users</span>
            </div>
            <div className="flex items-center space-x-1">
              <Award className="h-4 w-4 text-duolingo-green" />
              <span>4.9/5 rating</span>
            </div>
            <div className="flex items-center space-x-1">
              <Zap className="h-4 w-4 text-duolingo-blue" />
              <span>98.1% AI accuracy</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PremiumFeatureShowcase;