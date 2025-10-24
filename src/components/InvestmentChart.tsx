import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, BarChart3, Activity, Maximize2 } from 'lucide-react';

interface Stock {
  id: string;
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  priceHistory: PricePoint[];
}

interface PricePoint {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface InvestmentChartProps {
  stock: Stock;
  timeframe: '1D' | '1W' | '1M' | '3M' | '1Y';
  onTimeframeChange: (timeframe: '1D' | '1W' | '1M' | '3M' | '1Y') => void;
}

const InvestmentChart: React.FC<InvestmentChartProps> = ({ stock, timeframe, onTimeframeChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartType, setChartType] = useState<'line' | 'candlestick'>('line');
  const [showIndicators, setShowIndicators] = useState(true);
  const [showVolume, setShowVolume] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hover, setHover] = useState<{ index: number; clientX: number; clientY: number } | null>(null);

  useEffect(() => {
    drawChart();
  }, [stock, timeframe, chartType, showIndicators, showVolume, hover]);

  useEffect(() => {
    const handleResize = () => drawChart();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [stock, timeframe, chartType, showIndicators, showVolume, hover]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  const getTimeframeData = () => {
    const now = new Date();
    let daysBack = 1;
    
    switch (timeframe) {
      case '1D': daysBack = 1; break;
      case '1W': daysBack = 7; break;
      case '1M': daysBack = 30; break;
      case '3M': daysBack = 90; break;
      case '1Y': daysBack = 365; break;
    }

    const cutoffDate = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);
    return stock.priceHistory.filter(point => point.timestamp >= cutoffDate);
  };

  const calculateSMA = (data: PricePoint[], period: number) => {
    const sma: (number | null)[] = [];
    for (let i = 0; i < data.length; i++) {
      if (i < period - 1) {
        sma.push(null);
      } else {
        const sum = data.slice(i - period + 1, i + 1).reduce((acc, p) => acc + p.close, 0);
        sma.push(sum / period);
      }
    }
    return sma;
  };

  const calculateRSI = (data: PricePoint[], period: number = 14) => {
    if (data.length <= period) return null;
    const rsi: number[] = [];
    let gainSum = 0;
    let lossSum = 0;
    for (let i = 1; i <= period; i++) {
      const diff = data[i].close - data[i - 1].close;
      if (diff > 0) gainSum += diff;
      else lossSum += Math.abs(diff);
    }
    let avgGain = gainSum / period;
    let avgLoss = lossSum / period;
    let rs = avgGain / avgLoss || 0; // Avoid division by zero
    rsi.push(100 - 100 / (1 + rs));
    for (let i = period + 1; i < data.length; i++) {
      const diff = data[i].close - data[i - 1].close;
      const currGain = diff > 0 ? diff : 0;
      const currLoss = Math.abs(diff < 0 ? diff : 0);
      avgGain = (avgGain * (period - 1) + currGain) / period;
      avgLoss = (avgLoss * (period - 1) + currLoss) / period;
      rs = avgGain / avgLoss || 0;
      rsi.push(100 - 100 / (1 + rs));
    }
    return rsi;
  };

  const drawChart = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const data = getTimeframeData();
    if (data.length === 0) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const width = rect.width;
    const height = rect.height;
    const padding = 60;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    let priceAreaHeight = height - 2 * padding;
    let volumeAreaHeight = 0;
    let volumeTop = 0;
    if (showVolume) {
      priceAreaHeight *= 0.8;
      volumeAreaHeight = (height - 2 * padding) * 0.2;
      volumeTop = padding + priceAreaHeight;
    }

    const allPrices = data.flatMap(d => [d.high, d.low]);
    const minPrice = Math.min(...allPrices) * 0.95;
    const maxPrice = Math.max(...allPrices) * 1.05;
    const priceRange = maxPrice - minPrice;

    const volumes = data.map(d => d.volume);
    const maxVolume = Math.max(...volumes);

    // Draw vertical grid lines
    ctx.strokeStyle = '#f1f3f4';
    ctx.lineWidth = 1;
    const timeStep = Math.max(1, Math.floor(data.length / 10));
    for (let i = 0; i < data.length; i += timeStep) {
      const x = padding + (width - 2 * padding) * (i / (data.length - 1));
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, height - padding);
      ctx.stroke();
    }

