'use client'
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ExchangeServer } from '@/data/exchangeServers';

interface LatencyConnectionProps {
  fromServer: ExchangeServer;
  toServer: ExchangeServer;
  latency: number;
  isVisible: boolean;
}

export function LatencyConnection({ fromServer, toServer, latency, isVisible }: LatencyConnectionProps) {
  const lineRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  
  // Calculate positions
  const fromPosition = useMemo(() => {
    const { lat, lng } = fromServer.coordinates;
    const radius = 1.5;
    const latRad = lat * Math.PI / 180;
    const lngRad = lng * Math.PI / 180;
    const x = radius * Math.cos(latRad) * Math.cos(lngRad);
    const y = radius * Math.sin(latRad);
    const z = radius * Math.cos(latRad) * Math.sin(lngRad);
    return new THREE.Vector3(x, y, z);
  }, [fromServer.coordinates]);

  const toPosition = useMemo(() => {
    const { lat, lng } = toServer.coordinates;
    const radius = 1.5;
    const latRad = lat * Math.PI / 180;
    const lngRad = lng * Math.PI / 180;
    const x = radius * Math.cos(latRad) * Math.cos(lngRad);
    const y = radius * Math.sin(latRad);
    const z = radius * Math.cos(latRad) * Math.sin(lngRad);
    return new THREE.Vector3(x, y, z);
  }, [toServer.coordinates]);

  // Create curved path
  const curve = useMemo(() => {
    const points = [];
    const segments = 50;

    // Calculate distance between servers for curve adjustment
    const distance = fromPosition.distanceTo(toPosition);
    const curveIntensity = Math.min(distance * 0.3, 1.0); // Scale curve based on distance

    // Globe center
    const globeCenter = new THREE.Vector3(0, 0, 0);
    // Midpoint between from and to
    const midPoint = fromPosition.clone().lerp(toPosition, 0.5);
    // Normal from globe center to midpoint
    const normal = midPoint.clone().sub(globeCenter).normalize();

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const point = new THREE.Vector3();
      point.lerpVectors(fromPosition, toPosition, t);

      // Arc height along the normal
      const height = Math.sin(t * Math.PI) * 0.8 * curveIntensity;
      // Randomness along the normal
      const randomOffset = Math.sin(t * Math.PI * 3) * 0.05 * curveIntensity;
      // Total offset along the normal
      const totalOffset = height + randomOffset;
      point.addScaledVector(normal, totalOffset);

      points.push(point);
    }

    return new THREE.CatmullRomCurve3(points);
  }, [fromPosition, toPosition]);

  // Create tube geometry for the connection
  const tubeGeometry = useMemo(() => {
    const radius = 0.008; // Reduced from 0.02 for thinner connections
    const tubularSegments = 50;
    const radialSegments = 8;
    return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  }, [curve]);

  // Get color based on latency
  const getLatencyColor = (latency: number) => {
    if (latency < 10) return '#00FF00'; // Green for low latency
    if (latency < 20) return '#FFFF00'; // Yellow for medium latency
    return '#FF0000'; // Red for high latency
  };

  useFrame((state) => {
    if (lineRef.current) {
      lineRef.current.visible = isVisible;
      
      // Animate the line opacity
      const opacity = 0.7 + Math.sin(state.clock.elapsedTime * 2) * 0.3;
      (lineRef.current.material as THREE.MeshBasicMaterial).opacity = opacity;
    }
    
    if (pulseRef.current) {
      pulseRef.current.visible = isVisible;
      
      // Animate pulse along the actual curve path
      const progress = (Math.sin(state.clock.elapsedTime * 1.5) + 1) / 2;
      const point = curve.getPointAt(progress);
      pulseRef.current.position.copy(point);
      
      // Animate pulse size
      const scale = 0.5 + Math.sin(state.clock.elapsedTime * 3) * 0.3;
      pulseRef.current.scale.setScalar(scale);
      
      // Notify when pulse is near the target (last 20% of the curve)
      // if (progress > 0.8 && onConnectionActive) {
      //   onConnectionActive(toServer.id, true);
      // } else if (onConnectionActive) {
      //   onConnectionActive(toServer.id, false);
      // }
    }
  });

  const color = getLatencyColor(latency);
  
  // Special styling for Deribit connections
  const isDeribitConnection = fromServer.id === 'deribit' || toServer.id === 'deribit';
  const connectionOpacity = isDeribitConnection ? 1.0 : 0.9;
  const pulseSize = isDeribitConnection ? 0.05 : 0.03;
  
  console.log(`Rendering connection: ${fromServer.name} -> ${toServer.name}, Latency: ${latency}ms, Visible: ${isVisible}, Deribit: ${isDeribitConnection}`);

  return (
    <group>
      {/* Animated connection tube */}
      <mesh ref={lineRef} geometry={tubeGeometry}>
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={connectionOpacity}
        />
      </mesh>
      
      {/* Animated pulse effect */}
      <mesh ref={pulseRef}>
        <sphereGeometry args={[pulseSize, 8, 8]} />
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={0.7}
        />
      </mesh>
    </group>
  );
} 