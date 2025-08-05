'use client'
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ExchangeServer } from '@/data/exchangeServers';
import { latLngToVector3 } from '@/utils/coordinates';

interface LatencyConnectionProps {
  fromServer: ExchangeServer;
  toServer: ExchangeServer;
  latency: number;
  isVisible: boolean;
}

export function LatencyConnection({ fromServer, toServer, latency, isVisible }: LatencyConnectionProps) {
  const lineRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  
  const fromPosition = useMemo(() => {
    const [x, y, z] = latLngToVector3(fromServer.coordinates.lat, fromServer.coordinates.lng, 1.5);
    return new THREE.Vector3(x, y, z);
  }, [fromServer.coordinates]);

  const toPosition = useMemo(() => {
    const [x, y, z] = latLngToVector3(toServer.coordinates.lat, toServer.coordinates.lng, 1.5);
    return new THREE.Vector3(x, y, z);
  }, [toServer.coordinates]);

  const curve = useMemo(() => {
    const points = [];
    const segments = 50;

    const distance = fromPosition.distanceTo(toPosition);
    const curveIntensity = Math.min(distance * 0.3, 1.0);

    const globeCenter = new THREE.Vector3(0, 0, 0);
    const midPoint = fromPosition.clone().lerp(toPosition, 0.5);
    const normal = midPoint.clone().sub(globeCenter).normalize();

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const point = new THREE.Vector3();
      point.lerpVectors(fromPosition, toPosition, t);

      const height = Math.sin(t * Math.PI) * 0.8 * curveIntensity;
      const randomOffset = Math.sin(t * Math.PI * 3) * 0.05 * curveIntensity;
      const totalOffset = height + randomOffset;
      point.addScaledVector(normal, totalOffset);

      points.push(point);
    }

    return new THREE.CatmullRomCurve3(points);
  }, [fromPosition, toPosition]);

  const tubeGeometry = useMemo(() => {
    const radius = 0.008;
    const tubularSegments = 50;
    const radialSegments = 8;
    return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  }, [curve]);

  const getLatencyColor = (latency: number) => {
    if (latency < 10) return '#00FF00';
    if (latency < 20) return '#FFFF00';
    return '#FF0000';
  };

  useFrame((state) => {
    if (lineRef.current) {
      lineRef.current.visible = isVisible;
      
      const opacity = 0.7 + Math.sin(state.clock.elapsedTime * 2) * 0.3;
      (lineRef.current.material as THREE.MeshBasicMaterial).opacity = opacity;
    }
    
    if (pulseRef.current) {
      pulseRef.current.visible = isVisible;
      
      const progress = (Math.sin(state.clock.elapsedTime * 1.5) + 1) / 2;
      const point = curve.getPointAt(progress);
      pulseRef.current.position.copy(point);
      
      const scale = 0.5 + Math.sin(state.clock.elapsedTime * 3) * 0.3;
      pulseRef.current.scale.setScalar(scale);
      
      // if (progress > 0.8 && onConnectionActive) {
      //   onConnectionActive(toServer.id, true);
      // } else if (onConnectionActive) {
      //   onConnectionActive(toServer.id, false);
      // }
    }
  });

  const color = getLatencyColor(latency);
  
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