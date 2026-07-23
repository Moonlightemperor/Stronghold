"use client";

import React, { useRef, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";

interface MannequinProps {
  selectedMuscle: string | null;
  onSelectMuscle: (muscle: string | null) => void;
  highlightedMuscles?: string[]; // Array of muscles to highlight (e.g., primary/secondary)
}

const PART_MAPPING: Record<string, string[]> = {
  CHEST: ["CHEST", "PEC", "PECS", "PECTORALIS"],
  BACK: ["BACK", "LATS", "TRAPS", "RHOMBOIDS", "ERECTOR SPINAE", "HAMSTRINGS"],
  CORE: ["CORE", "ABS", "ABDOMINALS", "OBILIQUES"],
  SHOULDERS: ["SHOULDERS", "DELTOIDS", "ANTERIOR DELTOID", "LATERAL DELTOID", "REAR DELTOID"],
  ARMS: ["ARMS", "BICEPS", "TRICEPS", "FOREARMS", "BICEPS BRACHII", "TRICEPS BRACHII"],
  LEGS: ["LEGS", "QUADS", "QUADRICEPS", "GLUTES", "HAMSTRINGS", "CALVES", "THIGHS", "ADDUCTORS"],
};

function MannequinScene({ selectedMuscle, onSelectMuscle, highlightedMuscles = [] }: MannequinProps) {
  const modelGroup = useRef<THREE.Group>(null);
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);

  // Auto-rotate mannequin slowly when no user interaction is occurring
  useFrame((state) => {
    if (!modelGroup.current) return;
    
    // Slow drift rotation if not actively dragged
    const time = state.clock.getElapsedTime();
    
    // Check if user is dragging by looking at pointers
    if (state.pointer.x === 0 && state.pointer.y === 0) {
      modelGroup.current.rotation.y = time * 0.2;
    }
  });

  // Helpers to get styling based on state
  const getPartMaterial = (partName: string) => {
    const isSelected = selectedMuscle?.toUpperCase() === partName.toUpperCase() ||
      (selectedMuscle && PART_MAPPING[partName]?.some(m => m.toUpperCase() === selectedMuscle.toUpperCase()));

    const isHighlighted = highlightedMuscles.some(m => {
      const targetPart = partName.toUpperCase();
      const inputMuscle = m.toUpperCase();
      return targetPart === inputMuscle || PART_MAPPING[targetPart]?.includes(inputMuscle);
    });

    const isHovered = hoveredPart === partName;

    if (isSelected) {
      return (
        <meshStandardMaterial
          color="#F59E0B"
          emissive="#F59E0B"
          emissiveIntensity={0.8}
          metalness={0.1}
          roughness={0.2}
        />
      );
    }

    if (isHighlighted) {
      return (
        <meshStandardMaterial
          color="#FBBF24"
          emissive="#D97706"
          emissiveIntensity={0.5}
          metalness={0.2}
          roughness={0.3}
        />
      );
    }

    if (isHovered) {
      return (
        <meshStandardMaterial
          color="#78350F"
          emissive="#F59E0B"
          emissiveIntensity={0.3}
          metalness={0.4}
          roughness={0.4}
        />
      );
    }

    // Default luxury graphite material
    return (
      <meshStandardMaterial
        color="#1C1C1E"
        roughness={0.6}
        metalness={0.7}
      />
    );
  };

  const handlePointerOver = (e: any, part: string) => {
    e.stopPropagation();
    document.body.style.cursor = "pointer";
    setHoveredPart(part);
  };

  const handlePointerOut = (e: any) => {
    document.body.style.cursor = "default";
    setHoveredPart(null);
  };

  const handleClick = (e: any, part: string) => {
    e.stopPropagation();
    // Toggle selection
    if (selectedMuscle?.toUpperCase() === part.toUpperCase()) {
      onSelectMuscle(null);
    } else {
      onSelectMuscle(part.toUpperCase());
    }
  };

  return (
    <group ref={modelGroup} position={[0, -0.2, 0]}>
      {/* 1. Head & Neck - perfectly aligned */}
      <mesh position={[0, 1.25, 0]}>
        <sphereGeometry args={[0.10, 16, 16]} />
        {getPartMaterial("HEAD")}
      </mesh>
      <mesh position={[0, 1.09, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.12, 16]} />
        {getPartMaterial("HEAD")}
      </mesh>

      {/* 2. CHEST (Upper Torso - Front) */}
      <mesh
        position={[0, 0.95, 0.05]}
        onPointerOver={(e) => handlePointerOver(e, "CHEST")}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, "CHEST")}
      >
        <boxGeometry args={[0.26, 0.18, 0.1]} />
        {getPartMaterial("CHEST")}
      </mesh>

      {/* 3. BACK (Upper Torso - Back) */}
      <mesh
        position={[0, 0.95, -0.05]}
        onPointerOver={(e) => handlePointerOver(e, "BACK")}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, "BACK")}
      >
        <boxGeometry args={[0.28, 0.20, 0.08]} />
        {getPartMaterial("BACK")}
      </mesh>

      {/* 4. CORE (Abs/Lower Torso) */}
      <mesh
        position={[0, 0.72, 0.02]}
        onPointerOver={(e) => handlePointerOver(e, "CORE")}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, "CORE")}
      >
        <cylinderGeometry args={[0.11, 0.09, 0.28, 16]} />
        {getPartMaterial("CORE")}
      </mesh>

      {/* 5. SHOULDERS */}
      {/* Left Shoulder */}
      <mesh
        position={[-0.18, 1.0, 0]}
        onPointerOver={(e) => handlePointerOver(e, "SHOULDERS")}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, "SHOULDERS")}
      >
        <sphereGeometry args={[0.07, 16, 16]} />
        {getPartMaterial("SHOULDERS")}
      </mesh>
      {/* Right Shoulder */}
      <mesh
        position={[0.18, 1.0, 0]}
        onPointerOver={(e) => handlePointerOver(e, "SHOULDERS")}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, "SHOULDERS")}
      >
        <sphereGeometry args={[0.07, 16, 16]} />
        {getPartMaterial("SHOULDERS")}
      </mesh>

      {/* 6. ARMS */}
      {/* Left Upper Arm */}
      <mesh
        position={[-0.24, 0.8, 0]}
        rotation={[0, 0, 0.15]}
        onPointerOver={(e) => handlePointerOver(e, "ARMS")}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, "ARMS")}
      >
        <cylinderGeometry args={[0.045, 0.04, 0.28, 16]} />
        {getPartMaterial("ARMS")}
      </mesh>
      {/* Left Forearm */}
      <mesh position={[-0.27, 0.56, 0.04]} rotation={[0.2, 0, 0.1]}>
        <cylinderGeometry args={[0.035, 0.025, 0.22, 16]} />
        {getPartMaterial("ARMS")}
      </mesh>

      {/* Right Upper Arm */}
      <mesh
        position={[0.24, 0.8, 0]}
        rotation={[0, 0, -0.15]}
        onPointerOver={(e) => handlePointerOver(e, "ARMS")}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, "ARMS")}
      >
        <cylinderGeometry args={[0.045, 0.04, 0.28, 16]} />
        {getPartMaterial("ARMS")}
      </mesh>
      {/* Right Forearm */}
      <mesh position={[0.27, 0.56, 0.04]} rotation={[0.2, 0, -0.1]}>
        <cylinderGeometry args={[0.035, 0.025, 0.22, 16]} />
        {getPartMaterial("ARMS")}
      </mesh>

      {/* 7. LEGS (Thighs/Quads/Hamstrings) */}
      {/* Left Thigh */}
      <mesh
        position={[-0.09, 0.33, 0]}
        onPointerOver={(e) => handlePointerOver(e, "LEGS")}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, "LEGS")}
      >
        <cylinderGeometry args={[0.075, 0.06, 0.42, 16]} />
        {getPartMaterial("LEGS")}
      </mesh>
      {/* Left Calf */}
      <mesh position={[-0.09, -0.07, 0]}>
        <cylinderGeometry args={[0.055, 0.035, 0.38, 16]} />
        {getPartMaterial("LEGS")}
      </mesh>

      {/* Right Thigh */}
      <mesh
        position={[0.09, 0.33, 0]}
        onPointerOver={(e) => handlePointerOver(e, "LEGS")}
        onPointerOut={handlePointerOut}
        onClick={(e) => handleClick(e, "LEGS")}
      >
        <cylinderGeometry args={[0.075, 0.06, 0.42, 16]} />
        {getPartMaterial("LEGS")}
      </mesh>
      {/* Right Calf */}
      <mesh position={[0.09, -0.07, 0]}>
        <cylinderGeometry args={[0.055, 0.035, 0.38, 16]} />
        {getPartMaterial("LEGS")}
      </mesh>

      {/* Hips / Glutes connector */}
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.10, 0.12, 0.14, 16]} />
        {getPartMaterial("LEGS")}
      </mesh>

      {/* Rotating biometric scan grid under feet */}
      <BiometricScanGrid />
    </group>
  );
}


