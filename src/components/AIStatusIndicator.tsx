import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, Cpu, Activity, Zap, CheckCircle, AlertTriangle, 
  XCircle, Wifi, WifiOff, Server, Database, Cloud,
  TrendingUp, BarChart3, Gauge, Settings
} from 'lucide-react';

interface AIModel {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'training' | 'updating';
  accuracy: number;
  responseTime: number;
  lastUpdated: Date;
  version: string;
  requests: number;
  errors: number;
}

interface SystemMetrics {
  cpu: number;
  memory: number;
  gpu: number;
  network: number;
  storage: number;
  activeConnections: number;
  requestsPerSecond: number;
  errorRate: number;
}

interface AIStatusIndicatorProps {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  showDetails?: boolean;
  onToggleDetails?: () => void;
}

const AIStatusIndicator: React.FC<AIStatusIndicatorProps> = ({ 
  position = 'top-right',
  showDetails = false,
  onToggleDetails
}) => {
  const [models, setModels] = useState<AIModel[]>([]);
  const [metrics, setMetrics] = useState<SystemMetrics>({
    cpu: 0,
    memory: 0,
    gpu: 0,
    network: 0,
    storage: 0,
    activeConnections: 0,
    requestsPerSecond: 0,
    errorRate: 0
  });
  const [isExpanded, setIsExpanded] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('connected');

  useEffect(() => {
    // Initialize AI models
    const initialModels: AIModel[] = [
      {
        id: 'chatbot_genius',
        name: 'ChatBot Genius Ultra',
        status: 'online',
        accuracy: 98.1,
        responseTime: 180,
        lastUpdated: new Date(),
        version: 'v5.0.2',
        requests: 15420,
        errors: 12
      },
      {
        id: 'pitch_analyzer',
        name: 'PitchAnalyzer Pro',
        status: 'online',
        accuracy: 94.7,
        responseTime: 250,
        lastUpdated: new Date(),
        version: 'v3.2.1',
        requests: 8930,
        errors: 5
      },
      {
        id: 'market_predictor',
        name: 'MarketPredictor Supreme',
        status: 'training',
        accuracy: 91.3,
        responseTime: 320,
        lastUpdated: new Date(),
        version: 'v4.1.0',
        requests: 5670,
        errors: 8
      },
      {
        id: 'business_coach',
        name: 'BusinessCoach Elite',
        status: 'online',
        accuracy: 96.4,
        responseTime: 200,
        lastUpdated: new Date(),
        version: 'v2.8.4',
        requests: 12340,
        errors: 3
      }
    ];
    setModels(initialModels);

    // Simulate real-time updates
    const interval = setInterval(() => {
      // Update metrics
      setMetrics(prev => ({
        cpu: Math.max(10, Math.min(95, prev.cpu + (Math.random() - 0.5) * 10)),
        memory: Math.max(20, Math.min(90, prev.memory + (Math.random() - 0.5) * 8)),
        gpu: Math.max(15, Math.min(85, prev.gpu + (Math.random() - 0.5) * 12)),
        network: Math.max(5, Math.min(100, prev.network + (Math.random() - 0.5) * 15)),
        storage: Math.max(30, Math.min(80, prev.storage + (Math.random() - 0.5) * 5)),
        activeConnections: Math.max(50, Math.min(500, prev.activeConnections + Math.floor((Math.random() - 0.5) * 20))),
        requestsPerSecond: Math.max(10, Math.min(100, prev.requestsPerSecond + (Math.random() - 0.5) * 10)),
        errorRate: Math.max(0, Math.min(5, prev.errorRate + (Math.random() - 0.5) * 0.5))
      }));

      // Update models
      setModels(prev => prev.map(model => ({
        ...model,
        responseTime: Math.max(100, Math.min(500, model.responseTime + (Math.random() - 0.5) * 50)),
        requests: model.requests + Math.floor(Math.random() * 5),
        errors: model.status === 'online' ? model.errors + (Math.random() < 0.01 ? 1 : 0) : model.errors
      })));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getPositionClasses = () => {
    switch (position) {
      case 'top-left': return 'top-4 left-4';
      case 'top-right': return 'top-4 right-4';
      case 'bottom-left': return 'bottom-4 left-4';
      case 'bottom-right': return 'bottom-4 right-4';
      default: return 'top-4 right-4';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-duolingo-green bg-duolingo-green/20';
      case 'training': return 'text-duolingo-blue bg-duolingo-blue/20';
      case 'updating': return 'text-duolingo-yellow bg-duolingo-yellow/20';
      case 'offline': return 'text-duolingo-red bg-duolingo-red/20';
      default: return 'text-duolingo-gray-600 bg-duolingo-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="h-4 w-4" />;
      case 'training': return <Activity className="h-4 w-4" />;
      case 'updating': return <Settings className="h-4 w-4 animate-spin" />;
      case 'offline': return <XCircle className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getMetricColor = (value: number, type: 'usage' | 'performance' | 'error') => {
    if (type === 'error') {
      if (value > 3) return 'text-duolingo-red';
      if (value > 1) return 'text-duolingo-yellow';
      return 'text-duolingo-green';
    }
    
    if (type === 'performance') {
      if (value < 200) return 'text-duolingo-green';
      if (value < 400) return 'text-duolingo-yellow';
      return 'text-duolingo-red';
    }
    
    // usage
    if (value > 80) return 'text-duolingo-red';
    if (value > 60) return 'text-duolingo-yellow';
    return 'text-duolingo-green';
  };

  const overallStatus = models.every(m => m.status === 'online') ? 'optimal' :
                      models.some(m => m.status === 'offline') ? 'degraded' : 'partial';

  return (
    <div className={`fixed ${getPositionClasses()} z-30`}>
      {/* Main Status Indicator */}
      <motion.div
        whileHover={{ scale: 1.05 }}
        onClick={() => setIsExpanded(!isExpanded)}
        className="bg-white/95 backdrop-blur-sm rounded-2xl p-3 shadow-lg border border-duolingo-gray-200 cursor-pointer"
      >
        <div className="flex items-center space-x-3">
          <div className="relative">
            <motion.div
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              className={`p-2 rounded-xl ${
                overallStatus === 'optimal' ? 'bg-duolingo-green/20' :
                overallStatus === 'partial' ? 'bg-duolingo-yellow/20' :
                'bg-duolingo-red/20'
              }`}
            >
              <Brain className={`h-5 w-5 ${
                overallStatus === 'optimal' ? 'text-duolingo-green' :
                overallStatus === 'partial' ? 'text-duolingo-yellow' :
                'text-duolingo-red'
              }`} />
            </motion.div>
            <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full ${
              connectionStatus === 'connected' ? 'bg-duolingo-green' :
              connectionStatus === 'connecting' ? 'bg-duolingo-yellow animate-pulse' :
              'bg-duolingo-red'
            }`} />
          </div>
          
          <div className="text-left">
            <div className="font-bold text-duolingo-gray-800 text-sm">AI System</div>
            <div className={`text-xs capitalize ${
              overallStatus === 'optimal' ? 'text-duolingo-green' :
              overallStatus === 'partial' ? 'text-duolingo-yellow' :
              'text-duolingo-red'
            }`}>
              {overallStatus}
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs text-duolingo-gray-600">
              {models.filter(m => m.status === 'online').length}/{models.length}
            </div>
            <div className="text-xs text-duolingo-gray-500">Models</div>
          </div>
        </div>
      </motion.div>

      {/* Expanded Details */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="absolute top-full mt-2 right-0 bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-duolingo-gray-200 w-96"
          >
            <div className="space-y-6">
              {/* System Overview */}
              <div>
                <h4 className="font-bold text-duolingo-gray-800 mb-3 flex items-center space-x-2">
                  <Server className="h-5 w-5 text-duolingo-blue" />
                  <span>System Status</span>
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-duolingo-gray-50 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-duolingo-gray-600">CPU</span>
                      <span className={`text-xs font-bold ${getMetricColor(metrics.cpu, 'usage')}`}>
                        {metrics.cpu.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-duolingo-gray-200 rounded-full h-1">
                      <motion.div
                        animate={{ width: `${metrics.cpu}%` }}
                        className={`h-1 rounded-full ${
                          metrics.cpu > 80 ? 'bg-duolingo-red' :
                          metrics.cpu > 60 ? 'bg-duolingo-yellow' :
                          'bg-duolingo-green'
                        }`}
                      />
                    </div>
                  </div>
                  
                  <div className="bg-duolingo-gray-50 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-duolingo-gray-600">Memory</span>
                      <span className={`text-xs font-bold ${getMetricColor(metrics.memory, 'usage')}`}>
                        {metrics.memory.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-duolingo-gray-200 rounded-full h-1">
                      <motion.div
                        animate={{ width: `${metrics.memory}%` }}
                        className={`h-1 rounded-full ${
                          metrics.memory > 80 ? 'bg-duolingo-red' :
                          metrics.memory > 60 ? 'bg-duolingo-yellow' :
                          'bg-duolingo-green'
                        }`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Models Status */}
              <div>
                <h4 className="font-bold text-duolingo-gray-800 mb-3 flex items-center space-x-2">
                  <Brain className="h-5 w-5 text-duolingo-purple" />
                  <span>AI Models</span>
                </h4>
                <div className="space-y-2">
                  {models.map((model) => (
                    <div key={model.id} className="bg-duolingo-gray-50 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <div className={`p-1 rounded-full ${getStatusColor(model.status)}`}>
                            {getStatusIcon(model.status)}
                          </div>
                          <div>
                            <div className="font-medium text-duolingo-gray-800 text-sm">
                              {model.name}
                            </div>
                            <div className="text-xs text-duolingo-gray-600">
                              {model.version}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold text-duolingo-green">
                            {model.accuracy.toFixed(1)}%
                          </div>
                          <div className={`text-xs ${getMetricColor(model.responseTime, 'performance')}`}>
                            {model.responseTime}ms
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex justify-between text-xs text-duolingo-gray-600">
                        <span>{model.requests.toLocaleString()} requests</span>
                        <span className={getMetricColor(model.errors, 'error')}>
                          {model.errors} errors
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Performance Metrics */}
              <div>
                <h4 className="font-bold text-duolingo-gray-800 mb-3 flex items-center space-x-2">
                  <Gauge className="h-5 w-5 text-duolingo-green" />
                  <span>Performance</span>
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-duolingo-green/10 rounded-xl p-3 text-center">
                    <TrendingUp className="h-5 w-5 text-duolingo-green mx-auto mb-1" />
                    <div className="text-lg font-bold text-duolingo-green">
                      {metrics.requestsPerSecond.toFixed(1)}
                    </div>
                    <div className="text-xs text-duolingo-gray-600">Req/sec</div>
                  </div>
                  <div className="bg-duolingo-blue/10 rounded-xl p-3 text-center">
                    <Wifi className="h-5 w-5 text-duolingo-blue mx-auto mb-1" />
                    <div className="text-lg font-bold text-duolingo-blue">
                      {metrics.activeConnections}
                    </div>
                    <div className="text-xs text-duolingo-gray-600">Connections</div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex space-x-2">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-1 bg-duolingo-blue text-white py-2 px-3 rounded-xl text-sm font-medium flex items-center justify-center space-x-1"
                >
                  <Activity className="h-4 w-4" />
                  <span>Optimize</span>
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex-1 bg-duolingo-green text-white py-2 px-3 rounded-xl text-sm font-medium flex items-center justify-center space-x-1"
                >
                  <Database className="h-4 w-4" />
                  <span>Refresh</span>
                </motion.button>
              </div>

              {/* Last Updated */}
              <div className="text-center">
                <p className="text-xs text-duolingo-gray-500">
                  Last updated: {new Date().toLocaleTimeString()}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connection Status Overlay */}
      <AnimatePresence>
        {connectionStatus !== 'connected' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -top-2 -right-2 bg-duolingo-red text-white p-2 rounded-full shadow-lg"
          >
            <WifiOff className="h-4 w-4" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Performance Indicator */}
      <motion.div
        animate={{ 
          boxShadow: [
            '0 0 0 0 rgba(34, 197, 94, 0.4)',
            '0 0 0 10px rgba(34, 197, 94, 0)',
            '0 0 0 0 rgba(34, 197, 94, 0)'
          ]
        }}
        transition={{ duration: 2, repeat: Infinity }}
        className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full ${
          overallStatus === 'optimal' ? 'bg-duolingo-green' :
          overallStatus === 'partial' ? 'bg-duolingo-yellow' :
          'bg-duolingo-red'
        }`}
      />
    </div>
  );
};

export default AIStatusIndicator;