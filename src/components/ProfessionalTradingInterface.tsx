import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, BarChart3, Activity, DollarSign,
  Target, Zap, Star, Crown, Shield, AlertTriangle, CheckCircle,
  Maximize2, Minimize2, Settings, RefreshCw, Bell, BellOff,
  Eye, EyeOff, Lock, Unlock, Play, Pause, Volume2, VolumeX,
  Filter, Search, Calendar, Clock, Globe, Wifi, WifiOff,
  X as CloseIcon, Plus, Minus, Trash2
} from 'lucide-react';
import { User } from '../types';

// Expanded stock list for more realism
const initialStocks = [
  { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology' },
  { symbol: 'MSFT', name: 'Microsoft Corporation', sector: 'Technology' },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer Cyclical' },
  { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Consumer Cyclical' },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', sector: 'Technology' },
  { symbol: 'META', name: 'Meta Platforms Inc.', sector: 'Communication Services' },
  { symbol: 'BRK.B', name: 'Berkshire Hathaway Inc.', sector: 'Financial Services' },
  { symbol: 'V', name: 'Visa Inc.', sector: 'Financial Services' },
  { symbol: 'JPM', name: 'JPMorgan Chase & Co.', sector: 'Financial Services' },
  { symbol: 'UNH', name: 'UnitedHealth Group Incorporated', sector: 'Healthcare' },
  { symbol: 'LLY', name: 'Eli Lilly and Company', sector: 'Healthcare' },
  { symbol: 'XOM', name: 'Exxon Mobil Corporation', sector: 'Energy' },
  { symbol: 'CVX', name: 'Chevron Corporation', sector: 'Energy' },
  { symbol: 'KO', name: 'The Coca-Cola Company', sector: 'Consumer Defensive' },
  { symbol: 'PG', name: 'Procter & Gamble Company', sector: 'Consumer Defensive' },
];

interface TradingStock {
  id: string;
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  beta: number;
  pe: number;
  dividend: number;
  high52w: number;
  low52w: number;
  avgVolume: number;
  bid: number;
  ask: number;
  spread: number;
  lastTrade: Date;
  priceHistory: PricePoint[];
  orderBook: OrderBookEntry[];
  news: NewsItem[];
  technicalIndicators: TechnicalIndicators;
}

interface PricePoint {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface OrderBookEntry {
  price: number;
  quantity: number;
  side: 'buy' | 'sell';
  timestamp: Date;
}

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  impact: 'high' | 'medium' | 'low';
  timestamp: Date;
  source: string;
}

interface TechnicalIndicators {
  rsi: number;
  macd: { value: number; signal: number; histogram: number };
  sma20: number;
  sma50: number;
  sma200: number;
  bollinger: { upper: number; middle: number; lower: number };
  stochastic: { k: number; d: number };
  williams: number;
  atr: number;
  adx: number;
}

interface Portfolio {
  totalValue: number;
  totalCost: number;
  totalGain: number;
  totalGainPercent: number;
  dayGain: number;
  dayGainPercent: number;
  holdings: Holding[];
  cash: number;
  buyingPower: number;
  marginUsed: number;
  marginAvailable: number;
}

interface Holding {
  stockId: string;
  symbol: string;
  shares: number;
  avgCost: number;
  currentPrice: number;
  marketValue: number;
  unrealizedGain: number;
  unrealizedGainPercent: number;
  dayGain: number;
  dayGainPercent: number;
  weight: number;
}

interface Order {
  id: string;
  symbol: string;
  side: 'buy' | 'sell';
  type: 'market' | 'limit' | 'stop' | 'stop_limit';
  quantity: number;
  price?: number;
  stopPrice?: number;
  status: 'pending' | 'filled' | 'cancelled' | 'rejected';
  timestamp: Date;
  fillPrice?: number;
  fillQuantity?: number;
}

interface ProfessionalTradingInterfaceProps {
  user: User;
  onUserUpdate: (user: User) => void;
  isDemo?: boolean;
}

const ProfessionalTradingInterface: React.FC<ProfessionalTradingInterfaceProps> = ({ 
  user, 
  onUserUpdate,
  isDemo = true 
}) => {
  const [selectedStock, setSelectedStock] = useState<TradingStock | null>(null);
  const [portfolio, setPortfolio] = useState<Portfolio>({
    totalValue: 100000,
    totalCost: 95000,
    totalGain: 5000,
    totalGainPercent: 5.26,
    dayGain: 1250,
    dayGainPercent: 1.27,
    holdings: [],
    cash: 25000,
    buyingPower: 50000,
    marginUsed: 0,
    marginAvailable: 25000
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>(initialStocks.slice(0, 5).map(s => s.symbol)));
  const [marketData, setMarketData] = useState<TradingStock[]>([]);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderForm, setOrderForm] = useState({
    symbol: '',
    side: 'buy' as 'buy' | 'sell',
    type: 'market' as 'market' | 'limit' | 'stop' | 'stop_limit',
    quantity: 0,
    price: 0,
    stopPrice: 0
  });
  const [activeTab, setActiveTab] = useState<'portfolio' | 'watchlist' | 'orders' | 'news' | 'research'>('portfolio');
  const [chartTimeframe, setChartTimeframe] = useState<'1D' | '1W' | '1M' | '3M' | '1Y'>('1D');
  const [isRealTime, setIsRealTime] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [advancedMode, setAdvancedMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredStocks, setFilteredStocks] = useState<TradingStock[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [marketStatus, setMarketStatus] = useState<'open' | 'closed' | 'premarket' | 'afterhours'>('open');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const chartCanvasRef = useRef<HTMLCanvasElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize market data
  useEffect(() => {
    generateMarketData();
    if (isRealTime) {
      startRealTimeUpdates();
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRealTime]);

  // Filter stocks for search
  useEffect(() => {
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      setFilteredStocks(marketData.filter(stock => 
        stock.symbol.toLowerCase().includes(lowerQuery) || 
        stock.name.toLowerCase().includes(lowerQuery)
      ));
    } else {
      setFilteredStocks([]);
    }
  }, [searchQuery, marketData]);

  // Update portfolio values on market data change
  useEffect(() => {
    if (portfolio.holdings.length > 0 && marketData.length > 0) {
      updatePortfolioValues();
    }
  }, [marketData]);

  const generateMarketData = () => {
    const stocks: TradingStock[] = initialStocks.map(base => {
      const price = Math.random() * 500 + 50; // Realistic price range
      return {
        id: base.symbol,
        symbol: base.symbol,
        name: base.name,
        sector: base.sector,
        price,
        change: (Math.random() - 0.5) * 10,
        changePercent: (Math.random() - 0.5) * 5,
        volume: Math.floor(Math.random() * 100000000) + 1000000,
        marketCap: Math.floor(price * (Math.random() * 1000000000 + 100000000)),
        beta: Math.random() * 2 + 0.5,
        pe: Math.random() * 50 + 10,
        dividend: Math.random() * 5,
        high52w: price * (1.1 + Math.random() * 0.2),
        low52w: price * (0.8 - Math.random() * 0.2),
        avgVolume: Math.floor(Math.random() * 100000000) + 1000000,
        bid: price - Math.random() * 0.1,
        ask: price + Math.random() * 0.1,
        spread: Math.random() * 0.05,
        lastTrade: new Date(),
        priceHistory: generatePriceHistory(price, 365), // 1 year history
        orderBook: generateOrderBook(price),
        news: generateNews(base.symbol),
        technicalIndicators: generateTechnicalIndicators(price)
      };
    });

    setMarketData(stocks);
    if (!selectedStock && stocks.length > 0) {
      setSelectedStock(stocks[0]);
    }
  };

  const generatePriceHistory = (currentPrice: number, days: number): PricePoint[] => {
    const history: PricePoint[] = [];
    let price = currentPrice * (0.7 + Math.random() * 0.3); // Start at varied point
    
    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      const trend = Math.sin(i / 30) * 0.005; // Add some trend
      const volatility = 0.015 + Math.abs(trend); // Varying volatility
      const change = trend + (Math.random() - 0.5) * volatility * price;
      const open = price;
      const close = price + change;
      const high = Math.max(open, close) + Math.random() * 0.01 * price;
      const low = Math.min(open, close) - Math.random() * 0.01 * price;
      const volume = Math.floor(1000000 + Math.random() * 10000000 * (1 + Math.abs(change / price)));
      
      history.push({
        timestamp: date,
        open: open.toFixed(2),
        high: high.toFixed(2),
        low: low.toFixed(2),
        close: close.toFixed(2),
        volume
      });
      
      price = close;
    }
    
    return history;
  };

  const generateOrderBook = (price: number): OrderBookEntry[] => {
    const orderBook: OrderBookEntry[] = [];
    const depth = 20; // Deeper order book
    
    // Generate buy orders (bids)
    for (let i = 0; i < depth; i++) {
      const level = (i + 1) * (Math.random() * 0.05 + 0.01);
      orderBook.push({
        price: (price - level).toFixed(2),
        quantity: Math.floor(100 + Math.pow(depth - i, 2) * 10 + Math.random() * 500),
        side: 'buy',
        timestamp: new Date(Date.now() - Math.random() * 3600000)
      });
    }
    
    // Generate sell orders (asks)
    for (let i = 0; i < depth; i++) {
      const level = (i + 1) * (Math.random() * 0.05 + 0.01);
      orderBook.push({
        price: (price + level).toFixed(2),
        quantity: Math.floor(100 + Math.pow(depth - i, 2) * 10 + Math.random() * 500),
        side: 'sell',
        timestamp: new Date(Date.now() - Math.random() * 3600000)
      });
    }
    
    return orderBook.sort((a, b) => b.price - a.price);
  };

  const generateNews = (symbol: string): NewsItem[] => {
    const sentiments = ['positive', 'negative', 'neutral'] as const;
    const impacts = ['high', 'medium', 'low'] as const;
    const sources = ['Reuters', 'Bloomberg', 'MarketWatch', 'CNBC', 'WSJ', 'Financial Times'];
    const templates = [
      `${symbol} Beats Earnings Expectations by 15%`,
      `Analysts Raise Price Target for ${symbol} Amid Strong Growth`,
      `${symbol} Announces Strategic Acquisition`,
      `Market Volatility Impacts ${symbol} Shares`,
      `${symbol} Faces Supply Chain Challenges`,
      `Regulatory Approval Boosts ${symbol} Outlook`,
      `${symbol} Launches Innovative Product Line`,
      `Insider Buying Activity in ${symbol}`,
    ];

    return Array.from({ length: 10 }, (_, index) => ({
      id: `${symbol}_${index}`,
      title: templates[Math.floor(Math.random() * templates.length)],
      summary: `Detailed analysis and market implications for ${symbol}. This news could affect trading volume and price movement.`,
      sentiment: sentiments[Math.floor(Math.random() * sentiments.length)],
      impact: impacts[Math.floor(Math.random() * impacts.length)],
      timestamp: new Date(Date.now() - Math.random() * 7 * 86400000), // Up to 1 week old
      source: sources[Math.floor(Math.random() * sources.length)]
    })).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  };

  const generateTechnicalIndicators = (price: number): TechnicalIndicators => {
    const rsi = 30 + Math.random() * 40; // More varied RSI
    return {
      rsi,
      macd: {
        value: (Math.random() - 0.5) * 4,
        signal: (Math.random() - 0.5) * 3,
        histogram: (Math.random() - 0.5) * 1
      },
      sma20: price * (0.98 + Math.random() * 0.04),
      sma50: price * (0.95 + Math.random() * 0.1),
      sma200: price * (0.85 + Math.random() * 0.3),
      bollinger: {
        upper: price * (1.015 + Math.random() * 0.02),
        middle: price,
        lower: price * (0.985 - Math.random() * 0.02)
      },
      stochastic: {
        k: Math.random() * 100,
        d: Math.random() * 100
      },
      williams: -Math.random() * 100,
      atr: price * (0.01 + Math.random() * 0.03),
      adx: 10 + Math.random() * 50
    };
  };

  const startRealTimeUpdates = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    
    intervalRef.current = setInterval(() => {
      setMarketData(prev => prev.map(stock => {
        const volatility = 0.0015 * (marketStatus === 'open' ? 1 : 0.3);
        const newPrice = stock.price * (1 + (Math.random() - 0.5) * volatility);
        const priceDiff = newPrice - stock.price;
        const newChange = stock.change + priceDiff;
        const newChangePercent = (newChange / (stock.price - priceDiff)) * 100;
        
        return {
          ...stock,
          price: newPrice,
          change: newChange,
          changePercent: newChangePercent,
          volume: stock.volume + Math.floor(Math.random() * 100000 * (marketStatus === 'open' ? 1 : 0.2)),
          bid: newPrice - Math.random() * 0.05,
          ask: newPrice + Math.random() * 0.05,
          lastTrade: new Date(),
          orderBook: generateOrderBook(newPrice), // Refresh order book
          technicalIndicators: generateTechnicalIndicators(newPrice) // Update indicators
        };
      }));
      
      // Occasionally add new news
      if (Math.random() < 0.1 && selectedStock) {
        setMarketData(prev => prev.map(stock => 
          stock.symbol === selectedStock.symbol 
            ? { ...stock, news: [generateNews(stock.symbol)[0], ...stock.news.slice(0, 19)] }
            : stock
        ));
      }
    }, 1000); // Faster updates for realism
  };

  const updatePortfolioValues = () => {
    setPortfolio(prev => {
      const newHoldings = prev.holdings.map(holding => {
        const stock = marketData.find(s => s.symbol === holding.symbol);
        if (!stock) return holding;
        
        const marketValue = holding.shares * stock.price;
        const unrealizedGain = marketValue - holding.avgCost * holding.shares;
        const unrealizedGainPercent = (unrealizedGain / (holding.avgCost * holding.shares)) * 100;
        const dayGain = holding.shares * stock.change;
        const dayGainPercent = stock.changePercent;
        
        return {
          ...holding,
          currentPrice: stock.price,
          marketValue,
          unrealizedGain,
          unrealizedGainPercent,
          dayGain,
          dayGainPercent
        };
      });
      
      const totalValue = newHoldings.reduce((sum, h) => sum + h.marketValue, 0) + prev.cash;
      const totalCost = newHoldings.reduce((sum, h) => sum + h.avgCost * h.shares, 0) + prev.cash;
      const totalGain = totalValue - totalCost;
      const totalGainPercent = (totalGain / totalCost) * 100;
      const dayGain = newHoldings.reduce((sum, h) => sum + h.dayGain, 0);
      const dayGainPercent = (dayGain / (totalValue - dayGain)) * 100;
      
      const totalMarketValue = newHoldings.reduce((sum, h) => sum + h.marketValue, 0);
      const holdingsWithWeight = newHoldings.map(h => ({
        ...h,
        weight: totalMarketValue > 0 ? (h.marketValue / totalMarketValue) * 100 : 0
      }));
      
      return {
        ...prev,
        totalValue,
        totalCost,
        totalGain,
        totalGainPercent,
        dayGain,
        dayGainPercent,
        holdings: holdingsWithWeight,
        buyingPower: prev.cash + prev.marginAvailable // Simple margin calculation
      };
    });
  };

  const handlePlaceOrder = async () => {
    setErrorMessage(null);
    if (!orderForm.symbol || orderForm.quantity <= 0) {
      setErrorMessage('Invalid symbol or quantity');
      return;
    }

    const stock = marketData.find(s => s.symbol === orderForm.symbol);
    if (!stock) {
      setErrorMessage('Stock not found');
      return;
    }

    const price = orderForm.type === 'market' ? stock.price : orderForm.price;
    const totalCost = price * orderForm.quantity;

    if (orderForm.side === 'buy') {
      if (totalCost > portfolio.buyingPower) {
        setErrorMessage('Insufficient buying power');
        return;
      }
    } else {
      const holding = portfolio.holdings.find(h => h.symbol === orderForm.symbol);
      if (!holding || holding.shares < orderForm.quantity) {
        setErrorMessage('Insufficient shares to sell');
        return;
      }
    }

    const newOrder: Order = {
      id: Date.now().toString(),
      symbol: orderForm.symbol,
      side: orderForm.side,
      type: orderForm.type,
      quantity: orderForm.quantity,
      price: orderForm.type !== 'market' ? orderForm.price : undefined,
      stopPrice: orderForm.type.includes('stop') ? orderForm.stopPrice : undefined,
      status: 'pending',
      timestamp: new Date()
    };

    setOrders(prev => [newOrder, ...prev]);
    setShowOrderForm(false);

    // Simulate execution with delay and possible partial fill/rejection
    setTimeout(() => {
      const executionChance = Math.random();
      let status: Order['status'] = 'filled';
      let fillQuantity = newOrder.quantity;
      let fillPrice = stock.price + (Math.random() - 0.5) * 0.1; // Slippage

      if (executionChance < 0.05) {
        status = 'rejected';
        fillQuantity = 0;
      } else if (executionChance < 0.2) {
        status = 'filled';
        fillQuantity = Math.floor(newOrder.quantity * (0.5 + Math.random() * 0.5)); // Partial fill
      }

      setOrders(prev => prev.map(order => 
        order.id === newOrder.id 
          ? { 
              ...order, 
              status,
              fillPrice,
              fillQuantity
            }
          : order
      ));

      if (status === 'filled' && fillQuantity > 0) {
        // Update portfolio
        setPortfolio(prev => {
          let newHoldings = [...prev.holdings];
          const holdingIndex = newHoldings.findIndex(h => h.symbol === newOrder.symbol);
          const avgFillPrice = fillPrice; // For simplicity

          if (newOrder.side === 'buy') {
            let newCash = prev.cash - avgFillPrice * fillQuantity;
            if (holdingIndex >= 0) {
              const holding = newHoldings[holdingIndex];
              const newShares = holding.shares + fillQuantity;
              const newAvgCost = ((holding.avgCost * holding.shares) + (avgFillPrice * fillQuantity)) / newShares;
              newHoldings[holdingIndex] = { ...holding, shares: newShares, avgCost: newAvgCost };
            } else {
              newHoldings.push({
                stockId: newOrder.symbol,
                symbol: newOrder.symbol,
                shares: fillQuantity,
                avgCost: avgFillPrice,
                currentPrice: avgFillPrice,
                marketValue: avgFillPrice * fillQuantity,
                unrealizedGain: 0,
                unrealizedGainPercent: 0,
                dayGain: 0,
                dayGainPercent: 0,
                weight: 0
              });
            }
            return { ...prev, holdings: newHoldings, cash: newCash };
          } else { // sell
            if (holdingIndex >= 0) {
              const holding = newHoldings[holdingIndex];
              const newShares = holding.shares - fillQuantity;
              let newCash = prev.cash + avgFillPrice * fillQuantity;
              if (newShares > 0) {
                newHoldings[holdingIndex] = { ...holding, shares: newShares };
              } else {
                newHoldings = newHoldings.filter((_, idx) => idx !== holdingIndex);
              }
              return { ...prev, holdings: newHoldings, cash: newCash };
            }
          }
          return prev;
        });

        if (soundEnabled) {
          try {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
            audio.play().catch(() => {});
          } catch (error) {}
        }

        if (notifications) {
          // Simulate notification
          console.log(`Order filled: ${newOrder.side} ${fillQuantity} ${newOrder.symbol} @ ${fillPrice.toFixed(2)}`);
        }
      }
    }, 500 + Math.random() * 3000); // Variable delay
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId && order.status === 'pending'
        ? { ...order, status: 'cancelled' }
        : order
    ));
  };

  const addToWatchlist = (symbol: string) => {
    if (!watchlist.includes(symbol)) {
      setWatchlist(prev => [...prev, symbol]);
    }
  };

  const removeFromWatchlist = (symbol: string) => {
    setWatchlist(prev => prev.filter(s => s !== symbol));
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    // In real app, use document.fullscreenElement etc.
  };

  const drawAdvancedChart = useCallback(() => {
    const canvas = chartCanvasRef.current;
    if (!canvas || !selectedStock) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const width = rect.width;
    const height = rect.height;
    const padding = 60;

    // Background
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);

    // Filter data based on timeframe
    let dataLength: number;
    switch (chartTimeframe) {
      case '1D': dataLength = 1; break; // Last day, but since daily data, use last 390 min if intraday, but simulate
      case '1W': dataLength = 5; break;
      case '1M': dataLength = 20; break;
      case '3M': dataLength = 60; break;
      case '1Y': dataLength = 252; break;
      default: dataLength = 20;
    }
    const data = selectedStock.priceHistory.slice(-dataLength);
    if (data.length === 0) return;

    const prices = data.flatMap(d => [d.low, d.high]); // For min/max
    const volumes = data.map(d => d.volume);
    const minPrice = Math.min(...prices) * 0.98;
    const maxPrice = Math.max(...prices) * 1.02;
    const maxVolume = Math.max(...volumes);

    const priceHeight = height * 0.75 - padding;
    const volumeHeight = height * 0.2;
    const volumeTop = height - volumeHeight - padding / 2;

    // Draw grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    
    // Horizontal grid
    const priceSteps = 8;
    for (let i = 0; i <= priceSteps; i++) {
      const y = padding + priceHeight * (i / priceSteps);
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding / 2, y);
      ctx.stroke();
    }

    // Vertical grid
    const timeSteps = Math.min(10, data.length);
    const timeStep = Math.floor(data.length / timeSteps);
    for (let i = 0; i < data.length; i += timeStep) {
      const x = padding + (width - padding * 1.5) * (i / (data.length - 1));
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding / 2);
      ctx.stroke();

      // Time labels
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(data[i].timestamp.toLocaleDateString(), x, height - padding / 4);
    }

    // Draw price labels
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= priceSteps; i++) {
      const priceVal = maxPrice - ((maxPrice - minPrice) * (i / priceSteps));
      const y = padding + priceHeight * (i / priceSteps);
      ctx.fillText(`$${priceVal.toFixed(2)}`, padding - 8, y);
    }

    // Draw volume labels (right side)
    ctx.textAlign = 'left';
    for (let i = 0; i <= 2; i++) {
      const vol = maxVolume * (1 - i / 2);
      const y = volumeTop + volumeHeight * (i / 2);
      ctx.fillText((vol / 1000000).toFixed(1) + 'M', width - padding + 8, y);
    }

    // Draw candlesticks
    const barWidth = Math.max(3, (width - padding * 1.5) / data.length * 0.7);
    data.forEach((point, index) => {
      const x = padding + (width - padding * 1.5) * (index / (data.length - 1));
      const openY = padding + priceHeight * (1 - (point.open - minPrice) / (maxPrice - minPrice));
      const closeY = padding + priceHeight * (1 - (point.close - minPrice) / (maxPrice - minPrice));
      const highY = padding + priceHeight * (1 - (point.high - minPrice) / (maxPrice - minPrice));
      const lowY = padding + priceHeight * (1 - (point.low - minPrice) / (maxPrice - minPrice));

      const isBullish = point.close >= point.open;
      ctx.strokeStyle = ctx.fillStyle = isBullish ? '#22c55e' : '#ef4444';

      // Wick
      ctx.beginPath();
      ctx.moveTo(x, highY);
      ctx.lineTo(x, lowY);
      ctx.stroke();

      // Body
      ctx.fillRect(x - barWidth / 2, Math.min(openY, closeY), barWidth, Math.max(1, Math.abs(openY - closeY)));
    });

    // Draw volume bars
    data.forEach((point, index) => {
      const x = padding + (width - padding * 1.5) * (index / (data.length - 1));
      const volHeight = (point.volume / maxVolume) * volumeHeight;
      const isBullish = point.close >= point.open;
      ctx.fillStyle = isBullish ? '#22c55e60' : '#ef444460';
      ctx.fillRect(x - barWidth / 2, volumeTop + volumeHeight - volHeight, barWidth, volHeight);
    });

    // Technical indicators
    if (advancedMode && selectedStock.technicalIndicators) {
      const ind = selectedStock.technicalIndicators;
      
      // SMA20
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const sma20Y = padding + priceHeight * (1 - (ind.sma20 - minPrice) / (maxPrice - minPrice));
      ctx.moveTo(padding, sma20Y);
      ctx.lineTo(width - padding / 2, sma20Y);
      ctx.stroke();

      // SMA50
      ctx.strokeStyle = '#eab308';
      const sma50Y = padding + priceHeight * (1 - (ind.sma50 - minPrice) / (maxPrice - minPrice));
      ctx.beginPath();
      ctx.moveTo(padding, sma50Y);
      ctx.lineTo(width - padding / 2, sma50Y);
      ctx.stroke();

      // Bollinger Bands
      ctx.strokeStyle = '#8b5cf6';
      ctx.setLineDash([3, 3]);
      const upperY = padding + priceHeight * (1 - (ind.bollinger.upper - minPrice) / (maxPrice - minPrice));
      const lowerY = padding + priceHeight * (1 - (ind.bollinger.lower - minPrice) / (maxPrice - minPrice));
      ctx.beginPath();
      ctx.moveTo(padding, upperY);
      ctx.lineTo(width - padding / 2, upperY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(padding, lowerY);
      ctx.lineTo(width - padding / 2, lowerY);
      ctx.stroke();
      ctx.setLineDash([]);

      // MACD in separate panel? For now, skip overlay
    }

    // Current price line and label
    const currentY = padding + priceHeight * (1 - (selectedStock.price - minPrice) / (maxPrice - minPrice));
    ctx.strokeStyle = selectedStock.change >= 0 ? '#22c55e' : '#ef4444';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(padding, currentY);
    ctx.lineTo(width - padding / 2, currentY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = selectedStock.change >= 0 ? '#22c55e' : '#ef4444';
    ctx.fillRect(width - padding - 5, currentY - 12, 70, 24);
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(`$${selectedStock.price.toFixed(2)}`, width - padding + 30, currentY + 1);
  }, [selectedStock, chartTimeframe, advancedMode, marketStatus]);

  useEffect(() => {
    drawAdvancedChart();
    const resizeListener = () => drawAdvancedChart();
    window.addEventListener('resize', resizeListener);
    return () => window.removeEventListener('resize', resizeListener);
  }, [drawAdvancedChart]);

  // Simulate market hours
  useEffect(() => {
    const updateMarketStatus = () => {
      const now = new Date();
      const hour = now.getHours();
      const min = now.getMinutes();
      if (hour >= 9 && hour < 16 && (hour > 9 || min >= 30)) {
        setMarketStatus('open');
      } else if (hour >= 4 && hour < 9) {
        setMarketStatus('premarket');
      } else if (hour >= 16 && hour < 20) {
        setMarketStatus('afterhours');
      } else {
        setMarketStatus('closed');
      }
    };
    updateMarketStatus();
    const timer = setInterval(updateMarketStatus, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={`min-h-screen bg-slate-900 text-white ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Top Navigation Bar */}
      <div className="bg-slate-800 border-b border-slate-700 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
            <div className="bg-gradient-to-r from-green-500 to-blue-500 p-2 rounded-lg">
              <TrendingUp className="h-6 w-6" />
            </div>
            <span>SharkTank Trading</span>
            {isDemo && (
              <span className="bg-yellow-500 text-black px-2 py-1 rounded-full text-xs font-bold">
                DEMO
              </span>
            )}
          </h1>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isRealTime ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
              <button 
                onClick={() => setIsRealTime(!isRealTime)}
                className="text-sm text-gray-300 hover:text-white"
              >
                {isRealTime ? 'Live' : 'Paused'}
              </button>
            </div>
            
            <div className="text-sm text-gray-300">
              Market: <span className={
                marketStatus === 'open' ? 'text-green-400' :
                marketStatus === 'closed' ? 'text-red-400' :
                'text-yellow-400'
              }>{marketStatus.toUpperCase()}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search stocks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-700 text-white pl-8 pr-4 py-2 rounded-lg border border-slate-600 focus:border-blue-500 outline-none"
            />
            <Search className="h-4 w-4 absolute left-2 top-3 text-gray-400" />
            {filteredStocks.length > 0 && (
              <div className="absolute top-full left-0 w-full bg-slate-800 border border-slate-700 rounded-lg mt-1 max-h-60 overflow-auto z-10">
                {filteredStocks.map(stock => (
                  <div 
                    key={stock.symbol}
                    className="p-2 hover:bg-slate-700 cursor-pointer flex justify-between items-center"
                    onClick={() => {
                      setSelectedStock(stock);
                      setSearchQuery('');
                      addToWatchlist(stock.symbol);
                    }}
                  >
                    <div>
                      <span className="font-bold">{stock.symbol}</span>
                      <span className="text-xs text-gray-400 ml-2">{stock.name}</span>
                    </div>
                    <div className="text-right">
                      <span>${stock.price.toFixed(2)}</span>
                      <span className={stock.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}>
                        {stock.changePercent.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button onClick={() => setNotifications(!notifications)} className={`p-2 rounded-lg ${notifications ? 'bg-blue-500' : 'bg-slate-700'}`}>
            {notifications ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
          </button>
          
          <button onClick={() => setSoundEnabled(!soundEnabled)} className={`p-2 rounded-lg ${soundEnabled ? 'bg-blue-500' : 'bg-slate-700'}`}>
            {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
          
          <button onClick={() => setAdvancedMode(!advancedMode)} className={`p-2 rounded-lg ${advancedMode ? 'bg-purple-500' : 'bg-slate-700'}`}>
            <BarChart3 className="h-5 w-5" />
          </button>
          
          <button onClick={toggleFullscreen} className="p-2 rounded-lg bg-slate-700">
            {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          </button>
          
          <button onClick={() => setShowSettings(!showSettings)} className="p-2 rounded-lg bg-slate-700">
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      {showSettings && (
        <div className="bg-slate-800 p-4 border-b border-slate-700">
          <h3 className="text-lg font-bold mb-4">Settings</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span>Enable Margin Trading</span>
              <input type="checkbox" className="toggle toggle-primary" />
            </div>
            <div className="flex justify-between items-center">
              <span>Dark Mode</span>
              <input type="checkbox" checked className="toggle toggle-primary" />
            </div>
            {/* Add more settings */}
          </div>
        </div>
      )}

      <div className="flex h-[calc(100vh-80px)]">
        {/* Left Sidebar - Portfolio & Watchlist */}
        <div className="w-80 bg-slate-800 border-r border-slate-700 flex flex-col overflow-auto">
          <div className="p-4 border-b border-slate-700">
            <h2 className="text-lg font-bold mb-4">Portfolio Overview</h2>
            <div className="space-y-3">
              <div className="bg-slate-700 rounded-lg p-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Total Value</span>
                  <span className="text-xl font-bold">
                    ${portfolio.totalValue.toLocaleString(undefined, {maximumFractionDigits: 2})}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-700 rounded-lg p-3 text-center">
                  <div className={`text-lg font-bold ${portfolio.dayGain >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {portfolio.dayGain >= 0 ? '+' : ''}${portfolio.dayGain.toLocaleString(undefined, {maximumFractionDigits: 2})}
                  </div>
                  <div className="text-xs text-gray-400">Day Change</div>
                </div>
                
                <div className="bg-slate-700 rounded-lg p-3 text-center">
                  <div className={`text-lg font-bold ${portfolio.totalGain >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {portfolio.totalGainPercent >= 0 ? '+' : ''}{portfolio.totalGainPercent.toFixed(2)}%
                  </div>
                  <div className="text-xs text-gray-400">Total Return</div>
                </div>
              </div>

              <div className="bg-slate-700 rounded-lg p-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">Cash Balance</span>
                  <span>${portfolio.cash.toLocaleString(undefined, {maximumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">Buying Power</span>
                  <span className="text-green-400">${portfolio.buyingPower.toLocaleString(undefined, {maximumFractionDigits: 2})}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-300">Margin Used</span>
                  <span className="text-yellow-400">${portfolio.marginUsed.toLocaleString(undefined, {maximumFractionDigits: 2})}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Watchlist</h3>
              <button className="text-blue-400 hover:text-blue-300">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            
            <div className="space-y-2">
              {marketData.filter(stock => watchlist.includes(stock.symbol)).map(stock => (
                <motion.div
                  key={stock.symbol}
                  whileHover={{ scale: 1.02 }}
                  className={`p-3 rounded-lg cursor-pointer flex justify-between items-center ${
                    selectedStock?.symbol === stock.symbol ? 'bg-blue-600' : 'bg-slate-700'
                  }`}
                >
                  <div onClick={() => setSelectedStock(stock)} className="flex-grow">
                    <div className="font-bold">{stock.symbol}</div>
                    <div className="text-xs text-gray-400">{stock.name}</div>
                  </div>
                  <div className="text-right flex-grow">
                    <div className="font-bold">${stock.price.toFixed(2)}</div>
                    <div className={`text-sm ${stock.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                    </div>
                  </div>
                  <button 
                    onClick={() => removeFromWatchlist(stock.symbol)}
                    className="ml-2 text-gray-400 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Area - Chart & Tabs */}
        <div className="flex-1 flex flex-col">
          {/* Stock Header */}
          {selectedStock && (
            <div className="bg-slate-800 border-b border-slate-700 p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div>
                    <h2 className="text-2xl font-bold">{selectedStock.symbol}</h2>
                    <p className="text-gray-400">{selectedStock.name} • {selectedStock.sector}</p>
                  </div>
                  <div>
                    <div className="text-3xl font-bold">${selectedStock.price.toFixed(2)}</div>
                    <div className={`text-lg flex items-center ${selectedStock.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {selectedStock.changePercent >= 0 ? <TrendingUp className="h-5 w-5 mr-1" /> : <TrendingDown className="h-5 w-5 mr-1" />}
                      {selectedStock.changePercent >= 0 ? '+' : ''}${selectedStock.change.toFixed(2)} ({selectedStock.changePercent.toFixed(2)}%)
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="flex bg-slate-700 rounded-lg p-1">
                    {['1D', '1W', '1M', '3M', '1Y'].map(tf => (
                      <button
                        key={tf}
                        onClick={() => setChartTimeframe(tf as any)}
                        className={`px-3 py-1 rounded-md text-sm ${chartTimeframe === tf ? 'bg-blue-500 text-white' : 'text-gray-400'}`}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setOrderForm(prev => ({ ...prev, symbol: selectedStock.symbol }));
                      setShowOrderForm(true);
                    }}
                    className="bg-green-500 text-white px-6 py-2 rounded-lg font-bold"
                  >
                    Trade
                  </button>
                </div>
              </div>

              {/* Key Stats */}
              <div className="mt-4 grid grid-cols-6 gap-4 text-sm">
                <div>
                  <div className="text-gray-400">Volume</div>
                  <div>{(selectedStock.volume / 1000000).toFixed(1)}M</div>
                </div>
                <div>
                  <div className="text-gray-400">Market Cap</div>
                  <div>${(selectedStock.marketCap / 1000000000).toFixed(1)}B</div>
                </div>
                <div>
                  <div className="text-gray-400">P/E Ratio</div>
                  <div>{selectedStock.pe.toFixed(1)}</div>
                </div>
                <div>
                  <div className="text-gray-400">52W High</div>
                  <div>${selectedStock.high52w.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-gray-400">52W Low</div>
                  <div>${selectedStock.low52w.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-gray-400">Dividend</div>
                  <div>${selectedStock.dividend.toFixed(2)}</div>
                </div>
              </div>
            </div>
          )}

          {/* Chart */}
          <div className="flex-1 relative">
            <canvas ref={chartCanvasRef} className="absolute inset-0 w-full h-full" />

            {/* Chart Legend */}
            {advancedMode && selectedStock && (
              <div className="absolute top-4 left-4 bg-slate-900/80 rounded-lg p-3 text-sm space-y-1 backdrop-blur-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>Price: ${selectedStock.price.toFixed(2)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-1 bg-blue-400"></div>
                  <span>SMA20: ${selectedStock.technicalIndicators.sma20.toFixed(2)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-1 bg-yellow-400"></div>
                  <span>SMA50: ${selectedStock.technicalIndicators.sma50.toFixed(2)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-1 bg-purple-400"></div>
                  <span>RSI: {selectedStock.technicalIndicators.rsi.toFixed(1)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-1 bg-red-400"></div>
                  <span>ADX: {selectedStock.technicalIndicators.adx.toFixed(1)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Tabs */}
          <div className="h-96 bg-slate-800 border-t border-slate-700">
            <div className="flex border-b border-slate-700">
              {['portfolio', 'orders', 'news', 'research'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`flex-1 p-4 text-sm font-medium ${activeTab === tab ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400'}`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            <div className="p-4 overflow-auto h-[calc(100%-48px)]">
              {activeTab === 'portfolio' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold">Holdings</h3>
                  {portfolio.holdings.map(holding => (
                    <div key={holding.symbol} className="bg-slate-700 rounded-lg p-3">
                      <div className="flex justify-between mb-2">
                        <div>
                          <div className="font-bold">{holding.symbol}</div>
                          <div className="text-sm text-gray-400">{holding.shares} shares @ ${holding.avgCost.toFixed(2)} avg</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">${holding.marketValue.toFixed(2)}</div>
                          <div className={`text-sm ${holding.unrealizedGainPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {holding.unrealizedGainPercent >= 0 ? '+' : ''}{holding.unrealizedGainPercent.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>Day: {holding.dayGainPercent.toFixed(2)}%</span>
                        <span>Weight: {holding.weight.toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                  {portfolio.holdings.length === 0 && <div className="text-center text-gray-400">No holdings yet</div>}
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold">Orders</h3>
                  {orders.map(order => (
                    <div key={order.id} className="bg-slate-700 rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <div className="font-bold">{order.symbol} {order.side.toUpperCase()} {order.quantity}</div>
                        <div className="text-sm text-gray-400">
                          {order.type.toUpperCase()} {order.price ? `@ $${order.price.toFixed(2)}` : ''} 
                          {order.stopPrice ? `Stop $${order.stopPrice.toFixed(2)}` : ''}
                        </div>
                        <div className="text-xs text-gray-500">{order.timestamp.toLocaleString()}</div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          order.status === 'filled' ? 'bg-green-500' :
                          order.status === 'pending' ? 'bg-yellow-500 text-black' :
                          order.status === 'cancelled' ? 'bg-gray-500' :
                          'bg-red-500'
                        }`}>
                          {order.status.toUpperCase()}
                        </span>
                        {order.status === 'pending' && (
                          <button 
                            onClick={() => handleCancelOrder(order.id)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <CloseIcon className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && <div className="text-center text-gray-400">No orders</div>}
                </div>
              )}

              {activeTab === 'news' && selectedStock && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold">News for {selectedStock.symbol}</h3>
                  {selectedStock.news.map(news => (
                    <div key={news.id} className="bg-slate-700 rounded-lg p-3">
                      <div className="flex justify-between mb-1">
                        <div className="font-bold">{news.title}</div>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          news.sentiment === 'positive' ? 'bg-green-500' :
                          news.sentiment === 'negative' ? 'bg-red-500' :
                          'bg-yellow-500 text-black'
                        }`}>
                          {news.sentiment.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-sm text-gray-300 mb-1">{news.summary}</div>
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>{news.source}</span>
                        <span>{news.timestamp.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'research' && selectedStock && (
                <div className="space-y-4">
                  <h3 className="text-lg font-bold">Research {selectedStock.symbol}</h3>
                  <div className="bg-slate-700 rounded-lg p-3">
                    <h4 className="font-bold mb-2">Technical Indicators</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>RSI: {selectedStock.technicalIndicators.rsi.toFixed(1)}</div>
                      <div>ADX: {selectedStock.technicalIndicators.adx.toFixed(1)}</div>
                      <div>ATR: {selectedStock.technicalIndicators.atr.toFixed(2)}</div>
                      <div>Williams %R: {selectedStock.technicalIndicators.williams.toFixed(1)}</div>
                      <div>Stochastic %K: {selectedStock.technicalIndicators.stochastic.k.toFixed(1)}</div>
                      <div>Stochastic %D: {selectedStock.technicalIndicators.stochastic.d.toFixed(1)}</div>
                      <div>MACD: {selectedStock.technicalIndicators.macd.value.toFixed(2)}</div>
                      <div>MACD Signal: {selectedStock.technicalIndicators.macd.signal.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="bg-slate-700 rounded-lg p-3">
                    <h4 className="font-bold mb-2">Fundamentals</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Beta: {selectedStock.beta.toFixed(2)}</div>
                      <div>Avg Volume: {(selectedStock.avgVolume / 1000000).toFixed(1)}M</div>
                      <div>Spread: {selectedStock.spread.toFixed(4)}</div>
                      <div>Bid/Ask: ${selectedStock.bid.toFixed(2)} / ${selectedStock.ask.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Order Book & Activity */}
        <div className="w-80 bg-slate-800 border-l border-slate-700 flex flex-col overflow-auto">
          {selectedStock && (
            <>
              <div className="p-4 border-b border-slate-700">
                <h3 className="text-lg font-bold mb-4">Order Book</h3>
                <div className="text-xs grid grid-cols-3 gap-2 mb-2 text-gray-400">
                  <div>Price</div>
                  <div className="text-center">Qty</div>
                  <div className="text-right">Side</div>
                </div>
                {/* Asks */}
                {selectedStock.orderBook.filter(o => o.side === 'sell').slice(0, 10).map((order, i) => (
                  <div key={`ask-${i}`} className="grid grid-cols-3 gap-2 text-sm bg-red-900/20 p-1 rounded">
                    <span className="text-red-300">${order.price}</span>
                    <span className="text-center">{order.quantity}</span>
                    <span className="text-right text-red-400">Sell</span>
                  </div>
                ))}
                {/* Spread */}
                <div className="my-2 text-center font-bold bg-slate-700 p-2 rounded">
                  Spread: ${selectedStock.spread.toFixed(2)}
                </div>
                {/* Bids */}
                {selectedStock.orderBook.filter(o => o.side === 'buy').slice(0, 10).map((order, i) => (
                  <div key={`bid-${i}`} className="grid grid-cols-3 gap-2 text-sm bg-green-900/20 p-1 rounded">
                    <span className="text-green-300">${order.price}</span>
                    <span className="text-center">{order.quantity}</span>
                    <span className="text-right text-green-400">Buy</span>
                  </div>
                ))}
              </div>

              <div className="p-4 flex-1">
                <h3 className="text-lg font-bold mb-4">Recent Trades</h3>
                <div className="space-y-2">
                  {/* Simulate recent trades */}
                  {Array.from({length: 10}).map((_, i) => {
                    const side = Math.random() > 0.5 ? 'buy' : 'sell';
                    return (
                      <div key={i} className="flex justify-between text-sm bg-slate-700 p-2 rounded">
                        <span className={side === 'buy' ? 'text-green-400' : 'text-red-400'}>
                          {side.toUpperCase()}
                        </span>
                        <span>{Math.floor(Math.random() * 1000 + 100)}</span>
                        <span>@ ${(selectedStock.price + (Math.random() - 0.5) * 0.1).toFixed(2)}</span>
                        <span className="text-gray-400">{new Date(Date.now() - i * 60000).toLocaleTimeString()}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Order Modal */}
      <AnimatePresence>
        {showOrderForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-slate-800 rounded-xl p-6 w-96"
            >
              <div className="flex justify-between mb-4">
                <h3 className="text-xl font-bold">Place Order</h3>
                <button onClick={() => setShowOrderForm(false)}><CloseIcon /></button>
              </div>

              {errorMessage && (
                <div className="bg-red-900/50 p-3 rounded mb-4 text-red-300">
                  {errorMessage}
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Symbol</label>
                  <input 
                    value={orderForm.symbol} 
                    readOnly 
                    className="w-full bg-slate-700 p-2 rounded border border-slate-600" 
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Side</label>
                    <select 
                      value={orderForm.side} 
                      onChange={e => setOrderForm({...orderForm, side: e.target.value as 'buy' | 'sell'})}
                      className="w-full bg-slate-700 p-2 rounded border border-slate-600"
                    >
                      <option value="buy">Buy</option>
                      <option value="sell">Sell</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Type</label>
                    <select 
                      value={orderForm.type} 
                      onChange={e => setOrderForm({...orderForm, type: e.target.value as any})}
                      className="w-full bg-slate-700 p-2 rounded border border-slate-600"
                    >
                      <option value="market">Market</option>
                      <option value="limit">Limit</option>
                      <option value="stop">Stop</option>
                      <option value="stop_limit">Stop Limit</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-1">Quantity</label>
                  <input 
                    type="number" 
                    value={orderForm.quantity || ''} 
                    onChange={e => setOrderForm({...orderForm, quantity: parseInt(e.target.value) || 0})}
                    className="w-full bg-slate-700 p-2 rounded border border-slate-600"
                  />
                </div>

                {orderForm.type !== 'market' && (
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Limit Price</label>
                    <input 
                      type="number" 
                      value={orderForm.price || ''} 
                      onChange={e => setOrderForm({...orderForm, price: parseFloat(e.target.value) || 0})}
                      className="w-full bg-slate-700 p-2 rounded border border-slate-600"
                    />
                  </div>
                )}

                {orderForm.type.includes('stop') && (
                  <div>
                    <label className="block text-sm text-gray-300 mb-1">Stop Price</label>
                    <input 
                      type="number" 
                      value={orderForm.stopPrice || ''} 
                      onChange={e => setOrderForm({...orderForm, stopPrice: parseFloat(e.target.value) || 0})}
                      className="w-full bg-slate-700 p-2 rounded border border-slate-600"
                    />
                  </div>
                )}

                <div className="bg-slate-700 p-3 rounded">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Est. Total</span>
                    <span>${((orderForm.price || selectedStock?.price || 0) * orderForm.quantity).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Fees</span>
                    <span>$0.00 (Demo)</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold">
                    <span>Total Cost</span>
                    <span>${((orderForm.price || selectedStock?.price || 0) * orderForm.quantity).toFixed(2)}</span>
                  </div>
                </div>

                <button 
                  onClick={handlePlaceOrder}
                  className={`w-full py-3 rounded font-bold ${
                    orderForm.side === 'buy' ? 'bg-green-500' : 'bg-red-500'
                  }`}
                >
                  {orderForm.side.toUpperCase()} {orderForm.symbol}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProfessionalTradingInterface;