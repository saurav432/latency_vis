'use client'
import { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { ExchangeServer } from '@/data/exchangeServers';

interface ExchangeMarkerProps {
  server: ExchangeServer;
  position: [number, number, number];
  onClick?: (server: ExchangeServer) => void;
  serverIndex?: number; // Index for servers in the same location
  totalServers?: number; // Total servers in the same location
}

export function ExchangeMarker({ server, position, onClick, serverIndex = 0, totalServers = 1 }: ExchangeMarkerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const textGroupRef = useRef<THREE.Group>(null);
  const arrowRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { camera } = useThree();
  
  // Calculate position with offset for multiple servers in same location
  const [x, y, z] = position;
  const radius = Math.sqrt(x * x + y * y + z * z);
  const baseOffset = 0.1; // Base offset from globe surface
  
  // Add additional offset for multiple servers
  const multiServerOffset = totalServers > 1 ? 0.05 * (serverIndex + 1) : 0;
  const totalOffset = baseOffset + multiServerOffset;
  const scale = (radius + totalOffset) / radius;
  const markerPosition: [number, number, number] = [x * scale, y * scale, z * scale];
  
  // Calculate arrow direction for multiple servers
  const getArrowDirection = () => {
    if (totalServers <= 1) return null;
    
    // Create a vector from globe center to marker
    const toMarker = new THREE.Vector3(x, y, z).normalize();
    
    // Create perpendicular vectors for offset
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(toMarker, up).normalize();
    const forward = new THREE.Vector3().crossVectors(right, toMarker).normalize();
    
    // Calculate offset based on server index
    const angle = (serverIndex / totalServers) * Math.PI * 2;
    const offsetDistance = 0.15;
    
    const offsetX = right.x * Math.cos(angle) * offsetDistance + forward.x * Math.sin(angle) * offsetDistance;
    const offsetY = right.y * Math.cos(angle) * offsetDistance + forward.y * Math.sin(angle) * offsetDistance;
    const offsetZ = right.z * Math.cos(angle) * offsetDistance + forward.z * Math.sin(angle) * offsetDistance;
    
    return [offsetX, offsetY, offsetZ];
  };
  
  const arrowDirection = getArrowDirection();
  const finalPosition: [number, number, number] = arrowDirection 
    ? [markerPosition[0] + arrowDirection[0], markerPosition[1] + arrowDirection[1], markerPosition[2] + arrowDirection[2]]
    : markerPosition;
  
  // Only animate rotation and pulse effect, keep position static
  useFrame((state) => {
    if (meshRef.current) {
      // Only rotate the marker, don't change position
      meshRef.current.rotation.y = state.clock.elapsedTime;
      
      // Check if marker is facing the camera (not behind the globe)
      const markerWorldPosition = new THREE.Vector3();
      meshRef.current.getWorldPosition(markerWorldPosition);
      
      const cameraPosition = camera.position;
      const globeCenter = new THREE.Vector3(0, 0, 0);
      
      // Vector from globe center to marker
      const toMarker = markerWorldPosition.clone().sub(globeCenter);
      // Vector from globe center to camera
      const toCamera = cameraPosition.clone().sub(globeCenter);
      
      // Check if marker is on the same side as camera
      const dotProduct = toMarker.dot(toCamera);
      const isVisible = dotProduct > 0;
      
      // Hide/show marker based on visibility
      meshRef.current.visible = isVisible;
      if (pulseRef.current) {
        pulseRef.current.visible = isVisible;
      }
      if (textGroupRef.current) {
        textGroupRef.current.visible = isVisible && hovered;
      }
      if (arrowRef.current) {
        arrowRef.current.visible = isVisible && totalServers > 1;
      }
    }
    
    if (pulseRef.current) {
      // Animate pulse opacity
      const pulseOpacity = 0.1 + Math.sin(state.clock.elapsedTime * 3) * 0.05;
      (pulseRef.current.material as THREE.MeshBasicMaterial).opacity = pulseOpacity;
    }

    // Make text always face the camera
    if (textGroupRef.current && hovered) {
      textGroupRef.current.lookAt(camera.position);
    }
  });

  const getMarkerColor = () => {
    // First check server status for maintenance/offline
    switch (server.status) {
      case 'maintenance': return '#FFD700'; // Gold for maintenance
      case 'offline': return '#FF0000'; // Red for offline
      default: // Online - use cloud provider color
        switch (server.cloudProvider) {
          case 'AWS': return '#FF9900'; // AWS Orange
          case 'GCP': return '#4285F4'; // Google Blue
          case 'Azure': return '#0078D4'; // Azure Blue
          default: return '#666666'; // Gray for Other
        }
    }
  };

  const getMarkerSize = () => {
    return hovered ? 0.08 : 0.05;
  };

  const getMarkerShape = () => {
    // Different shapes for different cloud providers
    switch (server.cloudProvider) {
      case 'AWS': return 'sphere';
      case 'GCP': return 'box';
      case 'Azure': return 'cylinder';
      default: return 'sphere';
    }
  };

  const getMarkerStyle = () => {
    // Different styles for different exchanges to make them distinguishable
    switch (server.id) {
      case 'binance': return { shape: 'sphere', size: 1.2, color: getMarkerColor() };
      case 'okx': return { shape: 'box', size: 1.0, color: getMarkerColor() };
      case 'bybit': return { shape: 'cylinder', size: 1.1, color: getMarkerColor() };
      case 'deribit': return { shape: 'sphere', size: 1.0, color: getMarkerColor() };
      case 'coinbase': return { shape: 'box', size: 1.2, color: getMarkerColor() };
      case 'kraken': return { shape: 'cylinder', size: 1.0, color: getMarkerColor() };
      case 'bitfinex': return { shape: 'sphere', size: 1.1, color: getMarkerColor() };
      case 'kucoin': return { shape: 'box', size: 1.0, color: getMarkerColor() };
      case 'huobi': return { shape: 'cylinder', size: 1.1, color: getMarkerColor() };
      case 'gate-io': return { shape: 'sphere', size: 1.0, color: getMarkerColor() };
      case 'mexc': return { shape: 'box', size: 1.1, color: getMarkerColor() };
      case 'bitget': return { shape: 'cylinder', size: 1.0, color: getMarkerColor() };
      default: return { shape: 'sphere', size: 1.0, color: getMarkerColor() };
    }
  };

  const renderMarkerShape = () => {
    const baseSize = getMarkerSize();
    const style = getMarkerStyle();
    const size = baseSize * style.size;
    
    switch (style.shape) {
      case 'box':
        return <boxGeometry args={[size, size, size]} />;
      case 'cylinder':
        return <cylinderGeometry args={[size/2, size/2, size, 8]} />;
      default:
        return <sphereGeometry args={[size, 16, 16]} />;
    }
  };

  const getMarkerMaterial = () => {
    const style = getMarkerStyle();
    return (
      <meshStandardMaterial 
        color={style.color} 
        emissive={style.color}
        emissiveIntensity={0.3}
      />
    );
  };

  return (
    <group position={finalPosition}>
      {/* Arrow indicator for multiple servers */}
      {totalServers > 1 && (
        <mesh ref={arrowRef} position={[0, -0.1, 0]}>
          <coneGeometry args={[0.02, 0.08, 8]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.7} />
        </mesh>
      )}
      
      {/* Main marker */}
      <mesh
        ref={meshRef}
        onClick={() => onClick?.(server)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {renderMarkerShape()}
        {getMarkerMaterial()}
      </mesh>
      
      {/* Pulse effect */}
      <mesh ref={pulseRef}>
        <sphereGeometry args={[getMarkerSize() * 2, 16, 16]} />
        <meshBasicMaterial 
          color={getMarkerColor()} 
          transparent 
          opacity={0.1}
        />
      </mesh>
      
      {/* Enhanced text label with more info - always faces camera */}
      {hovered && (
        <group ref={textGroupRef} position={[0, 0.2, 0]}>
          <Text
            position={[0, 0.1, 0]}
            fontSize={0.04}
            color="white"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.002}
            outlineColor="black"
          >
            {server.name}
          </Text>
          <Text
            position={[0, 0, 0]}
            fontSize={0.025}
            color="#CCCCCC"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.001}
            outlineColor="black"
          >
            {server.location}
          </Text>
          <Text
            position={[0, -0.1, 0]}
            fontSize={0.02}
            color="#AAAAAA"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.001}
            outlineColor="black"
          >
            {server.cloudProvider} • {server.latency}ms
          </Text>
          {totalServers > 1 && (
            <Text
              position={[0, -0.2, 0]}
              fontSize={0.015}
              color="#888888"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.001}
              outlineColor="black"
            >
              Server {serverIndex + 1} of {totalServers}
            </Text>
          )}
        </group>
      )}
    </group>
  );
} 