'use client'
import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Stats } from '@react-three/drei';
import { EnhancedGlobe } from '@/components/EnhancedGlobe';
import { CameraControls } from '@/components/CameraControls';
import { Legend } from '@/components/Legend';
import { ServerModal } from '@/components/ServerModal';
import { ExchangeServer } from '@/data/exchangeServers';

export default function Home() {
  const [selectedServer, setSelectedServer] = useState<ExchangeServer | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleServerClick = (server: ExchangeServer) => {
    console.log('Server clicked:', server.name);
    setSelectedServer(server);
    setIsModalOpen(true);
    console.log('Modal should be open now, isModalOpen:', true);
  };

  const handleCloseModal = () => {
    console.log('Closing modal');
    setIsModalOpen(false);
    setSelectedServer(null);
  };

  console.log('Current state - isModalOpen:', isModalOpen, 'selectedServer:', selectedServer?.name);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-900 to-sky-400">
      <h1 className="text-white text-4xl md:text-6xl font-bold mb-2">Cryptocurrency Exchange Topology</h1>
      <p className="text-white text-lg mb-8 text-center max-w-xl">
        Explore major cryptocurrency exchange server locations and their cloud infrastructure.
      </p>
      
      <div className="relative w-full max-w-6xl aspect-square rounded-xl bg-black/20 shadow-2xl backdrop-blur-sm">
        <Canvas 
          camera={{ position: [0, 0, 3], fov: 60 }}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.4} />
          <directionalLight position={[5, 3, 5]} intensity={0.8} />
          <pointLight position={[-5, -3, -5]} intensity={0.3} />
          
          <EnhancedGlobe 
            onServerClick={handleServerClick} 
          />
          <CameraControls 
            // autoRotate={!isModalOpen} 
            autoRotate={false}
            enableRotate={!isModalOpen}
            enableZoom={!isModalOpen}
            enablePan={!isModalOpen}
          />
          
          {/* Performance stats (optional) */}
          <Stats />
        </Canvas>
        
        {/* Legend positioned in top-right corner */}
        <div className="absolute top-4 right-4">
          <Legend />
        </div>
      </div>
      
      {/* Server Modal */}
      <ServerModal 
        server={selectedServer}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
      
      <footer className="mt-12 text-white text-opacity-80">&copy; 2025 Cryptocurrency Exchange Topology</footer>
    </div>
  );
}
