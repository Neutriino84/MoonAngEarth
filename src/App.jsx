import React, { useRef, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Stars, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'

function Earth() {
  const meshRef = useRef()
  const cloudsRef = useRef()
  
  // Luodaan pilvitekstuuri koodilla
  const cloudTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 512
    const context = canvas.getContext('2d')
    context.clearRect(0, 0, 1024, 512)
    
    // Piirretään 50 hötöistä pilveä
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * 1024
      const y = Math.random() * 512
      const size = Math.random() * 120 + 40
      const gradient = context.createRadialGradient(x, y, 0, x, y, size)
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.7)')
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
      context.fillStyle = gradient
      context.beginPath()
      context.arc(x, y, size, 0, Math.PI * 2)
      context.fill()
    }
    return new THREE.CanvasTexture(canvas)
  }, [])

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * 0.1 
    const x = Math.sin(t) * 7
    const y = Math.cos(t) * 2 + 0.5
    
    // Molemmat kerrokset seuraavat samaa rataa
    meshRef.current.position.set(x, y, -10)
    cloudsRef.current.position.set(x, y, -10)
    
    meshRef.current.rotation.y += 0.005
    cloudsRef.current.rotation.y += 0.010 // Pilvet liikkuvat vähän nopeammin
  })

  return (
    <group>
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.5, 64, 64]} />
        <meshStandardMaterial color="#0520a5" roughness={0.7} />
      </mesh>
      <mesh ref={cloudsRef}>
        <sphereGeometry args={[1.51, 64, 64]} />
        <meshStandardMaterial map={cloudTexture} transparent opacity={0.8} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Meteor() {
  const meteorRef = useRef()
  const [active, setActive] = useState(false)
  const [trail, setTrail] = useState([])

  useFrame((state, delta) => {
    if (!active && Math.random() < 0.008) { setActive(true); setTrail([]) }
    if (active && meteorRef.current) {
      meteorRef.current.position.x += delta * 12
      meteorRef.current.position.y -= delta * 5
      const newPoint = { id: Math.random(), x: meteorRef.current.position.x, y: meteorRef.current.position.y }
      setTrail(prev => [...prev.slice(-35), newPoint])
      if (meteorRef.current.position.x > 12) setActive(false)
    }
  })

  return (
    <group>
      {active && (
        <mesh ref={meteorRef} position={[-25, 10, -15]}>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshBasicMaterial color="white" />
        </mesh>
      )}
      {trail.map((p, i) => (
        <mesh key={p.id} position={[p.x, p.y, -15]}>
          <sphereGeometry args={[0.04 * (i / trail.length), 4, 4]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={i / trail.length} />
        </mesh>
      ))}
    </group>
  )
}

function Moon() {
  const moonRef = useRef() 
  useFrame((state, delta) => { if (moonRef.current) moonRef.current.rotation.y += delta * 0.02 })
  const moonTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024; canvas.height = 1024
    const context = canvas.getContext('2d')
    context.fillStyle = '#777777'; context.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 1000; i++) {
      const x = Math.random() * 1024; const y = Math.random() * 1024
      const size = Math.random() * 10; const opacity = Math.random() * 0.4
      context.beginPath(); context.arc(x, y, size, 0, Math.PI * 2)
      context.fillStyle = `rgba(40, 40, 40, ${opacity})`; context.fill()
    }
    return new THREE.CanvasTexture(canvas)
  }, [])
  return (
    <mesh ref={moonRef} position={[0, -11.5, -2]} rotation={[-Math.PI / 2.1, 0, 0]}>
      <sphereGeometry args={[11, 128, 128]} />
      <meshStandardMaterial map={moonTexture} roughness={0.9} />
    </mesh>
  )
}

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: 'black', overflow: 'hidden' }}>
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} />
        <ambientLight intensity={0.01} /> 
        <directionalLight position={[10, 8, -5]} intensity={4} />
        <pointLight position={[-5, -2, 5]} intensity={0.6} color="#ffffff" />
        <Stars radius={100} depth={50} count={7000} factor={4} saturation={0} fade speed={1} />
        <Earth />
        <Moon />
        <Meteor />
      </Canvas>
    </div>
  )
}
