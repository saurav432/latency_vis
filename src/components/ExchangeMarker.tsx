'use client';
import { useRef, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { ExchangeServer } from '@/data/exchangeServers';

interface ExchangeMarkerProps {
  server: ExchangeServer;
  position: [number, number, number];
  onClick?: (server: ExchangeServer) => void;
  serverIndex?: number;
  totalServers?: number;
}

export function ExchangeMarker({
  server,
  position,
  onClick,
  serverIndex = 0,
  totalServers = 1,
}: ExchangeMarkerProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const textGroupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const { camera } = useThree();
  const [x, y, z] = position;
  const radius = Math.sqrt(x * x + y * y + z * z);
  const baseOffset = 0.1;
  const multiOffset = totalServers > 1 ? 0.05 * (serverIndex + 1) : 0;
  const scale = (radius + baseOffset + multiOffset) / radius;
  const basePosition: [number, number, number] = [x * scale, y * scale, z * scale];

  const arrowOffset = useMemo(() => {
    if (totalServers <= 1) return [0, 0, 0];
    const toMarker = new THREE.Vector3(x, y, z).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(toMarker, up).normalize();
    const forward = new THREE.Vector3().crossVectors(right, toMarker).normalize();
    const angle = (serverIndex / totalServers) * Math.PI * 2;
    const offset = 0.15;
    return [
      right.x * Math.cos(angle) * offset + forward.x * Math.sin(angle) * offset,
      right.y * Math.cos(angle) * offset + forward.y * Math.sin(angle) * offset,
      right.z * Math.cos(angle) * offset + forward.z * Math.sin(angle) * offset,
    ];
  }, [x, y, z, serverIndex, totalServers]);

  const finalPosition: [number, number, number] = [
    basePosition[0] + arrowOffset[0],
    basePosition[1] + arrowOffset[1],
    basePosition[2] + arrowOffset[2],
  ];

  const shapeProps = useMemo(() => {
    const sizeMultiplier = {
      binance: 1.2,
      okx: 1.0,
      bybit: 1.1,
      coinbase: 1.2,
      kraken: 1.0,
      bitfinex: 1.1,
      kucoin: 1.0,
      huobi: 1.1,
      'gate-io': 1.0, // Fixed: was 'gate'
      mexc: 1.1,
      bitget: 1.0,
    }[server.id] ?? 1.0;

    const baseSize = hovered ? 0.08 : 0.05;
    const size = baseSize * sizeMultiplier;

    // Color logic - match legend descriptions
    let color;
    if (server.status === 'maintenance') {
      color = '#FFD700';
    } else if (server.status === 'offline') {
      color = '#FF0000';
    } else {
      // Match legend: Large Sphere (AWS major), Medium Torus (GCP), Small Octahedron (AWS small)
      if (server.cloudProvider === 'AWS' && sizeMultiplier >= 1.2) {
        color = '#FF9900'; // Large AWS (Binance, Coinbase)
      } else if (server.cloudProvider === 'GCP') {
        color = '#34A853'; // Medium GCP (torus)
      } else if (server.cloudProvider === 'AWS' && sizeMultiplier < 1.2) {
        color = '#FF6B35'; // Small AWS (octahedron)
      } else if (server.cloudProvider === 'Azure') {
        color = '#0078D4'; // Azure (cylinder)
      } else {
        color = '#666666'; // Other
      }
    }

    // Shape logic - match legend descriptions
    let shape;
    if (server.cloudProvider === 'GCP') {
      shape = 'ring'; // Medium GCP exchanges get ring
    } else if (server.cloudProvider === 'AWS' && sizeMultiplier < 1.2) {
      shape = 'octahedron'; // Small AWS exchanges get octahedron
    } else if (server.cloudProvider === 'Azure') {
      shape = 'cylinder'; // Azure exchanges get cylinder
    } else {
      shape = 'sphere'; // Large AWS and others get sphere
    }

    return {
      size,
      color,
      shape,
    };
  }, [hovered, server]);

  const getSignalStrength = (latency?: number) => {
    if (latency === undefined) return { bars: 0, color: '#CCCCCC' };
    if (latency < 10) return { bars: 4, color: '#00FF00' };
    if (latency < 20) return { bars: 3, color: '#A3E635' };
    if (latency < 30) return { bars: 2, color: '#FFD700' };
    return { bars: 1, color: '#FF0000' };
  };

  const signal = getSignalStrength(server.latency);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime;
      const markerPos = new THREE.Vector3();
      meshRef.current.getWorldPosition(markerPos);
      const toMarker = markerPos.clone().sub(new THREE.Vector3(0, 0, 0));
      const toCamera = camera.position.clone().sub(new THREE.Vector3(0, 0, 0));
      const visible = toMarker.dot(toCamera) > 0.01;
      meshRef.current.visible = visible;
      if (textGroupRef.current) textGroupRef.current.visible = visible && hovered;
    }
    if (textGroupRef.current && hovered) {
      textGroupRef.current.lookAt(camera.position);
    }
  });

  return (
    <group position={finalPosition}>
      <mesh
        ref={meshRef}
        onClick={() => onClick?.(server)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {shapeProps.shape === 'sphere' && <sphereGeometry args={[shapeProps.size, 16, 16]} />}
        {shapeProps.shape === 'box' && <boxGeometry args={[shapeProps.size, shapeProps.size, shapeProps.size]} />}
        {shapeProps.shape === 'cylinder' && <cylinderGeometry args={[shapeProps.size / 2, shapeProps.size / 2, shapeProps.size, 8]} />}
        {shapeProps.shape === 'octahedron' && <octahedronGeometry args={[shapeProps.size, 0]} />}
        {shapeProps.shape === 'ring' && <torusGeometry args={[shapeProps.size / 2, shapeProps.size / 10, 16, 100]} />}
        <meshStandardMaterial color={shapeProps.color} emissive={shapeProps.color} emissiveIntensity={0.3} />
      </mesh>

      {hovered && (
        <group
          ref={textGroupRef}
          position={[0, 0.25, 0]}
          renderOrder={999}
        >
          <Text
            fontSize={0.07}
            color="white"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.002}
            outlineColor="black"
            material-transparent
            material-depthTest={false}
            material-depthWrite={false}
          >
            {server.name}
          </Text>

          <Text
            fontSize={0.045}
            position={[0, -0.06, 0]}
            color="#CCCCCC"
            anchorX="center"
            anchorY="middle"
            material-transparent
            material-depthTest={false}
            material-depthWrite={false}
          >
            {server.location}
          </Text>

          <Text
            fontSize={0.035}
            position={[0, -0.12, 0]}
            color="#AAAAAA"
            anchorX="center"
            anchorY="middle"
            material-transparent
            material-depthTest={false}
            material-depthWrite={false}
          >
            {server.cloudProvider} • {Math.round(server.latency ?? 0)}ms
          </Text>

          <group position={[0, -0.22, 0.08]}>
            {[0, 1, 2, 3].map((i) => {
              const height = 0.02 + i * 0.02;
              const active = i < signal.bars;
              return (
                <mesh key={i} position={[-0.045 + i * 0.03, height / 2, 0]} renderOrder={999}>
                  <boxGeometry args={[0.008, height, 0.008]} />
                  <meshStandardMaterial
                    color={active ? signal.color : '#333333'}
                    depthTest={false}
                    depthWrite={false}
                  />
                </mesh>
              );
            })}
          </group>
        </group>
      )}
    </group>
  );
}
