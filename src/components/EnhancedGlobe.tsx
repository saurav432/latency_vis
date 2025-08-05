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
  onServerClick?: (server: any) => void;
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
  
  // Group servers by location to calculate indices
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
  
  // Removed globe rotation to keep markers static

  return (
    <group>
      {/* Earth sphere */}
      <mesh ref={globeRef}>
        <sphereGeometry args={[1.5, 64, 64]} />
        <meshStandardMaterial
          map={
            new THREE.TextureLoader().load('https://threejs.org/examples/textures/land_ocean_ice_cloud_2048.jpg')
          }
        />
      </mesh>
      
      {/* Atmosphere glow */}
      <mesh>
        <sphereGeometry args={[1.52, 64, 64]} />
        <meshBasicMaterial 
          color="#87CEEB" 
          transparent 
          opacity={0.1}
        />
      </mesh>
      
      {/* Real-time latency connections */}
      {showRealTimeConnections && (
        <LatencyManager 
          servers={servers}
          isVisible={true}
        />
      )}
      
      {/* Exchange server markers */}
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
      
      {/* Grid lines for reference (optional) */}
      {/* <group>
        {Array.from({ length: 18 }, (_, i) => (
          <mesh key={`lat-${i}`}>
            <ringGeometry args={[1.5, 1.5, 32]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.1} />
          </mesh>
        ))}
      </group> */}
    </group>
  );
} 