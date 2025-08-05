'use client'
import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface CameraControlsProps {
  autoRotate?: boolean;
  enableZoom?: boolean;
  enablePan?: boolean;
  enableRotate?: boolean;
  minDistance?: number;
  maxDistance?: number;
}

export function CameraControls({ 
  autoRotate = true, 
  enableZoom = true, 
  enablePan = true,
  enableRotate = true,
  minDistance = 2,
  maxDistance = 10
}: CameraControlsProps) {
  const controlsRef = useRef<any>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      // Constrain to equator plane only (no vertical tilting)
      controlsRef.current.minPolarAngle = Math.PI / 2; // 90 degrees - equator
      controlsRef.current.maxPolarAngle = Math.PI / 2; // 90 degrees - equator
      controlsRef.current.update();
    }
  }, []);

  useFrame(() => {
    if (controlsRef.current) {
      // Force update the controls when props change
      controlsRef.current.enabled = enableRotate;
      controlsRef.current.autoRotate = autoRotate;
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableZoom={enableZoom}
      enablePan={enablePan}
      enableRotate={enableRotate}
      autoRotate={autoRotate}
      autoRotateSpeed={0.5}
      minDistance={minDistance}
      maxDistance={maxDistance}
      dampingFactor={0.05}
      enableDamping={true}
      // Constrain to equator plane only - allows rotation around axis and equator
      minPolarAngle={Math.PI / 2}
      maxPolarAngle={Math.PI / 2}
    />
  );
} 