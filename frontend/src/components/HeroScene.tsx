import React, { useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, PerspectiveCamera, PresentationControls, Text, Float as FloatDrei } from '@react-three/drei'
import * as THREE from 'three'

function FloatingDocument() {
  const mesh = useRef<THREE.Mesh>(null!)
  const [hovered, setHover] = useState(false)

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    mesh.current.rotation.x = THREE.MathUtils.lerp(mesh.current.rotation.x, Math.cos(t / 2) / 8 + 0.25, 0.1)
    mesh.current.rotation.y = THREE.MathUtils.lerp(mesh.current.rotation.y, Math.sin(t / 4) / 4, 0.1)
    mesh.current.position.y = THREE.MathUtils.lerp(mesh.current.position.y, (1 + Math.sin(t / 1.5)) / 10, 0.1)
  })

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh
        ref={mesh}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
        castShadow
      >
        <boxGeometry args={[3, 4, 0.1]} />
        <MeshDistortMaterial
          color={hovered ? "#6366f1" : "#ffffff"}
          speed={2}
          distort={0.2}
          radius={1}
        />
        <Text
          position={[0, 0, 0.06]}
          fontSize={0.2}
          color="#1a1a1a"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiA.woff"
        >
          CloudAI PDF
        </Text>
      </mesh>
    </Float>
  )
}

export default function HeroScene() {
  return (
    <div className="h-[600px] w-full">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 0, 8]} fov={50} />
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />

        <PresentationControls
          global
          snap
          rotation={[0, 0.3, 0]}
          polar={[-Math.PI / 3, Math.PI / 3]}
          azimuth={[-Math.PI / 1.4, Math.PI / 1.4]}
        >
          <FloatingDocument />
        </PresentationControls>
      </Canvas>
    </div>
  )
}
