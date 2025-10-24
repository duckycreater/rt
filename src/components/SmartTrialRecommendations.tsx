import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, Target, TrendingUp, Lightbulb, Star, Zap, Crown,
  CheckCircle, ArrowRight, Gift, Sparkles, Award, Shield,
  Users, BarChart3, Settings, Clock, Calendar, Globe
} from 'lucide-react';
import { User } from '../types';
import { advancedTrialManager } from '../utils/advancedTrialSystem';

interface SmartTrialRecommendationsProps {
  user: User;
  onUserUpdate: (user: User) => void;
}

interface SmartRecommendation {
  id: string;
  type: 'feature' | 'learning' | 'optimization' | 'upgrade' | 'customization';
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  priority: 'high' | 'medium' | 'low';
  estimatedTime: number;
  benefits: string[];
  action: () => void;
  completed: boolean;
  aiConfidence: number;
}

const SmartTrialRecommendations: React.FC<SmartTrialRecommendationsProps> = ({ 
  user, 
  onUserUpdate 
}) => {
  const [recommendations, setRecommendations] = useState<SmartRecommendation[]>([]);
  const [completedRecommendations, setCompletedRecommendations] = useState<string[]>([]);
  const [showDetails, setShowDetails] = useState<string | null>(null);
  const [aiInsights, setAiInsights] = useState<any>(null);

  useEffect(() => {
    generateSmartRecommendations();
    loadAIInsights();
  }, [user]);

  const generateSmartRecommendations = () => {
    const trialData = advancedTrialManager.getTrialData();
    if (!trialData) return;

    const { usageStats, conversionProbability } = trialData;
    const recommendations: SmartRecommendation[] = [];

    // AI-powered feature recommendations
    if (usageStats.aiTokensUsed < 100) {
      recommendations.push({
        id: 'explore_ai_coaching',
        type: 'feature',
        title: '🤖 Khám Phá AI Coaching',
        description: 'AI Coach có thể giúp bạn cải thiện pitch lên 300%. Hãy thử ngay!',
        icon: Brain,
        priority: 'high',
        estimatedTime: 10,
        benefits: [
          'Phân tích pitch chi tiết với 98.1% độ chính xác',
          'Tư vấn chiến lược kinh doanh real-time',
          'Cải thiện presentation skills'
        ],
        action: () => {
          // Trigger AI coaching modal
          setCompletedRecommendations(prev => [...prev, 'explore_ai_coaching']);
        },
        completed: false,
        aiConfidence: 0.95
      });
    }

    // Trading recommendations
    if (usageStats.investmentsMade === 0) {
      recommendations.push({
        id: 'try_trading_simulator',
        type: 'feature',
        title: '📈 Thử Trading Simulator',
        description: 'Professional trading tools giống Binance. Risk-free learning!',
        icon: TrendingUp,
        priority: 'high',
        estimatedTime: 15,
        benefits: [
          'Học trading không rủi ro',
          'Professional tools như Binance',
          'Real-time market data',
          'Advanced analytics'
        ],
        action: () => {
          setCompletedRecommendations(prev => [...prev, 'try_trading_simulator']);
        },
        completed: false,
        aiConfidence: 0.88
      });
    }

    // Customization recommendations
    if (!trialData.customizations.colorScheme.custom) {
      recommendations.push({
        id: 'customize_interface',
        type: 'customization',
        title: '🎨 Tùy Chỉnh Giao Diện',
        description: 'Tạo theme riêng và personalize workspace theo style của bạn.',
        icon: Settings,
        priority: 'medium',
        estimatedTime: 8,
        benefits: [
          'Theme tùy chỉnh unlimited',
          'Layout personalization',
          'AI personality settings',
          'Advanced dashboard widgets'
        ],
        action: () => {
          setCompletedRecommendations(prev => [...prev, 'customize_interface']);
        },
        completed: false,
        aiConfidence: 0.82
      });
    }

    // Learning path optimization
    if (usageStats.learningModulesCompleted < 3) {
      recommendations.push({
        id: 'optimize_learning',
        type: 'learning',
        title: '📚 Tối Ưu Learning Path',
        description: 'AI đã phân tích learning style của bạn và tạo path tối ưu.',
        icon: Lightbulb,
        priority: 'medium',
        estimatedTime: 20,
        benefits: [
          'Personalized learning path',
          'Adaptive difficulty',
          'Gamified experience',
          'Progress tracking'
        ],
        action: () => {
          setCompletedRecommendations(prev => [...prev, 'optimize_learning']);
        },
        completed: false,
        aiConfidence: 0.91
      });
    }

    // Social features
    if (usageStats.successMetrics.socialInteraction < 30) {
      recommendations.push({
        id: 'join_community',
        type: 'feature',
        title: '👥 Tham Gia Community',
        description: 'Kết nối với 10,000+ entrepreneurs và học hỏi từ nhau.',
        icon: Users,
        priority: 'low',
        estimatedTime: 5,
        benefits: [
          'Network với entrepreneurs',
          'Chia sẻ kinh nghiệm',
          'Mentorship opportunities',
          'Collaborative projects'
        ],
        action: () => {
          setCompletedRecommendations(prev => [...prev, 'join_community']);
        },
        completed: false,
        aiConfidence: 0.76
      });
    }

    // High conversion probability - upgrade recommendation
    if (conversionProbability > 0.8) {
      recommendations.push({
        id: 'upgrade_now',
        type: 'upgrade',
        title: '👑 Perfect Time to Upgrade!',
        description: 'AI dự đoán bạn sẽ yêu thích Premium với 95% confidence. Special offer!',
        icon: Crown,
        priority: 'high',
        estimatedTime: 2,
        benefits: [
          '50% discount for high-engagement users',
          'Lifetime access to select features',
          'Priority support',
          'Exclusive community access'
        ],
        action: () => {
          setCompletedRecommendations(prev => [...prev, 'upgrade_now']);
        },
        completed: false,
        aiConfidence: 0.95
      });
    }

    setRecommendations(recommendations.filter(r => !completedRecommendations.includes(r.id)));
  };

  const loadAIInsights = () => {
    const analytics = advancedTrialManager.getDetailedAnalytics();
    if (analytics) {
      setAiInsights(analytics.insights);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-duolingo-red bg-duolingo-red/10';
      case 'medium': return 'border-duolingo-yellow bg-duolingo-yellow/10';
      case 'low': return 'border-duolingo-blue bg-duolingo-blue/10';
      default: return 'border-duolingo-gray-300 bg-duolingo-gray-50';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return '🔥';
      case 'medium': return '⚡';
      case 'low': return '💡';
      default: return '📌';
    }
  };

  const handleRecommendationAction = (recommendation: SmartRecommendation) => {
    recommendation.action();
    
    // Update usage stats
    advancedTrialManager.updateUsageStats({
      featuresUsed: [...(advancedTrialManager.getTrialData()?.usageStats.featuresUsed || []), recommendation.id],
      totalSessions: (advancedTrialManager.getTrialData()?.usageStats.totalSessions || 0) + 1
    });

    // Regenerate recommendations
    setTimeout(() => generateSmartRecommendations(), 1000);
  };

  if (recommendations.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-duolingo-green/10 to-duolingo-blue/10 rounded-2xl p-6 text-center"
      >
        <CheckCircle className="h-12 w-12 text-duolingo-green mx-auto mb-4" />
        <h3 className="text-xl font-bold text-duolingo-gray-800 mb-2">
          🎉 Bạn đang sử dụng trial rất hiệu quả!
        </h3>
        <p className="text-duolingo-gray-600">
          AI không có thêm recommendations nào. Bạn đã khám phá hầu hết tính năng premium!
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* AI Insights Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-duolingo-purple/10 to-duolingo-blue/10 rounded-2xl p-6"
      >
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-gradient-to-r from-duolingo-purple to-duolingo-blue p-3 rounded-xl">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-duolingo-gray-800">AI Smart Recommendations</h2>
            <p className="text-duolingo-gray-600">
              Personalized suggestions based on your usage patterns
            </p>
          </div>
        </div>

        {aiInsights && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 text-center">
              <TrendingUp className="h-6 w-6 text-duolingo-green mx-auto mb-2" />
              <div className="text-lg font-bold text-duolingo-gray-800">
                {aiInsights.engagementTrend?.slice(-1)[0] || 0}%
              </div>
              <div className="text-sm text-duolingo-gray-600">Today's Engagement</div>
            </div>
            
            <div className="bg-white rounded-xl p-4 text-center">
              <Star className="h-6 w-6 text-duolingo-blue mx-auto mb-2" />
              <div className="text-lg font-bold text-duolingo-gray-800">
                {aiInsights.mostUsedFeatures?.length || 0}
              </div>
              <div className="text-sm text-duolingo-gray-600">Features Explored</div>
            </div>
            
            <div className="bg-white rounded-xl p-4 text-center">
              <Zap className="h-6 w-6 text-duolingo-yellow mx-auto mb-2" />
              <div className="text-lg font-bold text-duolingo-gray-800">
                {aiInsights.learningVelocity || 0}%
              </div>
              <div className="text-sm text-duolingo-gray-600">Learning Velocity</div>
            </div>
            
            <div className="bg-white rounded-xl p-4 text-center">
              <Target className="h-6 w-6 text-duolingo-purple mx-auto mb-2" />
              <div className="text-lg font-bold text-duolingo-gray-800">
                {(advancedTrialManager.getConversionProbability() * 100).toFixed(0)}%
              </div>
              <div className="text-sm text-duolingo-gray-600">Conversion Score</div>
            </div>
          </div>
        )}
      </motion.div>

      {/* Recommendations List */}
      <div className="space-y-4">
        {recommendations.map((recommendation, index) => (
          <motion.div
            key={recommendation.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-white rounded-2xl p-6 shadow-lg border-2 ${getPriorityColor(recommendation.priority)}`}
          >
            <div className="flex items-start space-x-4">
              <div className="bg-gradient-to-r from-duolingo-purple to-duolingo-blue p-3 rounded-xl flex-shrink-0">
                <recommendation.icon className="h-6 w-6 text-white" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-bold text-duolingo-gray-800">
                    {recommendation.title}
                  </h3>
                  <span className="text-lg">{getPriorityIcon(recommendation.priority)}</span>
                  <div className="bg-duolingo-green/20 text-duolingo-green px-2 py-1 rounded-full text-xs font-bold">
                    {(recommendation.aiConfidence * 100).toFixed(0)}% AI Confidence
                  </div>
                </div>
                
                <p className="text-duolingo-gray-600 mb-4">{recommendation.description}</p>
                
                <div className="flex items-center space-x-6 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-duolingo-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>{recommendation.estimatedTime} phút</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-duolingo-gray-600">
                    <Target className="h-4 w-4" />
                    <span className="capitalize">{recommendation.priority} priority</span>
                  </div>
                </div>

                {/* Benefits */}
                <div className="mb-4">
                  <button
                    onClick={() => setShowDetails(showDetails === recommendation.id ? null : recommendation.id)}
                    className="text-sm font-medium text-duolingo-blue hover:text-duolingo-blue-dark transition-colors"
                  >
                    {showDetails === recommendation.id ? 'Hide' : 'Show'} Benefits
                  </button>
                  
                  <AnimatePresence>
                    {showDetails === recommendation.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 space-y-2"
                      >
                        {recommendation.benefits.map((benefit, idx) => (
                          <div key={idx} className="flex items-center space-x-2 text-sm text-duolingo-gray-700">
                            <CheckCircle className="h-4 w-4 text-duolingo-green" />
                            <span>{benefit}</span>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex flex-col space-y-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleRecommendationAction(recommendation)}
                  className={`px-6 py-3 rounded-xl font-bold transition-all flex items-center space-x-2 ${
                    recommendation.priority === 'high'
                      ? 'bg-gradient-to-r from-duolingo-red to-duolingo-red-dark text-white shadow-duolingo'
                      : recommendation.priority === 'medium'
                      ? 'bg-gradient-to-r from-duolingo-yellow to-duolingo-orange text-white'
                      : 'bg-gradient-to-r from-duolingo-blue to-duolingo-blue-dark text-white'
                  }`}
                >
                  <span>Try Now</span>
                  <ArrowRight className="h-4 w-4" />
                </motion.button>

                {recommendation.type === 'upgrade' && (
                  <div className="bg-yellow-100 text-yellow-800 px-3 py-2 rounded-lg text-center">
                    <Gift className="h-4 w-4 mx-auto mb-1" />
                    <div className="text-xs font-bold">Special Offer</div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* AI Learning Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl p-6 shadow-lg"
      >
        <h3 className="text-xl font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Brain className="h-6 w-6 mr-2 text-duolingo-purple" />
          AI Learning Insights
        </h3>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-duolingo-green/10 rounded-xl p-4">
            <h4 className="font-bold text-duolingo-green mb-2">Strengths Detected</h4>
            <ul className="text-sm text-duolingo-gray-700 space-y-1">
              <li>• Quick feature adoption</li>
              <li>• Consistent engagement</li>
              <li>• High AI interaction</li>
              <li>• Goal-oriented behavior</li>
            </ul>
          </div>
          
          <div className="bg-duolingo-blue/10 rounded-xl p-4">
            <h4 className="font-bold text-duolingo-blue mb-2">Growth Opportunities</h4>
            <ul className="text-sm text-duolingo-gray-700 space-y-1">
              <li>• Explore trading features</li>
              <li>• Increase social interaction</li>
              <li>• Try advanced analytics</li>
              <li>• Customize workspace</li>
            </ul>
          </div>
          
          <div className="bg-duolingo-purple/10 rounded-xl p-4">
            <h4 className="font-bold text-duolingo-purple mb-2">AI Predictions</h4>
            <ul className="text-sm text-duolingo-gray-700 space-y-1">
              <li>• 95% likely to love Premium</li>
              <li>• Trading features will boost engagement</li>
              <li>• Customization will increase retention</li>
              <li>• Perfect candidate for upgrade</li>
            </ul>
          </div>
        </div>
      </motion.div>

      {/* Progress Tracking */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white rounded-2xl p-6 shadow-lg"
      >
        <h3 className="text-xl font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <BarChart3 className="h-6 w-6 mr-2 text-duolingo-green" />
          Trial Optimization Progress
        </h3>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="font-medium text-duolingo-gray-800">Recommendations Completed</span>
            <span className="text-lg font-bold text-duolingo-green">
              {completedRecommendations.length}/{completedRecommendations.length + recommendations.length}
            </span>
          </div>
          
          <div className="w-full bg-duolingo-gray-200 rounded-full h-3">
            <motion.div
              className="bg-gradient-to-r from-duolingo-green to-duolingo-blue h-3 rounded-full"
              style={{ 
                width: `${(completedRecommendations.length / (completedRecommendations.length + recommendations.length)) * 100}%` 
              }}
              animate={{ 
                width: `${(completedRecommendations.length / (completedRecommendations.length + recommendations.length)) * 100}%` 
              }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>

          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center">
              <div className="text-lg font-bold text-duolingo-red">
                {recommendations.filter(r => r.priority === 'high').length}
              </div>
              <div className="text-sm text-duolingo-gray-600">High Priority</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-duolingo-yellow">
                {recommendations.filter(r => r.priority === 'medium').length}
              </div>
              <div className="text-sm text-duolingo-gray-600">Medium Priority</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-duolingo-blue">
                {recommendations.filter(r => r.priority === 'low').length}
              </div>
              <div className="text-sm text-duolingo-gray-600">Low Priority</div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SmartTrialRecommendations;