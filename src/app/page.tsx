'use client'
import { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { EnhancedGlobe } from '@/components/EnhancedGlobe';
import { CameraControls } from '@/components/CameraControls';
import { Legend } from '@/components/Legend';
import { ServerModal } from '@/components/ServerModal';
import { HistoricalLatencyChart } from '@/components/HistoricalLatencyChart';
import { ControlPanel, FilterSettings, LayerSettings } from '@/components/ControlPanel';
import { ExchangeServer, exchangeServers } from '@/data/exchangeServers';

export default function Home() {
  const [selectedServer, setSelectedServer] = useState<ExchangeServer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [historicalChart, setHistoricalChart] = useState<{
    isOpen: boolean;
    fromServer: ExchangeServer | null;
    toServer: ExchangeServer | null;
  }>({ isOpen: false, fromServer: null, toServer: null });
  
  const [filters, setFilters] = useState<FilterSettings>({
    cloudProviders: ['AWS', 'GCP', 'Azure'],
    latencyThreshold: 50,
    status: ['online', 'maintenance'],
    exchanges: [],
  });
  const [layers, setLayers] = useState<LayerSettings>({
    realTimeConnections: true,
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [controlPanelOpen, setControlPanelOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);

  const filteredServers = useMemo(() => {
    return exchangeServers.filter(server => {
      if (!filters.cloudProviders.includes(server.cloudProvider)) return false;
      
      if (!filters.status.includes(server.status)) return false;
      
      if (server.latency && server.latency > filters.latencyThreshold) {
        return false;
      }
      
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = 
          server.name.toLowerCase().includes(searchLower) ||
          server.location.toLowerCase().includes(searchLower) ||
          server.cloudProvider.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }
      
      return true;
    });
  }, [filters, searchTerm]);

  const handleServerClick = (server: ExchangeServer) => {
    console.log('Server clicked:', server.name);
    setSelectedServer(server);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedServer(null);
  };

  const handleHistoricalChart = (fromServer: ExchangeServer, toServer: ExchangeServer) => {
    setHistoricalChart({ isOpen: true, fromServer, toServer });
  };

  const handleCloseHistoricalChart = () => {
    setHistoricalChart({ isOpen: false, fromServer: null, toServer: null });
  };

  const handleControlPanelToggle = (isOpen: boolean) => {
    setControlPanelOpen(isOpen);
    if (isOpen) {
      setLegendOpen(false); 
    }
  };

  const handleLegendToggle = (isOpen: boolean) => {
    setLegendOpen(isOpen);
    if (isOpen) {
      setControlPanelOpen(false); 
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-900 to-sky-400">
      <h1 className="text-white text-4xl md:text-6xl font-bold mb-2 text-center">Cryptocurrency Exchange Topology</h1>
      <p className="text-white text-lg mb-8 text-center max-w-xl">
        Explore major cryptocurrency exchange server locations and their cloud infrastructure.
      </p>
      
      <div className="relative w-full max-w-7xl aspect-square rounded-xl bg-black/20 shadow-2xl backdrop-blur-sm">
        <Canvas 
          camera={{ position: [0, 0, 3], fov: 60 }}
          gl={{ antialias: true, alpha: true }}
          className="w-full h-full"
        >
          <ambientLight intensity={0.4} />
          <directionalLight position={[5, 3, 5]} intensity={0.8} />
          <pointLight position={[-5, -3, -5]} intensity={0.3} />
          
          <EnhancedGlobe 
            onServerClick={handleServerClick}
            servers={filteredServers}
            showRealTimeConnections={layers.realTimeConnections}
            onHistoricalChart={handleHistoricalChart}
          />
          
          <CameraControls 
            autoRotate={false}
            enableRotate={!isModalOpen}
            enableZoom={!isModalOpen}
            enablePan={!isModalOpen}
          />
          
        </Canvas>
        
        <div className="absolute top-4 left-4 max-w-xs z-10 md:block hidden">
          <ControlPanel 
            onFilterChange={setFilters}
            onSearchChange={setSearchTerm}
            onLayerToggle={setLayers}
            isOpen={controlPanelOpen}
            onToggle={handleControlPanelToggle}
          />
        </div>
        
        <div className="absolute top-4 right-4 z-10 md:block hidden">
          <Legend 
            isOpen={legendOpen}
            onToggle={handleLegendToggle}
          />
        </div>
        
        <div className="absolute top-4 left-1 z-10 md:hidden block" style={{ maxWidth: 'calc(50% - 4px)' }}>
          <ControlPanel 
            onFilterChange={setFilters}
            onSearchChange={setSearchTerm}
            onLayerToggle={setLayers}
            isOpen={controlPanelOpen}
            onToggle={handleControlPanelToggle}
          />
        </div>
        
        <div className="absolute top-4 right-1 z-10 md:hidden block" style={{ maxWidth: 'calc(50% - 4px)' }}>
          <Legend 
            isOpen={legendOpen}
            onToggle={handleLegendToggle}
          />
        </div>
        
      
      </div>
      
      <ServerModal 
        server={selectedServer}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
      
      <HistoricalLatencyChart
        fromServer={historicalChart.fromServer!}
        toServer={historicalChart.toServer!}
        isOpen={historicalChart.isOpen}
        onClose={handleCloseHistoricalChart}
      />
    </div>
  );
}
