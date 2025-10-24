import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { 
  TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3, 
  Target, AlertTriangle, CheckCircle, RefreshCw, Zap, Crown,
  Calendar, Clock, Users, Globe, Building2, Smartphone,
  ArrowUp, ArrowDown, Activity, Eye, Settings, Filter,
  Briefcase, Shield, Award, Lightbulb, Brain, Star,
  Trophy, Search, Plus, Minus, ExternalLink, Info, List
} from 'lucide-react';
import { User } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart as RePieChart, Pie, Sector, Cell, BarChart, Bar, AreaChart, Area } from 'recharts';

interface InvestmentSimulatorProps {
  user: User;
  onUserUpdate: (user: User) => void;
}

interface Stock {
  id: string;
  symbol: string;
  name: string;
  sector: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  pe: number;
  dividend: number;
  beta: number;
  volatility: number;
  mu: number;
  sigma: number;
  trend: 'bullish' | 'bearish' | 'neutral';
  news: NewsItem[];
  technicalIndicators: TechnicalIndicators;
  fundamentals: Fundamentals;
  riskScore: number;
  analystRating: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
  priceHistory: PricePoint[];
  esgScore?: { environmental: number; social: number; governance: number };
  competitors?: string[];
  transactionHistory?: Transaction[];
  orderBook: { bids: { price: number; quantity: number }[]; asks: { price: number; quantity: number }[] };
  lastTradePrice: number;
}

interface NewsItem {
  id: string;
  title: string;
  summary: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  impact: number;
  timestamp: Date;
  source: string;
  link?: string;
}

interface TechnicalIndicators {
  rsi: number;
  macd: { signal: number; histogram: number };
  bollinger: { upper: number; lower: number; middle: number };
  sma20: number;
  sma50: number;
  sma200: number;
  support: number;
  resistance: number;
  stochastic: { k: number; d: number };
}

interface Fundamentals {
  revenue: number;
  netIncome: number;
  eps: number;
  bookValue: number;
  debtToEquity: number;
  roe: number;
  roa: number;
  grossMargin: number;
  operatingMargin: number;
  freeCashFlow: number;
}

interface PricePoint {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface Portfolio {
  id: string;
  userId: string;
  name: string;
  totalValue: number;
  totalInvested: number;
  totalReturn: number;
  returnPercent: number;
  holdings: Holding[];
  riskScore: number;
  diversificationScore: number;
  createdAt: Date;
  lastUpdated: Date;
  sharpeRatio: number;
  performanceHistory: PerformancePoint[];
}

interface Holding {
  stockId: string;
  symbol: string;
  shares: number;
  avgCost: number;
  currentPrice: number;
  totalValue: number;
  unrealizedGain: number;
  unrealizedGainPercent: number;
  weight: number;
  purchaseDate: Date;
  notes?: string;
}

interface Transaction {
  id: string;
  type: 'buy' | 'sell';
  symbol: string;
  shares: number;
  price: number;
  amount: number;
  timestamp: Date;
}

interface PerformancePoint {
  timestamp: Date;
  totalValue: number;
  returnPercent: number;
}

const randomNormal = (): number => {
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
};

const calculateSMA = (prices: number[], period: number): number => {
  if (prices.length < period) return prices.reduce((sum, p) => sum + p, 0) / prices.length;
  return prices.slice(-period).reduce((sum, p) => sum + p, 0) / period;
};

const calculateStdDev = (prices: number[]): number => {
  if (prices.length <= 1) return 0;
  const mean = prices.reduce((sum, p) => sum + p, 0) / prices.length;
  const variance = prices.reduce((sum, p) => sum + (p - mean) ** 2, 0) / (prices.length - 1);
  return Math.sqrt(variance);
};

const calculateRSI = (closes: number[], period: number = 14): number => {
  if (closes.length < period + 1) return 50;
  let gains = 0;
  let losses = 0;
  for (let i = closes.length - period; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff > 0) gains += diff;
    else losses -= diff;
  }
  gains /= period;
  losses /= period;
  if (losses === 0) return 100;
  const rs = gains / losses;
  return 100 - 100 / (1 + rs);
};

const STORAGE_KEY = 'investment_simulator_state';

