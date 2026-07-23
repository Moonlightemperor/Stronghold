"use client";

import React, { useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

// Plate styling configuration
const PLATE_DIMENSIONS: Record<number, { radius: number; thickness: number; color: string; emissive?: string }> = {
  25: { radius: 0.25, thickness: 0.045, color: "#EF4444", emissive: "#991B1B" },   // Red
  20: { radius: 0.22, thickness: 0.041, color: "#3B82F6", emissive: "#1D4ED8" },   // Blue
  15: { radius: 0.19, thickness: 0.037, color: "#F59E0B", emissive: "#B45309" },   // Yellow
  10: { radius: 0.16, thickness: 0.033, color: "#10B981", emissive: "#047857" },   // Green
  5:  { radius: 0.13, thickness: 0.026, color: "#E5E7EB", emissive: "#6B7280" },   // White
  2.5: { radius: 0.10, thickness: 0.020, color: "#374151", emissive: "#1F2937" },  // Black
  1.25: { radius: 0.07, thickness: 0.015, color: "#6B7280", emissive: "#4B5563" }, // Grey
};

// Math function to calculate standard barbell plate count
function calculatePlates(totalWeight: number): number[] {
  const barWeight = 20;
  if (totalWeight <= barWeight) return [];
  let sideWeight = (totalWeight - barWeight) / 2;
  const availablePlates = [25, 20, 15, 10, 5, 2.5, 1.25];
  const plates: number[] = [];
  
  for (const plate of availablePlates) {
    while (sideWeight >= plate - 0.01) {
      plates.push(plate);
      sideWeight -= plate;
    }
  }
  return plates;
}

interface PlateProps {
  weight: number;
  targetOffset: number;
  side: "left" | "right";
}

// Visual weight plate that slides onto the sleeve
function Plate({ weight, targetOffset, side }: PlateProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const currentOffset = useRef(2.5); // Spawn far out on the sleeve sleeve length +/- 3.0

  const dims = PLATE_DIMENSIONS[weight] || { radius: 0.15, thickness: 0.03, color: "#ffffff" };

  useFrame(() => {
    if (!meshRef.current) return;
    
    // Spring physics slide animation
    currentOffset.current += (targetOffset - currentOffset.current) * 0.14;
    
    // Right sleeve is +X, Left sleeve is -X
    const x = side === "left" 
      ? -0.88 - currentOffset.current
      : 0.88 + currentOffset.current;
      
    meshRef.current.position.x = x;
  });

  return (
    <mesh ref={meshRef} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[dims.radius, dims.radius, dims.thickness, 36]} />
      <meshStandardMaterial 
        color={dims.color} 
        metalness={0.7} 
        roughness={0.45} 
        emissive={dims.emissive}
        emissiveIntensity={0.25}
      />
    </mesh>
  );
}

// 3D Barbell shaft and knurling
function BarbellModel({ targetWeight }: { targetWeight: number }) {
  const barbellGroup = useRef<THREE.Group>(null);
  const platesList = calculatePlates(targetWeight);

  // Compute positions of each plate from inside out
  let cumulativeThickness = 0;
  const offsets = platesList.map((weight) => {
    const dims = PLATE_DIMENSIONS[weight] || { thickness: 0.03 };
    const offset = cumulativeThickness + dims.thickness / 2;
    cumulativeThickness += dims.thickness + 0.005; // tiny gap
    return offset;
  });

  useFrame((state) => {
    if (!barbellGroup.current) return;

    // Slow idle rotation for depth feel
    const time = state.clock.getElapsedTime();
    barbellGroup.current.position.y = Math.sin(time * 0.6) * 0.04;
    barbellGroup.current.rotation.y = time * 0.04;
    barbellGroup.current.rotation.z = Math.sin(time * 0.3) * 0.015;
  });

  return (
    <group ref={barbellGroup}>
      {/* Barbell Shaft (Center part) */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 2.2, 32]} />
        <meshStandardMaterial 
          color="#3A3A3C" 
          metalness={0.9} 
          roughness={0.3} 
        />
      </mesh>

      {/* Knurling sections */}
      {[-0.6, -0.2, 0.2, 0.6].map((pos, idx) => (
        <mesh key={`knurl-${idx}`} position={[pos, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.019, 0.019, 0.25, 32]} />
          <meshStandardMaterial color="#4E4E52" metalness={0.95} roughness={0.5} />
        </mesh>
      ))}

      {/* Inner collars where plates rest */}
      {[-0.88, 0.88].map((pos, idx) => (
        <mesh key={`collar-${idx}`} position={[pos, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.048, 0.048, 0.035, 32]} />
          <meshStandardMaterial color="#8E8E93" metalness={0.9} roughness={0.15} />
        </mesh>
      ))}

      {/* Sleeves (Ends of the barbell) */}
      {[-1.2, 1.2].map((pos, idx) => (
        <mesh key={`sleeve-${idx}`} position={[pos, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.6, 32]} />
          <meshStandardMaterial color="#E5E5EA" metalness={0.95} roughness={0.15} />
        </mesh>
      ))}

      {/* Render calculated plates */}
      {platesList.map((weight, idx) => {
        const targetOffset = offsets[idx];
        const key = `${idx}-${weight}-${targetWeight}`;
        return (
          <React.Fragment key={key}>
            <Plate weight={weight} targetOffset={targetOffset} side="left" />
            <Plate weight={weight} targetOffset={targetOffset} side="right" />
          </React.Fragment>
        );
      })}
    </group>
  );
}

interface CanvasProps {
  targetWeight: number;
}

export default function ThreePlateCalculator({ targetWeight }: CanvasProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-48 flex items-center justify-center bg-[#050505] rounded-xl border border-white/5">
        <div className="w-16 h-16 border-2 border-emerald-highlight border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="w-full h-48 bg-gradient-to-b from-[#050505] via-[#0A0A0C] to-[#050505] rounded-xl border border-white/5 relative">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0, 2.5]} fov={50} />
        
        {/* Lights */}
        <ambientLight intensity={0.45} />
        
        {/* Overhead directional light */}
        <directionalLight position={[0, 5, 2]} intensity={2.0} color="#FFFFFF" />
        
        {/* Glowing gold underlight */}
        <pointLight position={[0, -2, 0]} intensity={1.5} distance={8} color="#F59E0B" />
        <spotLight position={[0, 3, -2]} angle={0.4} penumbra={1} intensity={1.2} color="#D97706" />

        {/* Barbell & Plates */}
        <BarbellModel targetWeight={targetWeight} />
      </Canvas>
    </div>
  );
}
