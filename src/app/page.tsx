'use client'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

function Globe() {
  return (
    <mesh>
      <sphereGeometry args={[1.5, 64, 64]} />
      <meshStandardMaterial
        map={
          new THREE.TextureLoader().load('https://threejs.org/examples/textures/land_ocean_ice_cloud_2048.jpg')
        }
      />
    </mesh>
  )
}

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-900 to-sky-400">
      <h1 className="text-black text-4xl md:text-6xl font-bold mb-2">Latency Topology Visualizer</h1>
      <p className="text-white text-lg mb-8 text-center max-w-xl">
        Explore real-time latency and exchange topology on a 3D interactive globe.
      </p>
      <div className="w-full max-w-lg aspect-square rounded-xl bg-yellow-400 shadow-lg">
        <Canvas camera={{ position: [0, 0, 3] }}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[5, 3, 5]} intensity={0.7} />
          <Globe />
          <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.7} />
        </Canvas>
      </div>
      <footer className="mt-12 text-white text-opacity-80">&copy; 2025 Your Project</footer>
    </div>
  )
}
