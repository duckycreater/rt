import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, BarChart3, Activity, DollarSign, Target,
  Zap, Star, Crown, Shield, AlertTriangle, CheckCircle, Maximize2,
  Settings, RefreshCw, Bell, Volume2, Filter, Search, Calendar,
  Eye, Lock, Play, Pause, Globe, Wifi, Database, Cpu, Monitor
} from 'lucide-react';
import { User } from '../types';

interface CryptoAsset {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  volume24h: number;
  marketCap: number;
  rank: number;
  high24h: number;
  low24h: number;
  ath: number;
  atl: number;
  supply: number;
  maxSupply: number;
  dominance: number;
  lastUpdate: Date;
}

interface TradingPair {
  symbol: string;
  baseAsset: string;
  quoteAsset: string;
  price: number;
  change24h: number;
  volume24h: number;
  high24h: number;
  low24h: number;
  count: number;
}

interface OrderBookLevel {
  price: number;
  quantity: number;
  total: number;
}

interface Trade {
  id: string;
  price: number;
  quantity: number;
  time: Date;
  isBuyerMaker: boolean;
}

interface BinanceStyleTradingDashboardProps {
  user: User;
  onUserUpdate: (user: User) => void;
  isDemo?: boolean;
}

const BinanceStyleTradingDashboard: React.FC<BinanceStyleTradingDashboardProps> = ({ 
  user, 
  onUserUpdate,
  isDemo = true 
}) => {
  const [selectedPair, setSelectedPair] = useState<TradingPair | null>(null);
  const [cryptoAssets, setCryptoAssets] = useState<CryptoAsset[]>([]);
  const [tradingPairs, setTradingPairs] = useState<TradingPair[]>([]);
  const [orderBook, setOrderBook] = useState<{ bids: OrderBookLevel[]; asks: OrderBookLevel[] }>({ bids: [], asks: [] });
  const [recentTrades, setRecentTrades] = useState<Trade[]>([]);
  const [portfolio, setPortfolio] = useState({
    totalBalance: 10000,
    availableBalance: 8500,
    totalPnL: 1500,
    totalPnLPercent: 17.65,
    dayPnL: 234.56,
    dayPnLPercent: 2.89
  });
  const [activeTab, setActiveTab] = useState<'spot' | 'futures' | 'options' | 'earn'>('spot');
  const [chartInterval, setChartInterval] = useState<'1m' | '5m' | '15m' | '1h' | '4h' | '1d'>('15m');
  const [showAdvancedTools, setShowAdvancedTools] = useState(false);
  const [marketSentiment, setMarketSentiment] = useState<'extreme_fear' | 'fear' | 'neutral' | 'greed' | 'extreme_greed'>('greed');

  const chartCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    initializeMarketData();
    startRealTimeUpdates();
  }, []);

  const initializeMarketData = () => {
    // Generate crypto assets data
    const assets: CryptoAsset[] = [
      {
        id: 'bitcoin',
        symbol: 'BTC',
        name: 'Bitcoin',
        price: 43250.67,
        change24h: 1234.56,
        changePercent24h: 2.94,
        volume24h: 28500000000,
        marketCap: 847000000000,
        rank: 1,
        high24h: 44100.23,
        low24h: 42800.45,
        ath: 69045.22,
        atl: 67.81,
        supply: 19600000,
        maxSupply: 21000000,
        dominance: 52.3,
        lastUpdate: new Date()
      },
      {
        id: 'ethereum',
        symbol: 'ETH',
        name: 'Ethereum',
        price: 2567.89,
        change24h: -45.67,
        changePercent24h: -1.75,
        volume24h: 15200000000,
        marketCap: 308000000000,
        rank: 2,
        high24h: 2634.12,
        low24h: 2543.78,
        ath: 4878.26,
        atl: 0.43,
        supply: 120000000,
        maxSupply: 0,
        dominance: 19.1,
        lastUpdate: new Date()
      },
      // Add more assets...
    ];

    setCryptoAssets(assets);

    // Generate trading pairs
    const pairs: TradingPair[] = [
      {
        symbol: 'BTCUSDT',
        baseAsset: 'BTC',
        quoteAsset: 'USDT',
        price: 43250.67,
        change24h: 2.94,
        volume24h: 28500000000,
        high24h: 44100.23,
        low24h: 42800.45,
        count: 156789
      },
      {
        symbol: 'ETHUSDT',
        baseAsset: 'ETH',
        quoteAsset: 'USDT',
        price: 2567.89,
        change24h: -1.75,
        volume24h: 15200000000,
        high24h: 2634.12,
        low24h: 2543.78,
        count: 98765
      }
    ];

    setTradingPairs(pairs);
    setSelectedPair(pairs[0]);

    // Generate order book
    generateOrderBook(43250.67);
    generateRecentTrades();
  };

  const generateOrderBook = (currentPrice: number) => {
    const bids: OrderBookLevel[] = [];
    const asks: OrderBookLevel[] = [];
    
    let totalBids = 0;
    let totalAsks = 0;

    // Generate bids (buy orders)
    for (let i = 0; i < 20; i++) {
      const price = currentPrice - (i + 1) * (currentPrice * 0.0001);
      const quantity = Math.random() * 5 + 0.1;
      totalBids += quantity;
      bids.push({ price, quantity, total: totalBids });
    }

    // Generate asks (sell orders)
    for (let i = 0; i < 20; i++) {
      const price = currentPrice + (i + 1) * (currentPrice * 0.0001);
      const quantity = Math.random() * 5 + 0.1;
      totalAsks += quantity;
      asks.push({ price, quantity, total: totalAsks });
    }

    setOrderBook({ bids: bids.reverse(), asks });
  };

  const generateRecentTrades = () => {
    const trades: Trade[] = [];
    const basePrice = 43250.67;
    
    for (let i = 0; i < 50; i++) {
      const time = new Date(Date.now() - i * 1000 * Math.random() * 60);
      trades.push({
        id: `trade_${i}`,
        price: basePrice * (1 + (Math.random() - 0.5) * 0.001),
        quantity: Math.random() * 2 + 0.01,
        time,
        isBuyerMaker: Math.random() > 0.5
      });
    }
    
    setRecentTrades(trades.sort((a, b) => b.time.getTime() - a.time.getTime()));
  };

  const startRealTimeUpdates = () => {
    const interval = setInterval(() => {
      // Update crypto prices
      setCryptoAssets(prev => prev.map(asset => ({
        ...asset,
        price: asset.price * (1 + (Math.random() - 0.5) * 0.002),
        change24h: asset.change24h + (Math.random() - 0.5) * 50,
        changePercent24h: asset.changePercent24h + (Math.random() - 0.5) * 0.5,
        volume24h: asset.volume24h * (1 + (Math.random() - 0.5) * 0.01),
        lastUpdate: new Date()
      })));

      // Update trading pairs
      setTradingPairs(prev => prev.map(pair => ({
        ...pair,
        price: pair.price * (1 + (Math.random() - 0.5) * 0.002),
        change24h: pair.change24h + (Math.random() - 0.5) * 0.5,
        volume24h: pair.volume24h * (1 + (Math.random() - 0.5) * 0.01)
      })));

      // Add new trade
      if (selectedPair) {
        const newTrade: Trade = {
          id: `trade_${Date.now()}`,
          price: selectedPair.price * (1 + (Math.random() - 0.5) * 0.001),
          quantity: Math.random() * 2 + 0.01,
          time: new Date(),
          isBuyerMaker: Math.random() > 0.5
        };
        
        setRecentTrades(prev => [newTrade, ...prev.slice(0, 49)]);
      }
    }, 1000);

    return () => clearInterval(interval);
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'extreme_fear': return 'text-red-500 bg-red-500/20';
      case 'fear': return 'text-orange-500 bg-orange-500/20';
      case 'neutral': return 'text-yellow-500 bg-yellow-500/20';
      case 'greed': return 'text-green-500 bg-green-500/20';
      case 'extreme_greed': return 'text-emerald-500 bg-emerald-500/20';
      default: return 'text-gray-500 bg-gray-500/20';
    }
  };

  const getSentimentIndex = () => {
    const sentiments = ['extreme_fear', 'fear', 'neutral', 'greed', 'extreme_greed'];
    return sentiments.indexOf(marketSentiment) * 25;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {/* Top Navigation - Binance Style */}
      <div className="bg-slate-800 border-b border-slate-700">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 p-2 rounded-lg">
                <TrendingUp className="h-6 w-6 text-black" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">SharkTank Exchange</h1>
                <div className="text-xs text-gray-400">Professional Trading Platform</div>
              </div>
              {isDemo && (
                <span className="bg-yellow-500 text-black px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                  DEMO MODE
                </span>
              )}
            </div>

            {/* Market Stats */}
            <div className="hidden lg:flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <Globe className="h-4 w-4 text-blue-400" />
                <span className="text-gray-300">Market Cap:</span>
                <span className="text-white font-bold">$1.67T</span>
                <span className="text-green-400">+2.34%</span>
              </div>
              <div className="flex items-center space-x-2">
                <Activity className="h-4 w-4 text-purple-400" />
                <span className="text-gray-300">24h Vol:</span>
                <span className="text-white font-bold">$89.5B</span>
              </div>
              <div className="flex items-center space-x-2">
                <Target className="h-4 w-4 text-orange-400" />
                <span className="text-gray-300">BTC Dom:</span>
                <span className="text-white font-bold">52.3%</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Fear & Greed Index */}
            <div className="hidden md:flex items-center space-x-3 bg-slate-700 rounded-lg p-3">
              <div className="text-center">
                <div className={`text-lg font-bold ${getSentimentColor(marketSentiment).split(' ')[0]}`}>
                  {getSentimentIndex()}
                </div>
                <div className="text-xs text-gray-400">Fear & Greed</div>
              </div>
              <div className="w-16 h-2 bg-slate-600 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full ${getSentimentColor(marketSentiment).split(' ')[1]}`}
                  style={{ width: `${getSentimentIndex()}%` }}
                  animate={{ width: `${getSentimentIndex()}%` }}
                />
              </div>
            </div>

            {/* Portfolio Balance */}
            <div className="bg-slate-700 rounded-lg p-3">
              <div className="text-right">
                <div className="text-lg font-bold text-white">
                  ${portfolio.totalBalance.toLocaleString()}
                </div>
                <div className={`text-sm ${
                  portfolio.totalPnLPercent >= 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {portfolio.totalPnLPercent >= 0 ? '+' : ''}{portfolio.totalPnLPercent.toFixed(2)}%
                </div>
              </div>
            </div>

            {/* Settings */}
            <button className="p-2 text-gray-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors">
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Trading Tabs */}
        <div className="flex items-center space-x-1 px-4 pb-2">
          {[
            { id: 'spot', label: 'Spot', icon: <TrendingUp className="h-4 w-4" /> },
            { id: 'futures', label: 'Futures', icon: <BarChart3 className="h-4 w-4" /> },
            { id: 'options', label: 'Options', icon: <Target className="h-4 w-4" /> },
            { id: 'earn', label: 'Earn', icon: <Star className="h-4 w-4" /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-yellow-500 text-black'
                  : 'text-gray-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex h-[calc(100vh-140px)]">
        {/* Left Panel - Market Data */}
        <div className="w-80 bg-slate-800 border-r border-slate-700 flex flex-col">
          {/* Search */}
          <div className="p-4 border-b border-slate-700">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search pairs..."
                className="w-full bg-slate-700 text-white pl-10 pr-4 py-2 rounded-lg border border-slate-600 focus:border-yellow-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Market Overview */}
          <div className="p-4 border-b border-slate-700">
            <h3 className="text-sm font-bold text-gray-300 mb-3">MARKET OVERVIEW</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-700 rounded-lg p-3 text-center">
                <div className="text-green-400 font-bold">+2.34%</div>
                <div className="text-xs text-gray-400">Market</div>
              </div>
              <div className="bg-slate-700 rounded-lg p-3 text-center">
                <div className="text-blue-400 font-bold">$89.5B</div>
                <div className="text-xs text-gray-400">Volume</div>
              </div>
            </div>
          </div>

          {/* Top Cryptocurrencies */}
          <div className="flex-1 overflow-y-auto">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-gray-300">TOP CRYPTOCURRENCIES</h3>
                <button className="text-yellow-400 hover:text-yellow-300">
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
              
              <div className="space-y-2">
                {cryptoAssets.map(asset => (
                  <motion.div
                    key={asset.id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-slate-700 rounded-lg p-3 cursor-pointer hover:bg-slate-600 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center text-black font-bold text-sm">
                          {asset.symbol.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-white">{asset.symbol}</div>
                          <div className="text-xs text-gray-400">#{asset.rank}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-white">${asset.price.toLocaleString()}</div>
                        <div className={`text-sm ${
                          asset.changePercent24h >= 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {asset.changePercent24h >= 0 ? '+' : ''}{asset.changePercent24h.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Center Panel - Chart & Trading */}
        <div className="flex-1 flex flex-col">
          {/* Pair Header */}
          {selectedPair && (
            <div className="bg-slate-800 border-b border-slate-700 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  <div>
                    <h2 className="text-2xl font-bold text-white">{selectedPair.symbol}</h2>
                    <div className="text-sm text-gray-400">
                      {selectedPair.baseAsset}/{selectedPair.quoteAsset}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-6 text-sm">
                    <div>
                      <div className="text-gray-400">Price</div>
                      <div className="text-2xl font-bold text-white">
                        ${selectedPair.price.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-400">24h Change</div>
                      <div className={`text-lg font-bold ${
                        selectedPair.change24h >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {selectedPair.change24h >= 0 ? '+' : ''}{selectedPair.change24h.toFixed(2)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-400">24h High</div>
                      <div className="text-lg font-bold text-white">
                        ${selectedPair.high24h.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-400">24h Volume</div>
                      <div className="text-lg font-bold text-white">
                        ${(selectedPair.volume24h / 1000000).toFixed(1)}M
                      </div>
                    </div>
                  </div>
                </div>

                {/* Chart Controls */}
                <div className="flex items-center space-x-3">
                  <div className="flex bg-slate-700 rounded-lg p-1">
                    {['1m', '5m', '15m', '1h', '4h', '1d'].map(interval => (
                      <button
                        key={interval}
                        onClick={() => setChartInterval(interval as any)}
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          chartInterval === interval
                            ? 'bg-yellow-500 text-black'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        {interval}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setShowAdvancedTools(!showAdvancedTools)}
                    className={`p-2 rounded-lg transition-colors ${
                      showAdvancedTools ? 'bg-purple-500 text-white' : 'bg-slate-700 text-gray-400'
                    }`}
                  >
                    <BarChart3 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Chart Area */}
          <div className="flex-1 bg-slate-800">
            <canvas
              ref={chartCanvasRef}
              className="w-full h-full"
              style={{ display: 'block' }}
            />
          </div>

          {/* Trading Panel */}
          <div className="bg-slate-800 border-t border-slate-700 p-4">
            <div className="grid grid-cols-2 gap-6">
              {/* Buy Panel */}
              <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20">
                <h4 className="text-green-400 font-bold mb-3">BUY {selectedPair?.baseAsset}</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Price (USDT)</label>
                    <input
                      type="number"
                      placeholder={selectedPair?.price.toFixed(2)}
                      className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600 focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Amount ({selectedPair?.baseAsset})</label>
                    <input
                      type="number"
                      placeholder="0.00"
                      className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600 focus:border-green-500"
                    />
                  </div>
                  <div className="flex space-x-2">
                    {['25%', '50%', '75%', '100%'].map(percent => (
                      <button
                        key={percent}
                        className="flex-1 bg-slate-700 text-gray-300 py-1 rounded text-xs hover:bg-slate-600 transition-colors"
                      >
                        {percent}
                      </button>
                    ))}
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-green-500 text-white py-3 rounded-lg font-bold hover:bg-green-400 transition-colors"
                  >
                    Buy {selectedPair?.baseAsset}
                  </motion.button>
                </div>
              </div>

              {/* Sell Panel */}
              <div className="bg-red-500/10 rounded-lg p-4 border border-red-500/20">
                <h4 className="text-red-400 font-bold mb-3">SELL {selectedPair?.baseAsset}</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Price (USDT)</label>
                    <input
                      type="number"
                      placeholder={selectedPair?.price.toFixed(2)}
                      className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600 focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Amount ({selectedPair?.baseAsset})</label>
                    <input
                      type="number"
                      placeholder="0.00"
                      className="w-full bg-slate-700 text-white p-2 rounded border border-slate-600 focus:border-red-500"
                    />
                  </div>
                  <div className="flex space-x-2">
                    {['25%', '50%', '75%', '100%'].map(percent => (
                      <button
                        key={percent}
                        className="flex-1 bg-slate-700 text-gray-300 py-1 rounded text-xs hover:bg-slate-600 transition-colors"
                      >
                        {percent}
                      </button>
                    ))}
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-red-500 text-white py-3 rounded-lg font-bold hover:bg-red-400 transition-colors"
                  >
                    Sell {selectedPair?.baseAsset}
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Order Book & Trades */}
        <div className="w-80 bg-slate-800 border-l border-slate-700 flex flex-col">
          {/* Order Book */}
          <div className="flex-1 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-300">ORDER BOOK</h3>
              <div className="flex items-center space-x-2">
                <button className="text-xs text-gray-400 hover:text-white">0.01</button>
                <button className="text-xs text-gray-400 hover:text-white">0.1</button>
                <button className="text-xs text-yellow-400">1</button>
              </div>
            </div>

            <div className="space-y-1">
              {/* Header */}
              <div className="grid grid-cols-3 gap-2 text-xs text-gray-400 pb-2">
                <div>Price (USDT)</div>
                <div className="text-right">Amount ({selectedPair?.baseAsset})</div>
                <div className="text-right">Total</div>
              </div>

              {/* Asks */}
              <div className="space-y-0.5">
                {orderBook.asks.slice(0, 10).reverse().map((ask, index) => (
                  <div key={index} className="grid grid-cols-3 gap-2 text-xs hover:bg-red-500/10 p-1 rounded">
                    <div className="text-red-400 font-mono">{ask.price.toFixed(2)}</div>
                    <div className="text-right text-white font-mono">{ask.quantity.toFixed(4)}</div>
                    <div className="text-right text-gray-400 font-mono">{ask.total.toFixed(4)}</div>
                  </div>
                ))}
              </div>

              {/* Spread */}
              <div className="bg-slate-700 rounded p-2 my-2">
                <div className="text-center">
                  <div className="text-white font-bold">${selectedPair?.price.toFixed(2)}</div>
                  <div className="text-xs text-gray-400">
                    Spread: ${((orderBook.asks[0]?.price || 0) - (orderBook.bids[0]?.price || 0)).toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Bids */}
              <div className="space-y-0.5">
                {orderBook.bids.slice(0, 10).map((bid, index) => (
                  <div key={index} className="grid grid-cols-3 gap-2 text-xs hover:bg-green-500/10 p-1 rounded">
                    <div className="text-green-400 font-mono">{bid.price.toFixed(2)}</div>
                    <div className="text-right text-white font-mono">{bid.quantity.toFixed(4)}</div>
                    <div className="text-right text-gray-400 font-mono">{bid.total.toFixed(4)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Trades */}
          <div className="border-t border-slate-700 p-4">
            <h3 className="text-sm font-bold text-gray-300 mb-3">RECENT TRADES</h3>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              <div className="grid grid-cols-3 gap-2 text-xs text-gray-400 pb-2">
                <div>Price</div>
                <div className="text-right">Amount</div>
                <div className="text-right">Time</div>
              </div>
              {recentTrades.slice(0, 20).map(trade => (
                <div key={trade.id} className="grid grid-cols-3 gap-2 text-xs">
                  <div className={`font-mono ${
                    trade.isBuyerMaker ? 'text-red-400' : 'text-green-400'
                  }`}>
                    {trade.price.toFixed(2)}
                  </div>
                  <div className="text-right text-white font-mono">
                    {trade.quantity.toFixed(4)}
                  </div>
                  <div className="text-right text-gray-400">
                    {trade.time.toLocaleTimeString().slice(0, 5)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Plan Selector Modal */}
      <AnimatePresence>
        {false && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm"
            onClick={() => {}}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-800 rounded-3xl p-8 max-w-4xl w-full mx-4 border border-slate-600"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-4">Chọn Gói Trial Premium</h2>
                <p className="text-gray-300">Trải nghiệm sức mạnh của platform trading chuyên nghiệp</p>
              </div>

              <div className="text-center text-white">
                <p>Trial plans coming soon...</p>
              </div>

              <div className="flex justify-center space-x-4 mt-8">
                <button
                  onClick={() => {}}
                  className="px-6 py-3 bg-slate-600 text-white rounded-xl font-medium hover:bg-slate-500 transition-colors"
                >
                  Hủy
                </button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {}}
                  className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-black rounded-xl font-bold hover:shadow-lg transition-all flex items-center space-x-2"
                >
                  <Rocket className="h-5 w-5" />
                  <span>Bắt Đầu Trial</span>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BinanceStyleTradingDashboard;