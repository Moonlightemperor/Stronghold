"use client";

import React, { useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Points, PointMaterial, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

// Generate random particle points for the strength energy field
function EnergyParticles({ count = 250, scrollProgress }: { count?: number; scrollProgress: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Create static positions
  const [positions] = useState(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      arr[i] = (Math.random() - 0.5) * 12;     // X
      arr[i + 1] = (Math.random() - 0.5) * 8; // Y
      arr[i + 2] = (Math.random() - 0.5) * 8; // Z
    }
    return arr;
  });

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    
    // Rotate particle cloud, speed scales up with scroll progress
    const speed = 0.05 + scrollProgress * 0.4;
    pointsRef.current.rotation.y += delta * speed;
    pointsRef.current.rotation.x += delta * (speed * 0.3);
  });

  return (
    <group position={[0, 0, 0]}>
      <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#F59E0B"
          size={0.07}
          sizeAttenuation={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={0.6}
        />
      </Points>
    </group>
  );
}

// Custom 3D Barbell Model component
function Barbell({ scrollProgress }: { scrollProgress: number }) {
  const barbellGroup = useRef<THREE.Group>(null);
  const { camera } = useThree();

  // Spring variables for smooth interpolation of plates
  const platePositions = useRef({
    plate1: -4.0, // Left 25kg
    plate2: -5.0, // Left 20kg
    plate3: -6.0, // Left 15kg
    plate4: -7.0, // Left 10kg
  });

  useFrame((state) => {
    if (!barbellGroup.current) return;

    // 1. Slow idle rotation & hover effect
    const time = state.clock.getElapsedTime();
    barbellGroup.current.position.y = Math.sin(time * 0.8) * 0.1;
    barbellGroup.current.rotation.y = time * 0.05;
    
    // Tilt the bar slightly for depth
    barbellGroup.current.rotation.z = Math.sin(time * 0.4) * 0.03;

    // 2. Interpolate Plate Positions based on Scroll Progress
    // Target positions on the sleeve (X-axis)
    // Shaft goes from -1.5 to 1.5. Sleeve is +/- 0.9 to 1.5
    const t1 = Math.min(1, Math.max(0, scrollProgress * 4.0));          // [0.0 - 0.25]
    const t2 = Math.min(1, Math.max(0, (scrollProgress - 0.25) * 4.0));   // [0.25 - 0.50]
    const t3 = Math.min(1, Math.max(0, (scrollProgress - 0.50) * 4.0));   // [0.50 - 0.75]
    const t4 = Math.min(1, Math.max(0, (scrollProgress - 0.75) * 4.0));   // [0.75 - 1.00]

    // Lerp positions (Start far off, slide onto target sleeve offset)
    const target1 = THREE.MathUtils.lerp(-4.0, -0.96, t1);
    const target2 = THREE.MathUtils.lerp(-5.0, -1.08, t2);
    const target3 = THREE.MathUtils.lerp(-6.0, -1.18, t3);
    const target4 = THREE.MathUtils.lerp(-7.0, -1.26, t4);

    // Dampen values for springy feel
    platePositions.current.plate1 += (target1 - platePositions.current.plate1) * 0.15;
    platePositions.current.plate2 += (target2 - platePositions.current.plate2) * 0.15;
    platePositions.current.plate3 += (target3 - platePositions.current.plate3) * 0.15;
    platePositions.current.plate4 += (target4 - platePositions.current.plate4) * 0.15;

    // 3. Dynamic Camera trajectory based on scroll progress
    // At scroll=0: Close up & angled
    // At scroll=1: Full horizontal, zoomed out
    const targetCamX = THREE.MathUtils.lerp(0.8, 0, scrollProgress);
    const targetCamY = THREE.MathUtils.lerp(0.5, 0, scrollProgress);
    const targetCamZ = THREE.MathUtils.lerp(2.2, 3.2, scrollProgress);
    
    camera.position.x += (targetCamX - camera.position.x) * 0.1;
    camera.position.y += (targetCamY - camera.position.y) * 0.1;
    camera.position.z += (targetCamZ - camera.position.z) * 0.1;
    camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={barbellGroup}>
      {/* 1. Barbell Shaft (Main Bar) */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.02, 2.2, 32]} />
        <meshStandardMaterial 
          color="#3A3A3C" 
          metalness={0.9} 
          roughness={0.25} 
          bumpScale={0.05}
        />
      </mesh>

      {/* Knurling highlights (Visual segments in inner grip) */}
      {[-0.6, -0.2, 0.2, 0.6].map((pos, idx) => (
        <mesh key={`knurl-${idx}`} position={[pos, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.021, 0.021, 0.25, 32]} />
          <meshStandardMaterial color="#4E4E52" metalness={0.95} roughness={0.4} />
        </mesh>
      ))}

      {/* 2. Inner Collars (Shoulders where plates rest) */}
      {[-0.88, 0.88].map((pos, idx) => (
        <mesh key={`collar-${idx}`} position={[pos, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.04, 32]} />
          <meshStandardMaterial color="#8E8E93" metalness={0.9} roughness={0.1} />
        </mesh>
      ))}

      {/* 3. Loading Sleeves (Thicker ends) */}
      {[-1.2, 1.2].map((pos, idx) => (
        <mesh key={`sleeve-${idx}`} position={[pos, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.032, 0.032, 0.6, 32]} />
          <meshStandardMaterial color="#E5E5EA" metalness={0.95} roughness={0.15} />
        </mesh>
      ))}

      {/* 4. Sliding Weight Plates (Left Side) */}
      <group>
        {/* Left Plate 1: 25kg (Red Rimmed) */}
        <mesh position={[platePositions.current.plate1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, 0.07, 48]} />
          <meshStandardMaterial color="#1C1C1E" metalness={0.8} roughness={0.5} />
        </mesh>
        <mesh position={[platePositions.current.plate1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.262, 0.262, 0.01, 48]} />
          <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={0.6} metalness={0.2} roughness={0.8} />
        </mesh>

        {/* Left Plate 2: 20kg (Blue Rimmed) */}
        <mesh position={[platePositions.current.plate2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.23, 0.23, 0.065, 48]} />
          <meshStandardMaterial color="#1C1C1E" metalness={0.8} roughness={0.5} />
        </mesh>
        <mesh position={[platePositions.current.plate2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.232, 0.232, 0.01, 48]} />
          <meshStandardMaterial color="#3B82F6" metalness={0.2} roughness={0.8} />
        </mesh>

        {/* Left Plate 3: 15kg (Yellow Rimmed) */}
        <mesh position={[platePositions.current.plate3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.20, 0.20, 0.06, 48]} />
          <meshStandardMaterial color="#1C1C1E" metalness={0.8} roughness={0.5} />
        </mesh>
        <mesh position={[platePositions.current.plate3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.202, 0.202, 0.01, 48]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.2} roughness={0.8} />
        </mesh>

        {/* Left Plate 4: 10kg (Green Rimmed) */}
        <mesh position={[platePositions.current.plate4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 0.05, 48]} />
          <meshStandardMaterial color="#1C1C1E" metalness={0.8} roughness={0.5} />
        </mesh>
        <mesh position={[platePositions.current.plate4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.172, 0.172, 0.01, 48]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.2} roughness={0.8} />
        </mesh>
      </group>

      {/* 5. Sliding Weight Plates (Right Side - Mirrored Positions) */}
      <group>
        {/* Right Plate 1: 25kg (Red Rimmed) */}
        <mesh position={[-platePositions.current.plate1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, 0.07, 48]} />
          <meshStandardMaterial color="#1C1C1E" metalness={0.8} roughness={0.5} />
        </mesh>
        <mesh position={[-platePositions.current.plate1, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.262, 0.262, 0.01, 48]} />
          <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={0.6} metalness={0.2} roughness={0.8} />
        </mesh>

        {/* Right Plate 2: 20kg (Blue Rimmed) */}
        <mesh position={[-platePositions.current.plate2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.23, 0.23, 0.065, 48]} />
          <meshStandardMaterial color="#1C1C1E" metalness={0.8} roughness={0.5} />
        </mesh>
        <mesh position={[-platePositions.current.plate2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.232, 0.232, 0.01, 48]} />
          <meshStandardMaterial color="#3B82F6" metalness={0.2} roughness={0.8} />
        </mesh>

        {/* Right Plate 3: 15kg (Yellow Rimmed) */}
        <mesh position={[-platePositions.current.plate3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.20, 0.20, 0.06, 48]} />
          <meshStandardMaterial color="#1C1C1E" metalness={0.8} roughness={0.5} />
        </mesh>
        <mesh position={[-platePositions.current.plate3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.202, 0.202, 0.01, 48]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.2} roughness={0.8} />
        </mesh>

        {/* Right Plate 4: 10kg (Green Rimmed) */}
        <mesh position={[-platePositions.current.plate4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 0.05, 48]} />
          <meshStandardMaterial color="#1C1C1E" metalness={0.8} roughness={0.5} />
        </mesh>
        <mesh position={[-platePositions.current.plate4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.172, 0.172, 0.01, 48]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.2} roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

export default function ThreeBarbellCanvas({ scrollProgress }: { scrollProgress: number }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Elegant dark luxury placeholder while Three.js mounts
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#050505]">
        <div className="relative flex items-center justify-center">
          <div className="w-64 h-1 bg-[#1A1A1E] rounded-full overflow-hidden">
            <div className="w-1/3 h-full bg-[#F59E0B] animate-[pulse_1.5s_infinite]"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-b from-[#050505] via-[#0A0A0C] to-[#050505]">
      <Canvas eventSource={typeof document !== "undefined" ? document.getElementById("hero-container") || undefined : undefined}>
        <PerspectiveCamera makeDefault position={[0.8, 0.5, 2.2]} fov={50} />
        
        {/* Lights */}
        <ambientLight intensity={0.4} />
        
        {/* Overhead white/silver highlight */}
        <directionalLight position={[0, 5, 2]} intensity={2.0} color="#FFFFFF" castShadow={false} />
        
        {/* Underneath glowing gold/amber light */}
        <pointLight position={[0, -2, 0]} intensity={1.5} distance={10} color="#F59E0B" />
        <spotLight position={[0, 3, -2]} angle={0.4} penumbra={1} intensity={1.0} color="#D97706" />

        {/* 3D Barbell */}
        <Barbell scrollProgress={scrollProgress} />

        {/* Floating dust particles */}
        <EnergyParticles scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  );
}
