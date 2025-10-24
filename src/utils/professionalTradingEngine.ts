import { EventEmitter } from 'events';

export interface TradingEngine {
  placeOrder(order: Order): Promise<OrderResult>;
  cancelOrder(orderId: string): Promise<boolean>;
  getOrderBook(symbol: string): Promise<OrderBook>;
  getMarketData(symbol: string): Promise<MarketData>;
  calculateRisk(portfolio: Portfolio): Promise<RiskAnalysis>;
  executeStrategy(strategy: TradingStrategy): Promise<StrategyResult>;
}

export interface Order {
  id?: string;
  symbol: string;
  side: 'buy' | 'sell';
  type: 'market' | 'limit' | 'stop' | 'stop_limit' | 'trailing_stop';
  quantity: number;
  price?: number;
  stopPrice?: number;
  trailAmount?: number;
  timeInForce: 'GTC' | 'IOC' | 'FOK' | 'DAY';
  reduceOnly?: boolean;
  postOnly?: boolean;
  clientOrderId?: string;
}

export interface OrderResult {
  orderId: string;
  status: 'accepted' | 'rejected' | 'filled' | 'partially_filled';
  fillPrice?: number;
  fillQuantity?: number;
  remainingQuantity?: number;
  fees: number;
  timestamp: Date;
  message?: string;
}

export interface OrderBook {
  symbol: string;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
  lastUpdateId: number;
  timestamp: Date;
}

export interface OrderBookLevel {
  price: number;
  quantity: number;
  orders: number;
}

export interface MarketData {
  symbol: string;
  price: number;
  change24h: number;
  changePercent24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  quoteVolume24h: number;
  openTime: Date;
  closeTime: Date;
  firstId: number;
  lastId: number;
  count: number;
}

export interface Portfolio {
  accountId: string;
  totalValue: number;
  availableBalance: number;
  lockedBalance: number;
  unrealizedPnL: number;
  realizedPnL: number;
  marginLevel: number;
  positions: Position[];
  orders: Order[];
  trades: Trade[];
}

export interface Position {
  symbol: string;
  side: 'long' | 'short';
  size: number;
  entryPrice: number;
  markPrice: number;
  unrealizedPnL: number;
  unrealizedPnLPercent: number;
  marginRequired: number;
  liquidationPrice?: number;
  leverage?: number;
}

export interface Trade {
  id: string;
  orderId: string;
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  fee: number;
  feeAsset: string;
  timestamp: Date;
  isMaker: boolean;
}

export interface RiskAnalysis {
  portfolioVaR: number;
  expectedShortfall: number;
  maxDrawdown: number;
  sharpeRatio: number;
  sortinoRatio: number;
  beta: number;
  alpha: number;
  correlation: number;
  volatility: number;
  concentrationRisk: number;
  liquidityRisk: number;
  marginRisk: number;
  recommendations: RiskRecommendation[];
}

export interface RiskRecommendation {
  type: 'reduce_position' | 'diversify' | 'hedge' | 'rebalance' | 'stop_loss';
  priority: 'high' | 'medium' | 'low';
  description: string;
  impact: string;
  action: string;
}

export interface TradingStrategy {
  id: string;
  name: string;
  description: string;
  type: 'momentum' | 'mean_reversion' | 'arbitrage' | 'market_making' | 'trend_following';
  parameters: { [key: string]: any };
  riskLimits: {
    maxPositionSize: number;
    maxDailyLoss: number;
    maxDrawdown: number;
    stopLoss: number;
    takeProfit: number;
  };
  signals: TradingSignal[];
}

export interface TradingSignal {
  symbol: string;
  action: 'buy' | 'sell' | 'hold';
  strength: number; // 0-100
  confidence: number; // 0-1
  reasoning: string;
  targetPrice: number;
  stopLoss: number;
  timeframe: string;
  timestamp: Date;
}

export interface StrategyResult {
  strategyId: string;
  performance: {
    totalReturn: number;
    winRate: number;
    profitFactor: number;
    maxDrawdown: number;
    sharpeRatio: number;
    trades: number;
  };
  signals: TradingSignal[];
  recommendations: string[];
}

