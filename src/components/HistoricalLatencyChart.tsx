'use client';
import { useState, useMemo } from 'react';
import { ExchangeServer } from '@/data/exchangeServers';

interface LatencyDataPoint {
  timestamp: number;
  latency: number;
}

interface HistoricalLatencyChartProps {
  fromServer: ExchangeServer;
  toServer: ExchangeServer;
  isOpen: boolean;
  onClose: () => void;
}

export function HistoricalLatencyChart({ fromServer, toServer, isOpen, onClose }: HistoricalLatencyChartProps) {
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');
  
  // Generate mock historical data
  const historicalData = useMemo(() => {
    const now = Date.now();
    const dataPoints: LatencyDataPoint[] = [];
    const intervals = {
      '1h': 60 * 1000, // 1 minute intervals
      '24h': 5 * 60 * 1000, // 5 minute intervals
      '7d': 30 * 60 * 1000, // 30 minute intervals
      '30d': 2 * 60 * 60 * 1000, // 2 hour intervals
    };
    
    const interval = intervals[timeRange];
    const baseLatency = Math.random() * 20 + 10; // Base latency between 10-30ms
    
    for (let i = 0; i < 100; i++) {
      const timestamp = now - (100 - i) * interval;
      const variation = (Math.random() - 0.5) * 10; // ±5ms variation
      dataPoints.push({
        timestamp,
        latency: Math.max(5, baseLatency + variation),
      });
    }
    
    return dataPoints;
  }, [timeRange]);

  // Calculate statistics
  const stats = useMemo(() => {
    const latencies = historicalData.map(d => d.latency);
    return {
      min: Math.min(...latencies),
      max: Math.max(...latencies),
      avg: latencies.reduce((a, b) => a + b, 0) / latencies.length,
    };
  }, [historicalData]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">Historical Latency Trends</h2>
              <p className="text-blue-100">
                {fromServer.name} → {toServer.name}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="p-6 border-b">
          <div className="flex gap-4 items-center">
            <label className="text-sm font-medium text-gray-700">Time Range:</label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as '1h' | '24h' | '7d' | '30d')}
              className="bg-gray-800 border border-gray-600 rounded px-3 py-1 text-sm text-white focus:outline-none focus:border-blue-400"
            >
              <option value="1h" className="bg-gray-800 text-white">1 Hour</option>
              <option value="24h" className="bg-gray-800 text-white">24 Hours</option>
              <option value="7d" className="bg-gray-800 text-white">7 Days</option>
              <option value="30d" className="bg-gray-800 text-white">30 Days</option>
            </select>
          </div>
        </div>

        {/* Statistics */}
        <div className="p-6 border-b bg-gray-50">
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.min.toFixed(1)}ms</div>
              <div className="text-sm text-gray-600">Minimum</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.avg.toFixed(1)}ms</div>
              <div className="text-sm text-gray-600">Average</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{stats.max.toFixed(1)}ms</div>
              <div className="text-sm text-gray-600">Maximum</div>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="p-6">
          <div className="h-64 bg-gray-50 rounded-lg border flex items-end justify-between p-4">
            {historicalData.map((point, index) => {
              const height = (point.latency / 40) * 100; // Scale to max 40ms
              const color = point.latency < 15 ? '#10B981' : point.latency < 25 ? '#F59E0B' : '#EF4444';
              
              return (
                <div
                  key={index}
                  className="bg-current rounded-t"
                  style={{
                    width: `${100 / historicalData.length}%`,
                    height: `${height}%`,
                    color,
                  }}
                />
              );
            })}
          </div>
          
          {/* Chart Labels */}
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>0ms</span>
            <span>20ms</span>
            <span>40ms</span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t">
          <div className="text-sm text-gray-600">
            <p>• Data updates every 5 seconds</p>
            <p>• Latency measured between {fromServer.location} and {toServer.location}</p>
            <p>• Cloud providers: {fromServer.cloudProvider} → {toServer.cloudProvider}</p>
          </div>
        </div>
      </div>
    </div>
  );
} 