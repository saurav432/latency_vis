'use client';
import { useState } from 'react';
import { ExchangeServer } from '@/data/exchangeServers';

interface ControlPanelProps {
  onFilterChange: (filters: FilterSettings) => void;
  onSearchChange: (search: string) => void;
  onLayerToggle: (layers: LayerSettings) => void;
  className?: string;
}

export interface FilterSettings {
  cloudProviders: string[];
  latencyThreshold: number;
  status: string[];
  exchanges: string[];
}

export interface LayerSettings {
  realTimeConnections: boolean;
}

export function ControlPanel({ onFilterChange, onSearchChange, onLayerToggle, className = '' }: ControlPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<FilterSettings>({
    cloudProviders: ['AWS', 'GCP', 'Azure'],
    latencyThreshold: 50,
    status: ['online', 'maintenance'],
    exchanges: [],
  });
  const [layers, setLayers] = useState<LayerSettings>({
    realTimeConnections: true,
  });

  const handleFilterChange = (newFilters: Partial<FilterSettings>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    onFilterChange(updatedFilters);
  };

  const handleLayerToggle = (layer: keyof LayerSettings) => {
    const updatedLayers = { ...layers, [layer]: !layers[layer] };
    setLayers(updatedLayers);
    onLayerToggle(updatedLayers);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    onSearchChange(value);
  };

  return (
    <div className={`bg-black/20 backdrop-blur-sm rounded-lg text-white ${className}`}>
      {/* Mobile Toggle */}
      <div className="md:hidden p-4">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full bg-white/10 hover:bg-white/20 transition px-4 py-2 rounded text-left"
        >
          {isOpen ? 'Hide Controls ▲' : 'Show Controls ▼'}
        </button>
      </div>

      {/* Desktop always visible, mobile toggle */}
      <div className={`${isOpen ? 'block' : 'hidden'} md:block p-4 space-y-6`}>
        <h3 className="text-lg font-bold">Interactive Controls</h3>

        {/* Search */}
        <div>
          <label className="block text-sm font-medium mb-2">Search Exchanges</label>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search by name, location, or provider..."
            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded text-white placeholder-gray-300 focus:outline-none focus:border-white/40"
          />
        </div>

        {/* Cloud Provider Filter */}
        <div>
          <label className="block text-sm font-medium mb-2">Cloud Providers</label>
          <div className="space-y-2">
            {['AWS', 'GCP', 'Azure', 'Other'].map((provider) => (
              <label key={provider} className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.cloudProviders.includes(provider)}
                  onChange={(e) => {
                    const newProviders = e.target.checked
                      ? [...filters.cloudProviders, provider]
                      : filters.cloudProviders.filter(p => p !== provider);
                    handleFilterChange({ cloudProviders: newProviders });
                  }}
                  className="mr-2"
                />
                <span className="text-sm">{provider}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Latency Range */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Latency Threshold: {filters.latencyThreshold}ms
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={filters.latencyThreshold}
            onChange={(e) => handleFilterChange({ latencyThreshold: parseInt(e.target.value) })}
            className="w-full"
          />
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium mb-2">Server Status</label>
          <div className="space-y-2">
            {['online', 'maintenance', 'offline'].map((status) => (
              <label key={status} className="flex items-center">
                <input
                  type="checkbox"
                  checked={filters.status.includes(status)}
                  onChange={(e) => {
                    const newStatus = e.target.checked
                      ? [...filters.status, status]
                      : filters.status.filter(s => s !== status);
                    handleFilterChange({ status: newStatus });
                  }}
                  className="mr-2"
                />
                <span className="text-sm capitalize">{status}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Visualization Layers */}
        <div>
          <label className="block text-sm font-medium mb-2">Visualization Layers</label>
          <div className="space-y-2">
            {Object.entries(layers).map(([key, value]) => (
              <label key={key} className="flex items-center">
                <input
                  type="checkbox"
                  checked={value}
                  onChange={() => handleLayerToggle(key as keyof LayerSettings)}
                  className="mr-2"
                />
                <span className="text-sm">
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
} 