const InvestmentSimulator: React.FC<InvestmentSimulatorProps> = ({ user, onUserUpdate }) => {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [currentView, setCurrentView] = useState<'dashboard' | 'market' | 'portfolio' | 'analytics' | 'news' | 'transactions'>('dashboard');
  const [investmentAmount, setInvestmentAmount] = useState(1000);
  const [showInvestModal, setShowInvestModal] = useState(false);
  const [showSellModal, setShowSellModal] = useState(false);
  const [sellAmount, setSellAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'1D' | '1W' | '1M' | '3M' | '1Y' | '5Y'>('1D');
  const [sortBy, setSortBy] = useState<'price' | 'change' | 'volume' | 'marketCap' | 'pe' | 'dividend'>('marketCap');
  const [filterSector, setFilterSector] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<{ id: string; message: string; type: 'success' | 'warning' | 'error'; }[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      setPortfolio(parsed.portfolio);
      setWatchlist(parsed.watchlist || []);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (portfolio) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        portfolio,
        watchlist
      }));
    }
  }, [portfolio, watchlist]);

  // Initialize market data
  useEffect(() => {
    initializeMarketData();
    intervalRef.current = setInterval(() => {
      if (autoRefresh) {
        updateMarketData();
      }
    }, 3000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [autoRefresh]);

  const initializeMarketData = useCallback(() => {
    const sectors = ['Technology', 'Healthcare', 'Finance', 'Energy', 'Consumer', 'Industrial', 'Real Estate', 'Utilities', 'Telecom', 'Materials'];
    const companies = [
      { symbol: 'AAPL', name: 'Apple Inc.', sector: 'Technology' },
      { symbol: 'MSFT', name: 'Microsoft Corp.', sector: 'Technology' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', sector: 'Technology' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', sector: 'Consumer' },
      { symbol: 'TSLA', name: 'Tesla Inc.', sector: 'Technology' },
      { symbol: 'NVDA', name: 'NVIDIA Corp.', sector: 'Technology' },
      { symbol: 'JPM', name: 'JPMorgan Chase', sector: 'Finance' },
      { symbol: 'JNJ', name: 'Johnson & Johnson', sector: 'Healthcare' },
      { symbol: 'V', name: 'Visa Inc.', sector: 'Finance' },
      { symbol: 'PG', name: 'Procter & Gamble', sector: 'Consumer' },
      { symbol: 'UNH', name: 'UnitedHealth Group', sector: 'Healthcare' },
      { symbol: 'HD', name: 'Home Depot Inc.', sector: 'Consumer' },
      { symbol: 'MA', name: 'Mastercard Inc.', sector: 'Finance' },
      { symbol: 'BAC', name: 'Bank of America', sector: 'Finance' },
      { symbol: 'XOM', name: 'Exxon Mobil Corp.', sector: 'Energy' },
      { symbol: 'WMT', name: 'Walmart Inc.', sector: 'Consumer' },
      { symbol: 'LLY', name: 'Eli Lilly and Co.', sector: 'Healthcare' },
      { symbol: 'CVX', name: 'Chevron Corp.', sector: 'Energy' },
      { symbol: 'ABBV', name: 'AbbVie Inc.', sector: 'Healthcare' },
      { symbol: 'PFE', name: 'Pfizer Inc.', sector: 'Healthcare' },
      { symbol: 'KO', name: 'Coca-Cola Co.', sector: 'Consumer' },
      { symbol: 'PEP', name: 'PepsiCo Inc.', sector: 'Consumer' },
      { symbol: 'CSCO', name: 'Cisco Systems', sector: 'Technology' },
      { symbol: 'INTC', name: 'Intel Corp.', sector: 'Technology' },
      { symbol: 'ORCL', name: 'Oracle Corp.', sector: 'Technology' },
      { symbol: 'DIS', name: 'Walt Disney Co.', sector: 'Consumer' },
      { symbol: 'VZ', name: 'Verizon Communications', sector: 'Telecom' },
      { symbol: 'T', name: 'AT&T Inc.', sector: 'Telecom' },
      { symbol: 'BA', name: 'Boeing Co.', sector: 'Industrial' },
      { symbol: 'CAT', name: 'Caterpillar Inc.', sector: 'Industrial' }
    ];

    const initialStocks: Stock[] = companies.map((company) => {
      const basePrice = 20 + Math.random() * 500;
      const volatility = 0.15 + Math.random() * 0.35;
      const mu = 0.03 + Math.random() * 0.12;
      const sigma = volatility;
      const priceHistory = generatePriceHistory(basePrice, 1825, mu, sigma);
      const technicalIndicators = calculateTechnicalIndicators(priceHistory);
      const change = priceHistory[priceHistory.length - 1].close - priceHistory[priceHistory.length - 2].close;
      const changePercent = (change / priceHistory[priceHistory.length - 2].close) * 100;

      return {
        id: company.symbol,
        symbol: company.symbol,
        name: company.name,
        sector: company.sector,
        price: basePrice,
        change,
        changePercent,
        volume: Math.floor(Math.random() * 20000000) + 500000,
        marketCap: Math.floor(Math.random() * 3000000000000) + 50000000000,
        pe: 10 + Math.random() * 40,
        dividend: Math.random() * 4,
        beta: 0.3 + Math.random() * 1.7,
        volatility,
        mu,
        sigma,
        trend: changePercent > 3 ? 'bullish' : changePercent < -3 ? 'bearish' : 'neutral',
        news: generateNews(company.symbol, company.name, 5),
        technicalIndicators,
        fundamentals: generateFundamentals(),
        riskScore: Math.floor(Math.random() * 100),
        analystRating: 'hold',
        priceHistory,
        esgScore: {
          environmental: Math.floor(Math.random() * 100),
          social: Math.floor(Math.random() * 100),
          governance: Math.floor(Math.random() * 100)
        },
        competitors: companies.filter(c => c.sector === company.sector && c.symbol !== company.symbol)
          .slice(0, 3).map(c => c.symbol),
        transactionHistory: [],
        orderBook: { bids: [], asks: [] },
        lastTradePrice: basePrice
      };
    });

    setStocks(initialStocks.map(stock => ({...stock, analystRating: calculateAnalystRating(stock)})));
    setIsLoading(false);

    if (!portfolio) {
      const newPortfolio: Portfolio = {
        id: `portfolio_${user.id}`,
        userId: user.id,
        name: `${user.name}'s Portfolio`,
        totalValue: user.totalScore,
        totalInvested: 0,
        totalReturn: 0,
        returnPercent: 0,
        holdings: [],
        riskScore: 0,
        diversificationScore: 100,
        createdAt: new Date(),
        lastUpdated: new Date(),
        sharpeRatio: 0,
        performanceHistory: [{ timestamp: new Date(), totalValue: user.totalScore, returnPercent: 0 }]
      };
      setPortfolio(newPortfolio);
    }
  }, [portfolio, user.id, user.name, user.totalScore]);

  const calculateTechnicalIndicators = (history: PricePoint[]): TechnicalIndicators => {
    const closes = history.map(p => p.close);
    const highs = history.map(p => p.high);
    const lows = history.map(p => p.low);

    const sma20 = calculateSMA(closes, 20);
    const sma50 = calculateSMA(closes, 50);
    const sma200 = calculateSMA(closes, 200);

    const std20 = calculateStdDev(closes.slice(-20));

    const rsi = calculateRSI(closes);

    const support = Math.min(...lows.slice(-20));
    const resistance = Math.max(...highs.slice(-20));

    // Approximate MACD
    const macdSignal = (Math.random() - 0.5) * 3;
    const macdHistogram = (Math.random() - 0.5) * 1.5;

    // Stochastic
    const periodHigh = Math.max(...highs.slice(-14));
    const periodLow = Math.min(...lows.slice(-14));
    const currentClose = closes[closes.length - 1];
    const k = periodHigh !== periodLow ? 100 * (currentClose - periodLow) / (periodHigh - periodLow) : 50;
    const d = k; // Simplified

    return {
      rsi,
      macd: { signal: macdSignal, histogram: macdHistogram },
      bollinger: { upper: sma20 + 2 * std20, lower: sma20 - 2 * std20, middle: sma20 },
      sma20,
      sma50,
      sma200,
      support,
      resistance,
      stochastic: { k, d }
    };
  };

  const calculateAnalystRating = (stock: Stock): 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell' => {
    let ratingScore = 0;
    if (stock.technicalIndicators.rsi < 30) ratingScore += 2;
    if (stock.technicalIndicators.rsi > 70) ratingScore -= 2;
    if (stock.pe < 15) ratingScore += 1;
    if (stock.pe > 30) ratingScore -= 1;
    if (stock.fundamentals.roe > 0.15) ratingScore += 1;
    if (stock.price > stock.technicalIndicators.sma200) ratingScore += 1;
    else ratingScore -= 1;

    if (ratingScore > 3) return 'strong_buy';
    if (ratingScore > 1) return 'buy';
    if (ratingScore > -1) return 'hold';
    if (ratingScore > -3) return 'sell';
    return 'strong_sell';
  };

  const generateNews = (symbol: string, name: string, count: number): NewsItem[] => {
    const newsTemplates = [
      { title: `${name} Reports Strong Q4 Earnings`, sentiment: 'positive' as const, impact: 0.8, summary: `${name} exceeded analyst expectations with robust revenue growth and improved margins.` },
      { title: `${name} Announces New Product Launch`, sentiment: 'positive' as const, impact: 0.6, summary: `The new product is expected to capture significant market share in the coming quarters.` },
      { title: `${name} Faces Regulatory Challenges`, sentiment: 'negative' as const, impact: -0.7, summary: `Ongoing investigations may impact short-term operations and stock performance.` },
      { title: `${name} CEO Steps Down`, sentiment: 'negative' as const, impact: -0.9, summary: `Leadership transition amid strategic realignment.` },
      { title: `${name} Expands to New Markets`, sentiment: 'positive' as const, impact: 0.7, summary: `International expansion poised to drive future growth.` },
      { title: `${name} Beats Revenue Expectations`, sentiment: 'positive' as const, impact: 0.8, summary: `Strong consumer demand fueled better-than-expected results.` },
      { title: `${name} Cuts Dividend`, sentiment: 'negative' as const, impact: -0.6, summary: `Dividend reduction to preserve cash for investments.` },
      { title: `${name} Announces Stock Buyback`, sentiment: 'positive' as const, impact: 0.5, summary: `Company to repurchase shares, signaling confidence in valuation.` },
      { title: `${name} Partners with Industry Leader`, sentiment: 'positive' as const, impact: 0.9, summary: `Strategic partnership expected to enhance technological capabilities.` },
      { title: `${name} Hit by Supply Chain Issues`, sentiment: 'negative' as const, impact: -0.8, summary: `Disruptions may affect production and delivery timelines.` },
      { title: `${name} Shares Surge on Acquisition Rumors`, sentiment: 'positive' as const, impact: 0.7, summary: `Potential merger could create significant synergies.` },
      { title: `${name} Warns of Lower Guidance`, sentiment: 'negative' as const, impact: -0.8, summary: `Macroeconomic headwinds impacting forward outlook.` },
      { title: `${name} Receives Upgrade from Analysts`, sentiment: 'positive' as const, impact: 0.6, summary: `Improved rating based on strong fundamentals.` }
    ];

    return newsTemplates.slice(0, count).map((template, index) => ({
      id: `${symbol}_news_${index}`,
      title: template.title,
      summary: template.summary,
      sentiment: template.sentiment,
      impact: template.impact,
      timestamp: new Date(Date.now() - Math.random() * 86400000 * 7),
      source: ['Reuters', 'Bloomberg', 'CNBC', 'MarketWatch', 'WSJ', 'Financial Times'][Math.floor(Math.random() * 6)],
      link: `https://example.com/news/${index}`
    }));
  };

  const generateFundamentals = (): Fundamentals => ({
    revenue: Math.floor(Math.random() * 500000000000) + 5000000000,
    netIncome: Math.floor(Math.random() * 100000000000) + 500000000,
    eps: 1 + Math.random() * 20,
    bookValue: 5 + Math.random() * 100,
    debtToEquity: Math.random() * 3,
    roe: 0.03 + Math.random() * 0.3,
    roa: 0.01 + Math.random() * 0.2,
    grossMargin: 0.15 + Math.random() * 0.7,
    operatingMargin: 0.05 + Math.random() * 0.4,
    freeCashFlow: Math.floor((Math.random() - 0.2) * 50000000000)
  });

  const generatePriceHistory = (basePrice: number, days: number, mu: number, sigma: number): PricePoint[] => {
    const history: PricePoint[] = [];
    let price = basePrice * (0.5 + Math.random() * 0.5);
    const dt = 1 / 365;

    for (let i = days; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const open = price;
      const intraDrift = (mu - sigma ** 2 / 2) * dt / 24;
      const intraVol = sigma * Math.sqrt(dt / 24) * randomNormal();
      let close = open * Math.exp(intraDrift + intraVol);
      let high = Math.max(open, close) * (1 + Math.abs(intraVol));
      let low = Math.min(open, close) * (1 - Math.abs(intraVol));
      const volume = Math.floor(Math.random() * 10000000) + 500000;

      history.push({
        timestamp: date,
        open,
        high,
        low,
        close,
        volume
      });

      const drift = (mu - sigma ** 2 / 2) * dt;
      const vol = sigma * Math.sqrt(dt) * randomNormal();
      price = close * Math.exp(drift + vol);
    }

    // Scale to end at basePrice
    const scale = basePrice / history[history.length - 1].close;
    history.forEach(point => {
      point.open *= scale;
      point.high *= scale;
      point.low *= scale;
      point.close *= scale;
    });

    return history;
  };

  const updateMarketData = useCallback(() => {
    setStocks(prevStocks => 
      prevStocks.map(stock => {
        const tickDt = 1 / (365 * 24 * 60); // Approximate per minute for 3s tick
        const drift = (stock.mu - stock.sigma ** 2 / 2) * tickDt;
        const vol = stock.sigma * Math.sqrt(tickDt) * randomNormal();
        const newPrice = Math.max(0.01, stock.price * Math.exp(drift + vol));
        const change = newPrice - stock.price;
        const changePercent = (change / stock.price) * 100;

        const newPricePoint: PricePoint = {
          timestamp: new Date(),
          open: stock.price,
          high: Math.max(stock.price, newPrice) * (1 + Math.random() * 0.01),
          low: Math.min(stock.price, newPrice) * (1 - Math.random() * 0.01),
          close: newPrice,
          volume: Math.floor(Math.random() * 3000000) + 300000
        };

        const updatedPriceHistory = [...stock.priceHistory, newPricePoint].slice(-1825);
        const closes = updatedPriceHistory.map(p => p.close);
        const highs = updatedPriceHistory.map(p => p.high);
        const lows = updatedPriceHistory.map(p => p.low);

        const sma20 = calculateSMA(closes, 20);
        const sma50 = calculateSMA(closes, 50);
        const sma200 = calculateSMA(closes, 200);
        const std20 = calculateStdDev(closes.slice(-20));
        const rsi = calculateRSI(closes);
        const support = Math.min(...lows.slice(-20));
        const resistance = Math.max(...highs.slice(-20));

        // Stochastic
        const highsSlice = highs.slice(-14);
        const lowsSlice = lows.slice(-14);
        const periodHigh = Math.max(...highsSlice);
        const periodLow = Math.min(...lowsSlice);
        const k = periodHigh !== periodLow ? 100 * (newPrice - periodLow) / (periodHigh - periodLow) : stock.technicalIndicators.stochastic.k;
        const d = (stock.technicalIndicators.stochastic.d * 2 + k) / 3;

        // Keep MACD approximate
        const newMacd = {
          signal: stock.technicalIndicators.macd.signal + (Math.random() - 0.5) * 0.5,
          histogram: stock.technicalIndicators.macd.histogram + (Math.random() - 0.5) * 0.3
        };

        const newTechnicalIndicators = {
          rsi,
          macd: newMacd,
          bollinger: { upper: sma20 + 2 * std20, lower: sma20 - 2 * std20, middle: sma20 },
          sma20,
          sma50,
          sma200,
          support,
          resistance,
          stochastic: { k, d }
        };

        let updatedNews = stock.news;
        if (Math.abs(changePercent) > 2) {
          const sentiment: 'positive' | 'negative' = changePercent > 0 ? 'positive' : 'negative';
          const title = changePercent > 0 
            ? `${stock.name} Shares Surge on Strong Market Momentum` 
            : `${stock.name} Stock Drops Amid Market Volatility`;
          const summary = changePercent > 0 
            ? `Stock rises ${changePercent.toFixed(2)}% driven by positive market sentiment and trading volume.` 
            : `Stock falls ${Math.abs(changePercent).toFixed(2)}% due to market pressures and investor concerns.`;
          const newNewsItem: NewsItem = {
            id: `${stock.symbol}_news_${Date.now()}`,
            title,
            summary,
            sentiment,
            impact: changePercent / 100,
            timestamp: new Date(),
            source: ['Reuters', 'Bloomberg', 'CNBC'][Math.floor(Math.random() * 3)],
            link: `https://example.com/news/${stock.symbol}`
          };
          updatedNews = [newNewsItem, ...updatedNews].slice(0, 10);
        } else if (Math.random() < 0.05) { // Random news occasionally
          updatedNews = [...generateNews(stock.symbol, stock.name, 1), ...updatedNews].slice(0, 10);
        }

        // Add random order to order book
        let newBids = [...stock.orderBook.bids];
        let newAsks = [...stock.orderBook.asks];
        if (Math.random() < 0.05) {
          const isBid = Math.random() < 0.5;
          const price = newPrice * (1 + (Math.random() - 0.5) * 0.01);
          const quantity = Math.floor(Math.random() * 100) + 10;
          const newOrder = { price, quantity };
          if (isBid) {
            newBids.push(newOrder);
            newBids = newBids.sort((a, b) => b.price - a.price).slice(0, 10);
          } else {
            newAsks.push(newOrder);
            newAsks = newAsks.sort((a, b) => a.price - b.price).slice(0, 10);
          }
        }

        const updatedStock = {
          ...stock,
          price: newPrice,
          change,
          changePercent,
          trend: changePercent > 2 ? 'bullish' : changePercent < -2 ? 'bearish' : 'neutral',
          technicalIndicators: newTechnicalIndicators,
          priceHistory: updatedPriceHistory,
          news: updatedNews,
          analystRating: calculateAnalystRating({...stock, technicalIndicators: newTechnicalIndicators, price: newPrice}),
          orderBook: { bids: newBids, asks: newAsks },
          lastTradePrice: newPrice  // Simplified, update on trades in full impl
        };

        return updatedStock;
      })
    );

    if (portfolio) {
      updatePortfolioValues();
    }
  }, [portfolio]);

  const updatePortfolioValues = useCallback(() => {
    if (!portfolio || !stocks.length) return;

    const updatedHoldings = portfolio.holdings.map(holding => {
      const stock = stocks.find(s => s.id === holding.stockId);
      if (!stock) return holding;

      const currentValue = holding.shares * stock.price;
      const unrealizedGain = currentValue - (holding.shares * holding.avgCost);
      const unrealizedGainPercent = (holding.shares * holding.avgCost > 0) ? (unrealizedGain / (holding.shares * holding.avgCost)) * 100 : 0;

      return {
        ...holding,
        currentPrice: stock.price,
        totalValue: currentValue,
        unrealizedGain,
        unrealizedGainPercent
      };
    });

    const totalValue = updatedHoldings.reduce((sum, holding) => sum + holding.totalValue, 0);
    const totalReturn = updatedHoldings.reduce((sum, holding) => sum + holding.unrealizedGain, 0);
    const returnPercent = portfolio.totalInvested > 0 ? (totalReturn / portfolio.totalInvested) * 100 : 0;

    const holdingsWithWeights = updatedHoldings.map(holding => ({
      ...holding,
      weight: totalValue > 0 ? (holding.totalValue / totalValue) * 100 : 0
    }));

    const riskScore = calculatePortfolioRisk(holdingsWithWeights, stocks);
    const diversificationScore = calculateDiversificationScore(holdingsWithWeights, stocks);
    const sharpeRatio = calculateSharpeRatio(holdingsWithWeights, stocks);

    const newPerformancePoint: PerformancePoint = {
      timestamp: new Date(),
      totalValue,
      returnPercent
    };

    setPortfolio(prev => prev ? {
      ...prev,
      holdings: holdingsWithWeights,
      totalValue,
      totalReturn,
      returnPercent,
      riskScore,
      diversificationScore,
      sharpeRatio,
      lastUpdated: new Date(),
      performanceHistory: [...prev.performanceHistory, newPerformancePoint].slice(-365)
    } : null);
  }, [portfolio, stocks]);

  const calculatePortfolioRisk = (holdings: Holding[], stocks: Stock[]): number => {
    if (holdings.length === 0) return 50;

    const weightedRisk = holdings.reduce((sum, holding) => {
      const stock = stocks.find(s => s.id === holding.stockId);
      const stockRisk = stock ? stock.riskScore : 50;
      return sum + (stockRisk * holding.weight / 100);
    }, 0);

    const correlationFactor = holdings.length > 1 ? 0.8 : 1.0;
    return Math.round(weightedRisk * correlationFactor);
  };

  const calculateDiversificationScore = (holdings: Holding[], stocks: Stock[]): number => {
    if (holdings.length === 0) return 0;

    const sectorWeights: { [sector: string]: number } = {};
    const assetWeights = holdings.map(h => h.weight / 100);

    holdings.forEach(holding => {
      const stock = stocks.find(s => s.id === holding.stockId);
      if (stock) {
        sectorWeights[stock.sector] = (sectorWeights[stock.sector] || 0) + holding.weight;
      }
    });

    const sectorHhi = Object.values(sectorWeights).reduce((sum, w) => sum + Math.pow(w / 100, 2), 0);
    const assetHhi = assetWeights.reduce((sum, w) => sum + Math.pow(w, 2), 0);
    const combinedHhi = (sectorHhi + assetHhi) / 2;
    const score = Math.max(0, Math.min(100, 100 - (combinedHhi * 10000)));

    return Math.round(score);
  };

  const calculateSharpeRatio = (holdings: Holding[], stocks: Stock[]): number => {
    if (holdings.length === 0) return 0;

    const portfolioReturn = holdings.reduce((sum, h) => sum + (h.unrealizedGainPercent * h.weight / 100), 0);
    const portfolioVol = holdings.reduce((sum, h) => {
      const stock = stocks.find(s => s.id === h.stockId);
      return sum + ((stock?.volatility || 0.2) * h.weight / 100);
    }, 0);

    const riskFreeRate = 0.03;
    return portfolioVol > 0 ? (portfolioReturn / 100 - riskFreeRate) / portfolioVol : 0;
  };

  const handleInvestment = useCallback((stock: Stock, amount: number) => {
    if (amount > user.totalScore || amount <= 0) {
      addNotification('Invalid investment amount', 'error');
      return;
    }

    const shares = amount / stock.price;
    const existingHolding = portfolio?.holdings.find(h => h.stockId === stock.id);

    let updatedHoldings: Holding[];
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'buy',
      symbol: stock.symbol,
      shares,
      price: stock.price,
      amount,
      timestamp: new Date()
    };

    if (existingHolding) {
      const totalShares = existingHolding.shares + shares;
      const totalCost = (existingHolding.shares * existingHolding.avgCost) + amount;
      const newAvgCost = totalCost / totalShares;

      updatedHoldings = portfolio!.holdings.map(h => 
        h.stockId === stock.id 
          ? {
              ...h,
              shares: totalShares,
              avgCost: newAvgCost,
              totalValue: totalShares * stock.price,
              unrealizedGain: (totalShares * stock.price) - totalCost,
              unrealizedGainPercent: ((totalShares * stock.price) - totalCost) / totalCost * 100
            }
          : h
      );
    } else {
      const newHolding: Holding = {
        stockId: stock.id,
        symbol: stock.symbol,
        shares,
        avgCost: stock.price,
        currentPrice: stock.price,
        totalValue: amount,
        unrealizedGain: 0,
        unrealizedGainPercent: 0,
        weight: 0,
        purchaseDate: new Date()
      };
      updatedHoldings = [...(portfolio?.holdings || []), newHolding];
    }

    const newTotalInvested = (portfolio?.totalInvested || 0) + amount;
    const newTotalValue = updatedHoldings.reduce((sum, h) => sum + h.totalValue, 0);

    const updatedStock = {
      ...stock,
      transactionHistory: [...(stock.transactionHistory || []), newTransaction]
    };

    setStocks(prev => prev.map(s => s.id === stock.id ? updatedStock : s));

    setPortfolio(prev => prev ? {
      ...prev,
      holdings: updatedHoldings,
      totalInvested: newTotalInvested,
      totalValue: newTotalValue,
      totalReturn: newTotalValue - newTotalInvested,
      returnPercent: newTotalInvested > 0 ? ((newTotalValue - newTotalInvested) / newTotalInvested) * 100 : 0,
      lastUpdated: new Date()
    } : null);

    const updatedUser = {
      ...user,
      totalScore: user.totalScore - amount
    };
    onUserUpdate(updatedUser);

    addNotification(`Successfully invested $${amount.toLocaleString()} in ${stock.symbol}`, 'success');
    setShowInvestModal(false);
  }, [user, portfolio, onUserUpdate]);

  const handleSell = useCallback((holding: Holding, sharesToSell: number) => {
    if (!portfolio || sharesToSell <= 0 || sharesToSell > holding.shares) {
      addNotification('Invalid sell amount', 'error');
      return;
    }

    const stock = stocks.find(s => s.id === holding.stockId);
    if (!stock) return;

    const sellValue = sharesToSell * stock.price;
    const sellCost = sharesToSell * holding.avgCost;
    const realizedGain = sellValue - sellCost;

    let updatedHoldings: Holding[];
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'sell',
      symbol: stock.symbol,
      shares: sharesToSell,
      price: stock.price,
      amount: sellValue,
      timestamp: new Date()
    };

    if (sharesToSell === holding.shares) {
      updatedHoldings = portfolio.holdings.filter(h => h.stockId !== holding.stockId);
    } else {
      const remainingShares = holding.shares - sharesToSell;
      updatedHoldings = portfolio.holdings.map(h => 
        h.stockId === holding.stockId 
          ? {
              ...h,
              shares: remainingShares,
              totalValue: remainingShares * stock.price,
              unrealizedGain: (remainingShares * stock.price) - (remainingShares * holding.avgCost),
              unrealizedGainPercent: ((remainingShares * stock.price) - (remainingShares * holding.avgCost)) / (remainingShares * holding.avgCost) * 100
            }
          : h
      );
    }

    const newTotalInvested = portfolio.totalInvested - sellCost;
    const newTotalValue = updatedHoldings.reduce((sum, h) => sum + h.totalValue, 0);

    const updatedStock = {
      ...stock,
      transactionHistory: [...(stock.transactionHistory || []), newTransaction]
    };

    setStocks(prev => prev.map(s => s.id === stock.id ? updatedStock : s));

    setPortfolio(prev => prev ? {
      ...prev,
      holdings: updatedHoldings,
      totalInvested: newTotalInvested,
      totalValue: newTotalValue,
      totalReturn: newTotalValue - newTotalInvested + realizedGain,
      returnPercent: newTotalInvested > 0 ? ((newTotalValue - newTotalInvested) / newTotalInvested) * 100 : 0,
      lastUpdated: new Date()
    } : null);

    const updatedUser = {
      ...user,
      totalScore: user.totalScore + sellValue
    };
    onUserUpdate(updatedUser);

    addNotification(`Successfully sold ${sharesToSell.toFixed(4)} shares of ${holding.symbol} for $${sellValue.toLocaleString()}`, 'success');
    setShowSellModal(false);
  }, [portfolio, stocks, user, onUserUpdate]);

  const addNotification = (message: string, type: 'success' | 'warning' | 'error') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };

  const toggleWatchlist = (stockId: string) => {
    setWatchlist(prev => 
      prev.includes(stockId) 
        ? prev.filter(id => id !== stockId)
        : [...prev, stockId]
    );
  };

  const filteredStocks = useMemo(() => {
    let filtered = stocks.filter(stock => 
      (filterSector === 'all' || stock.sector === filterSector) &&
      (stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || 
       stock.name.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    
    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price': return b.price - a.price;
        case 'change': return b.changePercent - a.changePercent;
        case 'volume': return b.volume - a.volume;
        case 'marketCap': return b.marketCap - a.marketCap;
        case 'pe': return b.pe - a.pe;
        case 'dividend': return b.dividend - a.dividend;
        default: return 0;
      }
    });
  }, [stocks, filterSector, sortBy, searchQuery]);

  const sectors = useMemo(() => 
    Array.from(new Set(stocks.map(s => s.sector))).sort(),
    [stocks]
  );

  const renderDashboard = () => (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-duolingo-green/10 to-duolingo-blue/10 rounded-3xl p-8 border-2 border-duolingo-green/20"
      >
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          <div className="text-center">
            <div className="bg-duolingo-green/20 p-4 rounded-2xl w-fit mx-auto mb-3">
              <DollarSign className="h-8 w-8 text-duolingo-green" />
            </div>
            <div className="text-3xl font-bold text-duolingo-gray-800">
              ${portfolio?.totalValue.toLocaleString() || '0'}
            </div>
            <div className="text-sm text-duolingo-gray-600">Portfolio Value</div>
          </div>
          
          <div className="text-center">
            <div className="bg-duolingo-blue/20 p-4 rounded-2xl w-fit mx-auto mb-3">
              <TrendingUp className="h-8 w-8 text-duolingo-blue" />
            </div>
            <div className={`text-3xl font-bold ${
              (portfolio?.returnPercent || 0) >= 0 ? 'text-duolingo-green' : 'text-duolingo-red'
            }`}>
              {(portfolio?.returnPercent || 0).toFixed(2)}%
            </div>
            <div className="text-sm text-duolingo-gray-600">Total Return</div>
          </div>
          
          <div className="text-center">
            <div className="bg-duolingo-purple/20 p-4 rounded-2xl w-fit mx-auto mb-3">
              <Shield className="h-8 w-8 text-duolingo-purple" />
            </div>
            <div className="text-3xl font-bold text-duolingo-gray-800">
              {portfolio?.riskScore || 0}
            </div>
            <div className="text-sm text-duolingo-gray-600">Risk Score</div>
          </div>
          
          <div className="text-center">
            <div className="bg-duolingo-orange/20 p-4 rounded-2xl w-fit mx-auto mb-3">
              <Target className="h-8 w-8 text-duolingo-orange" />
            </div>
            <div className="text-3xl font-bold text-duolingo-gray-800">
              {portfolio?.diversificationScore || 0}
            </div>
            <div className="text-sm text-duolingo-gray-600">Diversification</div>
          </div>

          <div className="text-center">
            <div className="bg-duolingo-yellow/20 p-4 rounded-2xl w-fit mx-auto mb-3">
              <Award className="h-8 w-8 text-duolingo-yellow" />
            </div>
            <div className="text-3xl font-bold text-duolingo-gray-800">
              {portfolio?.sharpeRatio.toFixed(2) || '0.00'}
            </div>
            <div className="text-sm text-duolingo-gray-600">Sharpe Ratio</div>
          </div>
        </div>
      </motion.div>

      <MarketDataFeed stocks={stocks} />

      <div className="grid md:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <h3 className="text-xl font-bold text-duolingo-gray-800 mb-4 flex items-center">
            <Crown className="h-6 w-6 mr-2 text-duolingo-green" />
            Top Gainers
          </h3>
          <div className="space-y-3">
            {stocks
              .sort((a, b) => b.changePercent - a.changePercent)
              .slice(0, 5)
              .map((stock, index) => (
                <div key={stock.id} className="flex items-center justify-between p-3 bg-duolingo-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium">#{index + 1}</span>
                    <div>
                      <div className="font-bold">{stock.symbol}</div>
                      <div className="text-xs text-duolingo-gray-600">{stock.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-duolingo-green">
                      +{stock.changePercent.toFixed(2)}%
                    </div>
                    <div className="text-xs">${stock.price.toFixed(2)}</div>
                  </div>
                </div>
              ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <h3 className="text-xl font-bold text-duolingo-gray-800 mb-4 flex items-center">
            <AlertTriangle className="h-6 w-6 mr-2 text-duolingo-red" />
            Top Losers
          </h3>
          <div className="space-y-3">
            {stocks
              .sort((a, b) => a.changePercent - b.changePercent)
              .slice(0, 5)
              .map((stock, index) => (
                <div key={stock.id} className="flex items-center justify-between p-3 bg-duolingo-gray-50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium">#{index + 1}</span>
                    <div>
                      <div className="font-bold">{stock.symbol}</div>
                      <div className="text-xs text-duolingo-gray-600">{stock.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-duolingo-red">
                      {stock.changePercent.toFixed(2)}%
                    </div>
                    <div className="text-xs">${stock.price.toFixed(2)}</div>
                  </div>
                </div>
              ))}
          </div>
        </motion.div>
      </div>

      {portfolio && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <h3 className="text-xl font-bold text-duolingo-gray-800 mb-4">Portfolio Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={portfolio.performanceHistory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="timestamp" tickFormatter={(date) => new Date(date).toLocaleDateString()} />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="totalValue" stroke="#8884d8" fill="#8884d8" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {watchlist.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 shadow-lg"
        >
          <h3 className="text-xl font-bold text-duolingo-gray-800 mb-4 flex items-center">
            <Eye className="h-6 w-6 mr-2 text-duolingo-blue" />
            Your Watchlist
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {stocks.filter(s => watchlist.includes(s.id)).map(stock => (
              <div key={stock.id} className="bg-duolingo-gray-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-duolingo-gray-800">{stock.symbol}</span>
                  <button 
                    onClick={() => toggleWatchlist(stock.id)}
                    className="text-duolingo-red hover:text-duolingo-red-dark"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                </div>
                <div className="text-lg font-bold text-duolingo-gray-800">
                  ${stock.price.toFixed(2)}
                </div>
                <div className={`text-sm font-medium ${
                  stock.changePercent >= 0 ? 'text-duolingo-green' : 'text-duolingo-red'
                }`}>
                  {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );

  const renderMarket = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-duolingo-gray-400" />
              <input
                type="text"
                placeholder="Search stocks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-duolingo-gray-200 focus:ring-2 focus:ring-duolingo-green"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-duolingo-gray-600" />
              <select
                value={filterSector}
                onChange={(e) => setFilterSector(e.target.value)}
                className="px-3 py-2 rounded-xl border border-duolingo-gray-200 focus:ring-2 focus:ring-duolingo-green"
              >
                <option value="all">All Sectors</option>
                {sectors.map(sector => (
                  <option key={sector} value={sector}>{sector}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-duolingo-gray-600">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 rounded-xl border border-duolingo-gray-200 focus:ring-2 focus:ring-duolingo-green"
              >
                <option value="marketCap">Market Cap</option>
                <option value="price">Price</option>
                <option value="change">Change %</option>
                <option value="volume">Volume</option>
                <option value="pe">P/E Ratio</option>
                <option value="dividend">Dividend Yield</option>
              </select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`px-4 py-2 rounded-xl font-medium transition-all flex items-center space-x-2 ${
                autoRefresh 
                  ? 'bg-duolingo-green text-white' 
                  : 'bg-duolingo-gray-200 text-duolingo-gray-600'
              }`}
            >
              <RefreshCw className={`h-4 w-4 ${autoRefresh ? 'animate-spin' : ''}`} />
              <span>Auto Refresh</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-max">
            <thead>
              <tr className="text-left text-sm text-duolingo-gray-600 border-b">
                <th className="pb-2">Symbol</th>
                <th className="pb-2">Name</th>
                <th className="pb-2">Sector</th>
                <th className="pb-2 text-right">Price</th>
                <th className="pb-2 text-right">Change %</th>
                <th className="pb-2 text-right">Volume</th>
                <th className="pb-2 text-right">P/E</th>
                <th className="pb-2 text-right">Dividend</th>
                <th className="pb-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStocks.map((stock) => (
                <motion.tr
                  key={stock.id}
                  whileHover={{ backgroundColor: '#f3f4f6' }}
                  onClick={() => setSelectedStock(stock)}
                  className="border-b last:border-none cursor-pointer"
                >
                  <td className="py-3 font-bold text-duolingo-gray-800">{stock.symbol}</td>
                  <td className="py-3">{stock.name}</td>
                  <td className="py-3 text-duolingo-gray-600">{stock.sector}</td>
                  <td className="py-3 text-right font-medium">${stock.price.toFixed(2)}</td>
                  <td className={`py-3 text-right font-medium ${
                    stock.changePercent >= 0 ? 'text-duolingo-green' : 'text-duolingo-red'
                  }`}>
                    {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                  </td>
                  <td className="py-3 text-right">{(stock.volume / 1000000).toFixed(1)}M</td>
                  <td className="py-3 text-right">{stock.pe.toFixed(1)}</td>
                  <td className="py-3 text-right">{stock.dividend.toFixed(2)}%</td>
                  <td className="py-3 text-center">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWatchlist(stock.id);
                      }}
                      className={`p-1 rounded-full ${
                        watchlist.includes(stock.id) ? 'bg-duolingo-blue text-white' : 'bg-duolingo-gray-200 text-duolingo-gray-600'
                      }`}
                    >
                      <Star className="h-4 w-4" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedStock && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 shadow-lg space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-bold text-duolingo-gray-800">{selectedStock.name}</h3>
              <div className="flex flex-wrap items-center gap-2 text-sm text-duolingo-gray-600 mt-1">
                <span>{selectedStock.symbol}</span>
                <span>•</span>
                <span>{selectedStock.sector}</span>
                <span>•</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  selectedStock.analystRating === 'strong_buy' ? 'bg-duolingo-green text-white' :
                  selectedStock.analystRating === 'buy' ? 'bg-duolingo-blue text-white' :
                  selectedStock.analystRating === 'hold' ? 'bg-duolingo-yellow text-duolingo-gray-800' :
                  selectedStock.analystRating === 'sell' ? 'bg-duolingo-orange text-white' :
                  'bg-duolingo-red text-white'
                }`}>
                  {selectedStock.analystRating.replace('_', ' ').toUpperCase()}
                </span>
                <span>•</span>
                <span>Risk: {selectedStock.riskScore}/100</span>
              </div>
            </div>
            <div className="flex space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowInvestModal(true)}
                className="bg-gradient-to-r from-duolingo-green to-duolingo-blue text-white px-6 py-3 rounded-xl font-bold shadow-duolingo hover:shadow-duolingo-hover transition-all"
              >
                Buy
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  const holding = portfolio?.holdings.find(h => h.stockId === selectedStock.id);
                  if (holding) {
                    setSellAmount(holding.shares);
                    setShowSellModal(true);
                  } else {
                    addNotification('You don\'t own this stock', 'warning');
                  }
                }}
                className="bg-gradient-to-r from-duolingo-red to-duolingo-orange text-white px-6 py-3 rounded-xl font-bold shadow-duolingo hover:shadow-duolingo-hover transition-all"
              >
                Sell
              </motion.button>
            </div>
          </div>

          <InvestmentChart 
            stock={selectedStock} 
            timeframe={selectedTimeframe}
            onTimeframeChange={setSelectedTimeframe}
          />

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-duolingo-gray-50 rounded-xl p-4">
              <h4 className="font-bold text-duolingo-gray-800 mb-3 flex items-center">
                <Activity className="h-5 w-5 mr-2 text-duolingo-purple" />
                Technical Indicators
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>RSI (14):</span>
                  <span className={`font-medium ${
                    selectedStock.technicalIndicators.rsi > 70 ? 'text-duolingo-red' :
                    selectedStock.technicalIndicators.rsi < 30 ? 'text-duolingo-green' :
                    'text-duolingo-gray-800'
                  }`}>
                    {selectedStock.technicalIndicators.rsi.toFixed(1)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Stochastic %K:</span>
                  <span className="font-medium">{selectedStock.technicalIndicators.stochastic.k.toFixed(1)}</span>
                </div>
                <div className="flex justify-between">
                  <span>MACD Signal:</span>
                  <span className="font-medium">{selectedStock.technicalIndicators.macd.signal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SMA 20:</span>
                  <span className="font-medium">${selectedStock.technicalIndicators.sma20.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SMA 50:</span>
                  <span className="font-medium">${selectedStock.technicalIndicators.sma50.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>SMA 200:</span>
                  <span className="font-medium">${selectedStock.technicalIndicators.sma200.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Support:</span>
                  <span className="font-medium text-duolingo-green">${selectedStock.technicalIndicators.support.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Resistance:</span>
                  <span className="font-medium text-duolingo-red">${selectedStock.technicalIndicators.resistance.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="bg-duolingo-gray-50 rounded-xl p-4">
              <h4 className="font-bold text-duolingo-gray-800 mb-3 flex items-center">
                <Briefcase className="h-5 w-5 mr-2 text-duolingo-orange" />
                Fundamentals
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>P/E Ratio:</span>
                  <span className="font-medium">{selectedStock.pe.toFixed(1)}</span>
                </div>
                <div className="flex justify-between">
                  <span>EPS:</span>
                  <span className="font-medium">${selectedStock.fundamentals.eps.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>ROE:</span>
                  <span className="font-medium">{(selectedStock.fundamentals.roe * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>ROA:</span>
                  <span className="font-medium">{(selectedStock.fundamentals.roa * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Debt/Equity:</span>
                  <span className="font-medium">{selectedStock.fundamentals.debtToEquity.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Gross Margin:</span>
                  <span className="font-medium">{(selectedStock.fundamentals.grossMargin * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Free Cash Flow:</span>
                  <span className="font-medium">${(selectedStock.fundamentals.freeCashFlow / 1000000000).toFixed(1)}B</span>
                </div>
                <div className="flex justify-between">
                  <span>Dividend Yield:</span>
                  <span className="font-medium">{selectedStock.dividend.toFixed(2)}%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-duolingo-gray-50 rounded-xl p-4">
              <h4 className="font-bold text-duolingo-gray-800 mb-3">Volume Chart</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={selectedStock.priceHistory.slice(-30)}>
                  <XAxis dataKey="timestamp" tickFormatter={(date) => new Date(date).toLocaleDateString()} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="volume" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-duolingo-gray-50 rounded-xl p-4">
              <h4 className="font-bold text-duolingo-gray-800 mb-3">ESG Scores</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={[{ name: 'E', value: selectedStock.esgScore?.environmental }, { name: 'S', value: selectedStock.esgScore?.social }, { name: 'G', value: selectedStock.esgScore?.governance }]}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-duolingo-gray-50 rounded-xl p-4">
              <h4 className="font-bold text-duolingo-gray-800 mb-3">Competitors</h4>
              <div className="flex flex-wrap gap-2">
                {selectedStock.competitors?.map(comp => (
                  <span key={comp} className="px-2 py-1 bg-duolingo-blue/10 rounded-full text-xs">
                    {comp}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-duolingo-gray-50 rounded-xl p-4">
            <h4 className="font-bold text-duolingo-gray-800 mb-3 flex items-center">
              <List className="h-5 w-5 mr-2 text-duolingo-purple" />
              Order Book
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm font-medium text-duolingo-green mb-2">Bids</div>
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="text-left">Price</th>
                      <th className="text-right">Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedStock.orderBook.bids.map((bid, i) => (
                      <tr key={i}>
                        <td>${bid.price.toFixed(2)}</td>
                        <td className="text-right">{bid.quantity.toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <div className="text-sm font-medium text-duolingo-red mb-2">Asks</div>
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="text-left">Price</th>
                      <th className="text-right">Quantity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedStock.orderBook.asks.map((ask, i) => (
                      <tr key={i}>
                        <td>${ask.price.toFixed(2)}</td>
                        <td className="text-right">{ask.quantity.toFixed(0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-duolingo-gray-800 mb-3 flex items-center">
              <Info className="h-5 w-5 mr-2 text-duolingo-blue" />
              Latest News
            </h4>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {selectedStock.news.map((news) => (
                <div key={news.id} className="bg-duolingo-gray-50 rounded-xl p-4">
                  <div className="flex items-start justify-between space-x-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h5 className="font-medium text-duolingo-gray-800">{news.title}</h5>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          news.sentiment === 'positive' ? 'bg-duolingo-green text-white' :
                          news.sentiment === 'negative' ? 'bg-duolingo-red text-white' :
                          'bg-duolingo-gray-300 text-duolingo-gray-700'
                        }`}>
                          {news.sentiment.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-sm text-duolingo-gray-600 mb-2">{news.summary}</p>
                      <div className="flex items-center space-x-3 text-xs text-duolingo-gray-500">
                        <span>{news.source}</span>
                        <span>{news.timestamp.toLocaleDateString()}</span>
                        {news.link && (
                          <a href={news.link} target="_blank" rel="noopener noreferrer" className="flex items-center text-duolingo-blue hover:underline">
                            Read More <ExternalLink className="h-3 w-3 ml-1" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );

  const renderPortfolio = () => (
    <div className="space-y-6">
      {portfolio && <PortfolioAnalytics portfolio={portfolio} stocks={stocks} onSell={(holding) => {
        setSelectedStock(stocks.find(s => s.id === holding.stockId) || null);
        setSellAmount(holding.shares);
        setShowSellModal(true);
      }} />}
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      {portfolio && <RiskAnalyzer portfolio={portfolio} stocks={stocks} user={user} />}
    </div>
  );

  const renderTransactions = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h3 className="text-xl font-bold text-duolingo-gray-800 mb-4">Transaction History</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-duolingo-gray-600 border-b">
                <th>Date</th>
                <th>Type</th>
                <th>Symbol</th>
                <th>Shares</th>
                <th>Price</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {stocks.flatMap(s => s.transactionHistory || []).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).map(t => (
                <tr key={t.id} className="border-b">
                  <td>{t.timestamp.toLocaleDateString()}</td>
                  <td className={t.type === 'buy' ? 'text-duolingo-green' : 'text-duolingo-red'}>{t.type.toUpperCase()}</td>
                  <td>{t.symbol}</td>
                  <td>{t.shares.toFixed(4)}</td>
                  <td>${t.price.toFixed(2)}</td>
                  <td>${t.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-duolingo-green border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-duolingo-gray-600 font-medium">Loading market simulation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 relative">
      <div className="fixed top-4 right-4 space-y-2 z-50">
        <AnimatePresence>
          {notifications.map((notif) => (
            <motion.div
              key={notif.id}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className={`p-4 rounded-xl shadow-lg flex items-center space-x-3 ${
                notif.type === 'success' ? 'bg-duolingo-green text-white' :
                notif.type === 'warning' ? 'bg-duolingo-yellow text-duolingo-gray-800' :
                'bg-duolingo-red text-white'
              }`}
            >
              {notif.type === 'success' ? <CheckCircle className="h-5 w-5" /> :
               notif.type === 'warning' ? <AlertTriangle className="h-5 w-5" /> :
               <AlertTriangle className="h-5 w-5" />}
              <span>{notif.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="text-6xl mb-4">📈</div>
        <h1 className="text-4xl font-bold text-duolingo-gray-800 font-display">
          Advanced Investment Simulator
        </h1>
        <p className="text-duolingo-gray-600 text-lg">
          Immerse in a sophisticated stock market simulation with real-time analytics and advanced features
        </p>
      </motion.div>

      <div className="flex justify-center">
        <div className="bg-duolingo-gray-100 rounded-2xl p-1 flex flex-wrap justify-center">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
            { id: 'market', label: 'Market', icon: TrendingUp },
            { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
            { id: 'analytics', label: 'Analytics', icon: Brain },
            { id: 'news', label: 'News Feed', icon: Activity },
            { id: 'transactions', label: 'Transactions', icon: Clock },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setCurrentView(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all ${
                currentView === tab.id
                  ? 'bg-white text-duolingo-gray-800 shadow-sm'
                  : 'text-duolingo-gray-600 hover:text-duolingo-gray-800'
              }`}
            >
              <tab.icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {currentView === 'dashboard' && renderDashboard()}
          {currentView === 'market' && renderMarket()}
          {currentView === 'portfolio' && renderPortfolio()}
          {currentView === 'analytics' && renderAnalytics()}
          {currentView === 'news' && renderNews()}
          {currentView === 'transactions' && renderTransactions()}
        </motion.div>
      </AnimatePresence>

      {showInvestModal && selectedStock && (
        <InvestModal
          stock={selectedStock}
          investmentAmount={investmentAmount}
          setInvestmentAmount={setInvestmentAmount}
          user={user}
          onInvest={handleInvestment}
          onClose={() => setShowInvestModal(false)}
        />
      )}

      {showSellModal && selectedStock && portfolio && (
        <SellModal
          stock={selectedStock}
          sellAmount={sellAmount}
          setSellAmount={setSellAmount}
          holding={portfolio.holdings.find(h => h.stockId === selectedStock.id)!}
          onSell={handleSell}
          onClose={() => setShowSellModal(false)}
        />
      )}
    </div>
  );
};

const InvestmentChart: React.FC<{ stock: Stock, timeframe: string, onTimeframeChange: (tf: string) => void }> = ({ stock, timeframe, onTimeframeChange }) => {
  const getDays = (tf: string) => {
    switch (tf) {
      case '1D': return 1;
      case '1W': return 7;
      case '1M': return 30;
      case '3M': return 90;
      case '1Y': return 365;
      case '5Y': return 1825;
      default: return 1;
    }
  };

  const filteredHistory = stock.priceHistory.slice(-getDays(timeframe)).map(point => ({
    date: point.timestamp.toLocaleDateString(),
    price: point.close,
    volume: point.volume
  }));

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <h4 className="font-bold text-duolingo-gray-800">Price Chart</h4>
        <div className="flex space-x-2">
          {['1D', '1W', '1M', '3M', '1Y', '5Y'].map(tf => (
            <button 
              key={tf}
              onClick={() => onTimeframeChange(tf)}
              className={`px-3 py-1 rounded-full text-sm ${timeframe === tf ? 'bg-duolingo-blue text-white' : 'bg-duolingo-gray-200 text-duolingo-gray-600'}`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={filteredHistory}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="price" stroke="#8884d8" activeDot={{ r: 8 }} />
        </LineChart>
      </ResponsiveContainer>
      <ResponsiveContainer width="100%" height={150}>
        <BarChart data={filteredHistory}>
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="volume" fill="#82ca9d" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

const PortfolioAnalytics: React.FC<{ portfolio: Portfolio, stocks: Stock[], onSell: (holding: Holding) => void }> = ({ portfolio, stocks, onSell }) => {
  const sectorAllocation = useMemo(() => {
    const sectors: { [key: string]: number } = {};
    portfolio.holdings.forEach(h => {
      const stock = stocks.find(s => s.id === h.stockId);
      if (stock) {
        sectors[stock.sector] = (sectors[stock.sector] || 0) + h.totalValue;
      }
    });
    return Object.entries(sectors).map(([name, value]) => ({ name, value }));
  }, [portfolio, stocks]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h3 className="text-xl font-bold mb-4">Holdings</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-duolingo-gray-600 border-b">
                <th>Symbol</th>
                <th>Shares</th>
                <th>Avg Cost</th>
                <th>Current Price</th>
                <th>Value</th>
                <th>Gain/Loss</th>
                <th>Weight</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.holdings.map(h => {
                const stock = stocks.find(s => s.id === h.stockId);
                return (
                  <tr key={h.stockId} className="border-b">
                    <td className="py-3">{h.symbol}</td>
                    <td>{h.shares.toFixed(4)}</td>
                    <td>${h.avgCost.toFixed(2)}</td>
                    <td>${h.currentPrice.toFixed(2)}</td>
                    <td>${h.totalValue.toFixed(2)}</td>
                    <td className={h.unrealizedGain >= 0 ? 'text-duolingo-green' : 'text-duolingo-red'}>
                      ${h.unrealizedGain.toFixed(2)} ({h.unrealizedGainPercent.toFixed(2)}%)
                    </td>
                    <td>{h.weight.toFixed(1)}%</td>
                    <td>
                      <button onClick={() => onSell(h)} className="text-duolingo-red hover:underline">Sell</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4">Sector Allocation</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RePieChart>
              <Pie
                data={sectorAllocation}
                cx="50%"
                cy="50%"
                labelLine={false}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              >
                {sectorAllocation.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </RePieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h3 className="text-xl font-bold mb-4">Gain/Loss Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={portfolio.holdings.map(h => ({ name: h.symbol, value: h.unrealizedGainPercent }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

const MarketDataFeed: React.FC<{ stocks: Stock[] }> = ({ stocks }) => {
  const topStocks = stocks.sort((a, b) => b.marketCap - a.marketCap).slice(0, 5);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h3 className="text-xl font-bold mb-4">Market Overview</h3>
      <div className="grid md:grid-cols-5 gap-4">
        {topStocks.map(stock => (
          <div key={stock.id} className="bg-duolingo-gray-50 rounded-xl p-4 text-center">
            <div className="font-bold">{stock.symbol}</div>
            <div>${stock.price.toFixed(2)}</div>
            <div className={stock.changePercent >= 0 ? 'text-duolingo-green' : 'text-duolingo-red'}>
              {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const RiskAnalyzer: React.FC<{ portfolio: Portfolio, stocks: Stock[], user: User }> = ({ portfolio, stocks }) => {
  const riskData = [
    { name: 'Risk Score', value: portfolio.riskScore },
    { name: 'Diversification', value: portfolio.diversificationScore },
    { name: 'Sharpe Ratio', value: portfolio.sharpeRatio * 100 },
  ];

  const volatilityData = portfolio.holdings.map(h => {
    const stock = stocks.find(s => s.id === h.stockId);
    return { name: h.symbol, volatility: stock ? stock.volatility * 100 : 0 };
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h3 className="text-xl font-bold mb-4">Risk Metrics</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={riskData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h3 className="text-xl font-bold mb-4">Holdings Volatility</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={volatilityData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" angle={-45} textAnchor="end" height={60} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="volatility" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-lg">
        <h3 className="text-xl font-bold mb-4">Portfolio Health</h3>
        <div className="space-y-2">
          <p>Risk Score: {portfolio.riskScore}/100</p>
          <p>Diversification: {portfolio.diversificationScore}%</p>
          <p>Sharpe Ratio: {portfolio.sharpeRatio.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
};

const renderNews = () => (
  <div className="space-y-6">
    <div className="bg-white rounded-2xl p-6 shadow-lg">
      <h3 className="text-xl font-bold text-duolingo-gray-800 mb-4 flex items-center">
        <Activity className="h-6 w-6 mr-2 text-duolingo-blue" />
        Global News Feed
      </h3>
      <div className="space-y-4 max-h-[80vh] overflow-y-auto">
        {stocks.flatMap(stock => stock.news).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).slice(0, 20).map((news, index) => (
          <div key={index} className="bg-duolingo-gray-50 rounded-xl p-4">
            <div className="flex items-start space-x-4">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h5 className="font-medium text-duolingo-gray-800">{news.title}</h5>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    news.sentiment === 'positive' ? 'bg-duolingo-green text-white' :
                    news.sentiment === 'negative' ? 'bg-duolingo-red text-white' :
                    'bg-duolingo-gray-300 text-duolingo-gray-700'
                  }`}>
                    {news.sentiment.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm text-duolingo-gray-600 mb-2">{news.summary}</p>
                <div className="flex items-center space-x-3 text-xs text-duolingo-gray-500">
                  <span>{news.source}</span>
                  <span>{news.timestamp.toLocaleString()}</span>
                  {news.link && (
                    <a href={news.link} target="_blank" rel="noopener noreferrer" className="flex items-center text-duolingo-blue hover:underline">
                      Read More <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const InvestModal: React.FC<{
  stock: Stock;
  investmentAmount: number;
  setInvestmentAmount: (amount: number) => void;
  user: User;
  onInvest: (stock: Stock, amount: number) => void;
  onClose: () => void;
}> = ({ stock, investmentAmount, setInvestmentAmount, user, onInvest, onClose }) => (
  <AnimatePresence>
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
        className="bg-white rounded-3xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-2xl font-bold text-duolingo-gray-800 mb-6">
          Invest in {stock.symbol} - {stock.name}
        </h3>
        
        <div className="space-y-6">
          <div className="bg-duolingo-gray-50 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-duolingo-gray-800 mb-1">
              ${stock.price.toFixed(2)}
            </div>
            <div className={`text-lg font-medium ${
              stock.changePercent >= 0 ? 'text-duolingo-green' : 'text-duolingo-red'
            }`}>
              {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
            </div>
            <div className="text-sm text-duolingo-gray-600 mt-2">
              Volume: {(stock.volume / 1000000).toFixed(1)}M • Market Cap: ${(stock.marketCap / 1000000000).toFixed(1)}B
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-duolingo-gray-700 mb-2">
              Investment Amount (Points)
            </label>
            <input
              type="number"
              value={investmentAmount}
              onChange={(e) => setInvestmentAmount(Math.max(100, parseInt(e.target.value) || 0))}
              min="100"
              max={user.totalScore}
              step="100"
              className="w-full px-4 py-3 rounded-xl border border-duolingo-gray-300 focus:ring-2 focus:ring-duolingo-green"
            />
            <div className="flex justify-between text-sm text-duolingo-gray-600 mt-1">
              <span>Available: {user.totalScore.toLocaleString()} points</span>
              <span>Shares: {(investmentAmount / stock.price).toFixed(4)}</span>
            </div>
          </div>

          <div className="bg-duolingo-blue/10 rounded-xl p-4">
            <h4 className="font-bold text-duolingo-blue mb-3 flex items-center">
              <Lightbulb className="h-5 w-5 mr-2" />
              Investment Insights
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Risk Score:</span>
                <span className={`font-medium ${
                  stock.riskScore > 70 ? 'text-duolingo-red' :
                  stock.riskScore > 40 ? 'text-duolingo-orange' :
                  'text-duolingo-green'
                }`}>
                  {stock.riskScore}/100
                </span>
              </div>
              <div className="flex justify-between">
                <span>Volatility (Annual):</span>
                <span className="font-medium">{(stock.volatility * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span>Beta:</span>
                <span className="font-medium">{stock.beta.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Expected Return (based on trend):</span>
                <span className="font-medium">{(stock.changePercent * 1.5).toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-duolingo-gray-300 text-duolingo-gray-700 hover:bg-duolingo-gray-50 transition-colors"
            >
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onInvest(stock, investmentAmount)}
              disabled={investmentAmount > user.totalScore || investmentAmount < 100}
              className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                investmentAmount <= user.totalScore && investmentAmount >= 100
                  ? 'bg-gradient-to-r from-duolingo-green to-duolingo-green-dark text-white shadow-duolingo hover:shadow-duolingo-hover'
                  : 'bg-duolingo-gray-200 text-duolingo-gray-500 cursor-not-allowed'
              }`}
            >
              Confirm Investment
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  </AnimatePresence>
);

const SellModal: React.FC<{
  stock: Stock;
  sellAmount: number;
  setSellAmount: (amount: number) => void;
  holding: Holding;
  onSell: (holding: Holding, shares: number) => void;
  onClose: () => void;
}> = ({ stock, sellAmount, setSellAmount, holding, onSell, onClose }) => (
  <AnimatePresence>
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
        className="bg-white rounded-3xl p-8 max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-2xl font-bold text-duolingo-gray-800 mb-6">
          Sell {stock.symbol} - {stock.name}
        </h3>
        
        <div className="space-y-6">
          <div className="bg-duolingo-gray-50 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-duolingo-gray-800 mb-1">
              ${stock.price.toFixed(2)}
            </div>
            <div className={`text-lg font-medium ${
              stock.changePercent >= 0 ? 'text-duolingo-green' : 'text-duolingo-red'
            }`}>
              {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-duolingo-gray-700 mb-2">
              Shares to Sell
            </label>
            <input
              type="number"
              value={sellAmount}
              onChange={(e) => setSellAmount(Math.max(1, parseInt(e.target.value) || 0))}
              min="1"
              max={holding.shares}
              step="1"
              className="w-full px-4 py-3 rounded-xl border border-duolingo-gray-300 focus:ring-2 focus:ring-duolingo-green"
            />
            <div className="flex justify-between text-sm text-duolingo-gray-600 mt-1">
              <span>Owned: {holding.shares.toFixed(4)}</span>
              <span>Value: ${(sellAmount * stock.price).toFixed(2)}</span>
            </div>
          </div>

          <div className="bg-duolingo-orange/10 rounded-xl p-4">
            <h4 className="font-bold text-duolingo-orange mb-3 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Sell Analysis
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Realized Gain/Loss:</span>
                <span className={`font-medium ${
                  (sellAmount * (stock.price - holding.avgCost)) >= 0 ? 'text-duolingo-green' : 'text-duolingo-red'
                }`}>
                  ${ (sellAmount * (stock.price - holding.avgCost)).toFixed(2) }
                </span>
              </div>
              <div className="flex justify-between">
                <span>Avg Cost:</span>
                <span className="font-medium">${holding.avgCost.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-duolingo-gray-300 text-duolingo-gray-700 hover:bg-duolingo-gray-50 transition-colors"
            >
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSell(holding, sellAmount)}
              disabled={sellAmount <= 0 || sellAmount > holding.shares}
              className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                sellAmount > 0 && sellAmount <= holding.shares
                  ? 'bg-gradient-to-r from-duolingo-red to-duolingo-orange text-white shadow-duolingo hover:shadow-duolingo-hover'
                  : 'bg-duolingo-gray-200 text-duolingo-gray-500 cursor-not-allowed'
              }`}
            >
              Confirm Sell
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  </AnimatePresence>
);

export default InvestmentSimulator;