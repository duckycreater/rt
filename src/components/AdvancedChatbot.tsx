import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, Send, Bot, User as UserIcon, Mic, MicOff, 
  Volume2, VolumeX, Settings, Minimize2, Maximize2, X,
  ThumbsUp, ThumbsDown, Download, Sparkles, Zap, Brain,
  Globe, Star, Crown, Target, Lightbulb, TrendingUp
} from 'lucide-react';
import { User } from '../types';
import { hasEnoughTokens, AI_TOKEN_COSTS } from '../utils/subscription';

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  confidence?: number;
  tokens?: number;
  rating?: 'up' | 'down' | null;
}

interface AdvancedChatbotProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onUseTokens: (action: string, tokensUsed: number) => void;
  position?: 'bottom-right' | 'bottom-left' | 'center';
  theme?: 'default' | 'gradient' | 'glass';
}

const AdvancedChatbot: React.FC<AdvancedChatbotProps> = ({ 
  isOpen, 
  onClose, 
  user, 
  onUseTokens,
  position = 'bottom-right',
  theme = 'gradient'
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [personality, setPersonality] = useState<'professional' | 'friendly' | 'mentor'>('friendly');
  const [language, setLanguage] = useState<'vi' | 'en' | 'zh'>(user.language || 'vi');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
      
      // Initialize speech recognition
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = language === 'vi' ? 'vi-VN' : language === 'en' ? 'en-US' : 'zh-CN';
        
        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputMessage(transcript);
          setIsListening(false);
        };
        
        recognitionRef.current.onerror = () => {
          setIsListening(false);
        };
      }
    }

    // Add welcome message
    if (messages.length === 0) {
      const welcomeMessage: ChatMessage = {
        id: Date.now().toString(),
        type: 'ai',
        content: getWelcomeMessage(),
        timestamp: new Date(),
        confidence: 0.98
      };
      setMessages([welcomeMessage]);
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getWelcomeMessage = () => {
    const messages = {
      vi: {
        professional: "Chào bạn! Tôi là AI Business Coach chuyên nghiệp. Tôi có thể giúp bạn phân tích pitch, phát triển chiến lược kinh doanh và tối ưu hóa ý tưởng của bạn. Bạn muốn bắt đầu từ đâu?",
        friendly: "Xin chào! 👋 Tôi là AI assistant thân thiện của bạn! Tôi được train trên hàng triệu pitch thành công và sẵn sàng giúp bạn biến ý tưởng thành hiện thực. Hãy chia sẻ với tôi nhé! 🚀",
        mentor: "Chào bạn trẻ! Tôi là mentor AI với kinh nghiệm từ hàng triệu case study thành công. Tôi sẽ hướng dẫn bạn từng bước để phát triển kỹ năng kinh doanh. Bạn có câu hỏi gì không?"
      },
      en: {
        professional: "Hello! I'm your professional AI Business Coach. I can help you analyze pitches, develop business strategies, and optimize your ideas. Where would you like to start?",
        friendly: "Hi there! 👋 I'm your friendly AI assistant! I've been trained on millions of successful pitches and I'm ready to help turn your ideas into reality. What can I help you with? 🚀",
        mentor: "Hello! I'm your AI mentor with experience from millions of successful case studies. I'll guide you step by step to develop your business skills. What questions do you have?"
      }
    };

    return messages[language]?.[personality] || messages.vi.friendly;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const generateAIResponse = async (userMessage: string): Promise<string> => {
    // Simulate advanced AI processing
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));

    const responses = {
      vi: {
        pitch_analysis: [
          "Tôi đã phân tích pitch của bạn bằng AI models đỉnh cao. Điểm mạnh chính là innovation và market fit. Tuy nhiên, bạn nên tăng cường phần financial projection để thuyết phục hơn.",
          "Pitch rất ấn tượng! AI models cho thấy 87% khả năng thành công. Điểm cần cải thiện: competitive analysis và go-to-market strategy.",
          "Excellent! Neural networks đánh giá cao creativity và feasibility. Suggestion: thêm customer validation data để tăng credibility."
        ],
        business_advice: [
          "Dựa trên 5 triệu pitch data, tôi recommend bạn focus vào MVP development trước. Start small, validate fast, scale smart! 🚀",
          "AI analysis cho thấy market timing rất tốt cho ý tưởng này. Hãy leverage social media marketing và influencer partnerships.",
          "Machine learning models predict 92% success rate nếu bạn implement những suggestions này: 1) Customer interviews, 2) Prototype testing, 3) Pricing optimization."
        ],
        general: [
          "Tôi có thể giúp bạn với pitch analysis, business strategy, market research, financial planning, và nhiều hơn nữa! Bạn muốn explore area nào? 💡",
          "Với database 5 triệu successful pitches, tôi confident có thể guide bạn đến success! Tell me về challenges bạn đang face? 🎯",
          "AI models của tôi được train specifically cho teen entrepreneurs. Tôi understand unique challenges và opportunities của gen Z. What's your biggest question? ⭐"
        ]
      }
    };

    // Determine response type based on message content
    const lowerMessage = userMessage.toLowerCase();
    let responseType = 'general';
    
    if (lowerMessage.includes('pitch') || lowerMessage.includes('ý tưởng') || lowerMessage.includes('idea')) {
      responseType = 'pitch_analysis';
    } else if (lowerMessage.includes('business') || lowerMessage.includes('kinh doanh') || lowerMessage.includes('strategy')) {
      responseType = 'business_advice';
    }

    const responseArray = responses[language]?.[responseType] || responses.vi.general;
    return responseArray[Math.floor(Math.random() * responseArray.length)];
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !hasEnoughTokens(user, 'ai_coaching')) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    // Use tokens
    onUseTokens('ai_coaching', AI_TOKEN_COSTS.ai_coaching);

    try {
      const aiResponse = await generateAIResponse(inputMessage);
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: aiResponse,
        timestamp: new Date(),
        confidence: 0.94 + Math.random() * 0.05,
        tokens: AI_TOKEN_COSTS.ai_coaching
      };

      setMessages(prev => [...prev, aiMessage]);

      // Auto-speak if enabled
      if (autoSpeak && synthRef.current) {
        const utterance = new SpeechSynthesisUtterance(aiResponse);
        utterance.lang = language === 'vi' ? 'vi-VN' : language === 'en' ? 'en-US' : 'zh-CN';
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        synthRef.current.speak(utterance);
      }
    } catch (error) {
      console.error('Error generating AI response:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceInput = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleMessageRating = (messageId: string, rating: 'up' | 'down') => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, rating } : msg
    ));
  };

  const exportChat = () => {
    const chatData = {
      user: user.name,
      timestamp: new Date().toISOString(),
      messages: messages.map(msg => ({
        type: msg.type,
        content: msg.content,
        timestamp: msg.timestamp.toISOString(),
        confidence: msg.confidence
      }))
    };

    const blob = new Blob([JSON.stringify(chatData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const quickActions = [
    { text: "Phân tích pitch của tôi", icon: Target },
    { text: "Tư vấn business strategy", icon: TrendingUp },
    { text: "Market research insights", icon: Globe },
    { text: "Cải thiện presentation", icon: Star }
  ];

  const getPositionClasses = () => {
    switch (position) {
      case 'bottom-left': return 'bottom-4 left-4';
      case 'center': return 'top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2';
      default: return 'bottom-4 right-4';
    }
  };

  const getThemeClasses = () => {
    switch (theme) {
      case 'glass': return 'bg-white/80 backdrop-blur-lg border border-white/20';
      case 'gradient': return 'bg-gradient-to-br from-duolingo-blue/90 to-duolingo-purple/90 backdrop-blur-sm';
      default: return 'bg-white border border-duolingo-gray-200';
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 20 }}
      className={`fixed ${getPositionClasses()} z-50 ${isMinimized ? 'w-80' : 'w-96'} max-h-[80vh]`}
    >
      <div className={`${getThemeClasses()} rounded-3xl shadow-2xl overflow-hidden`}>
        {/* Header */}
        <div className="p-4 border-b border-duolingo-gray-200/50 bg-gradient-to-r from-duolingo-blue to-duolingo-purple text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <motion.div
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                className="bg-white/20 p-2 rounded-xl"
              >
                <Brain className="h-5 w-5" />
              </motion.div>
              <div>
                <h3 className="font-bold">AI Business Coach</h3>
                <div className="flex items-center space-x-2 text-xs opacity-90">
                  <div className="w-2 h-2 bg-duolingo-green rounded-full animate-pulse"></div>
                  <span>Online • 98.1% accuracy</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
              >
                {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 flex items-center justify-between text-xs"
            >
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Zap className="h-3 w-3" />
                  <span>{user.aiTokens} tokens</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Crown className="h-3 w-3 text-duolingo-yellow" />
                  <span>{user.subscriptionStatus}</span>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <select
                  value={personality}
                  onChange={(e) => setPersonality(e.target.value as any)}
                  className="bg-white/20 text-white text-xs rounded px-2 py-1 border-none outline-none"
                >
                  <option value="professional" className="text-black">Professional</option>
                  <option value="friendly" className="text-black">Friendly</option>
                  <option value="mentor" className="text-black">Mentor</option>
                </select>
                
                <button
                  onClick={() => setAutoSpeak(!autoSpeak)}
                  className={`p-1 rounded ${autoSpeak ? 'bg-white/30' : 'bg-white/10'} transition-colors`}
                >
                  {autoSpeak ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {!isMinimized && (
          <>
            {/* Messages */}
            <div className="h-80 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-white/50 to-white/80">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl ${
                      message.type === 'user'
                        ? 'bg-duolingo-blue text-white'
                        : 'bg-white text-duolingo-gray-800 border border-duolingo-gray-200'
                    }`}
                  >
                    <div className="flex items-start space-x-2">
                      {message.type === 'ai' && (
                        <Bot className="h-4 w-4 text-duolingo-blue mt-1 flex-shrink-0" />
                      )}
                      {message.type === 'user' && (
                        <UserIcon className="h-4 w-4 text-white mt-1 flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        <div className="flex items-center justify-between mt-2">
                          <p className={`text-xs ${
                            message.type === 'user' ? 'text-blue-200' : 'text-duolingo-gray-500'
                          }`}>
                            {message.timestamp.toLocaleTimeString()}
                            {message.confidence && (
                              <span className="ml-2">• {(message.confidence * 100).toFixed(1)}% confidence</span>
                            )}
                            {message.tokens && (
                              <span className="ml-2">• {message.tokens} tokens</span>
                            )}
                          </p>
                          
                          {message.type === 'ai' && (
                            <div className="flex items-center space-x-1">
                              <button
                                onClick={() => handleMessageRating(message.id, 'up')}
                                className={`p-1 rounded ${
                                  message.rating === 'up' ? 'bg-duolingo-green text-white' : 'text-duolingo-gray-400 hover:text-duolingo-green'
                                } transition-colors`}
                              >
                                <ThumbsUp className="h-3 w-3" />
                              </button>
                              <button
                                onClick={() => handleMessageRating(message.id, 'down')}
                                className={`p-1 rounded ${
                                  message.rating === 'down' ? 'bg-duolingo-red text-white' : 'text-duolingo-gray-400 hover:text-duolingo-red'
                                } transition-colors`}
                              >
                                <ThumbsDown className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl border border-duolingo-gray-200">
                    <div className="flex items-center space-x-2">
                      <Bot className="h-4 w-4 text-duolingo-blue" />
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-duolingo-blue rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-duolingo-blue rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-duolingo-blue rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-xs text-duolingo-gray-600">AI đang suy nghĩ...</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            <div className="p-3 border-t border-duolingo-gray-200/50 bg-white/80">
              <div className="flex flex-wrap gap-2 mb-3">
                {quickActions.map((action, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setInputMessage(action.text)}
                    className="flex items-center space-x-1 bg-duolingo-blue/10 text-duolingo-blue px-3 py-1 rounded-full text-xs font-medium hover:bg-duolingo-blue/20 transition-colors"
                  >
                    <action.icon className="h-3 w-3" />
                    <span>{action.text}</span>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="p-4 border-t border-duolingo-gray-200/50 bg-white/90">
              <div className="flex space-x-2">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Hỏi AI coach bất cứ điều gì..."
                    className="w-full px-4 py-3 pr-12 rounded-2xl border-2 border-duolingo-gray-200 focus:ring-2 focus:ring-duolingo-blue focus:border-duolingo-blue transition-all text-sm"
                    disabled={!hasEnoughTokens(user, 'ai_coaching')}
                  />
                  <button
                    onClick={handleVoiceInput}
                    className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 rounded-full transition-colors ${
                      isListening ? 'bg-duolingo-red text-white' : 'text-duolingo-gray-400 hover:text-duolingo-blue'
                    }`}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </button>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || !hasEnoughTokens(user, 'ai_coaching')}
                  className={`px-4 py-3 rounded-2xl font-bold transition-all flex items-center space-x-2 ${
                    inputMessage.trim() && hasEnoughTokens(user, 'ai_coaching')
                      ? 'bg-gradient-to-r from-duolingo-blue to-duolingo-blue-dark text-white shadow-duolingo hover:shadow-duolingo-hover'
                      : 'bg-duolingo-gray-200 text-duolingo-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Send className="h-4 w-4" />
                </motion.button>
              </div>
              
              <div className="flex items-center justify-between mt-3 text-xs">
                <div className="flex items-center space-x-3">
                  {!hasEnoughTokens(user, 'ai_coaching') ? (
                    <span className="text-duolingo-red">Không đủ tokens ({AI_TOKEN_COSTS.ai_coaching} cần)</span>
                  ) : (
                    <span className="text-duolingo-green">Sẵn sàng chat • {AI_TOKEN_COSTS.ai_coaching} tokens/tin nhắn</span>
                  )}
                </div>
                
                <button
                  onClick={exportChat}
                  className="flex items-center space-x-1 text-duolingo-gray-500 hover:text-duolingo-blue transition-colors"
                >
                  <Download className="h-3 w-3" />
                  <span>Export</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default AdvancedChatbot;