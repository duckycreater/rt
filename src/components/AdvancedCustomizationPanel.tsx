import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Settings, Monitor, Bell, Brain, TrendingUp, LayoutGrid as Layout, Type, Zap, Star, Crown, Sparkles, Save, RotateCcw, Download, Upload, Share2, Lock, Unlock, Eye, EyeOff, Sliders, Grid2x2 as Grid, List, BarChart3, PieChart, Volume2, VolumeX, Smartphone, Tablet, Laptop, X } from 'lucide-react';
import { User } from '../types';
import { advancedTrialManager, UserCustomizations, ColorScheme } from '../utils/advancedTrialSystem';

interface AdvancedCustomizationPanelProps {
  user: User;
  onUserUpdate: (user: User) => void;
  isOpen: boolean;
  onClose: () => void;
}

const AdvancedCustomizationPanel: React.FC<AdvancedCustomizationPanelProps> = ({ 
  user, 
  onUserUpdate, 
  isOpen, 
  onClose 
}) => {
  const [activeTab, setActiveTab] = useState<'appearance' | 'layout' | 'ai' | 'trading' | 'notifications' | 'advanced'>('appearance');
  const [customizations, setCustomizations] = useState<UserCustomizations | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [selectedColorProperty, setSelectedColorProperty] = useState<keyof ColorScheme>('primary');

  useEffect(() => {
    if (isOpen) {
      const saved = advancedTrialManager.getCustomizations();
      setCustomizations(saved || getDefaultCustomizations());
    }
  }, [isOpen]);

  const getDefaultCustomizations = (): UserCustomizations => {
    return {
      theme: 'auto',
      colorScheme: {
        primary: '#58cc02',
        secondary: '#1cb0f6',
        accent: '#ce82ff',
        background: '#ffffff',
        surface: '#f8f9fa',
        text: '#202124',
        success: '#22c55e',
        warning: '#f59e0b',
        error: '#ef4444',
        custom: false
      },
      layout: {
        sidebarPosition: 'left',
        compactMode: false,
        showAnimations: true,
        fontSize: 'medium',
        spacing: 'normal',
        cardStyle: 'standard'
      },
      notifications: {
        email: true,
        push: true,
        inApp: true,
        sound: true,
        vibration: true,
        frequency: 'immediate',
        categories: {
          trading: true,
          learning: true,
          achievements: true,
          social: true,
          system: true
        }
      },
      dashboard: {
        widgets: [],
        layout: 'grid',
        autoRefresh: true,
        refreshInterval: 30,
        showWelcomeMessage: true,
        quickActions: ['new_pitch', 'ai_coaching']
      },
      aiSettings: {
        personality: 'friendly',
        language: 'vi',
        responseStyle: 'detailed',
        expertise: ['business'],
        learningStyle: 'mixed',
        feedbackLevel: 'detailed'
      },
      tradingInterface: {
        defaultOrderType: 'limit',
        riskLevel: 'moderate',
        autoStopLoss: false,
        defaultStopLossPercent: 5,
        showAdvancedMetrics: false,
        chartStyle: 'candlestick',
        indicators: ['sma20'],
        alertSettings: {
          priceAlerts: true,
          volumeAlerts: false,
          newsAlerts: true,
          technicalAlerts: false,
          portfolioAlerts: true
        }
      },
      learningPreferences: {
        difficulty: 'adaptive',
        pace: 'normal',
        focusAreas: ['business_fundamentals'],
        gamification: true,
        competitiveMode: false,
        studyReminders: true,
        preferredContentType: 'mixed'
      }
    };
  };

  const handleCustomizationChange = (section: keyof UserCustomizations, updates: any) => {
    if (!customizations) return;

    const updated = {
      ...customizations,
      [section]: { ...customizations[section], ...updates }
    };

    setCustomizations(updated);
    setHasChanges(true);

    if (previewMode) {
      applyPreviewChanges(updated);
    }
  };

  const handleColorChange = (property: keyof ColorScheme, color: string) => {
    if (!customizations) return;

    const updatedColorScheme = {
      ...customizations.colorScheme,
      [property]: color,
      custom: true
    };

    handleCustomizationChange('colorScheme', updatedColorScheme);
  };

  const applyPreviewChanges = (customizations: UserCustomizations) => {
    // Apply CSS custom properties for real-time preview
    const root = document.documentElement;
    root.style.setProperty('--color-primary', customizations.colorScheme.primary);
    root.style.setProperty('--color-secondary', customizations.colorScheme.secondary);
    root.style.setProperty('--color-accent', customizations.colorScheme.accent);
    root.style.setProperty('--color-background', customizations.colorScheme.background);
    root.style.setProperty('--color-surface', customizations.colorScheme.surface);
    root.style.setProperty('--color-text', customizations.colorScheme.text);
    
    // Apply layout changes
    document.body.className = `
      ${customizations.layout.compactMode ? 'compact-mode' : ''}
      ${customizations.layout.showAnimations ? 'animations-enabled' : 'animations-disabled'}
      font-size-${customizations.layout.fontSize}
      spacing-${customizations.layout.spacing}
      card-style-${customizations.layout.cardStyle}
    `.trim();
  };

  const saveCustomizations = () => {
    if (!customizations) return;

    advancedTrialManager.updateCustomizations(customizations);
    applyPreviewChanges(customizations);
    setHasChanges(false);

    // Track customization save
    advancedTrialManager.updateUsageStats({
      featuresUsed: [...(advancedTrialManager.getTrialData()?.usageStats.featuresUsed || []), 'customization_panel']
    });
  };

  const resetToDefaults = () => {
    const defaults = getDefaultCustomizations();
    setCustomizations(defaults);
    setHasChanges(true);
  };

  const exportCustomizations = () => {
    if (!customizations) return;

    const dataStr = JSON.stringify(customizations, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'shark-tank-customizations.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importCustomizations = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target?.result as string);
        setCustomizations(imported);
        setHasChanges(true);
      } catch (error) {
        alert('Invalid customization file');
      }
    };
    reader.readAsText(file);
  };

  const predefinedThemes = [
    { name: 'Duolingo Classic', colors: { primary: '#58cc02', secondary: '#1cb0f6', accent: '#ce82ff' } },
    { name: 'Ocean Blue', colors: { primary: '#0ea5e9', secondary: '#06b6d4', accent: '#8b5cf6' } },
    { name: 'Sunset Orange', colors: { primary: '#f97316', secondary: '#eab308', accent: '#ef4444' } },
    { name: 'Forest Green', colors: { primary: '#22c55e', secondary: '#84cc16', accent: '#10b981' } },
    { name: 'Royal Purple', colors: { primary: '#8b5cf6', secondary: '#a855f7', accent: '#d946ef' } },
    { name: 'Midnight Dark', colors: { primary: '#1f2937', secondary: '#374151', accent: '#6b7280' } }
  ];

  const renderAppearanceTab = () => (
    <div className="space-y-6">
      {/* Theme Selection */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Palette className="h-5 w-5 mr-2 text-duolingo-purple" />
          Theme & Colors
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {predefinedThemes.map((theme, index) => (
            <motion.div
              key={theme.name}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleCustomizationChange('colorScheme', { ...theme.colors, custom: false })}
              className="bg-white rounded-xl p-4 border-2 border-duolingo-gray-200 hover:border-duolingo-purple cursor-pointer"
            >
              <div className="flex space-x-2 mb-3">
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: theme.colors.primary }} />
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: theme.colors.secondary }} />
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: theme.colors.accent }} />
              </div>
              <p className="font-medium text-duolingo-gray-800 text-sm">{theme.name}</p>
            </motion.div>
          ))}
        </div>

        {/* Custom Color Picker */}
        <div className="bg-duolingo-gray-50 rounded-xl p-4">
          <h4 className="font-bold text-duolingo-gray-800 mb-3">Custom Colors</h4>
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(customizations?.colorScheme || {}).map(([key, value]) => {
              if (key === 'custom') return null;
              return (
                <div key={key} className="text-center">
                  <button
                    onClick={() => {
                      setSelectedColorProperty(key as keyof ColorScheme);
                      setShowColorPicker(true);
                    }}
                    className="w-12 h-12 rounded-xl border-2 border-duolingo-gray-300 mx-auto mb-2 hover:scale-110 transition-transform"
                    style={{ backgroundColor: value as string }}
                  />
                  <p className="text-xs text-duolingo-gray-600 capitalize">{key}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Font & Spacing */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Type className="h-5 w-5 mr-2 text-duolingo-blue" />
          Typography & Spacing
        </h3>
        
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-duolingo-gray-700 mb-2">Font Size</label>
            <select
              value={customizations?.layout.fontSize || 'medium'}
              onChange={(e) => handleCustomizationChange('layout', { fontSize: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-duolingo-gray-200 focus:border-duolingo-blue"
            >
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-duolingo-gray-700 mb-2">Spacing</label>
            <select
              value={customizations?.layout.spacing || 'normal'}
              onChange={(e) => handleCustomizationChange('layout', { spacing: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-duolingo-gray-200 focus:border-duolingo-blue"
            >
              <option value="tight">Tight</option>
              <option value="normal">Normal</option>
              <option value="relaxed">Relaxed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Animation Settings */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Sparkles className="h-5 w-5 mr-2 text-duolingo-yellow" />
          Animations & Effects
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-duolingo-gray-800">Enable Animations</p>
              <p className="text-sm text-duolingo-gray-600">Smooth transitions and micro-interactions</p>
            </div>
            <button
              onClick={() => handleCustomizationChange('layout', { showAnimations: !customizations?.layout.showAnimations })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                customizations?.layout.showAnimations ? 'bg-duolingo-green' : 'bg-duolingo-gray-300'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                customizations?.layout.showAnimations ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-duolingo-gray-800">Compact Mode</p>
              <p className="text-sm text-duolingo-gray-600">Reduce spacing for more content</p>
            </div>
            <button
              onClick={() => handleCustomizationChange('layout', { compactMode: !customizations?.layout.compactMode })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                customizations?.layout.compactMode ? 'bg-duolingo-green' : 'bg-duolingo-gray-300'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                customizations?.layout.compactMode ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderLayoutTab = () => (
    <div className="space-y-6">
      {/* Dashboard Layout */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Layout className="h-5 w-5 mr-2 text-duolingo-green" />
          Dashboard Layout
        </h3>
        
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { id: 'grid', name: 'Grid', icon: Grid, desc: 'Organized grid layout' },
            { id: 'list', name: 'List', icon: List, desc: 'Vertical list layout' },
            { id: 'masonry', name: 'Masonry', icon: BarChart3, desc: 'Dynamic masonry layout' }
          ].map(layout => (
            <motion.div
              key={layout.id}
              whileHover={{ scale: 1.05 }}
              onClick={() => handleCustomizationChange('dashboard', { layout: layout.id })}
              className={`p-4 rounded-xl border-2 cursor-pointer text-center ${
                customizations?.dashboard.layout === layout.id
                  ? 'border-duolingo-green bg-duolingo-green/10'
                  : 'border-duolingo-gray-200 hover:border-duolingo-gray-300'
              }`}
            >
              <layout.icon className="h-8 w-8 mx-auto mb-2 text-duolingo-gray-600" />
              <p className="font-medium text-duolingo-gray-800">{layout.name}</p>
              <p className="text-xs text-duolingo-gray-600">{layout.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Sidebar Position */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4">Sidebar Position</h3>
        <div className="flex space-x-4">
          {[
            { id: 'left', name: 'Left', icon: '←' },
            { id: 'right', name: 'Right', icon: '→' },
            { id: 'hidden', name: 'Hidden', icon: '✕' }
          ].map(position => (
            <button
              key={position.id}
              onClick={() => handleCustomizationChange('layout', { sidebarPosition: position.id })}
              className={`flex-1 p-4 rounded-xl border-2 text-center ${
                customizations?.layout.sidebarPosition === position.id
                  ? 'border-duolingo-blue bg-duolingo-blue/10'
                  : 'border-duolingo-gray-200 hover:border-duolingo-gray-300'
              }`}
            >
              <div className="text-2xl mb-2">{position.icon}</div>
              <p className="font-medium text-duolingo-gray-800">{position.name}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Card Style */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4">Card Style</h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            { id: 'minimal', name: 'Minimal', preview: 'Simple and clean' },
            { id: 'standard', name: 'Standard', preview: 'Balanced design' },
            { id: 'detailed', name: 'Detailed', preview: 'Rich information' }
          ].map(style => (
            <motion.div
              key={style.id}
              whileHover={{ scale: 1.05 }}
              onClick={() => handleCustomizationChange('layout', { cardStyle: style.id })}
              className={`p-4 rounded-xl border-2 cursor-pointer ${
                customizations?.layout.cardStyle === style.id
                  ? 'border-duolingo-purple bg-duolingo-purple/10'
                  : 'border-duolingo-gray-200 hover:border-duolingo-gray-300'
              }`}
            >
              <div className="bg-duolingo-gray-100 rounded-lg p-3 mb-3 h-16 flex items-center justify-center">
                <div className={`bg-duolingo-gray-300 rounded ${
                  style.id === 'minimal' ? 'w-8 h-2' :
                  style.id === 'standard' ? 'w-12 h-8' :
                  'w-16 h-12'
                }`} />
              </div>
              <p className="font-medium text-duolingo-gray-800 text-center">{style.name}</p>
              <p className="text-xs text-duolingo-gray-600 text-center">{style.preview}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAITab = () => (
    <div className="space-y-6">
      {/* AI Personality */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Brain className="h-5 w-5 mr-2 text-duolingo-purple" />
          AI Personality
        </h3>
        
        <div className="grid grid-cols-2 gap-4 mb-6">
          {[
            { id: 'professional', name: 'Professional', avatar: '👔', desc: 'Formal and business-focused' },
            { id: 'friendly', name: 'Friendly', avatar: '😊', desc: 'Warm and encouraging' },
            { id: 'mentor', name: 'Mentor', avatar: '🎓', desc: 'Wise and guiding' },
            { id: 'expert', name: 'Expert', avatar: '🧠', desc: 'Technical and detailed' },
            { id: 'casual', name: 'Casual', avatar: '😎', desc: 'Relaxed and conversational' }
          ].map(personality => (
            <motion.div
              key={personality.id}
              whileHover={{ scale: 1.05 }}
              onClick={() => handleCustomizationChange('aiSettings', { personality: personality.id })}
              className={`p-4 rounded-xl border-2 cursor-pointer ${
                customizations?.aiSettings.personality === personality.id
                  ? 'border-duolingo-purple bg-duolingo-purple/10'
                  : 'border-duolingo-gray-200 hover:border-duolingo-gray-300'
              }`}
            >
              <div className="text-center">
                <div className="text-3xl mb-2">{personality.avatar}</div>
                <p className="font-medium text-duolingo-gray-800">{personality.name}</p>
                <p className="text-xs text-duolingo-gray-600">{personality.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Response Style */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4">Response Style</h3>
        <div className="space-y-3">
          {[
            { id: 'concise', name: 'Concise', desc: 'Short and to the point' },
            { id: 'detailed', name: 'Detailed', desc: 'Comprehensive explanations' },
            { id: 'conversational', name: 'Conversational', desc: 'Natural dialogue style' }
          ].map(style => (
            <div
              key={style.id}
              onClick={() => handleCustomizationChange('aiSettings', { responseStyle: style.id })}
              className={`p-4 rounded-xl border-2 cursor-pointer ${
                customizations?.aiSettings.responseStyle === style.id
                  ? 'border-duolingo-blue bg-duolingo-blue/10'
                  : 'border-duolingo-gray-200 hover:border-duolingo-gray-300'
              }`}
            >
              <p className="font-medium text-duolingo-gray-800">{style.name}</p>
              <p className="text-sm text-duolingo-gray-600">{style.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Expertise Areas */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4">AI Expertise Focus</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            'Business Strategy', 'Marketing', 'Finance', 'Technology', 
            'Leadership', 'Innovation', 'Analytics', 'Operations'
          ].map(area => (
            <div
              key={area}
              onClick={() => {
                const current = customizations?.aiSettings.expertise || [];
                const updated = current.includes(area.toLowerCase())
                  ? current.filter(e => e !== area.toLowerCase())
                  : [...current, area.toLowerCase()];
                handleCustomizationChange('aiSettings', { expertise: updated });
              }}
              className={`p-3 rounded-xl border-2 cursor-pointer text-center ${
                customizations?.aiSettings.expertise?.includes(area.toLowerCase())
                  ? 'border-duolingo-green bg-duolingo-green/10'
                  : 'border-duolingo-gray-200 hover:border-duolingo-gray-300'
              }`}
            >
              <p className="font-medium text-duolingo-gray-800 text-sm">{area}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTradingTab = () => (
    <div className="space-y-6">
      {/* Trading Preferences */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2 text-duolingo-green" />
          Trading Preferences
        </h3>
        
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-duolingo-gray-700 mb-2">Default Order Type</label>
            <select
              value={customizations?.tradingInterface.defaultOrderType || 'limit'}
              onChange={(e) => handleCustomizationChange('tradingInterface', { defaultOrderType: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-duolingo-gray-200 focus:border-duolingo-green"
            >
              <option value="market">Market</option>
              <option value="limit">Limit</option>
              <option value="stop">Stop</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-duolingo-gray-700 mb-2">Risk Level</label>
            <select
              value={customizations?.tradingInterface.riskLevel || 'moderate'}
              onChange={(e) => handleCustomizationChange('tradingInterface', { riskLevel: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-duolingo-gray-200 focus:border-duolingo-green"
            >
              <option value="conservative">Conservative</option>
              <option value="moderate">Moderate</option>
              <option value="aggressive">Aggressive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Chart Customization */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4">Chart Settings</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-duolingo-gray-700 mb-2">Chart Style</label>
            <div className="grid grid-cols-3 gap-4">
              {[
                { id: 'candlestick', name: 'Candlestick', icon: BarChart3 },
                { id: 'line', name: 'Line', icon: TrendingUp },
                { id: 'area', name: 'Area', icon: PieChart }
              ].map(style => (
                <motion.div
                  key={style.id}
                  whileHover={{ scale: 1.05 }}
                  onClick={() => handleCustomizationChange('tradingInterface', { chartStyle: style.id })}
                  className={`p-4 rounded-xl border-2 cursor-pointer text-center ${
                    customizations?.tradingInterface.chartStyle === style.id
                      ? 'border-duolingo-blue bg-duolingo-blue/10'
                      : 'border-duolingo-gray-200 hover:border-duolingo-gray-300'
                  }`}
                >
                  <style.icon className="h-6 w-6 mx-auto mb-2 text-duolingo-gray-600" />
                  <p className="font-medium text-duolingo-gray-800 text-sm">{style.name}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Technical Indicators */}
          <div>
            <label className="block text-sm font-medium text-duolingo-gray-700 mb-2">Technical Indicators</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                'SMA20', 'SMA50', 'RSI', 'MACD', 'Bollinger Bands', 'Stochastic', 'Williams %R', 'ATR'
              ].map(indicator => (
                <div
                  key={indicator}
                  onClick={() => {
                    const current = customizations?.tradingInterface.indicators || [];
                    const indicatorKey = indicator.toLowerCase().replace(/\s+/g, '_');
                    const updated = current.includes(indicatorKey)
                      ? current.filter(i => i !== indicatorKey)
                      : [...current, indicatorKey];
                    handleCustomizationChange('tradingInterface', { indicators: updated });
                  }}
                  className={`p-3 rounded-xl border-2 cursor-pointer text-center ${
                    customizations?.tradingInterface.indicators?.includes(indicator.toLowerCase().replace(/\s+/g, '_'))
                      ? 'border-duolingo-purple bg-duolingo-purple/10'
                      : 'border-duolingo-gray-200 hover:border-duolingo-gray-300'
                  }`}
                >
                  <p className="font-medium text-duolingo-gray-800 text-sm">{indicator}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Risk Management */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Shield className="h-5 w-5 mr-2 text-duolingo-red" />
          Risk Management
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-duolingo-gray-800">Auto Stop Loss</p>
              <p className="text-sm text-duolingo-gray-600">Automatically set stop loss orders</p>
            </div>
            <button
              onClick={() => handleCustomizationChange('tradingInterface', { autoStopLoss: !customizations?.tradingInterface.autoStopLoss })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                customizations?.tradingInterface.autoStopLoss ? 'bg-duolingo-green' : 'bg-duolingo-gray-300'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                customizations?.tradingInterface.autoStopLoss ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          {customizations?.tradingInterface.autoStopLoss && (
            <div>
              <label className="block text-sm font-medium text-duolingo-gray-700 mb-2">
                Default Stop Loss Percentage: {customizations?.tradingInterface.defaultStopLossPercent}%
              </label>
              <input
                type="range"
                min="1"
                max="20"
                value={customizations?.tradingInterface.defaultStopLossPercent || 5}
                onChange={(e) => handleCustomizationChange('tradingInterface', { defaultStopLossPercent: parseInt(e.target.value) })}
                className="w-full h-2 bg-duolingo-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-duolingo-gray-500 mt-1">
                <span>1%</span>
                <span>20%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="space-y-6">
      {/* Notification Channels */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Bell className="h-5 w-5 mr-2 text-duolingo-blue" />
          Notification Channels
        </h3>
        
        <div className="space-y-4">
          {[
            { key: 'email', name: 'Email Notifications', desc: 'Receive updates via email' },
            { key: 'push', name: 'Push Notifications', desc: 'Browser push notifications' },
            { key: 'inApp', name: 'In-App Notifications', desc: 'Notifications within the app' },
            { key: 'sound', name: 'Sound Alerts', desc: 'Audio notifications' },
            { key: 'vibration', name: 'Vibration (Mobile)', desc: 'Haptic feedback on mobile' }
          ].map(channel => (
            <div key={channel.key} className="flex items-center justify-between p-4 bg-duolingo-gray-50 rounded-xl">
              <div>
                <p className="font-medium text-duolingo-gray-800">{channel.name}</p>
                <p className="text-sm text-duolingo-gray-600">{channel.desc}</p>
              </div>
              <button
                onClick={() => handleCustomizationChange('notifications', { 
                  [channel.key]: !customizations?.notifications[channel.key as keyof typeof customizations.notifications] 
                })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  customizations?.notifications[channel.key as keyof typeof customizations.notifications] 
                    ? 'bg-duolingo-green' : 'bg-duolingo-gray-300'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  customizations?.notifications[channel.key as keyof typeof customizations.notifications] 
                    ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Notification Categories */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4">Notification Categories</h3>
        <div className="space-y-3">
          {[
            { key: 'trading', name: 'Trading Alerts', icon: TrendingUp, desc: 'Price movements, order fills' },
            { key: 'learning', name: 'Learning Updates', icon: Star, desc: 'New lessons, achievements' },
            { key: 'achievements', name: 'Achievements', icon: Crown, desc: 'Badges and milestones' },
            { key: 'social', name: 'Social Activity', icon: Bell, desc: 'Community interactions' },
            { key: 'system', name: 'System Updates', icon: Settings, desc: 'App updates, maintenance' }
          ].map(category => (
            <div key={category.key} className="flex items-center justify-between p-4 bg-duolingo-gray-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <category.icon className="h-5 w-5 text-duolingo-gray-600" />
                <div>
                  <p className="font-medium text-duolingo-gray-800">{category.name}</p>
                  <p className="text-sm text-duolingo-gray-600">{category.desc}</p>
                </div>
              </div>
              <button
                onClick={() => handleCustomizationChange('notifications', { 
                  categories: {
                    ...customizations?.notifications.categories,
                    [category.key]: !customizations?.notifications.categories[category.key as keyof typeof customizations.notifications.categories]
                  }
                })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  customizations?.notifications.categories[category.key as keyof typeof customizations.notifications.categories]
                    ? 'bg-duolingo-green' : 'bg-duolingo-gray-300'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  customizations?.notifications.categories[category.key as keyof typeof customizations.notifications.categories]
                    ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAdvancedTab = () => (
    <div className="space-y-6">
      {/* Export/Import */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Share2 className="h-5 w-5 mr-2 text-duolingo-purple" />
          Backup & Sharing
        </h3>
        
        <div className="grid grid-cols-2 gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={exportCustomizations}
            className="flex items-center justify-center space-x-2 bg-duolingo-blue text-white p-4 rounded-xl font-medium"
          >
            <Download className="h-5 w-5" />
            <span>Export Settings</span>
          </motion.button>
          
          <label className="flex items-center justify-center space-x-2 bg-duolingo-green text-white p-4 rounded-xl font-medium cursor-pointer hover:bg-duolingo-green-dark transition-colors">
            <Upload className="h-5 w-5" />
            <span>Import Settings</span>
            <input
              type="file"
              accept=".json"
              onChange={importCustomizations}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Preview Mode */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Eye className="h-5 w-5 mr-2 text-duolingo-orange" />
          Preview & Testing
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-duolingo-gray-50 rounded-xl">
            <div>
              <p className="font-medium text-duolingo-gray-800">Live Preview Mode</p>
              <p className="text-sm text-duolingo-gray-600">See changes in real-time</p>
            </div>
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                previewMode ? 'bg-duolingo-green' : 'bg-duolingo-gray-300'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                previewMode ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { device: 'desktop', icon: Laptop, name: 'Desktop' },
              { device: 'tablet', icon: Tablet, name: 'Tablet' },
              { device: 'mobile', icon: Smartphone, name: 'Mobile' }
            ].map(device => (
              <button
                key={device.device}
                className="flex flex-col items-center space-y-2 p-4 bg-duolingo-gray-50 rounded-xl hover:bg-duolingo-gray-100 transition-colors"
              >
                <device.icon className="h-6 w-6 text-duolingo-gray-600" />
                <span className="text-sm font-medium text-duolingo-gray-800">{device.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Advanced Options */}
      <div>
        <h3 className="text-lg font-bold text-duolingo-gray-800 mb-4 flex items-center">
          <Sliders className="h-5 w-5 mr-2 text-duolingo-red" />
          Advanced Options
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-duolingo-gray-50 rounded-xl">
            <div>
              <p className="font-medium text-duolingo-gray-800">Show Advanced Metrics</p>
              <p className="text-sm text-duolingo-gray-600">Display technical trading metrics</p>
            </div>
            <button
              onClick={() => handleCustomizationChange('tradingInterface', { showAdvancedMetrics: !customizations?.tradingInterface.showAdvancedMetrics })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                customizations?.tradingInterface.showAdvancedMetrics ? 'bg-duolingo-green' : 'bg-duolingo-gray-300'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                customizations?.tradingInterface.showAdvancedMetrics ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-duolingo-gray-50 rounded-xl">
            <div>
              <p className="font-medium text-duolingo-gray-800">Auto Refresh Dashboard</p>
              <p className="text-sm text-duolingo-gray-600">Automatically update data</p>
            </div>
            <button
              onClick={() => handleCustomizationChange('dashboard', { autoRefresh: !customizations?.dashboard.autoRefresh })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                customizations?.dashboard.autoRefresh ? 'bg-duolingo-green' : 'bg-duolingo-gray-300'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                customizations?.dashboard.autoRefresh ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          {customizations?.dashboard.autoRefresh && (
            <div>
              <label className="block text-sm font-medium text-duolingo-gray-700 mb-2">
                Refresh Interval: {customizations?.dashboard.refreshInterval}s
              </label>
              <input
                type="range"
                min="5"
                max="300"
                value={customizations?.dashboard.refreshInterval || 30}
                onChange={(e) => handleCustomizationChange('dashboard', { refreshInterval: parseInt(e.target.value) })}
                className="w-full h-2 bg-duolingo-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-duolingo-gray-500 mt-1">
                <span>5s</span>
                <span>5min</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'appearance', name: 'Appearance', icon: Palette, component: renderAppearanceTab },
    { id: 'layout', name: 'Layout', icon: Layout, component: renderLayoutTab },
    { id: 'ai', name: 'AI Settings', icon: Brain, component: renderAITab },
    { id: 'trading', name: 'Trading', icon: TrendingUp, component: renderTradingTab },
    { id: 'notifications', name: 'Notifications', icon: Bell, component: renderNotificationsTab },
    { id: 'advanced', name: 'Advanced', icon: Settings, component: renderAdvancedTab }
  ];

  if (!isOpen) return null;

  return (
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
        className="bg-white rounded-3xl w-full max-w-6xl h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-duolingo-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-duolingo-purple to-duolingo-blue p-3 rounded-xl">
              <Settings className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-duolingo-gray-800">Advanced Customization</h2>
              <p className="text-duolingo-gray-600">Personalize your experience</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            {hasChanges && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={saveCustomizations}
                className="bg-gradient-to-r from-duolingo-green to-duolingo-green-dark text-white px-6 py-3 rounded-xl font-bold shadow-duolingo hover:shadow-duolingo-hover transition-all flex items-center space-x-2"
              >
                <Save className="h-5 w-5" />
                <span>Save Changes</span>
              </motion.button>
            )}
            
            <button
              onClick={onClose}
              className="p-2 text-duolingo-gray-500 hover:text-duolingo-gray-700 rounded-xl hover:bg-duolingo-gray-100 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 bg-duolingo-gray-50 border-r border-duolingo-gray-200 p-4">
            <div className="space-y-2">
              {tabs.map(tab => (
                <motion.button
                  key={tab.id}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-xl font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-white text-duolingo-purple shadow-sm border-2 border-duolingo-purple/20'
                      : 'text-duolingo-gray-600 hover:bg-white hover:text-duolingo-gray-800'
                  }`}
                >
                  <tab.icon className="h-5 w-5" />
                  <span>{tab.name}</span>
                </motion.button>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="mt-8 space-y-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={resetToDefaults}
                className="w-full flex items-center space-x-2 p-3 bg-duolingo-orange text-white rounded-xl font-medium hover:bg-duolingo-orange-dark transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset to Defaults</span>
              </motion.button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {tabs.find(tab => tab.id === activeTab)?.component()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Color Picker Modal */}
        <AnimatePresence>
          {showColorPicker && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center"
              onClick={() => setShowColorPicker(false)}
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                className="bg-white rounded-2xl p-6 max-w-md w-full mx-4"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-xl font-bold text-duolingo-gray-800 mb-4">
                  Choose {selectedColorProperty} Color
                </h3>
                
                <div className="grid grid-cols-6 gap-3 mb-6">
                  {[
                    '#58cc02', '#1cb0f6', '#ce82ff', '#ff9600', '#ff4b4b', '#ffc800',
                    '#22c55e', '#3b82f6', '#8b5cf6', '#f97316', '#ef4444', '#eab308',
                    '#10b981', '#0ea5e9', '#a855f7', '#f59e0b', '#dc2626', '#d97706'
                  ].map(color => (
                    <button
                      key={color}
                      onClick={() => {
                        handleColorChange(selectedColorProperty, color);
                        setShowColorPicker(false);
                      }}
                      className="w-12 h-12 rounded-xl border-2 border-duolingo-gray-300 hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowColorPicker(false)}
                    className="flex-1 bg-duolingo-gray-200 text-duolingo-gray-700 py-3 rounded-xl font-medium"
                  >
                    Cancel
                  </button>
                  <input
                    type="color"
                    value={customizations?.colorScheme[selectedColorProperty] || '#58cc02'}
                    onChange={(e) => handleColorChange(selectedColorProperty, e.target.value)}
                    className="flex-1 h-12 rounded-xl border-2 border-duolingo-gray-200"
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

export default AdvancedCustomizationPanel;