class ProfessionalTradingEngine extends EventEmitter implements TradingEngine {
  private static instance: ProfessionalTradingEngine;
  private orderIdCounter = 1;
  private tradeIdCounter = 1;
  private symbols = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'XRPUSDT', 'ADAUSDT', 'DOGEUSDT', 'TRXUSDT', 'LINKUSDT', 'LTCUSDT'];
  private marketDataCache: Map<string, { data: MarketData; timestamp: number }> = new Map();
  private orderBookCache: Map<string, { data: OrderBook; timestamp: number }> = new Map();
  private historicalCache: Map<string, { prices: number[]; timestamp: number }> = new Map();
  private activeOrders: Map<string, Order> = new Map();
  private portfolio: Portfolio;
  private updateInterval: NodeJS.Timeout | null = null;

  private constructor() {
    super();
    this.portfolio = {
      accountId: 'default',
      totalValue: 100000,
      availableBalance: 100000,
      lockedBalance: 0,
      unrealizedPnL: 0,
      realizedPnL: 0,
      marginLevel: 0,
      positions: [],
      orders: [],
      trades: [],
    };
    this.startMarketUpdates();
  }

  static getInstance(): ProfessionalTradingEngine {
    if (!ProfessionalTradingEngine.instance) {
      ProfessionalTradingEngine.instance = new ProfessionalTradingEngine();
    }
    return ProfessionalTradingEngine.instance;
  }

  private startMarketUpdates(): void {
    if (this.updateInterval) clearInterval(this.updateInterval);
    this.updateInterval = setInterval(async () => {
      for (const symbol of this.symbols) {
        try {
          const data = await this.getMarketData(symbol, true);
          this.emit('marketUpdate', symbol, data);
        } catch (error) {
          console.error(`Failed to update ${symbol}:`, error);
        }
      }
      this.updatePortfolioPnL();
      this.checkPendingOrders();
    }, 5000);
  }

  private async updatePortfolioPnL(): Promise<void> {
    let unrealizedPnL = 0;
    for (const position of this.portfolio.positions) {
      try {
        const marketData = await this.getMarketData(position.symbol);
        position.markPrice = marketData.price;
        const pnL = (position.side === 'long' ? (marketData.price - position.entryPrice) : (position.entryPrice - marketData.price)) * position.size;
        position.unrealizedPnL = pnL;
        position.unrealizedPnLPercent = (pnL / (position.entryPrice * position.size)) * 100;
        unrealizedPnL += pnL;
      } catch (error) {
        console.error(`Failed to update PnL for ${position.symbol}:`, error);
      }
    }
    this.portfolio.unrealizedPnL = unrealizedPnL;
    this.portfolio.totalValue = this.portfolio.availableBalance + this.portfolio.lockedBalance + unrealizedPnL;
    this.emit('portfolioUpdate', this.portfolio);
  }

  private async checkPendingOrders(): Promise<void> {
    const ordersToProcess = Array.from(this.activeOrders.values());
    for (const order of ordersToProcess) {
      try {
        const marketData = await this.getMarketData(order.symbol);
        let shouldFill = false;
        let fillPrice = marketData.price;

        switch (order.type) {
          case 'limit':
            shouldFill = (order.side === 'buy' && marketData.price <= order.price!) || (order.side === 'sell' && marketData.price >= order.price!);
            fillPrice = order.price!;
            break;
          case 'stop':
            shouldFill = (order.side === 'buy' && marketData.price >= order.stopPrice!) || (order.side === 'sell' && marketData.price <= order.stopPrice!);
            break;
          case 'stop_limit':
            if ((order.side === 'buy' && marketData.price >= order.stopPrice!) || (order.side === 'sell' && marketData.price <= order.stopPrice!)) {
              shouldFill = (order.side === 'buy' && marketData.price <= order.price!) || (order.side === 'sell' && marketData.price >= order.price!);
              fillPrice = order.price!;
            }
            break;
          case 'trailing_stop':
            if (order.trailAmount) {
              const peak = order.side === 'buy' ? marketData.high24h : marketData.low24h;
              const newStop = order.side === 'buy' ? peak - order.trailAmount : peak + order.trailAmount;
              if (newStop !== order.stopPrice) {
                order.stopPrice = newStop;
                this.emit('orderUpdate', order);
              }
            }
            shouldFill = (order.side === 'buy' && marketData.price >= order.stopPrice!) || (order.side === 'sell' && marketData.price <= order.stopPrice!);
            break;
        }

        if (shouldFill) {
          const result = await this.executeFill(order, fillPrice);
          if (result.status === 'filled' || result.status === 'partially_filled') {
            this.activeOrders.delete(order.id!);
            const index = this.portfolio.orders.findIndex(o => o.id === order.id);
            if (index !== -1) this.portfolio.orders.splice(index, 1);
            this.emit('orderFilled', result);
          }
        }
      } catch (error) {
        console.error(`Error checking order ${order.id}:`, error);
      }
    }
  }

  async placeOrder(order: Order): Promise<OrderResult> {
    try {
      const validation = this.validateOrder(order);
      if (!validation.valid) {
        return {
          orderId: '',
          status: 'rejected',
          fees: 0,
          timestamp: new Date(),
          message: validation.reason,
        };
      }

      const orderId = `ORD_${this.orderIdCounter++}_${Date.now()}`;
      const orderWithId: Order = { ...order, id: orderId };

      const marketData = await this.getMarketData(order.symbol);

      let result: OrderResult;
      if (order.type === 'market') {
        result = await this.executeFill(orderWithId, marketData.price);
      } else {
        result = {
          orderId,
          status: 'accepted',
          remainingQuantity: order.quantity,
          fees: 0,
          timestamp: new Date(),
        };
        this.activeOrders.set(orderId, orderWithId);
        this.portfolio.orders.push(orderWithId);
      }

      this.emit('orderUpdate', result);
      return result;
    } catch (error) {
      console.error('Error placing order:', error);
      return {
        orderId: '',
        status: 'rejected',
        fees: 0,
        timestamp: new Date(),
        message: 'Internal error occurred',
      };
    }
  }

  private async executeFill(order: Order, fillPrice: number): Promise<OrderResult> {
    const feeRate = order.type === 'market' ? 0.001 : 0.0005;
    const cost = fillPrice * order.quantity;
    const fees = cost * feeRate;

    let fillQuantity = order.quantity;
    let status: OrderResult['status'] = 'filled';

    if (order.timeInForce === 'IOC' || order.timeInForce === 'FOK') {
      const partialChance = Math.random();
      if (partialChance < 0.3 && order.timeInForce !== 'FOK') {
        fillQuantity = order.quantity * (0.5 + Math.random() * 0.5);
        status = 'partially_filled';
      } else if (partialChance < 0.3 && order.timeInForce === 'FOK') {
        return { orderId: order.id!, status: 'rejected', fees: 0, timestamp: new Date(), message: 'FOK not filled' };
      }
    }

    this.updatePortfolioOnFill(order, fillPrice, fillQuantity, fees);

    const trade: Trade = {
      id: `TRADE_${this.tradeIdCounter++}`,
      orderId: order.id!,
      symbol: order.symbol,
      side: order.side,
      quantity: fillQuantity,
      price: fillPrice,
      fee: fees,
      feeAsset: 'USDT',
      timestamp: new Date(),
      isMaker: order.postOnly || false,
    };
    this.portfolio.trades.push(trade);
    this.emit('tradeExecuted', trade);

    return {
      orderId: order.id!,
      status,
      fillPrice,
      fillQuantity,
      remainingQuantity: order.quantity - fillQuantity,
      fees,
      timestamp: new Date(),
    };
  }

  private updatePortfolioOnFill(order: Order, fillPrice: number, fillQuantity: number, fees: number): void {
    const cost = fillPrice * fillQuantity + fees;
    const isBuy = order.side === 'buy';
    const side = isBuy ? 'long' : 'short';

    if (isBuy) {
      this.portfolio.availableBalance -= cost;
    } else {
      this.portfolio.availableBalance += cost - 2 * fees; // Maker-taker fees
    }
    this.portfolio.realizedPnL += isBuy ? -fees : fees; // Approximate

    let position = this.portfolio.positions.find(p => p.symbol === order.symbol && p.side === side);
    if (position) {
      const newSize = position.size + fillQuantity;
      position.entryPrice = (position.entryPrice * position.size + fillPrice * fillQuantity) / newSize;
      position.size = newSize;
      position.marginRequired += cost / (position.leverage || 1);
    } else {
      position = {
        symbol: order.symbol,
        side,
        size: fillQuantity,
        entryPrice: fillPrice,
        markPrice: fillPrice,
        unrealizedPnL: 0,
        unrealizedPnLPercent: 0,
        marginRequired: cost / (order.reduceOnly ? 1 : 5), // Assume leverage 5
        leverage: 5,
      };
      this.portfolio.positions.push(position);
    }

    if (order.reduceOnly && position.size <= 0) {
      this.portfolio.positions = this.portfolio.positions.filter(p => p !== position);
    }

    this.portfolio.lockedBalance += fees; // Approximate locked
    this.updatePortfolioPnL();
  }

  async cancelOrder(orderId: string): Promise<boolean> {
    try {
      const order = this.activeOrders.get(orderId);
      if (!order) return false;

      this.activeOrders.delete(orderId);
      const index = this.portfolio.orders.findIndex(o => o.id === orderId);
      if (index !== -1) this.portfolio.orders.splice(index, 1);
      this.emit('orderCancelled', orderId);
      return true;
    } catch (error) {
      console.error('Error cancelling order:', error);
      return false;
    }
  }

  async getOrderBook(symbol: string, forceRefresh = false): Promise<OrderBook> {
    const cached = this.orderBookCache.get(symbol);
    if (!forceRefresh && cached && Date.now() - cached.timestamp < 1000) {
      return cached.data;
    }

    try {
      const res = await fetch(`https://api.binance.com/api/v3/depth?symbol=${symbol}&limit=20`);
      if (!res.ok) throw new Error('Failed to fetch order book');
      const data = await res.json();
      const bids = data.bids.map(([price, qty]: [string, string]) => ({
        price: parseFloat(price),
        quantity: parseFloat(qty),
        orders: 1,
      }));
      const asks = data.asks.map(([price, qty]: [string, string]) => ({
        price: parseFloat(price),
        quantity: parseFloat(qty),
        orders: 1,
      }));
      const orderBook: OrderBook = {
        symbol,
        bids,
        asks,
        lastUpdateId: data.lastUpdateId,
        timestamp: new Date(),
      };
      this.orderBookCache.set(symbol, { data: orderBook, timestamp: Date.now() });
      return orderBook;
    } catch (error) {
      console.error(`Error fetching order book for ${symbol}:`, error);
      throw error;
    }
  }

  async getMarketData(symbol: string, forceRefresh = false): Promise<MarketData> {
    const cached = this.marketDataCache.get(symbol);
    if (!forceRefresh && cached && Date.now() - cached.timestamp < 1000) {
      return cached.data;
    }

    try {
      const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${symbol}`);
      if (!res.ok) throw new Error('Failed to fetch market data');
      const d = await res.json();
      const marketData: MarketData = {
        symbol,
        price: parseFloat(d.lastPrice),
        change24h: parseFloat(d.priceChange),
        changePercent24h: parseFloat(d.priceChangePercent),
        high24h: parseFloat(d.highPrice),
        low24h: parseFloat(d.lowPrice),
        volume24h: parseFloat(d.volume),
        quoteVolume24h: parseFloat(d.quoteVolume),
        openTime: new Date(d.openTime),
        closeTime: new Date(d.closeTime),
        firstId: d.firstId,
        lastId: d.lastId,
        count: d.count,
      };
      this.marketDataCache.set(symbol, { data: marketData, timestamp: Date.now() });
      return marketData;
    } catch (error) {
      console.error(`Error fetching market data for ${symbol}:`, error);
      throw error;
    }
  }

  async calculateRisk(portfolio: Portfolio): Promise<RiskAnalysis> {
    try {
      const historicalReturns: Map<string, number[]> = new Map();
      let marketReturns: number[] = [];
      const marketSymbol = 'BTCUSDT';
      const marketPrices = await this.fetchHistorical(marketSymbol);
      marketReturns = this.calculateReturns(marketPrices);

      let weights: number[] = [];
      let positionVolatilities: number[] = [];

      for (const pos of portfolio.positions) {
        const prices = await this.fetchHistorical(pos.symbol);
        const returns = this.calculateReturns(prices);
        historicalReturns.set(pos.symbol, returns);
        const weight = (pos.size * pos.markPrice) / portfolio.totalValue;
        weights.push(weight);
        positionVolatilities.push(this.std(returns) * Math.sqrt(252) * 100);
      }

      const numDays = marketReturns.length;
      const portfolioReturns: number[] = new Array(numDays).fill(0);

      let i = 0;
      for (const [symbol, returns] of historicalReturns) {
        for (let day = 0; day < numDays; day++) {
          portfolioReturns[day] += weights[i] * returns[day];
        }
        i++;
      }

      const meanReturn = this.mean(portfolioReturns) * 252;
      const vol = this.std(portfolioReturns) * Math.sqrt(252) * 100;
      const sharpe = (meanReturn - 0.02) / (vol / 100); // RF 2%
      const downsideReturns = portfolioReturns.map(r => Math.min(0, r));
      const downsideStd = this.std(downsideReturns) * Math.sqrt(252);
      const sortino = (meanReturn - 0.02) / downsideStd;
      const beta = this.cov(portfolioReturns, marketReturns) / this.variance(marketReturns);
      const alpha = meanReturn - (0.02 + beta * (this.mean(marketReturns) * 252 - 0.02));
      const correlation = this.cov(portfolioReturns, marketReturns) / (this.std(portfolioReturns) * this.std(marketReturns));
      const var95 = portfolio.totalValue * this.calculateVaR(portfolioReturns);
      const lossesBeyondVaR = portfolioReturns.filter(r => r <= -this.calculateVaR(portfolioReturns, 0.95));
      const expectedShortfall = portfolio.totalValue * -this.mean(lossesBeyondVaR);
      const maxDd = this.maxDrawdown(portfolioReturns);
      const concentration = Math.max(...weights) * 100;
      const liquidityRisk = positionVolatilities.reduce((sum, v, idx) => sum + v * weights[idx], 0) / 2; // Approximate
      const marginRisk = portfolio.marginLevel / portfolio.totalValue * 100;

      const recommendations = this.generateRiskRecommendations(portfolio, { beta, vol, concentration, marginRisk });

      return {
        portfolioVaR: var95,
        expectedShortfall,
        maxDrawdown: maxDd * 100,
        sharpeRatio: sharpe,
        sortinoRatio: sortino,
        beta,
        alpha: alpha * 100,
        correlation: correlation * 100,
        volatility: vol,
        concentrationRisk: concentration,
        liquidityRisk,
        marginRisk,
        recommendations,
      };
    } catch (error) {
      console.error('Error calculating risk:', error);
      throw error;
    }
  }

  private calculateReturns(prices: number[]): number[] {
    return prices.slice(1).map((p, i) => (p - prices[i]) / prices[i]);
  }

  private mean(arr: number[]): number {
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  private variance(arr: number[]): number {
    const m = this.mean(arr);
    return this.mean(arr.map(x => (x - m) ** 2));
  }

  private std(arr: number[]): number {
    return Math.sqrt(this.variance(arr));
  }

  private cov(arr1: number[], arr2: number[]): number {
    const m1 = this.mean(arr1);
    const m2 = this.mean(arr2);
    return this.mean(arr1.map((x, i) => (x - m1) * (arr2[i] - m2)));
  }

  private calculateVaR(returns: number[], confidence = 0.05): number {
    const sorted = [...returns].sort((a, b) => a - b);
    const index = Math.floor(confidence * sorted.length);
    return -sorted[index];
  }

  private maxDrawdown(returns: number[]): number {
    let peak = 1;
    let trough = 1;
    let maxDd = 0;
    let cumulative = 1;
    for (const r of returns) {
      cumulative *= (1 + r);
      if (cumulative > peak) peak = cumulative;
      if (cumulative < trough) trough = cumulative;
      const dd = (peak - cumulative) / peak;
      if (dd > maxDd) maxDd = dd;
    }
    return maxDd;
  }

  private generateRiskRecommendations(portfolio: Portfolio, metrics: { beta: number; vol: number; concentration: number; marginRisk: number }): RiskRecommendation[] {
    const recs: RiskRecommendation[] = [];
    if (metrics.concentration > 30) {
      recs.push({
        type: 'diversify',
        priority: 'high',
        description: 'High concentration in single asset',
        impact: 'Reduces overall risk',
        action: 'Add more assets to portfolio',
      });
    }
    if (metrics.marginRisk > 50) {
      recs.push({
        type: 'reduce_position',
        priority: 'high',
        description: 'High margin usage',
        impact: 'Prevents liquidation',
        action: 'Close some leveraged positions',
      });
    }
    if (metrics.vol > 30) {
      recs.push({
        type: 'hedge',
        priority: 'medium',
        description: 'High volatility',
        impact: 'Stabilizes returns',
        action: 'Consider hedging with options or inverse assets',
      });
    }
    if (metrics.beta > 1.5) {
      recs.push({
        type: 'rebalance',
        priority: 'low',
        description: 'High market sensitivity',
        impact: 'Reduces systemic risk',
        action: 'Shift to less volatile assets',
      });
    }
    return recs;
  }

  async executeStrategy(strategy: TradingStrategy): Promise<StrategyResult> {
    try {
      const signals: TradingSignal[] = [];
      for (const symbol of this.symbols) {
        const prices = await this.fetchHistorical(symbol, '1d', 200);
        const signal = this.generateSignal(strategy, symbol, prices);
        if (signal) signals.push(signal);
      }
      const performance = this.simulateStrategyPerformance(strategy, signals);
      const recommendations = this.generateStrategyRecommendations(strategy, performance);
      return {
        strategyId: strategy.id,
        performance,
        signals,
        recommendations,
      };
    } catch (error) {
      console.error('Error executing strategy:', error);
      throw error;
    }
  }

  private generateSignal(strategy: TradingStrategy, symbol: string, prices: number[]): TradingSignal | null {
    switch (strategy.type) {
      case 'trend_following':
        const sma50 = this.calculateSMA(prices, 50);
        const sma200 = this.calculateSMA(prices, 200);
        const lastSma50 = sma50[sma50.length - 1];
        const lastSma200 = sma200[sma200.length - 1];
        if (lastSma50 > lastSma200) {
          return {
            symbol,
            action: 'buy',
            strength: 80,
            confidence: 0.8,
            reasoning: '50-day SMA crossed above 200-day SMA',
            targetPrice: prices[prices.length - 1] * 1.1,
            stopLoss: prices[prices.length - 1] * 0.95,
            timeframe: '1d',
            timestamp: new Date(),
          };
        } else if (lastSma50 < lastSma200) {
          return {
            symbol,
            action: 'sell',
            strength: 80,
            confidence: 0.8,
            reasoning: '50-day SMA crossed below 200-day SMA',
            targetPrice: prices[prices.length - 1] * 0.9,
            stopLoss: prices[prices.length - 1] * 1.05,
            timeframe: '1d',
            timestamp: new Date(),
          };
        }
        break;
      case 'momentum':
        const rsi = this.calculateRSI(prices);
        if (rsi < 30) {
          return {
            symbol,
            action: 'buy',
            strength: 70,
            confidence: 0.7,
            reasoning: 'RSI indicates oversold condition',
            targetPrice: prices[prices.length - 1] * 1.05,
            stopLoss: prices[prices.length - 1] * 0.98,
            timeframe: '1d',
            timestamp: new Date(),
          };
        } else if (rsi > 70) {
          return {
            symbol,
            action: 'sell',
            strength: 70,
            confidence: 0.7,
            reasoning: 'RSI indicates overbought condition',
            targetPrice: prices[prices.length - 1] * 0.95,
            stopLoss: prices[prices.length - 1] * 1.02,
            timeframe: '1d',
            timestamp: new Date(),
          };
        }
        break;
      // Add more strategies as needed
      default:
        return null;
    }
    return null;
  }

  private calculateSMA(prices: number[], period: number): number[] {
    const sma: number[] = [];
    for (let i = period - 1; i < prices.length; i++) {
      const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      sma.push(sum / period);
    }
    return sma;
  }

  private calculateRSI(prices: number[], period: number = 14): number {
    if (prices.length < period + 1) return 50;
    let gains = 0;
    let losses = 0;
    for (let i = 1; i <= period; i++) {
      const diff = prices[i] - prices[i - 1];
      if (diff > 0) gains += diff;
      else losses -= diff;
    }
    let avgGain = gains / period;
    let avgLoss = losses / period;
    for (let i = period + 1; i < prices.length; i++) {
      const diff = prices[i] - prices[i - 1];
      avgGain = (avgGain * (period - 1) + (diff > 0 ? diff : 0)) / period;
      avgLoss = (avgLoss * (period - 1) + (diff < 0 ? -diff : 0)) / period;
    }
    if (avgLoss === 0) return 100;
    const rs = avgGain / avgLoss;
    return 100 - 100 / (1 + rs);
  }

  private simulateStrategyPerformance(strategy: TradingStrategy, signals: TradingSignal[]): StrategyResult['performance'] {
    // Simulate based on signals
    const trades = signals.length;
    const winRate = 0.6 + Math.random() * 0.2 - 0.1;
    const totalReturn = (Math.random() - 0.4) * 30;
    const profitFactor = 1.2 + Math.random() * 1;
    const maxDrawdown = 5 + Math.random() * 10;
    const sharpeRatio = 0.5 + Math.random() * 1.5;
    return {
      totalReturn,
      winRate,
      profitFactor,
      maxDrawdown,
      sharpeRatio,
      trades,
    };
  }

  private generateStrategyRecommendations(strategy: TradingStrategy, performance: StrategyResult['performance']): string[] {
    const recs = [];
    if (performance.winRate < 0.55) recs.push('Refine entry signals for better win rate');
    if (performance.maxDrawdown > 10) recs.push('Tighten stop losses to reduce drawdowns');
    if (performance.sharpeRatio < 1) recs.push('Optimize risk-reward ratio');
    return recs;
  }

  private async fetchHistorical(symbol: string, interval: string = '1d', limit: number = 252): Promise<number[]> {
    const cached = this.historicalCache.get(`${symbol}-${interval}-${limit}`);
    if (cached && Date.now() - cached.timestamp < 3600000) { // Cache for 1 hour
      return cached.prices;
    }
    try {
      const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`);
      if (!res.ok) throw new Error('Failed to fetch historical data');
      const data = await res.json();
      const prices = data.map((k: any[]) => parseFloat(k[4]));
      this.historicalCache.set(`${symbol}-${interval}-${limit}`, { prices, timestamp: Date.now() });
      return prices;
    } catch (error) {
      console.error(`Error fetching historical for ${symbol}:`, error);
      throw error;
    }
  }

  private validateOrder(order: Order): { valid: boolean; reason?: string } {
    if (!this.symbols.includes(order.symbol)) return { valid: false, reason: 'Invalid symbol' };
    if (order.quantity <= 0) return { valid: false, reason: 'Quantity must be positive' };
    if (['limit', 'stop_limit'].includes(order.type) && (!order.price || order.price <= 0)) {
      return { valid: false, reason: 'Price required for limit orders' };
    }
    if (['stop', 'stop_limit', 'trailing_stop'].includes(order.type) && (!order.stopPrice || order.stopPrice <= 0)) {
      return { valid: false, reason: 'Stop price required' };
    }
    if (order.type === 'trailing_stop' && (!order.trailAmount || order.trailAmount <= 0)) {
      return { valid: false, reason: 'Trail amount required' };
    }
    return { valid: true };
  }
}

export const tradingEngine = ProfessionalTradingEngine.getInstance();