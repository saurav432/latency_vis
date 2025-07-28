'use client'
import { ExchangeServer } from '@/data/exchangeServers';

interface ServerModalProps {
  server: ExchangeServer | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ServerModal({ server, isOpen, onClose }: ServerModalProps) {
  if (!isOpen || !server) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[9999]">
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 max-w-md w-full mx-4 text-white border border-white/20 shadow-2xl">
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
        <div className="space-y-4">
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
              <div className="text-xs text-gray-400 uppercase tracking-wide">Latency</div>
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

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-white/20 flex justify-end">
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