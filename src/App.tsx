import React, { useState, useEffect } from 'react';
import { TrendingUp, Search, ArrowUp, ArrowDown } from 'lucide-react';

interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: string;
  open: number;
  high: number;
  low: number;
  previousClose: number;
  volume: number;
  marketCap?: string;
  pe?: string;
  eps?: string;
  dividend?: string;
  high52?: string;
  low52?: string;
  description?: string;
}

const StockOverview: React.FC = () => {
  const [symbol, setSymbol] = useState<string>('NVDA');
  const [searchInput, setSearchInput] = useState<string>('');
  const [stockData, setStockData] = useState<StockData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStockData = async (ticker: string): Promise<void> => {
    setLoading(true);
    setError(null);
    
    try {
      // Backend API URL - update this with your actual Fly.io URL after deployment
      const API_URL = process.env.REACT_APP_API_URL || 'https://ronstockbility-api.fly.dev';
      const response = await fetch(`${API_URL}/api/stock/${ticker}`);
      
      if (!response.ok) {
        throw new Error('Stock not found');
      }
      
      const data: StockData = await response.json();
      setStockData(data);
    } catch (err) {
      setError('Failed to fetch stock data. Make sure the backend server is running.');
      console.error(err);
      
      // Fallback demo data for now (remove when backend is ready)
      setStockData({
        symbol: ticker,
        name: `${ticker} Corporation`,
        price: 184.97,
        change: -0.58,
        changePercent: '-0.31%',
        open: 185.56,
        high: 185.72,
        low: 183.32,
        previousClose: 185.55,
        volume: 144719705,
        marketCap: '4490000000000',
        pe: '45.78',
        eps: '4.04',
        dividend: '0.0002',
        high52: '212.19',
        low52: '86.62',
        description: 'Demo data - Connect to Rust backend for live data'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockData(symbol);
  }, [symbol]);

  const handleSearch = (e: React.FormEvent): void => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSymbol(searchInput.toUpperCase());
      setSearchInput('');
    }
  };

  const formatNumber = (num: number | string | undefined): string => {
    if (!num) return 'N/A';
    return parseFloat(num.toString()).toLocaleString('en-US', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  };

  const formatLargeNumber = (num: string | number | undefined): string => {
    if (!num) return 'N/A';
    const numValue = typeof num === 'string' ? parseFloat(num) : num;
    const billion = 1000000000;
    const million = 1000000;
    
    if (numValue >= billion) {
      return `$${(numValue / billion).toFixed(2)}B`;
    } else if (numValue >= million) {
      return `$${(numValue / million).toFixed(2)}M`;
    }
    return `$${numValue.toLocaleString()}`;
  };

  const isPositive = (stockData?.change ?? 0) >= 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">StockView</h1>
          </div>
          
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search stock symbol..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
              />
            </div>
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Search
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading stock data...</p>
          </div>
        )}

        {error && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800 mb-6">
            <p className="font-semibold">Note: Using demo data</p>
            <p className="text-sm mt-1">{error}</p>
          </div>
        )}

        {stockData && !loading && (
          <div>
            {/* Stock Header */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">{stockData.name}</h2>
                  <p className="text-gray-600 mt-1">NASDAQ: {stockData.symbol}</p>
                </div>
              </div>
              
              <div className="flex items-baseline gap-4">
                <span className="text-5xl font-bold text-gray-900">
                  ${formatNumber(stockData.price)}
                </span>
                <div className={`flex items-center gap-1 text-xl font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {isPositive ? <ArrowUp className="w-6 h-6" /> : <ArrowDown className="w-6 h-6" />}
                  <span>{formatNumber(Math.abs(stockData.change))}</span>
                  <span>({stockData.changePercent})</span>
                </div>
              </div>
            </div>

            {/* Stock Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-lg shadow-sm p-4">
                <p className="text-gray-600 text-sm mb-1">Market Cap</p>
                <p className="text-2xl font-bold text-gray-900">{formatLargeNumber(stockData.marketCap)}</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-4">
                <p className="text-gray-600 text-sm mb-1">Volume</p>
                <p className="text-2xl font-bold text-gray-900">{stockData.volume?.toLocaleString()}</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-4">
                <p className="text-gray-600 text-sm mb-1">P/E Ratio</p>
                <p className="text-2xl font-bold text-gray-900">{stockData.pe || 'N/A'}</p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-4">
                <p className="text-gray-600 text-sm mb-1">EPS</p>
                <p className="text-2xl font-bold text-gray-900">{stockData.eps || 'N/A'}</p>
              </div>
            </div>

            {/* Detailed Metrics */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Market Data</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="border-b border-gray-200 pb-3">
                  <p className="text-gray-600 text-sm">Open</p>
                  <p className="text-lg font-semibold text-gray-900">${formatNumber(stockData.open)}</p>
                </div>
                
                <div className="border-b border-gray-200 pb-3">
                  <p className="text-gray-600 text-sm">Previous Close</p>
                  <p className="text-lg font-semibold text-gray-900">${formatNumber(stockData.previousClose)}</p>
                </div>
                
                <div className="border-b border-gray-200 pb-3">
                  <p className="text-gray-600 text-sm">Day's Range</p>
                  <p className="text-lg font-semibold text-gray-900">
                    ${formatNumber(stockData.low)} - ${formatNumber(stockData.high)}
                  </p>
                </div>
                
                <div className="border-b border-gray-200 pb-3">
                  <p className="text-gray-600 text-sm">52-Week Range</p>
                  <p className="text-lg font-semibold text-gray-900">
                    ${formatNumber(stockData.low52)} - ${formatNumber(stockData.high52)}
                  </p>
                </div>
                
                <div className="border-b border-gray-200 pb-3">
                  <p className="text-gray-600 text-sm">Dividend Yield</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {stockData.dividend ? `${(parseFloat(stockData.dividend) * 100).toFixed(2)}%` : 'N/A'}
                  </p>
                </div>
              </div>
            </div>

            {/* Company Description */}
            {stockData.description && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">About {stockData.name}</h3>
                <p className="text-gray-700 leading-relaxed">{stockData.description}</p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-6 mt-12 text-center text-sm text-gray-600">
        <p>Built with React + TypeScript & Rust backend</p>
      </footer>
    </div>
  );
};

export default StockOverview;