import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart3, PieChart, Search, TrendingUp, Activity, Globe, RefreshCw, TrendingDown, Bell, Settings, X } from 'lucide-react';
import Chart from 'chart.js/auto';
import {
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

// Function to generate normal random variable using Box-Muller transform
const getNormalRandom = () => {
  let u = Math.random();
  let v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

// Sector volatilities (annual)
const sectorVolatility = {
  Tech: 0.25,
  Retail: 0.2,
  Auto: 0.3,
  Finance: 0.15,
  Consumer: 0.1,
  Entertainment: 0.22,
};

// Initial market data with drift and volatility
const initialMarketData = [
  { id: 1, symbol: 'AAPL', price: 145.67, changePercent: 1.23, sector: 'Tech', volume: 85000000, marketCap: 2400000000000 },
  { id: 2, symbol: 'GOOGL', price: 2789.45, changePercent: -0.45, sector: 'Tech', volume: 1500000, marketCap: 1800000000000 },
  { id: 3, symbol: 'MSFT', price: 289.12, changePercent: 0.67, sector: 'Tech', volume: 25000000, marketCap: 2100000000000 },
  { id: 4, symbol: 'AMZN', price: 3456.78, changePercent: 2.1, sector: 'Retail', volume: 3000000, marketCap: 1700000000000 },
  { id: 5, symbol: 'TSLA', price: 789.01, changePercent: -1.34, sector: 'Auto', volume: 20000000, marketCap: 800000000000 },
  { id: 6, symbol: 'NVDA', price: 234.56, changePercent: 3.45, sector: 'Tech', volume: 35000000, marketCap: 600000000000 },
  { id: 7, symbol: 'JPM', price: 156.78, changePercent: 0.89, sector: 'Finance', volume: 10000000, marketCap: 450000000000 },
  { id: 8, symbol: 'V', price: 223.45, changePercent: -0.56, sector: 'Finance', volume: 8000000, marketCap: 500000000000 },
  { id: 9, symbol: 'WMT', price: 145.23, changePercent: 0.34, sector: 'Retail', volume: 7000000, marketCap: 400000000000 },
  { id: 10, symbol: 'PG', price: 156.89, changePercent: 0.12, sector: 'Consumer', volume: 6000000, marketCap: 380000000000 },
  { id: 11, symbol: 'META', price: 312.34, changePercent: -0.78, sector: 'Tech', volume: 18000000, marketCap: 850000000000 },
  { id: 12, symbol: 'NFLX', price: 456.78, changePercent: 1.56, sector: 'Entertainment', volume: 5000000, marketCap: 200000000000 },
  { id: 13, symbol: 'DIS', price: 167.89, changePercent: 0.45, sector: 'Entertainment', volume: 9000000, marketCap: 300000000000 },
  { id: 14, symbol: 'KO', price: 56.78, changePercent: 0.23, sector: 'Consumer', volume: 12000000, marketCap: 240000000000 },
  { id: 15, symbol: 'PEP', price: 167.45, changePercent: -0.34, sector: 'Consumer', volume: 4000000, marketCap: 230000000000 },
].map(stock => ({
  ...stock,
  drift: 0.08, // Annual drift (expected return)
  volatility: sectorVolatility[stock.sector] || 0.2,
}));

// Initial index data with drift and volatility
const initialIndexData = [
  { label: 'S&P 500', price: 4247.68, changePercent: 1.24, drift: 0.08, volatility: 0.15 },
  { label: 'NASDAQ', price: 13181.35, changePercent: 0.87, drift: 0.08, volatility: 0.2 },
  { label: 'Dow Jones', price: 34589.77, changePercent: 0.45, drift: 0.08, volatility: 0.15 },
  { label: 'VIX', price: 18.45, changePercent: -2.15, drift: -0.1, volatility: 0.5 },
  { label: '10Y Treasury', price: 4.23, changePercent: 0.05, drift: 0, volatility: 0.05 },
  { label: 'Oil (WTI)', price: 78.56, changePercent: 0.78, drift: 0.05, volatility: 0.3 },
];

// Mock news data
const mockNews = [
  { id: 1, title: 'Tech Stocks Rally Amid AI Boom', date: '2025-10-20', source: 'Bloomberg', content: 'Major tech companies see gains as AI investments surge.' },
  { id: 2, title: 'Fed Hints at Rate Cut', date: '2025-10-19', source: 'WSJ', content: 'Federal Reserve signals potential interest rate reduction.' },
  { id: 3, title: 'Tesla Reports Record Deliveries', date: '2025-10-18', source: 'Reuters', content: 'EV maker beats expectations with Q3 results.' },
  { id: 4, title: 'Oil Prices Fluctuate on Geopolitical Tensions', date: '2025-10-17', source: 'CNBC', content: 'Energy markets react to Middle East developments.' },
  { id: 5, title: 'Crypto Market Volatile', date: '2025-10-16', source: 'CoinDesk', content: 'Bitcoin and Ethereum see sharp movements.' },
];

const ProfessionalInvestmentDashboard = () => {
  const [marketData, setMarketData] = useState(initialMarketData);
  const [indexData, setIndexData] = useState(initialIndexData);
  const [news, setNews] = useState(mockNews);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedStock, setSelectedStock] = useState(null);
  const [showTechnicals, setShowTechnicals] = useState(false);
  const [activeView, setActiveView] = useState('overview');
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [portfolio, setPortfolio] = useState({
    totalValue: 0,
    dayGain: 0,
    dayGainPercent: 0,
    positions: [
      { symbol: 'AAPL', shares: 10, avgCost: 140, value: 0, gain: 0, gainPercent: 0 },
      { symbol: 'GOOGL', shares: 5, avgCost: 2700, value: 0, gain: 0, gainPercent: 0 },
    ],
  });
  const [cash, setCash] = useState(100000);
  const [watchlist, setWatchlist] = useState([]);
  const [pendingOrders, setPendingOrders] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [orderSymbol, setOrderSymbol] = useState('');
  const [orderQuantity, setOrderQuantity] = useState(0);
  const [orderType, setOrderType] = useState('market');
  const [orderPrice, setOrderPrice] = useState(0);
  const chartCanvasRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const pieCanvasRef = useRef(null);
  const pieInstanceRef = useRef(null);

  // Load persisted data from localStorage
  useEffect(() => {
    const savedPortfolio = localStorage.getItem('portfolio');
    const savedCash = localStorage.getItem('cash');
    const savedWatchlist = localStorage.getItem('watchlist');
    const savedPendingOrders = localStorage.getItem('pendingOrders');
    const savedTransactions = localStorage.getItem('transactions');
    if (savedPortfolio) setPortfolio(JSON.parse(savedPortfolio));
    if (savedCash) setCash(JSON.parse(savedCash));
    if (savedWatchlist) setWatchlist(JSON.parse(savedWatchlist));
    if (savedPendingOrders) setPendingOrders(JSON.parse(savedPendingOrders));
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
  }, []);

  // Save to localStorage on changes
  useEffect(() => {
    localStorage.setItem('portfolio', JSON.stringify(portfolio));
  }, [portfolio]);
  useEffect(() => {
    localStorage.setItem('cash', JSON.stringify(cash));
  }, [cash]);
  useEffect(() => {
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
  }, [watchlist]);
  useEffect(() => {
    localStorage.setItem('pendingOrders', JSON.stringify(pendingOrders));
  }, [pendingOrders]);
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  // Simulate real-time market updates using Geometric Brownian Motion
  useEffect(() => {
    const interval = setInterval(() => {
      if (autoRefresh) {
        setMarketData(prev => 
          prev.map(stock => {
            const dt = 1 / 252; // Each update simulates one trading day for noticeable jumps
            const Z = getNormalRandom();
            const expTerm = (stock.drift - (stock.volatility ** 2) / 2) * dt + stock.volatility * Math.sqrt(dt) * Z;
            const newPrice = Math.max(0, stock.price * Math.exp(expTerm));
            const changePercent = ((newPrice - stock.price) / stock.price) * 100;
            const volume = stock.volume + Math.floor(Math.random() * 100000);
            const marketCap = stock.marketCap * (newPrice / stock.price);
            return { ...stock, price: newPrice, changePercent, volume, marketCap };
          })
        );
        setIndexData(prev =>
          prev.map(ind => {
            const dt = 1 / 252;
            const Z = getNormalRandom();
            const expTerm = (ind.drift - (ind.volatility ** 2) / 2) * dt + ind.volatility * Math.sqrt(dt) * Z;
            const newPrice = Math.max(0, ind.price * Math.exp(expTerm));
            const changePercent = ((newPrice - ind.price) / ind.price) * 100;
            return { ...ind, price: newPrice, changePercent };
          })
        );
      }
    }, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, [autoRefresh]);

  // Update watchlist with latest market data
  useEffect(() => {
    setWatchlist(prev =>
      prev.map(w => {
        const updated = marketData.find(m => m.symbol === w.symbol);
        return updated ? { ...w, price: updated.price, changePercent: updated.changePercent, volume: updated.volume, marketCap: updated.marketCap } : w;
      })
    );
  }, [marketData]);

  // Update portfolio values when market data changes
  useEffect(() => {
    const updatedPositions = portfolio.positions.map(pos => {
      const currentStock = marketData.find(s => s.symbol === pos.symbol);
      if (currentStock) {
        const value = pos.shares * currentStock.price;
        const gain = value - pos.shares * pos.avgCost;
        const gainPercent = pos.shares > 0 ? (gain / (pos.shares * pos.avgCost)) * 100 : 0;
        return { ...pos, value, gain, gainPercent };
      }
      return pos;
    });
    const totalValue = updatedPositions.reduce((sum, pos) => sum + pos.value, 0) + cash;
    const prevValue = portfolio.totalValue || totalValue;
    const dayGain = totalValue - prevValue;
    const dayGainPercent = prevValue ? (dayGain / prevValue) * 100 : 0;
    setPortfolio({
      ...portfolio,
      positions: updatedPositions,
      totalValue,
      dayGain,
      dayGainPercent,
    });
  }, [marketData, cash, portfolio.positions]);

  // Check and execute pending limit orders when market data updates
  useEffect(() => {
    setPendingOrders(prev => {
      return prev.filter(order => {
        const stock = marketData.find(s => s.symbol === order.symbol);
        if (stock && ((order.isBuy && stock.price <= order.price) || (!order.isBuy && stock.price >= order.price))) {
          handleTrade(order.isBuy, order.symbol, order.quantity, stock.price);
          return false;
        }
        return true;
      });
    });
  }, [marketData]);

  // Chart setup for selected stock with simulated historical data
  useEffect(() => {
    if (selectedStock && chartCanvasRef.current) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
      const ctx = chartCanvasRef.current.getContext('2d');
      const dataPoints = 60; // 60 days historical
      const prices = [];
      let currentPrice = selectedStock.price / Math.exp(selectedStock.drift * (dataPoints / 252)); // Approximate start price
      prices.push(currentPrice);
      for (let i = 1; i < dataPoints; i++) {
        const dt = 1 / 252;
        const Z = getNormalRandom();
        const expTerm = (selectedStock.drift - (selectedStock.volatility ** 2) / 2) * dt + selectedStock.volatility * Math.sqrt(dt) * Z;
        currentPrice = currentPrice * Math.exp(expTerm);
        prices.push(currentPrice);
      }
      const datasets = [{
        label: 'Price',
        data: prices,
        borderColor: 'rgb(59, 130, 246)',
        tension: 0.1,
      }];
      if (showTechnicals) {
        const smaPeriod = 20;
        const sma = [];
        for (let i = smaPeriod - 1; i < prices.length; i++) {
          const avg = prices.slice(i - smaPeriod + 1, i + 1).reduce((a, b) => a + b, 0) / smaPeriod;
          sma.push(avg);
        }
        datasets.push({
          label: 'SMA 20',
          data: [...Array(smaPeriod - 1).fill(null), ...sma],
          borderColor: 'rgb(255, 159, 64)',
          tension: 0.1,
        });
      }
      chartInstanceRef.current = new Chart(ctx, {
        type: 'line',
        data: {
          labels: Array.from({ length: dataPoints }, (_, i) => `D-${dataPoints - 1 - i}`),
          datasets,
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: false },
          },
        },
      });
    }
  }, [selectedStock, showTechnicals]);

  // Pie chart for portfolio analytics
  useEffect(() => {
    if (activeView === 'analytics' && pieCanvasRef.current) {
      if (pieInstanceRef.current) {
        pieInstanceRef.current.destroy();
      }
      const ctx = pieCanvasRef.current.getContext('2d');
      const sectorMap = new Map();
      portfolio.positions.forEach(pos => {
        const stock = marketData.find(s => s.symbol === pos.symbol);
        if (stock) {
          const sec = stock.sector;
          const val = sectorMap.get(sec) || 0;
          sectorMap.set(sec, val + pos.value);
        }
      });
      sectorMap.set('Cash', cash);
      const labels = Array.from(sectorMap.keys());
      const data = Array.from(sectorMap.values());
      const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#C9CBCF'];
      pieInstanceRef.current = new Chart(ctx, {
        type: 'pie',
        data: {
          labels,
          datasets: [{
            data,
            backgroundColor: colors.slice(0, labels.length),
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
        },
      });
    }
  }, [activeView, portfolio, marketData, cash]);

  // Handle trade
  const handleTrade = (isBuy, sym, qty, execPrice = null) => {
    const stock = marketData.find(s => s.symbol === sym);
    if (!stock) return;
    const usePrice = execPrice || stock.price;
    const cost = usePrice * qty;
    let newCash = cash;
    let newPositions = [...portfolio.positions];
    if (isBuy) {
      if (cost > cash) return;
      newCash -= cost;
      const posIndex = newPositions.findIndex(p => p.symbol === sym);
      if (posIndex !== -1) {
        const pos = newPositions[posIndex];
        const newShares = pos.shares + qty;
        const newAvgCost = (pos.avgCost * pos.shares + cost) / newShares;
        newPositions[posIndex] = { ...pos, shares: newShares, avgCost: newAvgCost };
      } else {
        newPositions.push({
          symbol: sym,
          shares: qty,
          avgCost: usePrice,
          value: 0,
          gain: 0,
          gainPercent: 0,
        });
      }
    } else {
      const posIndex = newPositions.findIndex(p => p.symbol === sym);
      if (posIndex === -1 || newPositions[posIndex].shares < qty) return;
      newPositions[posIndex].shares -= qty;
      if (newPositions[posIndex].shares <= 0) {
        newPositions = newPositions.filter(p => p.symbol !== sym);
      }
      newCash += cost;
    }
    setCash(newCash);
    setPortfolio(prev => ({ ...prev, positions: newPositions }));
    setTransactions(prev => [{
      timestamp: new Date().toLocaleString(),
      type: isBuy ? 'Buy' : 'Sell',
      symbol: sym,
      quantity: qty,
      price: usePrice,
      total: cost.toFixed(2),
    }, ...prev]);
  };

  // Place order
  const placeOrder = (isBuy) => {
    if (!orderSymbol || orderQuantity <= 0) return;
    const sym = orderSymbol.toUpperCase();
    if (orderType === 'market') {
      handleTrade(isBuy, sym, orderQuantity);
    } else {
      if (orderPrice <= 0) return;
      setPendingOrders(prev => [...prev, { symbol: sym, quantity: orderQuantity, price: orderPrice, isBuy }]);
    }
    setOrderSymbol('');
    setOrderQuantity(0);
    setOrderPrice(0);
  };

  // Add to watchlist
  const addToWatchlist = (stock) => {
    if (!watchlist.find(s => s.symbol === stock.symbol)) {
      setWatchlist([...watchlist, stock]);
    }
  };

  // Render Overview Dashboard
  const renderOverviewDashboard = () => (
    <div className="grid gap-6">
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white flex items-center space-x-2">
            <Globe className="h-6 w-6 text-blue-400" />
            <span>Market Overview</span>
          </h3>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-green-400">Market Open</span>
            </div>
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`p-2 rounded-lg transition-colors ${autoRefresh ? 'bg-green-500 text-white' : 'bg-slate-700 text-gray-400'}`}
            >
              <RefreshCw className={`h-4 w-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {indexData.map((index, idx) => {
            const isTreasury = index.label.includes('Treasury');
            const value = isTreasury ? `${index.price.toFixed(2)}%` : index.price.toFixed(2);
            const change = `${index.changePercent >= 0 ? '+' : ''}${index.changePercent.toFixed(2)}%`;
            const color = index.changePercent >= 0 ? 'text-green-400' : 'text-red-400';
            return (
              <div key={idx} className="bg-slate-700 rounded-xl p-4 text-center">
                <div className="text-sm text-gray-400 mb-1">{index.label}</div>
                <div className="text-lg font-bold text-white">{value}</div>
                <div className={`text-sm font-medium ${color}`}>{change}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-green-400" />
            <span>Top Gainers</span>
          </h3>
          <div className="space-y-3">
            {marketData
              .filter(stock => stock.changePercent > 0)
              .sort((a, b) => b.changePercent - a.changePercent)
              .slice(0, 5)
              .map(stock => (
                <motion.div
                  key={stock.id}
                  whileHover={{ scale: 1.02 }}
                  className="flex items-center justify-between p-3 bg-green-500/10 rounded-xl border border-green-500/20 cursor-pointer hover:bg-green-500/20 transition-colors"
                >
                  <div onClick={() => setSelectedStock(stock)}>
                    <div className="font-bold text-white">{stock.symbol}</div>
                    <div className="text-sm text-gray-400">{stock.sector} | Vol: {stock.volume.toLocaleString()} | Cap: ${(stock.marketCap / 1e9).toFixed(1)}B</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-white">${stock.price.toFixed(2)}</div>
                    <div className="text-sm font-medium text-green-400">+{stock.changePercent.toFixed(2)}%</div>
                  </div>
                  <button onClick={() => addToWatchlist(stock)} className="ml-2 text-blue-400">+</button>
                </motion.div>
              ))}
          </div>
        </div>
        <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center space-x-2">
            <TrendingDown className="h-5 w-5 text-red-400" />
            <span>Top Losers</span>
          </h3>
          <div className="space-y-3">
            {marketData
              .filter(stock => stock.changePercent < 0)
              .sort((a, b) => a.changePercent - b.changePercent)
              .slice(0, 5)
              .map(stock => (
                <motion.div
                  key={stock.id}
                  whileHover={{ scale: 1.02 }}
                  className="flex items-center justify-between p-3 bg-red-500/10 rounded-xl border border-red-500/20 cursor-pointer hover:bg-red-500/20 transition-colors"
                >
                  <div onClick={() => setSelectedStock(stock)}>
                    <div className="font-bold text-white">{stock.symbol}</div>
                    <div className="text-sm text-gray-400">{stock.sector} | Vol: {stock.volume.toLocaleString()} | Cap: ${(stock.marketCap / 1e9).toFixed(1)}B</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-white">${stock.price.toFixed(2)}</div>
                    <div className="text-sm font-medium text-red-400">{stock.changePercent.toFixed(2)}%</div>
                  </div>
                  <button onClick={() => addToWatchlist(stock)} className="ml-2 text-blue-400">+</button>
                </motion.div>
              ))}
          </div>
        </div>
      </div>
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-6">Market News</h3>
        <div className="space-y-4">
          {news.map(n => (
            <div key={n.id} className="p-4 bg-slate-700 rounded-xl">
              <div className="font-bold text-white">{n.title}</div>
              <div className="text-sm text-gray-400">{n.date} - {n.source}</div>
              <div className="text-gray-300">{n.content}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-6">Watchlist</h3>
        <div className="space-y-3">
          {watchlist.map(stock => (
            <div key={stock.id} className="flex justify-between p-3 bg-slate-700 rounded-xl">
              <div>{stock.symbol} - ${stock.price.toFixed(2)}</div>
              <div className={stock.changePercent > 0 ? 'text-green-400' : 'text-red-400'}>
                {stock.changePercent.toFixed(2)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // Render Portfolio View
  const renderPortfolio = () => (
    <div className="grid gap-6">
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-6">Your Positions</h3>
        <div className="space-y-4">
          {portfolio.positions.map((pos, idx) => (
            <div key={idx} className="flex justify-between items-center p-4 bg-slate-700 rounded-xl">
              <div>
                <div className="font-bold text-white">{pos.symbol}</div>
                <div className="text-sm text-gray-400">{pos.shares} shares @ ${pos.avgCost.toFixed(2)} avg</div>
              </div>
              <div className="text-right">
                <div className="font-bold text-white">${pos.value.toFixed(2)}</div>
                <div className={`text-sm ${pos.gainPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {pos.gainPercent.toFixed(2)}% (${pos.gain.toFixed(2)})
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-6">Pending Orders</h3>
        <div className="space-y-4">
          {pendingOrders.map((order, idx) => (
            <div key={idx} className="flex justify-between items-center p-4 bg-slate-700 rounded-xl">
              <div>
                {order.symbol} - {order.isBuy ? 'Buy' : 'Sell'} {order.quantity} @ ${order.price.toFixed(2)} (Limit)
              </div>
              <button onClick={() => setPendingOrders(prev => prev.filter((_, i) => i !== idx))} className="text-red-400">Cancel</button>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-6">Transaction History</h3>
        <div className="space-y-4">
          {transactions.map((t, idx) => (
            <div key={idx} className="p-4 bg-slate-700 rounded-xl">
              <div className="text-sm text-gray-400">{t.timestamp}</div>
              <div className="font-medium text-white">{t.type} {t.quantity} {t.symbol} @ ${t.price.toFixed(2)} - Total: ${t.total}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-6">Cash Balance</h3>
        <div className="text-2xl font-bold text-white">${cash.toLocaleString()}</div>
      </div>
    </div>
  );

  // Render Research View
  const renderResearch = () => (
    <div className="grid gap-6">
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-6">Stock Research</h3>
        <input
          type="text"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Search symbol or sector..."
          className="w-full p-3 bg-slate-700 rounded-xl text-white placeholder-gray-400"
        />
        <div className="space-y-4 mt-4">
          {marketData
            .filter(stock => stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) || stock.sector.toLowerCase().includes(searchTerm.toLowerCase()))
            .map(stock => (
              <motion.div
                key={stock.id}
                whileHover={{ scale: 1.02 }}
                onClick={() => setSelectedStock(stock)}
                className="flex justify-between p-4 bg-slate-700 rounded-xl cursor-pointer"
              >
                <div>
                  <div className="font-bold text-white">{stock.symbol} - {stock.sector}</div>
                  <div className="text-sm text-gray-400">Vol: {stock.volume.toLocaleString()} | Cap: ${(stock.marketCap / 1e9).toFixed(1)}B</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-white">${stock.price.toFixed(2)}</div>
                  <div className={`text-sm ${stock.changePercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {stock.changePercent.toFixed(2)}%
                  </div>
                </div>
              </motion.div>
            ))}
        </div>
      </div>
    </div>
  );

  // Render Trading View
  const renderTrading = () => (
    <div className="grid gap-6">
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-6">Place Order</h3>
        <div className="space-y-4">
          <input
            type="text"
            value={orderSymbol}
            onChange={e => setOrderSymbol(e.target.value)}
            placeholder="Symbol (e.g. AAPL)"
            className="w-full p-3 bg-slate-700 rounded-xl text-white placeholder-gray-400"
          />
          <input
            type="number"
            value={orderQuantity}
            onChange={e => setOrderQuantity(parseInt(e.target.value) || 0)}
            placeholder="Quantity"
            className="w-full p-3 bg-slate-700 rounded-xl text-white placeholder-gray-400"
          />
          <select
            value={orderType}
            onChange={e => setOrderType(e.target.value)}
            className="w-full p-3 bg-slate-700 rounded-xl text-white"
          >
            <option value="market">Market</option>
            <option value="limit">Limit</option>
          </select>
          {orderType === 'limit' && (
            <input
              type="number"
              value={orderPrice}
              onChange={e => setOrderPrice(parseFloat(e.target.value) || 0)}
              placeholder="Limit Price"
              className="w-full p-3 bg-slate-700 rounded-xl text-white placeholder-gray-400"
            />
          )}
          <div className="flex space-x-4">
            <button onClick={() => placeOrder(true)} className="flex-1 p-3 bg-green-500 rounded-xl text-white font-bold">Buy</button>
            <button onClick={() => placeOrder(false)} className="flex-1 p-3 bg-red-500 rounded-xl text-white font-bold">Sell</button>
          </div>
        </div>
      </div>
    </div>
  );

  // Render Analytics View
  const renderAnalytics = () => (
    <div className="grid gap-6">
      <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
        <h3 className="text-xl font-bold text-white mb-6">Portfolio Analytics</h3>
        <div className="space-y-4">
          <div>Total Value: ${portfolio.totalValue.toLocaleString()}</div>
          <div>Day Gain: {portfolio.dayGainPercent.toFixed(2)}% (${portfolio.dayGain.toLocaleString()})</div>
        </div>
        <canvas ref={pieCanvasRef} className="w-full h-64 mt-6" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="bg-slate-800 border-b border-slate-700 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-3 rounded-xl">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">SharkTank Investments</h1>
                <div className="text-sm text-gray-400">Professional Investment Platform</div>
              </div>
            </div>
            <div className="flex space-x-1">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'portfolio', label: 'Portfolio', icon: PieChart },
                { id: 'research', label: 'Research', icon: Search },
                { id: 'trading', label: 'Trading', icon: TrendingUp },
                { id: 'analytics', label: 'Analytics', icon: Activity }
              ].map(view => (
                <button
                  key={view.id}
                  onClick={() => setActiveView(view.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all ${activeView === view.id ? 'bg-blue-500 text-white' : 'text-gray-400 hover:text-white hover:bg-slate-700'}`}
                >
                  <view.icon className="h-4 w-4" />
                  <span>{view.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-6">
            <div className="text-right">
              <div className="text-lg font-bold text-white">
                ${portfolio.totalValue.toLocaleString()}
              </div>
              <div className={`text-sm ${portfolio.dayGainPercent >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {portfolio.dayGainPercent >= 0 ? '+' : ''}${portfolio.dayGain.toLocaleString()} ({portfolio.dayGainPercent.toFixed(2)}%)
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setAlertsEnabled(!alertsEnabled)}
                className={`p-2 rounded-lg transition-colors ${alertsEnabled ? 'bg-blue-500 text-white' : 'bg-slate-700 text-gray-400'}`}
              >
                <Bell className="h-4 w-4" />
              </button>
              <button className="p-2 bg-slate-700 text-gray-400 rounded-lg hover:text-white transition-colors">
                <Settings className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeView === 'overview' && renderOverviewDashboard()}
            {activeView === 'portfolio' && renderPortfolio()}
            {activeView === 'research' && renderResearch()}
            {activeView === 'trading' && renderTrading()}
            {activeView === 'analytics' && renderAnalytics()}
          </motion.div>
        </AnimatePresence>
      </div>
      {selectedStock && (
        <div className="fixed bottom-6 right-6 w-96 bg-slate-800 rounded-2xl border border-slate-700 shadow-2xl">
          <div className="flex items-center justify-between p-4 border-b border-slate-700">
            <div>
              <h4 className="font-bold text-white">{selectedStock.symbol}</h4>
              <div className="text-sm text-gray-400">${selectedStock.price.toFixed(2)} | Vol: {selectedStock.volume.toLocaleString()}</div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowTechnicals(!showTechnicals)}
                className={`p-1 rounded ${showTechnicals ? 'bg-blue-500 text-white' : 'text-gray-400'}`}
              >
                <BarChart3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setSelectedStock(null)}
                className="p-1 text-gray-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <canvas ref={chartCanvasRef} className="w-full h-48" />
        </div>
      )}
    </div>
  );
};

export default ProfessionalInvestmentDashboard;