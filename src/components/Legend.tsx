'use client'
import { useState } from 'react';

interface LegendProps {
  className?: string;
  isOpen?: boolean;
  onToggle?: (isOpen: boolean) => void;
}

export function Legend({ className = '', isOpen: externalIsOpen, onToggle }: LegendProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const handleToggle = (newState: boolean) => {
    if (onToggle) {
      onToggle(newState);
    } else {
      setInternalIsOpen(newState);
    }
  };

  const cloudProviders = [
    { name: 'AWS', color: '#FF9900', shape: 'sphere' },
    { name: 'GCP', color: '#4285F4', shape: 'box' },
    { name: 'Azure', color: '#0078D4', shape: 'cylinder' },
    { name: 'Other', color: '#666666', shape: 'sphere' }
  ];

  const exchangeStyles = [
    { name: 'Large Sphere', description: 'Major AWS exchanges (Binance, Coinbase)', size: 1.2, color: '#FF9900', shape: 'sphere' },
    { name: 'Medium Ring', description: 'GCP exchanges (Bybit, Kraken, Huobi)', size: 1.0, color: '#34A853', shape: 'ring' },
    { name: 'Medium Cylinder', description: 'Azure exchanges (Bitfinex, MEXC)', size: 1.1, color: '#0078D4', shape: 'cylinder' },
    { name: 'Small Octahedron', description: 'Small AWS exchanges (OKX, KuCoin, Gate&apos;.io, Bitget)', size: 1.0, color: '#FF6B35', shape: 'octahedron' }
  ];

  const latencyColors = [
    { range: '< 10ms', color: '#00FF00', description: 'Excellent latency' },
    { range: '10-20ms', color: '#FFFF00', description: 'Good latency' },
    { range: '> 20ms', color: '#FF0000', description: 'High latency' }
  ];

  const octahedronClipPath = 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)';

  return (
    <div className={`bg-black/20 backdrop-blur-sm rounded-lg p-4 text-white ${className}`}>
     
      <div className="md:hidden mb-2">
        <button
          onClick={() => handleToggle(!isOpen)}
          className="bg-white/10 text-sm px-4 py-2 rounded hover:bg-white/20 transition w-full text-left"
        >
          {isOpen ? 'Hide Legend ▲' : 'Show Legend ▼'}
        </button>
      </div>

      <div className={`${isOpen ? 'block' : 'hidden'} md:block space-y-4`}>
        <h3 className="text-lg font-bold">Exchange Server Legend</h3>
        
        <div>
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
        
        <div>
          <div className="text-sm font-semibold mb-2">Exchange Sizes:</div>
          {exchangeStyles.map((style) => (
            <div key={style.name} className="flex items-center space-x-3">
              <div 
                className="w-4 h-4"
                style={{ 
                  transform: `scale(${style.size})`,
                  backgroundColor: style.color
                }}
              >
                {style.shape === 'sphere' && <div className="w-full h-full rounded-full" style={{ backgroundColor: style.color }} />}
                {style.shape === 'ring' && <div className="w-full h-full rounded-full border-2 border-white" style={{ backgroundColor: style.color }} />}
                {style.shape === 'cylinder' && <div className="w-full h-full rounded-md" style={{ backgroundColor: style.color }} />}
                {style.shape === 'octahedron' && <div className="w-full h-full transform rotate-45" style={{ backgroundColor: style.color, clipPath: octahedronClipPath }} />}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{style.name}</span>
                <span className="text-xs text-gray-300">{style.description}</span>
              </div>
            </div>
          ))}
        </div>
        
        <div>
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
        
        <div>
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
        
        <div className="text-xs text-gray-300 space-y-1 mt-2">
          <p>• Hover over markers to see exchange details</p>
          <p>• Click markers for more information</p>
          <p>• Different sizes indicate exchange prominence</p>
          <p>• Shapes vary by cloud provider and exchange type</p>
          <p>• Status colors override cloud provider colors</p>
          <p>• Animated connections show real-time latency</p>
          <p>• Connections update every 5 seconds</p>
          <p>• Offline exchanges don&apos;t participate in latency network</p>
        </div>
      </div>
    </div>
  );
}
