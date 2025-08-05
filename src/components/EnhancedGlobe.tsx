'use client'
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Text } from '@react-three/drei';
import { ExchangeMarker } from './ExchangeMarker';
import { LatencyManager } from './LatencyManager';
import { exchangeServers, ExchangeServer } from '@/data/exchangeServers';
import { latLngToVector3 } from '@/utils/coordinates';

interface EnhancedGlobeProps {
  onServerClick?: (server: ExchangeServer) => void;
  servers?: ExchangeServer[];
  showRealTimeConnections?: boolean;
  onHistoricalChart?: (fromServer: ExchangeServer, toServer: ExchangeServer) => void;
}

export function EnhancedGlobe({ 
  onServerClick, 
  servers = exchangeServers,
  showRealTimeConnections = true,
  onHistoricalChart 
}: EnhancedGlobeProps) {
  const globeRef = useRef<THREE.Mesh>(null);
  
  const serversByLocation = useMemo(() => {
    const groups: { [key: string]: typeof servers } = {};
    
    servers.forEach(server => {
      const locationKey = `${server.coordinates.lat},${server.coordinates.lng}`;
      if (!groups[locationKey]) {
        groups[locationKey] = [];
      }
      groups[locationKey].push(server);
    });
    
    return groups;
  }, [servers]);

  return (
    <group>
      <mesh ref={globeRef}>
        <sphereGeometry args={[1.5, 64, 64]} />
        <meshStandardMaterial
          map={
            new THREE.TextureLoader().load('https://threejs.org/examples/textures/land_ocean_ice_cloud_2048.jpg')
          }
        />
      </mesh>
      
      <mesh>
        <sphereGeometry args={[1.52, 64, 64]} />
        <meshBasicMaterial 
          color="#87CEEB" 
          transparent 
          opacity={0.1}
        />
      </mesh>
      
      {showRealTimeConnections && (
        <LatencyManager 
          servers={servers}
          isVisible={true}
        />
      )}
      
      {servers.map((server) => {
        const position = latLngToVector3(server.coordinates.lat, server.coordinates.lng, 1.5);
        const locationKey = `${server.coordinates.lat},${server.coordinates.lng}`;
        const serversInLocation = serversByLocation[locationKey];
        const serverIndex = serversInLocation.findIndex(s => s.id === server.id);
        const totalServers = serversInLocation.length;
        
        return (
          <ExchangeMarker
            key={server.id}
            server={server}
            position={position}
            onClick={onServerClick}
            serverIndex={serverIndex}
            totalServers={totalServers}
          />
        );
      })}
    </group>
  );
} 