    // Draw horizontal grid lines for price
    for (let i = 0; i <= 10; i++) {
      const y = padding + priceAreaHeight * (i / 10);
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
    }

    // Draw horizontal grid lines for volume if shown
    if (showVolume) {
      for (let i = 0; i <= 3; i++) {
        const y = volumeTop + volumeAreaHeight * (i / 3);
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
      }
    }

    // Draw price labels
    ctx.fillStyle = '#5f6368';
    ctx.font = '12px Inter';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 10; i++) {
      const price = minPrice + (priceRange * (10 - i) / 10);
      const y = padding + priceAreaHeight * (i / 10);
      ctx.fillText(`$${price.toFixed(2)}`, padding - 10, y + 4);
    }

    // Draw time labels
    ctx.textAlign = 'center';
    for (let i = 0; i < data.length; i += timeStep) {
      const x = padding + (width - 2 * padding) * (i / (data.length - 1));
      const date = data[i].timestamp;
      const label = timeframe === '1D' 
        ? date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      ctx.fillText(label, x, height - padding + 20);
    }

    // Draw main chart
    if (chartType === 'line') {
      ctx.strokeStyle = stock.changePercent >= 0 ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 3;
      ctx.beginPath();

      data.forEach((point, index) => {
        const x = padding + (width - 2 * padding) * (index / (data.length - 1));
        const y = padding + priceAreaHeight * (1 - (point.close - minPrice) / priceRange);
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      ctx.globalAlpha = 0.1;
      ctx.fillStyle = stock.changePercent >= 0 ? '#22c55e' : '#ef4444';
      ctx.lineTo(width - padding, padding + priceAreaHeight);
      ctx.lineTo(padding, padding + priceAreaHeight);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (chartType === 'candlestick') {
      const candleWidth = Math.max(2, (width - 2 * padding) / data.length * 0.8);

      data.forEach((point, index) => {
        const x = padding + (width - 2 * padding) * (index / (data.length - 1));
        const openY = padding + priceAreaHeight * (1 - (point.open - minPrice) / priceRange);
        const closeY = padding + priceAreaHeight * (1 - (point.close - minPrice) / priceRange);
        const highY = padding + priceAreaHeight * (1 - (point.high - minPrice) / priceRange);
        const lowY = padding + priceAreaHeight * (1 - (point.low - minPrice) / priceRange);

        const isGreen = point.close >= point.open;
        ctx.fillStyle = isGreen ? '#22c55e' : '#ef4444';
        ctx.strokeStyle = isGreen ? '#22c55e' : '#ef4444';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(x, highY);
        ctx.lineTo(x, lowY);
        ctx.stroke();

        const bodyTop = Math.min(openY, closeY);
        const bodyHeight = Math.abs(closeY - openY);
        ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);
      });
    }

    // Draw technical indicators if enabled
    if (showIndicators) {
      const sma20 = calculateSMA(data, 20);
      const sma50 = calculateSMA(data, 50);

      // SMA 20
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      let started = false;
      data.forEach((point, index) => {
        if (sma20[index] === null) return;
        const x = padding + (width - 2 * padding) * (index / (data.length - 1));
        const y = padding + priceAreaHeight * (1 - (sma20[index]! - minPrice) / priceRange);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();

      // SMA 50
      ctx.strokeStyle = '#f59e0b';
      ctx.setLineDash([]);
      ctx.beginPath();
      started = false;
      data.forEach((point, index) => {
        if (sma50[index] === null) return;
        const x = padding + (width - 2 * padding) * (index / (data.length - 1));
        const y = padding + priceAreaHeight * (1 - (sma50[index]! - minPrice) / priceRange);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
    }

    // Draw volume if enabled
    if (showVolume) {
      const candleWidth = chartType === 'candlestick' ? Math.max(2, (width - 2 * padding) / data.length * 0.8) : 4;
      data.forEach((point, index) => {
        const x = padding + (width - 2 * padding) * (index / (data.length - 1));
        const barHeight = (point.volume / maxVolume) * volumeAreaHeight;
        ctx.fillStyle = point.close >= point.open ? '#22c55e60' : '#ef444460';
        ctx.fillRect(x - candleWidth / 2, volumeTop + volumeAreaHeight - barHeight, candleWidth, barHeight);
      });
    }

    // Draw hover crosshair
    if (hover) {
      const index = hover.index;
      const x = padding + (width - 2 * padding) * (index / (data.length - 1));
      ctx.save();
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(x, padding);
      ctx.lineTo(x, showVolume ? volumeTop + volumeAreaHeight : height - padding);
      ctx.stroke();
      ctx.restore();

      const point = data[index];
      const py = padding + priceAreaHeight * (1 - (point.close - minPrice) / priceRange);
      ctx.beginPath();
      ctx.arc(x, py, 5, 0, 2 * Math.PI);
      ctx.fillStyle = point.close >= point.open ? '#22c55e' : '#ef4444';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };

  const timeframes = [
    { id: '1D', label: '1D' },
    { id: '1W', label: '1W' },
    { id: '1M', label: '1M' },
    { id: '3M', label: '3M' },
    { id: '1Y', label: '1Y' }
  ] as const;

  const chartTypes = [
    { id: 'line', label: 'Line', icon: Activity },
    { id: 'candlestick', label: 'Candles', icon: BarChart3 }
  ] as const;

  const data = getTimeframeData();
  const sma20 = calculateSMA(data, 20);
  const sma50 = calculateSMA(data, 50);
  const rsi = calculateRSI(data);
  const currentSma20 = sma20[sma20.length - 1] ?? 'N/A';
  const currentSma50 = sma50[sma50.length - 1] ?? 'N/A';
  const currentRsi = rsi ? rsi[rsi.length - 1] : 'N/A';

  return (
    <div ref={containerRef} className="bg-white rounded-2xl shadow-lg overflow-hidden">
      {/* Chart Header */}
      <div className="p-6 border-b border-duolingo-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-duolingo-gray-800">{stock.symbol} Chart</h3>
            <div className="flex items-center space-x-4 text-sm text-duolingo-gray-600">
              <span>${stock.price.toFixed(2)}</span>
              <span className={`flex items-center ${
                stock.changePercent >= 0 ? 'text-duolingo-green' : 'text-duolingo-red'
              }`}>
                {stock.changePercent >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
              </span>
            </div>
          </div>
          <button
            onClick={toggleFullscreen}
            className="p-2 text-duolingo-gray-600 hover:text-duolingo-gray-800 hover:bg-duolingo-gray-100 rounded-xl transition-colors"
          >
            <Maximize2 className="h-5 w-5" />
          </button>
        </div>

        {/* Chart Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Timeframe Selector */}
          <div className="flex bg-duolingo-gray-100 rounded-xl p-1">
            {timeframes.map(tf => (
              <button
                key={tf.id}
                onClick={() => onTimeframeChange(tf.id)}
                className={`px-3 py-2 rounded-lg font-medium transition-all ${
                  timeframe === tf.id
                    ? 'bg-white text-duolingo-gray-800 shadow-sm'
                    : 'text-duolingo-gray-600 hover:text-duolingo-gray-800'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          {/* Chart Type Selector */}
          <div className="flex bg-duolingo-gray-100 rounded-xl p-1">
            {chartTypes.map(type => (
              <button
                key={type.id}
                onClick={() => setChartType(type.id)}
                className={`flex items-center space-x-1 px-3 py-2 rounded-lg font-medium transition-all ${
                  chartType === type.id
                    ? 'bg-white text-duolingo-gray-800 shadow-sm'
                    : 'text-duolingo-gray-600 hover:text-duolingo-gray-800'
                }`}
              >
                <type.icon className="h-4 w-4" />
                <span>{type.label}</span>
              </button>
            ))}
          </div>

          {/* Volume Toggle */}
          <button
            onClick={() => setShowVolume(!showVolume)}
            className={`flex items-center space-x-1 px-3 py-2 rounded-xl font-medium transition-all ${
              showVolume
                ? 'bg-white text-duolingo-gray-800 shadow-sm'
                : 'text-duolingo-gray-600 hover:text-duolingo-gray-800 bg-duolingo-gray-100'
            }`}
          >
            <TrendingUp className="h-4 w-4" />
            <span>Volume</span>
          </button>

          {/* Indicators Toggle */}
          <button
            onClick={() => setShowIndicators(!showIndicators)}
            className={`px-4 py-2 rounded-xl font-medium transition-all ${
              showIndicators
                ? 'bg-duolingo-blue text-white'
                : 'bg-duolingo-gray-200 text-duolingo-gray-600'
            }`}
          >
            Indicators
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          className={`w-full ${isFullscreen ? 'h-[80vh]' : 'h-80'} cursor-crosshair`}
          style={{ display: 'block' }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const clientX = e.clientX;
            const clientY = e.clientY;
            const chartWidth = rect.width - 2 * 60; // padding
            let index = Math.round((mouseX - 60) / chartWidth * (data.length - 1));
            index = Math.max(0, Math.min(index, data.length - 1));
            setHover({ index, clientX, clientY });
          }}
          onMouseLeave={() => setHover(null)}
        />

        {/* Hover Tooltip */}
        {hover && (
          <div
            className="absolute z-50 bg-white rounded-lg shadow-xl p-4 border border-duolingo-gray-200 text-sm"
            style={{
              left: `${hover.clientX + 10 > window.innerWidth - 200 ? hover.clientX - 210 : hover.clientX + 10}px`,
              top: `${hover.clientY + 10}px`,
            }}
          >
            {(() => {
              const point = data[hover.index];
              const isUp = point.close >= point.open;
              const change = ((point.close - point.open) / point.open * 100).toFixed(2);
              const dateStr = timeframe === '1D'
                ? point.timestamp.toLocaleTimeString()
                : point.timestamp.toLocaleDateString();
              return (
                <>
                  <div className="font-bold mb-1">{stock.symbol} - {dateStr}</div>
                  <div>Open: ${point.open.toFixed(2)}</div>
                  <div>High: ${point.high.toFixed(2)}</div>
                  <div>Low: ${point.low.toFixed(2)}</div>
                  <div className={isUp ? 'text-duolingo-green' : 'text-duolingo-red'}>
                    Close: ${point.close.toFixed(2)} ({isUp ? '+' : ''}{change}%)
                  </div>
                  <div>Volume: {point.volume.toLocaleString()}</div>
                </>
              );
            })()}
          </div>
        )}
        
        {/* Chart Overlay Info */}
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-xl p-3 shadow-lg">
          <div className="space-y-1 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-duolingo-green rounded-full"></div>
              <span>Current: ${stock.price.toFixed(2)}</span>
            </div>
            {showIndicators && (
              <>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-1 bg-duolingo-blue"></div>
                  <span>SMA20: {typeof currentSma20 === 'number' ? `$${currentSma20.toFixed(2)}` : currentSma20}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-1 bg-duolingo-orange"></div>
                  <span>SMA50: {typeof currentSma50 === 'number' ? `$${currentSma50.toFixed(2)}` : currentSma50}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Volume Overlay */}
        {showVolume && (
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-xl p-3 shadow-lg">
            <div className="text-sm">
              <div className="font-medium text-duolingo-gray-800">Volume Analysis</div>
              <div className="text-duolingo-gray-600">
                Avg: {(data.reduce((sum, d) => sum + d.volume, 0) / data.length / 1000000).toFixed(1)}M
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chart Statistics */}
      <div className="p-6 border-t border-duolingo-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-lg font-bold text-duolingo-gray-800">
              ${Math.max(...data.map(d => d.high)).toFixed(2)}
            </div>
            <div className="text-sm text-duolingo-gray-600">High</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-duolingo-gray-800">
              ${Math.min(...data.map(d => d.low)).toFixed(2)}
            </div>
            <div className="text-sm text-duolingo-gray-600">Low</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-duolingo-gray-800">
              {(data.reduce((sum, d) => sum + d.volume, 0) / 1000000).toFixed(1)}M
            </div>
            <div className="text-sm text-duolingo-gray-600">Volume</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-duolingo-gray-800">
              {typeof currentRsi === 'number' ? currentRsi.toFixed(1) : currentRsi}
            </div>
            <div className="text-sm text-duolingo-gray-600">RSI</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvestmentChart;