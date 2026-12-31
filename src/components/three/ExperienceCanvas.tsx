import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { SceneKind } from '../../data/content';
import { createRandom } from '../../lib/utils';
import { SceneErrorBoundary, supportsWebGL } from './SceneGuard';

interface ExperienceCanvasProps {
  mode: SceneKind;
  active: boolean;
  reduced: boolean;
}

/* ------------------------------------------------------------------ */
/*  Shared helpers                                                     */
/* ------------------------------------------------------------------ */

function useGlowTexture(colorStops: Array<[number, string]>) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    colorStops.forEach(([stop, color]) => gradient.addColorStop(stop, color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => texture?.dispose(), [texture]);
  return texture;
}

/* ================================================================== */
/*  01 — CHROME DISTRICT (Immersive Worlds)                            */
/* ================================================================== */

interface TowerSpec {
  x: number;
  z: number;
  w: number;
  h: number;
  chrome: boolean;
  spin: number;
}

const TOWER_LAYOUT: TowerSpec[] = [
  { x: -1.3, z: -0.28, w: 0.5, h: 2.35, chrome: true, spin: 0.02 },
  { x: -0.72, z: 0.22, w: 0.44, h: 1.15, chrome: false, spin: -0.03 },
  { x: -0.72, z: -0.86, w: 0.44, h: 1.85, chrome: true, spin: 0.015 },
  { x: -0.08, z: -0.3, w: 0.56, h: 2.92, chrome: true, spin: 0.025 },
  { x: 0.56, z: 0.1, w: 0.46, h: 1.42, chrome: true, spin: -0.02 },
  { x: 0.58, z: -0.84, w: 0.44, h: 2.08, chrome: false, spin: 0.03 },
  { x: 1.28, z: -0.36, w: 0.52, h: 2.48, chrome: true, spin: -0.02 },
  { x: 1.26, z: 0.48, w: 0.4, h: 0.98, chrome: true, spin: 0.035 },
  { x: -1.28, z: 0.54, w: 0.38, h: 0.86, chrome: false, spin: -0.025 },
];

function WorldsScene({ reduced }: { reduced: boolean }) {
  const { size, camera } = useThree();
  const compact = size.width < 520;
  const towers = useMemo(() => (compact ? TOWER_LAYOUT.slice(0, 7) : TOWER_LAYOUT), [compact]);

  const groupRef = useRef<THREE.Group>(null);
  const towerRefs = useRef<Array<THREE.Mesh | null>>([]);
  const sunMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const entry = useRef(reduced ? 1 : 0);

  useFrame((state, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;
    const delta = Math.min(rawDelta, 0.05);
    const time = reduced ? 0 : state.clock.elapsedTime;
    const idle = reduced ? 0 : 1;

    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, state.pointer.x, 3.4, delta);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, state.pointer.y, 3.4, delta);
    entry.current = THREE.MathUtils.damp(entry.current, 1, 4.2, delta);
    const ease = 1 - (1 - entry.current) ** 3;

    const baseScale = compact ? 0.84 : 1;
    group.rotation.y =
      (1 - ease) * -0.7 + pointer.current.x * 0.34 + Math.sin(time * 0.14) * 0.07 * idle;
    group.rotation.x = 0.05 - pointer.current.y * 0.09;
    group.position.y = (1 - ease) * -0.22 + pointer.current.y * -0.05;
    group.position.x = pointer.current.x * 0.05;
    group.scale.setScalar(baseScale * (0.7 + 0.3 * ease));

    towerRefs.current.forEach((tower, index) => {
      if (!tower) return;
      const spec = towers[index];
      tower.position.y = -1.15 + spec.h / 2 + Math.sin(time * 0.72 + index * 0.8) * 0.028 * idle;
      tower.rotation.y = spec.spin * 2 + Math.sin(time * 0.24 + index) * 0.035 * idle;
    });

    if (sunMatRef.current) {
      // Keep the sun as a flat, poster-like disc.
      sunMatRef.current.color.set('#ff4a17');
    }

    const cam = camera as THREE.PerspectiveCamera;
    const baseZ = compact ? 6.7 : 6.15;
    cam.position.x = pointer.current.x * 0.35;
    cam.position.y = (compact ? 0.55 : 0.72) - pointer.current.y * 0.22;
    cam.position.z = baseZ;
    cam.lookAt(0, compact ? 0.05 : 0.14, 0);
  });

  return (
    <>
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#060606']} />
        <Lightformer
          form="rect"
          intensity={8}
          color="#fff5e7"
          scale={[9, 2.2]}
          position={[-3, 5, 2]}
        />
        <Lightformer
          form="rect"
          intensity={5}
          color="#ffe9d7"
          scale={[1.5, 9]}
          position={[6.5, 0.5, 2]}
        />
        <Lightformer
          form="rect"
          intensity={9}
          color="#ff4a17"
          scale={[3.4, 5.5]}
          position={[-5.5, 0, -1]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#9eb6c8"
          scale={[10, 8]}
          position={[2, 1, -8]}
        />
        <Lightformer
          form="circle"
          intensity={3.5}
          color="#ffd6b4"
          scale={3}
          position={[0, 0.5, 6]}
        />
      </Environment>

      <ambientLight intensity={0.3} />
      <spotLight
        position={[3.5, 6, 4.5]}
        angle={0.45}
        penumbra={1}
        intensity={110}
        color="#fff1de"
      />
      <pointLight position={[-2.2, -0.2, 1.8]} intensity={16} color="#ff4a17" distance={6} />

      <group ref={groupRef}>
        {/* Stage disc */}
        <mesh position={[0, -1.2, 0]}>
          <cylinderGeometry args={[3.05, 3.15, 0.12, 72]} />
          <meshPhysicalMaterial
            color="#080808"
            metalness={0.72}
            roughness={0.42}
            envMapIntensity={0.5}
          />
        </mesh>
        <mesh position={[0, -1.135, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.55, 0.012, 8, 128]} />
          <meshBasicMaterial color="#ff4a17" toneMapped={false} />
        </mesh>

        {/* Vermilion sun + eclipse ring */}
        <mesh position={[0.12, 0.18, -1.85]}>
          <circleGeometry args={[0.78, 64]} />
          <meshBasicMaterial ref={sunMatRef} color="#ff4a17" toneMapped={false} />
        </mesh>
        <mesh position={[0.12, 0.18, -1.88]}>
          <ringGeometry args={[1.18, 1.196, 96]} />
          <meshBasicMaterial color="#ede8dc" transparent opacity={0.55} toneMapped={false} />
        </mesh>

        {/* Chrome monoliths */}
        {towers.map((tower, index) => (
          <mesh
            key={index}
            ref={(node) => {
              towerRefs.current[index] = node;
            }}
            position={[tower.x, -1.15 + tower.h / 2, tower.z]}
            rotation={[0, tower.spin, 0]}
          >
            <boxGeometry args={[tower.w, tower.h, tower.w]} />
            {tower.chrome ? (
              <meshPhysicalMaterial
                color="#f4f0e8"
                metalness={1}
                roughness={0.04}
                envMapIntensity={1.65}
              />
            ) : (
              <meshPhysicalMaterial
                color="#0c0c0e"
                metalness={0.92}
                roughness={0.07}
                clearcoat={1}
                clearcoatRoughness={0.05}
                envMapIntensity={1.8}
              />
            )}
          </mesh>
        ))}
      </group>
    </>
  );
}

/* ================================================================== */
/*  02 — LIQUID SIGNAL (Living Interfaces)                             */
/* ================================================================== */

interface RibbonProps {
  width: number;
  height: number;
  segmentsX: number;
  segmentsY: number;
  phase: number;
  amplitude: number;
  twistAmount: number;
  centerY: number;
  centerZ: number;
  zLift: number;
  color: string;
  metalness: number;
  roughness: number;
  envMapIntensity: number;
  emissive?: string;
  reduced: boolean;
  compact: boolean;
}

function Ribbon({
  width,
  height,
  segmentsX,
  segmentsY,
  phase,
  amplitude,
  twistAmount,
  centerY,
  centerZ,
  zLift,
  color,
  metalness,
  roughness,
  envMapIntensity,
  emissive,
  reduced,
  compact,
}: RibbonProps) {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(width, height, segmentsX, segmentsY);
    (geo.userData as { base?: Float32Array }).base = new Float32Array(
      (geo.attributes.position as THREE.BufferAttribute).array as Float32Array,
    );
    return geo;
  }, [height, segmentsX, segmentsY, width]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const pointer = useRef({ x: 0, y: 0 });

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const time = reduced ? 0 : state.clock.elapsedTime;
    const px = reduced ? 0 : state.pointer.x;
    const py = reduced ? 0 : state.pointer.y;
    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, px, 2.8, delta);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, py, 2.8, delta);

    const position = geometry.attributes.position as THREE.BufferAttribute;
    const base = (geometry.userData as { base: Float32Array }).base;
    const amp = amplitude * (compact ? 0.82 : 1) * (1 + pointer.current.y * 0.14);
    const phaseShift = pointer.current.x * 0.55;

    for (let i = 0; i < position.count; i += 1) {
      const x = base[i * 3];
      const y0 = base[i * 3 + 1];

      const wave =
        Math.sin(x * 1.55 + time * 1.15 + phase + phaseShift) * amp +
        Math.sin(x * 3.05 - time * 0.82 + phase * 1.6 + y0 * 1.7) * amp * 0.36 +
        Math.sin(y0 * 2.7 + time * 0.66 + phase * 0.7) * amp * 0.22;

      const twistAngle =
        Math.sin(x * 1.04 + time * 0.54 + phase * 0.55) * twistAmount + pointer.current.y * 0.16;

      const ny = centerY + y0 * Math.cos(twistAngle) - wave * 0.3 * Math.sin(twistAngle);
      const nz = centerZ + wave + y0 * Math.sin(twistAngle) * 1.12 + zLift;

      position.setXYZ(i, x, ny, nz);
    }

    position.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  });

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <meshPhysicalMaterial
        color={color}
        metalness={metalness}
        roughness={roughness}
        envMapIntensity={envMapIntensity}
        emissive={emissive ?? '#000000'}
        emissiveIntensity={emissive ? 0.55 : 0}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function InterfacesScene({ reduced }: { reduced: boolean }) {
  const { size, camera } = useThree();
  const compact = size.width < 520;
  const groupRef = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const entry = useRef(reduced ? 1 : 0);

  const segmentsX = compact ? 68 : 116;
  const segmentsY = compact ? 8 : 14;

  useFrame((state, rawDelta) => {
    const group = groupRef.current;
    if (!group) return;
    const delta = Math.min(rawDelta, 0.05);
    const time = reduced ? 0 : state.clock.elapsedTime;
    const idle = reduced ? 0 : 1;

    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, state.pointer.x, 3, delta);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, state.pointer.y, 3, delta);
    entry.current = THREE.MathUtils.damp(entry.current, 1, 4, delta);
    const ease = 1 - (1 - entry.current) ** 3;

    group.rotation.y = (1 - ease) * 0.55 + pointer.current.x * 0.22 + Math.sin(time * 0.22) * 0.03 * idle;
    group.rotation.x = (1 - ease) * -0.16 - pointer.current.y * 0.14 + 0.03;
    group.rotation.z = Math.sin(time * 0.18) * 0.025 * idle;
    group.position.y = (1 - ease) * -0.24;
    group.scale.setScalar((compact ? 0.88 : 1) * (0.7 + 0.3 * ease));

    const cam = camera as THREE.PerspectiveCamera;
    cam.position.x = pointer.current.x * 0.22;
    cam.position.y = 0.2 - pointer.current.y * 0.16;
    cam.position.z = compact ? 6.35 : 6.1;
    cam.lookAt(0, 0.02, 0);
  });

  return (
    <>
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#060505']} />
        <Lightformer
          form="rect"
          intensity={8}
          color="#fff4e6"
          scale={[13, 1.3]}
          position={[0, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={4.5}
          color="#ffe7d4"
          scale={[12, 1.0]}
          position={[0, -5.5, 2]}
        />
        <Lightformer
          form="rect"
          intensity={8}
          color="#ff4a17"
          scale={[2.2, 6]}
          position={[-5.3, 1, 1]}
        />
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#ffffff"
          scale={[1.5, 7]}
          position={[5.6, 0, 2]}
        />
        <Lightformer
          form="circle"
          intensity={4}
          color="#ffd8b8"
          scale={3}
          position={[0, 0, 6.2]}
        />
        <Lightformer
          form="rect"
          intensity={2}
          color="#8fa6b8"
          scale={[10, 7]}
          position={[2, 1, -7.5]}
        />
      </Environment>

      <ambientLight intensity={0.25} />
      <spotLight
        position={[2.5, 5, 4]}
        angle={0.5}
        penumbra={1}
        intensity={70}
        color="#fff1de"
      />

      <group ref={groupRef}>
        {/* Dark glass under-current */}
        <Ribbon
          width={4.3}
          height={0.72}
          segmentsX={segmentsX}
          segmentsY={segmentsY}
          phase={1.9}
          amplitude={0.27}
          twistAmount={0.52}
          centerY={-0.66}
          centerZ={-0.28}
          zLift={0}
          color="#2e2d2c"
          metalness={0.96}
          roughness={0.15}
          envMapIntensity={1.4}
          reduced={reduced}
          compact={compact}
        />
        {/* Main liquid chrome sheet */}
        <Ribbon
          width={4.95}
          height={1.02}
          segmentsX={segmentsX}
          segmentsY={segmentsY}
          phase={0}
          amplitude={0.34}
          twistAmount={0.7}
          centerY={0.12}
          centerZ={0}
          zLift={0}
          color="#f0ebe1"
          metalness={1}
          roughness={0.085}
          envMapIntensity={1.45}
          reduced={reduced}
          compact={compact}
        />
        {/* Vermilion signal vein riding the crest */}
        <Ribbon
          width={4.95}
          height={0.085}
          segmentsX={segmentsX}
          segmentsY={2}
          phase={0}
          amplitude={0.34}
          twistAmount={0.7}
          centerY={0.12}
          centerZ={0}
          zLift={0.045}
          color="#ff4a17"
          metalness={0.35}
          roughness={0.24}
          envMapIntensity={0.9}
          emissive="#ff3a08"
          reduced={reduced}
          compact={compact}
        />
      </group>
    </>
  );
}

/* ================================================================== */
/*  03 — SYNAPTIC FIELD (Intelligent Systems)                          */
/* ================================================================== */

interface SwarmParticle {
  theta: number;
  phi: number;
  radius: number;
  size: number;
  orange: boolean;
  phase: number;
  speed: number;
}

function SystemsScene({ reduced }: { reduced: boolean }) {
  const { size, camera } = useThree();
  const compact = size.width < 520;
  const count = compact ? 250 : 540;

  const groupRef = useRef<THREE.Group>(null);
  const swarmRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const orbitA = useRef<THREE.Group>(null);
  const orbitB = useRef<THREE.Group>(null);
  const orbitC = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const entry = useRef(reduced ? 1 : 0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const glowTexture = useGlowTexture([
    [0, 'rgba(255,160,110,0.95)'],
    [0.34, 'rgba(255,74,23,0.42)'],
    [1, 'rgba(255,74,23,0)'],
  ]);

  const particles = useMemo<SwarmParticle[]>(() => {
    const random = createRandom(77);
    return Array.from({ length: count }, () => {
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);
      const radius = 0.92 + random() ** 0.72 * 1.04;
      return {
        theta,
        phi,
        radius,
        size: 0.036 + random() * 0.06,
        orange: random() < 0.17,
        phase: random() * Math.PI * 2,
        speed: 0.14 + random() * 0.22,
      };
    });
  }, [count]);

  // Tint roughly one in six nodes vermilion once, via per-instance colours.
  useLayoutEffect(() => {
    const mesh = swarmRef.current;
    if (!mesh) return;
    const tint = new THREE.Color();
    particles.forEach((particle, index) => {
      tint.set(particle.orange ? '#ff4a17' : '#ece7dc');
      mesh.setColorAt(index, tint);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [particles]);

  useFrame((state, rawDelta) => {
    const group = groupRef.current;
    const swarm = swarmRef.current;
    if (!group || !swarm) return;

    const delta = Math.min(rawDelta, 0.05);
    const time = reduced ? 0 : state.clock.elapsedTime;
    const idle = reduced ? 0 : 1;

    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, state.pointer.x, 3.2, delta);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, state.pointer.y, 3.2, delta);
    entry.current = THREE.MathUtils.damp(entry.current, 1, 4, delta);
    const ease = 1 - (1 - entry.current) ** 3;

    group.rotation.y =
      (1 - ease) * -0.95 + pointer.current.x * 0.42 + Math.sin(time * 0.16) * 0.09 * idle;
    group.rotation.x = (1 - ease) * 0.3 - pointer.current.y * 0.18 + 0.06;
    group.position.y = (1 - ease) * -0.2;
    group.scale.setScalar((compact ? 0.88 : 1) * (0.62 + 0.38 * ease));

    for (let i = 0; i < particles.length; i += 1) {
      const particle = particles[i];
      const theta = particle.theta + time * particle.speed * 0.55;
      const phi = particle.phi + Math.sin(time * 0.22 + particle.phase) * 0.05 * idle;
      const radius =
        particle.radius +
        Math.sin(time * 1.05 + particle.phase * 1.7 + particle.radius * 2.4) * 0.15 * idle +
        Math.sin(theta * 3 + time * 0.7) * 0.055 * idle;

      dummy.position.set(
        Math.sin(phi) * Math.cos(theta) * radius,
        Math.cos(phi) * radius,
        Math.sin(phi) * Math.sin(theta) * radius,
      );
      dummy.rotation.set(
        time * particle.speed * 1.6 + particle.phase,
        time * particle.speed + particle.phase * 0.5,
        0,
      );
      const scale = particle.size * (1 + Math.sin(time * 1.8 + particle.phase * 2.2) * 0.28 * idle);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      swarm.setMatrixAt(i, dummy.matrix);
    }
    swarm.instanceMatrix.needsUpdate = true;

    if (coreRef.current) {
      const pulse = 1 + Math.sin(time * 1.9) * 0.055 * idle;
      coreRef.current.scale.setScalar(pulse);
      coreRef.current.rotation.y = time * 0.35 * idle;
      coreRef.current.rotation.x = time * 0.22 * idle;
    }
    if (coreMatRef.current) {
      coreMatRef.current.emissiveIntensity = 1.25 + Math.sin(time * 1.9) * 0.35 * idle;
    }
    if (coreLightRef.current) {
      coreLightRef.current.intensity = 9 + Math.sin(time * 1.9) * 2.5 * idle;
    }
    if (orbitA.current) {
      orbitA.current.rotation.set(0.9 + time * 0.22 * idle, time * 0.28 * idle, 0.3);
    }
    if (orbitB.current) {
      orbitB.current.rotation.set(-0.5 - time * 0.16 * idle, 0.4 + time * 0.2 * idle, 1.0);
    }
    if (orbitC.current) {
      orbitC.current.rotation.set(1.3, -time * 0.12 * idle, -0.4 + time * 0.16 * idle);
    }

    const cam = camera as THREE.PerspectiveCamera;
    cam.position.x = pointer.current.x * 0.3;
    cam.position.y = 0.15 - pointer.current.y * 0.2;
    cam.position.z = compact ? 6.85 : 6.55;
    cam.lookAt(0, 0, 0);
  });

  return (
    <>
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#060505']} />
        <Lightformer
          form="rect"
          intensity={8}
          color="#fff4e6"
          scale={[12, 2.2]}
          position={[0, 6, 1.5]}
        />
        <Lightformer
          form="rect"
          intensity={7}
          color="#ff4a17"
          scale={[2.6, 6]}
          position={[-5.4, 0.5, 0.5]}
        />
        <Lightformer
          form="rect"
          intensity={4}
          color="#ffe7d6"
          scale={[1.5, 8]}
          position={[6, 0.5, 2]}
        />
        <Lightformer
          form="circle"
          intensity={4}
          color="#ffd9bd"
          scale={3}
          position={[0, 0, 6.4]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#9ab2c6"
          scale={[11, 8]}
          position={[1, 2, -8]}
        />
      </Environment>

      <ambientLight intensity={0.28} />
      <spotLight
        position={[3, 5.5, 4.5]}
        angle={0.48}
        penumbra={1}
        intensity={95}
        color="#fff1de"
      />

      <group ref={groupRef}>
        <instancedMesh ref={swarmRef} args={[undefined, undefined, count]} frustumCulled={false}>
          <octahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={0.94}
            roughness={0.13}
            envMapIntensity={1.5}
          />
        </instancedMesh>

        {/* Synapse arcs */}
        <group ref={orbitA}>
          <mesh>
            <torusGeometry args={[0.86, 0.011, 8, 128, Math.PI * 1.5]} />
            <meshPhysicalMaterial color="#f0ebe1" metalness={1} roughness={0.1} envMapIntensity={1.5} />
          </mesh>
          <mesh position={[0.86, 0, 0]}>
            <sphereGeometry args={[0.055, 20, 20]} />
            <meshBasicMaterial color="#ff4a17" toneMapped={false} />
          </mesh>
        </group>
        <group ref={orbitB}>
          <mesh>
            <torusGeometry args={[1.14, 0.009, 8, 128, Math.PI * 1.35]} />
            <meshPhysicalMaterial color="#e7e2d8" metalness={1} roughness={0.14} envMapIntensity={1.4} />
          </mesh>
        </group>
        <group ref={orbitC}>
          <mesh>
            <torusGeometry args={[1.42, 0.008, 8, 128, Math.PI * 1.1]} />
            <meshPhysicalMaterial color="#f0ebe1" metalness={1} roughness={0.12} envMapIntensity={1.4} />
          </mesh>
          <mesh position={[-1.42, 0, 0]}>
            <sphereGeometry args={[0.07, 20, 20]} />
            <meshPhysicalMaterial color="#f0ebe1" metalness={1} roughness={0.08} envMapIntensity={1.6} />
          </mesh>
        </group>

        {/* Thinking core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.33, 1]} />
          <meshPhysicalMaterial
            ref={coreMatRef}
            color="#ff4a17"
            emissive="#ff3100"
            emissiveIntensity={1.25}
            roughness={0.22}
            metalness={0.32}
            clearcoat={1}
            clearcoatRoughness={0.08}
            envMapIntensity={1.2}
          />
        </mesh>
        <pointLight ref={coreLightRef} color="#ff5a26" intensity={9} distance={5} decay={2} />
        <sprite scale={[2.5, 2.5, 1]}>
          <spriteMaterial
            map={glowTexture ?? undefined}
            color="#ff8555"
            transparent
            opacity={0.46}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </sprite>
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Switcher + public canvas                                           */
/* ------------------------------------------------------------------ */

function ExhibitScene({ mode, reduced }: { mode: SceneKind; reduced: boolean }) {
  if (mode === 'worlds') return <WorldsScene reduced={reduced} />;
  if (mode === 'interfaces') return <InterfacesScene reduced={reduced} />;
  return <SystemsScene reduced={reduced} />;
}

/** Typographic fallback used only when WebGL is unavailable. */
export function ExhibitFallback({ mode }: { mode: SceneKind }) {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-ink p-6 text-bone">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-bone/50">
        <span>Static composition</span>
        <span>WebGL unavailable</span>
      </div>
      <p className="font-display text-[clamp(3.4rem,7vw,6rem)] uppercase leading-[0.82]">
        {mode === 'worlds' ? 'Chrome' : mode === 'interfaces' ? 'Liquid' : 'Synaptic'}
        <br />
        <span className="text-signal">
          {mode === 'worlds' ? 'District' : mode === 'interfaces' ? 'Signal' : 'Field'}
        </span>
      </p>
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-bone/50">
        NEXUS / Exhibit fallback
      </p>
    </div>
  );
}

export function ExperienceCanvas({ mode, active, reduced }: ExperienceCanvasProps) {
  const supported = useMemo(() => supportsWebGL(), []);

  if (!supported) return <ExhibitFallback mode={mode} />;

  return (
    <SceneErrorBoundary fallback={<ExhibitFallback mode={mode} />}>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={active && !reduced ? 'always' : 'demand'}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0.5, 6.2], fov: 35, near: 0.1, far: 40 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
        className="!absolute inset-0"
      >
        <color attach="background" args={['#0b0b0a']} />
        <ExhibitScene key={mode} mode={mode} reduced={reduced} />
      </Canvas>
    </SceneErrorBoundary>
  );
}
