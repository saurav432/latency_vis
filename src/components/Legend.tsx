'use client'
import { ExchangeServer } from '@/data/exchangeServers';

interface LegendProps {
  className?: string;
}

export function Legend({ className = '' }: LegendProps) {
  const cloudProviders = [
    { name: 'AWS', color: '#FF9900', shape: 'sphere' },
    { name: 'GCP', color: '#4285F4', shape: 'box' },
    { name: 'Azure', color: '#0078D4', shape: 'cylinder' },
    { name: 'Other', color: '#666666', shape: 'sphere' }
  ];

  const exchangeStyles = [
    { name: 'Large Sphere', description: 'Major exchanges (Binance, Coinbase)', size: 1.2 },
    { name: 'Medium Box', description: 'Established exchanges (OKX, KuCoin)', size: 1.0 },
    { name: 'Medium Cylinder', description: 'Growing exchanges (Bybit, Kraken)', size: 1.1 },
    { name: 'Small Sphere', description: 'Specialized exchanges (Deribit, Gate.io)', size: 1.0 }
  ];

  const latencyColors = [
    { range: '< 10ms', color: '#00FF00', description: 'Excellent latency' },
    { range: '10-20ms', color: '#FFFF00', description: 'Good latency' },
    { range: '> 20ms', color: '#FF0000', description: 'High latency' }
  ];

  return (
    <div className={`bg-black/20 backdrop-blur-sm rounded-lg p-4 text-white ${className}`}>
      <h3 className="text-lg font-bold mb-3">Exchange Server Legend</h3>
      
      <div className="space-y-3">
        <div className="text-sm font-semibold mb-2">Cloud Providers:</div>
        {cloudProviders.map((provider) => (
          <div key={provider.name} className="flex items-center space-x-3">
            <div 
              className="w-4 h-4 rounded-full"
              style={{ 
                backgroundColor: provider.color,
                transform: provider.shape === 'box' ? 'rotate(45deg)' : 
                          provider.shape === 'cylinder' ? 'scaleY(0.7)' : 'none'
              }}
            />
            <span className="text-sm">{provider.name}</span>
          </div>
        ))}
      </div>
      
      <div className="mt-4 space-y-3">
        <div className="text-sm font-semibold mb-2">Exchange Sizes:</div>
        {exchangeStyles.map((style) => (
          <div key={style.name} className="flex items-center space-x-3">
            <div 
              className="w-4 h-4 rounded-full bg-orange-500"
              style={{ 
                transform: `scale(${style.size})`,
                backgroundColor: style.name.includes('Box') ? '#FF9900' : 
                              style.name.includes('Cylinder') ? '#4285F4' : '#FF9900'
              }}
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{style.name}</span>
              <span className="text-xs text-gray-300">{style.description}</span>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 space-y-2">
        <div className="text-sm font-semibold mb-2">Status Indicators:</div>
        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 rounded-full bg-green-500 animate-pulse" />
          <span className="text-sm">Online (Cloud Provider Color)</span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 rounded-full bg-yellow-500" />
          <span className="text-sm">Maintenance (Gold)</span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="w-4 h-4 rounded-full bg-red-500" />
          <span className="text-sm">Offline (Red)</span>
        </div>
      </div>
      
      <div className="mt-4 space-y-2">
        <div className="text-sm font-semibold mb-2">Latency Connections:</div>
        {latencyColors.map((latency) => (
          <div key={latency.range} className="flex items-center space-x-3">
            <div 
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: latency.color }}
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium">{latency.range}</span>
              <span className="text-xs text-gray-300">{latency.description}</span>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 text-xs text-gray-300">
        <p>• Hover over markers to see exchange details</p>
        <p>• Click markers for more information</p>
        <p>• Different sizes indicate exchange prominence</p>
        <p>• Shapes vary by cloud provider and exchange type</p>
        <p>• Status colors override cloud provider colors</p>
        <p>• Animated connections show real-time latency</p>
        <p>• Connections update every 5 seconds</p>
        <p>• Offline exchanges don't participate in latency network</p>
      </div>
    </div>
  );
} 