function BiometricScanGrid() {
  const diskRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (diskRef.current) diskRef.current.rotation.z = -time * 0.15;
    if (ringRef.current) ringRef.current.rotation.z = time * 0.3;
  });

  return (
    <group position={[0, -0.32, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Inner scanning grid */}
      <mesh ref={diskRef}>
        <ringGeometry args={[0.1, 0.45, 32]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.08} side={THREE.DoubleSide} wireframe />
      </mesh>
      {/* Outer spinning target ring */}
      <mesh ref={ringRef}>
        <ringGeometry args={[0.49, 0.51, 32]} />
        <meshBasicMaterial color="#F59E0B" transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function ThreeMuscleMannequinCanvas({
  selectedMuscle,
  onSelectMuscle,
  highlightedMuscles = [],
}: MannequinProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#09090B]">
        <div className="w-6 h-6 border-2 border-[#F59E0B] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative" style={{ minHeight: "350px" }}>
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 0.5, 2.2]} fov={45} />
        
        {/* Lights for luxury premium shading */}
        <ambientLight intensity={0.25} />
        <directionalLight position={[2, 3, 2]} intensity={1.5} color="#FFFFFF" />
        <directionalLight position={[-2, 1, -2]} intensity={0.5} color="#F59E0B" />
        <pointLight position={[0, 0.5, 1.2]} intensity={0.8} color="#F59E0B" distance={5} />

        <MannequinScene
          selectedMuscle={selectedMuscle}
          onSelectMuscle={onSelectMuscle}
          highlightedMuscles={highlightedMuscles}
        />

        <OrbitControls
          enableZoom={true}
          maxDistance={3.5}
          minDistance={1.0}
          enablePan={false}
          target={[0, 0.5, 0]}
        />
      </Canvas>
      
      {/* High-tech HUD overlay */}
      <div className="absolute top-3 left-3 text-[10px] font-mono text-emerald-highlight tracking-widest pointer-events-none uppercase opacity-60">
        SYS_STATUS: ACTIVE<br />
        SCANNING_MANNEQUIN_V1
      </div>
    </div>
  );
}
