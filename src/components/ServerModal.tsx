'use client'
import { useState, useMemo } from 'react';
import { ExchangeServer } from '@/data/exchangeServers';

interface ServerModalProps {
  server: ExchangeServer | null;
  isOpen: boolean;
  onClose: () => void;
}

interface HistoricalDataPoint {
  timestamp: number;
  latency: number;
}

export function ServerModal({ server, isOpen, onClose }: ServerModalProps) {
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d'>('24h');

  // Generate mock historical data for the server
  const historicalData = useMemo(() => {
    if (!server) return [];
    
    const now = Date.now();
    const dataPoints: HistoricalDataPoint[] = [];
    const intervals = {
      '1h': 60 * 1000, // 1 minute intervals
      '24h': 5 * 60 * 1000, // 5 minute intervals
      '7d': 30 * 60 * 1000, // 30 minute intervals
    };
    
    const interval = intervals[timeRange];
    const baseLatency = server.latency || 15;
    
    for (let i = 0; i < 50; i++) {
      const timestamp = now - (50 - i) * interval;
      const variation = (Math.random() - 0.5) * 8; // ±4ms variation
      dataPoints.push({
        timestamp,
        latency: Math.max(5, baseLatency + variation),
      });
    }
    
    return dataPoints;
  }, [server, timeRange]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (historicalData.length === 0) return { min: 0, max: 0, avg: 0 };
    
    const latencies = historicalData.map(d => d.latency);
    return {
      min: Math.min(...latencies),
      max: Math.max(...latencies),
      avg: latencies.reduce((a, b) => a + b, 0) / latencies.length,
    };
  }, [historicalData]);

  if (!isOpen || !server) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999]" onClick={onClose}>
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 max-w-2xl w-full mx-4 text-white border border-white/20 shadow-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div 
              className="w-8 h-8 rounded-full"
              style={{ 
                backgroundColor: server.cloudProvider === 'AWS' ? '#FF9900' : 
                              server.cloudProvider === 'GCP' ? '#4285F4' : 
                              server.cloudProvider === 'Azure' ? '#0078D4' : '#666666'
              }}
            />
            <h2 className="text-2xl font-bold">{server.name}</h2>
          </div>
          <button 
            onClick={onClose}
            className="text-white/70 hover:text-white text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
          >
            ×
          </button>
        </div>

        {/* Server Details */}
        <div className="space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-xs text-gray-400 uppercase tracking-wide">Location</div>
              <div className="text-lg font-semibold">{server.location}</div>
            </div>
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-xs text-gray-400 uppercase tracking-wide">Cloud Provider</div>
              <div className="text-lg font-semibold">{server.cloudProvider}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-xs text-gray-400 uppercase tracking-wide">Region</div>
              <div className="text-lg font-semibold">{server.region}</div>
            </div>
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-xs text-gray-400 uppercase tracking-wide">Current Latency</div>
              <div className={`text-lg font-semibold ${
                server.latency && server.latency < 10 ? 'text-green-400' : 
                server.latency && server.latency < 20 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {server.latency}ms
              </div>
            </div>
          </div>

          <div className="bg-white/5 rounded-lg p-3">
            <div className="text-xs text-gray-400 uppercase tracking-wide mb-2">Status</div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              server.status === 'online' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
              server.status === 'offline' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
              'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
            }`}>
              {server.status.charAt(0).toUpperCase() + server.status.slice(1)}
            </span>
          </div>

          {server.description && (
            <div className="bg-white/5 rounded-lg p-3">
              <div className="text-xs text-gray-400 uppercase tracking-wide mb-2">Description</div>
              <p className="text-gray-300 leading-relaxed">{server.description}</p>
            </div>
          )}
        </div>

        {/* Historical Data Section */}
        <div className="bg-white/5 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Historical Latency Data</h3>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as '1h' | '24h' | '7d')}
              className="bg-gray-800 border border-gray-600 rounded px-3 py-1 text-sm text-white focus:outline-none focus:border-blue-400"
            >
              <option value="1h" className="bg-gray-800 text-white">1 Hour</option>
              <option value="24h" className="bg-gray-800 text-white">24 Hours</option>
              <option value="7d" className="bg-gray-800 text-white">7 Days</option>
            </select>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{stats.min.toFixed(1)}ms</div>
              <div className="text-xs text-gray-400">Minimum</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-400">{stats.avg.toFixed(1)}ms</div>
              <div className="text-xs text-gray-400">Average</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-400">{stats.max.toFixed(1)}ms</div>
              <div className="text-xs text-gray-400">Maximum</div>
            </div>
          </div>

          {/* Mini Chart */}
          <div className="h-32 bg-white/5 rounded-lg border border-white/10 flex items-end justify-between p-3">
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
          <div className="flex justify-between text-xs text-gray-400 mt-2">
            <span>0ms</span>
            <span>20ms</span>
            <span>40ms</span>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-white/20 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
} 