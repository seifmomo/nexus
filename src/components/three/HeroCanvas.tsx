import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { MotionValue } from 'framer-motion';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { clamp, createRandom } from '../../lib/utils';
import { SceneErrorBoundary, supportsWebGL } from './SceneGuard';

interface HeroCanvasProps {
  active: boolean;
  reduced: boolean;
  /** Incrementing counter: each change fires the click pulse. */
  pulse: number;
  progress: MotionValue<number>;
  onTelemetry?: (text: string) => void;
}

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const PARTICLE_COUNT_DESKTOP = 84;
const PARTICLE_COUNT_MOBILE = 30;

function buildParticles(count: number): Float32Array {
  const random = createRandom(2026);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const radius = 2.1 + random() * 2.4;
    const theta = random() * Math.PI * 2;
    const y = (random() - 0.5) * 4.2;
    positions[i * 3] = Math.cos(theta) * radius;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(theta) * radius * 0.6 - 0.6;
  }
  return positions;
}

/* ------------------------------------------------------------------ */
/*  The Signal Relic                                                   */
/* ------------------------------------------------------------------ */

interface RelicProps {
  progress: MotionValue<number>;
  pulse: number;
  reduced: boolean;
  onTelemetry?: (text: string) => void;
}

function SignalRelic({ progress, pulse, reduced, onTelemetry }: RelicProps) {
  const { size, camera } = useThree();

  const rootRef = useRef<THREE.Group>(null);
  const plinthRef = useRef<THREE.Group>(null);
  const torusRef = useRef<THREE.Mesh>(null);
  const slabRef = useRef<THREE.Group>(null);
  const orbRef = useRef<THREE.Group>(null);
  const orbMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const orbLightRef = useRef<THREE.PointLight>(null);
  const haloMatRef = useRef<THREE.SpriteMaterial>(null);
  const gyroARef = useRef<THREE.Group>(null);
  const gyroBRef = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);

  const pointer = useRef({ x: 0, y: 0 });
  const smoothed = useRef({ x: 0, y: 0 });
  const pulseAmount = useRef(0);
  const entry = useRef(reduced ? 1 : 0);
  const frame = useRef(0);
  const telemetryCb = useRef(onTelemetry);

  useEffect(() => {
    telemetryCb.current = onTelemetry;
  }, [onTelemetry]);

  // Window-level pointer so the canvas can stay pointer-events: none.
  useEffect(() => {
    if (reduced) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced]);

  useEffect(() => {
    if (pulse > 0) pulseAmount.current = 1;
  }, [pulse]);

  const compact = size.width < 1024;
  const phone = size.width < 768;
  const particleCount = compact ? PARTICLE_COUNT_MOBILE : PARTICLE_COUNT_DESKTOP;
  const particlePositions = useMemo(() => buildParticles(particleCount), [particleCount]);

  const glowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,153,102,0.95)');
    gradient.addColorStop(0.32, 'rgba(255,74,23,0.45)');
    gradient.addColorStop(1, 'rgba(255,74,23,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);

  useEffect(() => {
    return () => glowTexture?.dispose();
  }, [glowTexture]);

  useFrame((state, rawDelta) => {
    const root = rootRef.current;
    if (!root) return;

    const delta = Math.min(rawDelta, 0.05);
    const time = state.clock.elapsedTime;
    const idle = reduced ? 0 : 1;
    const p = reduced ? 0 : clamp(progress.get(), 0, 1);

    // Damp pointer, pulse and entrance.
    smoothed.current.x = THREE.MathUtils.damp(smoothed.current.x, pointer.current.x, 3.2, delta);
    smoothed.current.y = THREE.MathUtils.damp(smoothed.current.y, pointer.current.y, 3.2, delta);
    pulseAmount.current = THREE.MathUtils.damp(pulseAmount.current, 0, 3.2, delta);
    entry.current = THREE.MathUtils.damp(entry.current, 1, 2.4, delta);

    const px = smoothed.current.x;
    const py = smoothed.current.y;
    const pulseNow = pulseAmount.current;
    const entryEase = 1 - (1 - entry.current) ** 3;

    // Camera framing is derived from the live viewport so the relic always sits
    // in the right-hand third (desktop) or crown of the hero (mobile).
    const aspect = state.viewport.aspect;
    const cam = camera as THREE.PerspectiveCamera;
    const baseZ = 7.4;
    const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * baseZ;
    const visibleWidth = visibleHeight * aspect;

    // Phones: relic recedes into the crown above the headline. Tablets: it sits in
    // the right-hand column (matching the `md:` sun position). Desktop: right third.
    const baseX = visibleWidth * (compact && phone ? 0.14 : 0.26);
    const baseY = compact ? (phone ? 0.97 : 0.55) : -0.02;
    const baseScale = compact
      ? phone
        ? 0.27
        : clamp(size.width / 1670, 0.46, 0.5)
      : clamp(size.width / 1920, 0.72, 0.94);

    // Relic transform.
    root.position.set(
      baseX + px * 0.06 * idle,
      baseY + Math.sin(time * 0.65) * 0.045 * idle + p * 0.35,
      0,
    );
    root.rotation.y = px * 0.42 * idle + p * 1.5 + Math.sin(time * 0.2) * 0.16 * idle;
    root.rotation.x = py * 0.2 * idle + p * 0.24 + Math.sin(time * 0.28) * 0.035 * idle;
    root.rotation.z = -0.05 + px * 0.05 * idle;

    const scale =
      baseScale * (0.8 + 0.2 * entryEase) * (1 + pulseNow * 0.055 - pulseNow * 0.055 * 0.35) * (1 + p * 0.1);
    root.scale.setScalar(scale);

    // Chrome torus.
    if (torusRef.current) {
      torusRef.current.rotation.set(
        0.46 + p * 0.32 + Math.sin(time * 0.3) * 0.05 * idle,
        -0.34 + p * 0.55 + Math.sin(time * 0.22) * 0.08 * idle,
        0.26 + px * 0.1 * idle + p * 0.85,
      );
    }

    // Obsidian monolith (lifts and twists out of the ring on scroll).
    if (slabRef.current) {
      slabRef.current.position.set(0.05 + p * 0.16, 0.06 + p * 1.08, 0.24 + p * 0.3);
      slabRef.current.rotation.set(0.07 + p * 0.16, 0.5 + px * 0.14 * idle + p * 0.95, -0.2 - p * 0.3);
    }

    // Gyroscope rings.
    if (gyroARef.current) {
      gyroARef.current.rotation.set(
        1.08 + Math.sin(time * 0.35) * 0.18 * idle + p * 0.6,
        0.25 + time * 0.12 * idle + p * 0.8,
        -0.32 + p * 0.5,
      );
    }
    if (gyroBRef.current) {
      gyroBRef.current.rotation.set(
        -0.46 + Math.cos(time * 0.3) * 0.14 * idle - p * 0.4,
        0.42 - time * 0.09 * idle - p * 0.6,
        0.92 + p * 0.7,
      );
    }

    // Signal orb — orbits the relic, flares on pulse.
    if (orbRef.current) {
      const orbit = 0.45 + time * 0.34 * idle + p * 3.2;
      const radius = 0.9 + p * 0.36;
      orbRef.current.position.set(
        Math.cos(orbit) * radius,
        0.14 + Math.sin(time * 0.9) * 0.16 * idle + p * 0.45,
        Math.sin(orbit) * radius * 0.7 + 0.52,
      );
      const orbScale = 1 + pulseNow * 0.28 + Math.sin(time * 2.1) * 0.025 * idle;
      orbRef.current.scale.setScalar(orbScale);
    }
    if (orbMatRef.current) {
      orbMatRef.current.emissiveIntensity = 0.6 + pulseNow * 2.6;
    }
    if (orbLightRef.current) {
      orbLightRef.current.intensity = 7 + pulseNow * 26;
    }
    if (haloMatRef.current) {
      haloMatRef.current.opacity = 0.42 + pulseNow * 0.5;
    }

    // Plinth stays grounded while the relic rotates above it.
    if (plinthRef.current) {
      plinthRef.current.position.set(baseX, baseY - 2.02 * baseScale, 0);
      plinthRef.current.scale.setScalar(baseScale);
      plinthRef.current.rotation.y = px * 0.12 * idle;
    }

    // Slow drifting dust.
    if (dustRef.current) {
      dustRef.current.rotation.y = time * 0.035 * idle;
      dustRef.current.rotation.x = Math.sin(time * 0.12) * 0.08 * idle;
    }

    // Camera dolly + parallax.
    cam.position.x = px * 0.32 * idle;
    cam.position.y = 0.18 - py * 0.16 * idle + p * 0.16;
    cam.position.z = baseZ - p * 1.35 - pulseNow * 0.08;
    cam.lookAt(px * 0.12 * idle, -p * 0.16, 0);

    // HUD telemetry (DOM text, no React re-render).
    frame.current += 1;
    if (frame.current % 8 === 0 && telemetryCb.current) {
      const degrees =
        ((THREE.MathUtils.radToDeg(root.rotation.y) % 360) + 360) % 360;
      telemetryCb.current(`AZ ${String(Math.round(degrees)).padStart(3, '0')}°`);
    }
  });

  return (
    <>
      {/* Procedural studio rig — no external HDRs, no network fetches. */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#050505']} />
        <Lightformer
          form="rect"
          intensity={8}
          color="#fff4e4"
          scale={[14, 2.4]}
          position={[0, 6, 1.5]}
        />
        <Lightformer
          form="rect"
          intensity={6}
          color="#fff1dc"
          scale={[1.7, 11]}
          position={[-6.6, 1, 3]}
        />
        <Lightformer
          form="rect"
          intensity={4.5}
          color="#ffe3cf"
          scale={[1.3, 9]}
          position={[6.8, 0.5, 2]}
        />
        <Lightformer
          form="rect"
          intensity={9}
          color="#ff4a17"
          scale={[3.4, 6]}
          position={[-4.6, -1.6, -3.5]}
        />
        <Lightformer
          form="circle"
          intensity={4.5}
          color="#ffd2ad"
          scale={3.2}
          position={[0, 0.5, 6.5]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#9fb6c9"
          scale={[12, 8]}
          position={[2, 2, -8]}
        />
      </Environment>

      <ambientLight intensity={0.28} />
      <spotLight
        position={[4, 6.5, 5]}
        angle={0.42}
        penumbra={1}
        intensity={130}
        color="#fff2df"
      />
      <pointLight position={[-4, 1.5, 3]} intensity={22} color="#ffd7bf" />

      <group ref={plinthRef}>
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[1.5, 1.6, 0.14, 96]} />
          <meshPhysicalMaterial
            color="#070707"
            metalness={0.72}
            roughness={0.4}
            envMapIntensity={0.5}
          />
        </mesh>
        <mesh position={[0, 0.058, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.53, 0.011, 10, 128]} />
          <meshBasicMaterial color="#ff4a17" toneMapped={false} />
        </mesh>
      </group>

      <group ref={rootRef}>
        {/* — Main polished chrome torus — */}
        <mesh ref={torusRef}>
          <torusGeometry args={[1.35, 0.34, 56, 168]} />
          <meshPhysicalMaterial
            color="#f2eee6"
            metalness={1}
            roughness={0.085}
            envMapIntensity={1.55}
          />
        </mesh>

        {/* — Obsidian monolith — */}
        <group ref={slabRef}>
          <RoundedBox args={[0.78, 2.62, 0.27]} radius={0.07} smoothness={5}>
            <meshPhysicalMaterial
              color="#0b0b0f"
              metalness={0.92}
              roughness={0.055}
              clearcoat={1}
              clearcoatRoughness={0.04}
              envMapIntensity={2.15}
            />
          </RoundedBox>
          {/* Thin vermilion inlay on the monolith face */}
          <mesh position={[0, 0.62, 0.142]}>
            <boxGeometry args={[0.09, 0.52, 0.012]} />
            <meshBasicMaterial color="#ff4a17" toneMapped={false} />
          </mesh>
        </group>

        {/* — Fine gyroscope ring A — */}
        <group ref={gyroARef}>
          <mesh>
            <torusGeometry args={[1.98, 0.022, 12, 180]} />
            <meshPhysicalMaterial
              color="#f4f0e8"
              metalness={1}
              roughness={0.1}
              envMapIntensity={1.5}
            />
          </mesh>
          <mesh position={[1.98, 0, 0]}>
            <sphereGeometry args={[0.085, 24, 24]} />
            <meshPhysicalMaterial
              color="#f2eee6"
              metalness={1}
              roughness={0.07}
              envMapIntensity={1.6}
            />
          </mesh>
          <mesh position={[-1.98, 0, 0]}>
            <sphereGeometry args={[0.05, 20, 20]} />
            <meshPhysicalMaterial color="#f2eee6" metalness={1} roughness={0.1} />
          </mesh>
        </group>

        {/* — Fine gyroscope ring B — */}
        <group ref={gyroBRef}>
          <mesh>
            <torusGeometry args={[1.76, 0.017, 10, 160]} />
            <meshPhysicalMaterial
              color="#e8e3da"
              metalness={1}
              roughness={0.14}
              envMapIntensity={1.45}
            />
          </mesh>
          <mesh position={[0, -1.76, 0]}>
            <sphereGeometry args={[0.11, 24, 24]} />
            <meshPhysicalMaterial color="#0e0e0f" metalness={0.9} roughness={0.1} envMapIntensity={1.8} />
          </mesh>
        </group>

        {/* — Signal orb — */}
        <group ref={orbRef}>
          <mesh>
            <sphereGeometry args={[0.31, 48, 48]} />
            <meshPhysicalMaterial
              ref={orbMatRef}
              color="#ff4a17"
              emissive="#ff2f00"
              emissiveIntensity={0.6}
              roughness={0.18}
              metalness={0.18}
              clearcoat={1}
              clearcoatRoughness={0.06}
              envMapIntensity={1.3}
            />
          </mesh>
          <pointLight ref={orbLightRef} color="#ff5a26" intensity={7} distance={4.5} decay={2} />
          <sprite scale={[2.3, 2.3, 1]}>
            <spriteMaterial
              ref={haloMatRef}
              map={glowTexture ?? undefined}
              color="#ff8555"
              transparent
              opacity={0.42}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </sprite>
        </group>

        {/* — Stardust — */}
        <points ref={dustRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
          </bufferGeometry>
          <pointsMaterial
            color="#ffd8c4"
            size={compact ? 0.04 : 0.026}
            sizeAttenuation
            transparent
            opacity={0.52}
            depthWrite={false}
          />
        </points>
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Fallback (no WebGL): typographic chrome mark                       */
/* ------------------------------------------------------------------ */

function RelicFallback() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div className="relative right-[-14%] top-[-2%] hidden h-[68vh] w-[68vh] items-center justify-center md:flex">
        <div className="absolute inset-[6%] rounded-full bg-[conic-gradient(from_210deg,#f5f1e8,#3b3b3a_18%,#f5f1e8_34%,#171716_52%,#d9d3c8_70%,#f5f1e8_86%,#3b3b3a)] opacity-90 blur-[0.3px]" />
        <div className="absolute inset-[24%] rounded-full bg-ink" />
        <div className="absolute h-[86%] w-[22%] rotate-[16deg] bg-gradient-to-b from-[#2b2b2e] via-[#09090b] to-[#1b1b1e] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]" />
        <div className="absolute size-[16%] rounded-full bg-signal shadow-[0_0_60px_rgba(255,74,23,0.45)]" />
      </div>
      <div className="relative size-[62vw] max-w-[420px] md:hidden">
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_210deg,#f5f1e8,#3b3b3a_18%,#f5f1e8_34%,#171716_52%,#d9d3c8_70%,#f5f1e8_86%,#3b3b3a)] opacity-90" />
        <div className="absolute inset-[26%] rounded-full bg-ink" />
        <div className="absolute left-1/2 top-1/2 size-[24%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Public component                                                   */
/* ------------------------------------------------------------------ */

export function HeroCanvas({ active, reduced, pulse, progress, onTelemetry }: HeroCanvasProps) {
  const supported = useMemo(() => supportsWebGL(), []);

  if (!supported) return <RelicFallback />;

  return (
    <div className="absolute inset-0" aria-hidden="true">
      <SceneErrorBoundary fallback={<RelicFallback />}>
        <Canvas
          dpr={[1, 1.75]}
          frameloop={active && !reduced ? 'always' : 'demand'}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          camera={{ position: [0, 0.18, 7.4], fov: 32, near: 0.1, far: 60 }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.08;
          }}
          style={{ pointerEvents: 'none' }}
        >
          <SignalRelic
            progress={progress}
            pulse={pulse}
            reduced={reduced}
            onTelemetry={onTelemetry}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
