import React, { useMemo } from 'react';
import { useAppStore } from '../store';
import { Box, Cylinder, Edges } from '@react-three/drei';
import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Procedural layout
// ---------------------------------------------------------------------------
const getComponentTransform = (comp, typeIndex) => {
  const span = 4;
  let position = [0, 0, 0];
  let args = [1, 1, 1];

  if (comp.type === 'Foundation') {
    args = [1.5, 0.4, 1.5];
    const positions = [
      [-span / 2, 0.2, -span / 2],
      [span / 2, 0.2, -span / 2],
      [-span / 2, 0.2, span / 2],
      [span / 2, 0.2, span / 2],
    ];
    position = positions[typeIndex % 4];
  } else if (comp.type === 'Column') {
    args = [0.2, 0.2, 3, 16];
    const positions = [
      [-span / 2, 1.9, -span / 2],
      [span / 2, 1.9, -span / 2],
      [-span / 2, 1.9, span / 2],
      [span / 2, 1.9, span / 2],
    ];
    position = positions[typeIndex % 4];
  } else if (comp.type === 'Beam') {
    args = [span + 0.4, 0.4, 0.3];
    const positions = [
      [0, 3.6, -span / 2],
      [0, 3.6, span / 2],
      [-span / 2, 3.6, 0],
      [span / 2, 3.6, 0],
    ];
    position = positions[typeIndex % 4];
  } else if (comp.type === 'Roof') {
    if (typeIndex === 0) {
      // Front sloped truss panel
      args = [span + 1, 0.1, span / 2 + 0.5];
      position = [0, 4.5, -span / 4];
    } else if (typeIndex === 1) {
      // Back sloped truss panel
      args = [span + 1, 0.1, span / 2 + 0.5];
      position = [0, 4.5, span / 4];
    } else if (typeIndex === 2) {
      // Ridge cap — sits at the apex of the A-frame
      args = [span + 1, 0.12, 0.25];
      position = [0, 5.08, 0];
    } else {
      // Roof decking — thin cover at the ridge, slightly above cap
      args = [span + 1.2, 0.08, 0.35];
      position = [0, 5.14, 0];
    }
  }
  else if (comp.type === 'Slab') {
    // Flat floor/ceiling slabs spanning the full footprint
    args = [span + 0.4, 0.2, span + 0.4];
    const positions = [
      [0, 0.42, 0],  // Ground floor slab (just above foundations)
      [0, 3.7,  0],  // First floor slab (just above beams)
    ];
    position = positions[typeIndex % 2];
  }
  else if (comp.type === 'Wall') {
    // Infill wall panels between columns, full height
    args = [span + 0.05, 3.0, 0.15];
    const positions = [
      [0, 1.9, -span / 2],  // North wall
      [0, 1.9,  span / 2],  // South wall
      [-span / 2, 1.9, 0],  // West wall  (rotated 90° below)
      [ span / 2, 1.9, 0],  // East wall  (rotated 90° below)
    ];
    position = positions[typeIndex % 4];
  }

  return { position, args };
};

// ---------------------------------------------------------------------------
// Single Component Mesh
// ---------------------------------------------------------------------------
function ComponentMesh({ comp, typeIndex, isSelected, activeMode, ghostOpacity, onClick }) {
  const { position, args } = useMemo(
    () => getComponentTransform(comp, typeIndex),
    [comp, typeIndex]
  );

  let color = '#a1a1aa';
  let emissiveColor = '#000000';
  let emissiveIntensity = 0;
  let opacity = ghostOpacity;

  // Progress mode: colour by status, completed items stay solid
  if (activeMode === 'PROGRESS') {
    if (comp.status === 'COMPLETED') {
      color = '#00ff88';
      opacity = 1.0; // Completed items stay solid when ghosting
    } else if (comp.status === 'IN-PROGRESS') {
      color = '#ffd600';
    } else {
      color = '#ff4060';
    }
  } else if (activeMode === 'INSPECT') {
    if (comp.status === 'COMPLETED')   color = '#00ff88';
    else if (comp.status === 'IN-PROGRESS') color = '#ffd600';
    else                               color = '#ff4060';
  }

  // Inspect mode: highlight selected and keep it solid
  if (activeMode === 'INSPECT' && isSelected) {
    emissiveColor = '#00d4ff';
    emissiveIntensity = 0.9;
    opacity = 1.0; // Selected item stays solid when ghosting
  }

  // Always keep transparent=true. Use depthWrite to handle rendering order.
  const isTransparent = opacity < 0.99;

  // Rotation for beams, roof, and walls
  let rotation = [0, 0, 0];
  if (comp.type === 'Beam' && (typeIndex % 4 === 2 || typeIndex % 4 === 3)) {
    rotation = [0, Math.PI / 2, 0];
  } else if (comp.type === 'Wall' && (typeIndex % 4 === 2 || typeIndex % 4 === 3)) {
    rotation = [0, Math.PI / 2, 0]; // West + East walls face the right direction
  } else if (comp.type === 'Roof') {
    // Negate angles so panels slope UP to a center peak (A-frame ∧)
    // Positive X-rotation pushes the +Z edge down, so we flip to push it up
    if (typeIndex === 0) rotation = [-Math.PI / 6, 0, 0]; // front panel: far edge rises
    else if (typeIndex === 1) rotation = [Math.PI / 6, 0, 0];  // back panel: far edge rises
  }

  const isCylinder = comp.type === 'Column';
  const Geo = isCylinder ? Cylinder : Box;

  return (
    <Geo
      args={args}
      position={position}
      rotation={rotation}
      onClick={(e) => {
        e.stopPropagation();
        onClick(comp.id);
      }}
    >
      <meshStandardMaterial
        color={color}
        emissive={emissiveColor}
        emissiveIntensity={emissiveIntensity}
        transparent={true}
        opacity={opacity}
        depthWrite={!isTransparent}
        metalness={0.2}
        roughness={0.65}
      />
      <Edges
        linewidth={isSelected ? 3 : 1}
        color={isSelected ? '#ffffff' : '#00d4ff'}
        threshold={15}
        transparent={true}
        opacity={Math.max(0.25, opacity)}
      />
    </Geo>
  );
}

// ---------------------------------------------------------------------------
// Building Group
// ---------------------------------------------------------------------------
export const BuildingModel = (props) => {
  const {
    components,
    activeMode,
    currentWeek,
    selectedComponentId,
    setSelectedComponentId,
    ghostOpacity,
    layerVisibility,
    modelScale,
    modelRotation,
  } = useAppStore();

  // Track per-type rendering index for layout
  const typeCounters = {};

  const handleClick = (id) => {
    if (activeMode === 'INSPECT') {
      setSelectedComponentId(id);
    }
  };

  return (
    <group
      {...props}
      scale={[modelScale, modelScale, modelScale]}
      rotation={[0, modelRotation, 0]}
    >
      {components.map((comp) => {
        // Timeline filter: hide future phases
        if (activeMode === 'TIMELINE' && comp.phase > currentWeek) return null;

        // Layer visibility filter
        if (layerVisibility[comp.type] === false) return null;

        // Compute per-type index for layout positioning
        typeCounters[comp.type] = (typeCounters[comp.type] ?? -1) + 1;
        const typeIndex = typeCounters[comp.type];

        const isSelected = selectedComponentId === comp.id;

        return (
          <ComponentMesh
            key={comp.id}
            comp={comp}
            typeIndex={typeIndex}
            isSelected={isSelected}
            activeMode={activeMode}
            ghostOpacity={ghostOpacity}
            onClick={handleClick}
          />
        );
      })}
    </group>
  );
};
