import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { COMPANY_INFO, PrimaryProduct } from '../../data/catalogue';
import { WebGLErrorBoundary } from '../common/WebGLErrorBoundary';
import { isWebGLAvailable } from '../../utils/webgl';

export type IntroPhase = 'black' | 'logo' | 'typography' | 'instrument' | 'complete';

interface HeroCanvasProps {
  activeInstrument: PrimaryProduct | null;
  introPhase: IntroPhase;
  reducedMotion: boolean;
  scrollProgress: number;
}

function GoldDustField({
  introPhase,
  reducedMotion,
}: {
  introPhase: IntroPhase;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const particlePositions = useMemo(() => {
    const count = 84;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 2.2 + (i % 9) * 0.45;
      arr[i * 3] = Math.cos(angle * 3.7) * radius;
      arr[i * 3 + 1] = ((i % 13) - 6) * 0.44;
      arr[i * 3 + 2] = Math.sin(angle * 2.9) * radius - 1.4;
    }
    return arr;
  }, []);

  useFrame(({ clock }, delta) => {
    if (!pointsRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.03;
    const mat = pointsRef.current.material as THREE.PointsMaterial;
    const targetOpacity = introPhase === 'black' ? 0.15 : 0.65;
    mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, Math.min(1, delta * 3));
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.036}
        color="#f3d578"
        transparent
        opacity={0.5}
        sizeAttenuation
      />
    </points>
  );
}

function GoldRSMedallion({
  introPhase,
  reducedMotion,
}: {
  introPhase: IntroPhase;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const [logoTex, setLogoTex] = useState<THREE.Texture | null>(null);
  const { size } = useThree();

  useEffect(() => {
    let active = true;
    let created: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(COMPANY_INFO.assets.logo, (loaded) => {
      if (!active) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 8;
      created = loaded;
      setLogoTex(loaded);
    });
    return () => {
      active = false;
      created?.dispose();
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const isDesktop = size.width >= 1024;
    const aspect = size.width / Math.max(1, size.height);
    // On narrow portrait viewports, scale medallion proportionally so it never clips
    const mobileScaleBoost = isDesktop ? 1 : Math.min(1, Math.max(0.62, aspect * 1.45));

    let targetScale = 0.001;
    let targetPos: [number, number, number] = [0, 0.2, 0.35];

    if (introPhase === 'logo') {
      targetScale = (isDesktop ? 1.18 : 0.92) * mobileScaleBoost;
      targetPos = [0, isDesktop ? 0.25 : 0.18, 0.5];
    } else if (introPhase === 'typography') {
      targetScale = (isDesktop ? 0.92 : 0.72) * mobileScaleBoost;
      targetPos = [0, isDesktop ? 0.72 : 0.85, 0.1];
    } else if (introPhase === 'instrument' || introPhase === 'complete') {
      targetScale = isDesktop ? 0.42 : 0.28 * mobileScaleBoost;
      targetPos = isDesktop
        ? [1.25, 1.78, -0.85]
        : [aspect >= 1.15 ? 1.52 : 0, aspect >= 1.15 ? 1.32 : 1.36, -0.95];
    }

    const speed = reducedMotion ? 1 : Math.min(1, delta * 3.8);
    const nextScale = THREE.MathUtils.lerp(g.scale.x, targetScale, speed);
    g.scale.setScalar(nextScale);
    g.position.x = THREE.MathUtils.lerp(g.position.x, targetPos[0], speed);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetPos[1], speed);
    g.position.z = THREE.MathUtils.lerp(g.position.z, targetPos[2], speed);

    if (!reducedMotion) {
      const t = clock.getElapsedTime();
      if (introPhase === 'logo') {
        g.rotation.y = Math.sin(t * 1.4) * 0.35;
      } else {
        g.rotation.y = Math.sin(t * 0.6) * 0.22;
      }
      if (ringOuterRef.current) ringOuterRef.current.rotation.z = t * 0.45;
      if (ringInnerRef.current) {
        ringInnerRef.current.rotation.z = -t * 0.65;
        ringInnerRef.current.rotation.x = Math.sin(t * 0.7) * 0.25;
      }
    }
  });

  return (
    <group ref={groupRef} scale={0.001} position={[0, 0.2, 0.35]}>
      {/* Sculpted 3D Brushed Metallic Gold Outer Ring */}
      <mesh ref={ringOuterRef} castShadow>
        <torusGeometry args={[1.08, 0.055, 24, 96]} />
        <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.18} />
      </mesh>

      {/* Secondary Champagne Gold Orbital Arc */}
      <mesh ref={ringInnerRef}>
        <torusGeometry args={[0.92, 0.022, 16, 80]} />
        <meshStandardMaterial
          color="#f3d578"
          emissive="#d4af37"
          emissiveIntensity={0.28}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Obsidian & Gold Crest Backing */}
      <mesh position={[0, 0, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.84, 0.84, 0.07, 48]} />
        <meshStandardMaterial color="#090a0e" metalness={0.8} roughness={0.28} />
      </mesh>

      {/* Optical White Medallion Insert holding the Original RS Logo */}
      <mesh position={[0, 0, 0.002]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 0.03, 48]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} metalness={0.05} />
      </mesh>

      {logoTex && (
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[1.12, 0.68]} />
          <meshBasicMaterial map={logoTex} transparent toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

function HeroInstrumentRig({
  imageUrl,
  label,
  introPhase,
  reducedMotion,
  scrollProgress,
}: {
  imageUrl: string;
  label: string;
  introPhase: IntroPhase;
  reducedMotion: boolean;
  scrollProgress: number;
}) {
  const rigRef = useRef<THREE.Group>(null);
  const silverRingRef = useRef<THREE.Mesh>(null);
  const goldRingRef = useRef<THREE.Mesh>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [backPlateTexture, setBackPlateTexture] = useState<THREE.CanvasTexture | null>(null);
  const [dims, setDims] = useState<[number, number]>([3.4, 1.9]);
  const { pointer, size } = useThree();

  useEffect(() => {
    let active = true;
    let created: THREE.Texture | null = null;
    const loader = new THREE.TextureLoader();
    loader.load(imageUrl, (loaded) => {
      if (!active) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 8;
      created = loaded;
      const img = loaded.image as { width?: number; height?: number } | undefined;
      const w = img?.width || 1280;
      const h = img?.height || 714;
      const aspect = w / h;
      const maxW = aspect >= 1 ? 3.45 : 2.2;
      const maxH = 2.55;
      let planeW = maxW;
      let planeH = planeW / aspect;
      if (planeH > maxH) {
        planeH = maxH;
        planeW = planeH * aspect;
      }
      setDims([planeW, planeH]);
      setTexture(loaded);
    });
    return () => {
      active = false;
      created?.dispose();
    };
  }, [imageUrl]);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#07070a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

      ctx.fillStyle = '#f3d578';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('RATHORE SURGICAL', 56, 94);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(label.slice(0, 32), 56, 158);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '20px monospace';
      ctx.fillText('AUTHENTIC 2D CATALOGUE PHOTO STAGE', 56, 246);
      ctx.fillText('360° INTERACTIVE ORBIT · GLB/GLTF READY', 56, 282);

      ctx.fillStyle = '#d4af37';
      ctx.font = '20px sans-serif';
      ctx.fillText('Vasai (East), Maharashtra - 401208 | +91 9272607119', 56, 466);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    setBackPlateTexture(tex);
    return () => {
      tex.dispose();
    };
  }, [label]);

  useFrame(({ clock }, delta) => {
    const g = rigRef.current;
    if (!g) return;
    const isDesktop = size.width >= 1024;
    const visible = introPhase === 'instrument' || introPhase === 'complete';
    const aspect = size.width / Math.max(1, size.height);

    // Compute visible frustum bounds at z=0 (camera z=5.4, fov=40 -> height ~ 3.93)
    // and fit the 5.1-unit outer halo ring both horizontally and vertically on mobile frames
    const visibleWorldWidth = 3.93 * aspect;
    const widthFit = (visibleWorldWidth * 0.88) / 4.95;
    const heightFit = (3.93 * 0.86) / 4.95;
    const mobileRigScale = Math.min(0.76, Math.max(0.36, Math.min(widthFit, heightFit)));

    const targetScale = visible ? (isDesktop ? 0.94 : mobileRigScale) : 0.001;
    const baseX = isDesktop ? 1.25 : 0;
    const baseY = isDesktop ? -0.08 - scrollProgress * 0.55 : -0.04 - scrollProgress * 0.14;
    const baseZ = visible ? 0 : -1.5;

    const lerpRate = reducedMotion ? 1 : Math.min(1, delta * 3.8);
    const nextScale = THREE.MathUtils.lerp(g.scale.x, targetScale, lerpRate);
    g.scale.setScalar(nextScale);

    // Subtle mouse parallax + floating breath
    const parallaxX = reducedMotion || !isDesktop ? 0 : pointer.x * 0.22;
    const parallaxY = reducedMotion || !isDesktop ? 0 : pointer.y * 0.14;
    const floatY = reducedMotion ? 0 : Math.sin(clock.getElapsedTime() * 1.45) * (isDesktop ? 0.08 : 0.045);

    g.position.x = THREE.MathUtils.lerp(g.position.x, baseX + parallaxX * 0.5, lerpRate);
    g.position.y = THREE.MathUtils.lerp(g.position.y, baseY + parallaxY * 0.35 + floatY, lerpRate);
    g.position.z = THREE.MathUtils.lerp(g.position.z, baseZ, lerpRate);

    if (!reducedMotion && visible && isDesktop) {
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, pointer.x * 0.26, Math.min(1, delta * 4));
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -pointer.y * 0.16, Math.min(1, delta * 4));
    }

    if (!reducedMotion) {
      const t = clock.getElapsedTime();
      if (silverRingRef.current) silverRingRef.current.rotation.z = t * 0.12;
      if (goldRingRef.current) goldRingRef.current.rotation.z = -t * 0.18;
    }
  });

  const [planeW, planeH] = dims;

  return (
    <group ref={rigRef} scale={0.001} position={[1.25, -0.08, -1.5]}>
      {/* Outer Brushed Metallic Silver Halo Ring */}
      <mesh ref={silverRingRef} rotation={[Math.PI * 0.12, 0.1, 0]} position={[0, 0, -0.35]}>
        <torusGeometry args={[2.55, 0.014, 16, 128]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.18} transparent opacity={0.55} />
      </mesh>

      {/* Inner Brushed Gold Precision Ring */}
      <mesh ref={goldRingRef} rotation={[-Math.PI * 0.08, -0.15, 0]} position={[0, 0, -0.25]}>
        <torusGeometry args={[2.08, 0.012, 16, 112]} />
        <meshStandardMaterial
          color="#d4af37"
          emissive="#d4af37"
          emissiveIntensity={0.35}
          metalness={0.9}
          roughness={0.22}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Obsidian & Brushed Metallic Silver Outer Vitrine Chassis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[planeW + 0.26, planeH + 0.26, 0.1]} />
        <meshStandardMaterial color="#14161d" metalness={0.88} roughness={0.24} />
      </mesh>

      {/* Chamfered Champagne Gold Trim Bezel */}
      <mesh position={[0, 0, 0.002]}>
        <boxGeometry args={[planeW + 0.16, planeH + 0.16, 0.106]} />
        <meshStandardMaterial
          color="#d4af37"
          emissive="#8a6a17"
          emissiveIntensity={0.22}
          metalness={0.92}
          roughness={0.2}
        />
      </mesh>

      {/* Optical White Specimen Recess */}
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[planeW + 0.04, planeH + 0.04]} />
        <meshStandardMaterial color="#ffffff" roughness={0.25} metalness={0.04} />
      </mesh>

      {/* Real High-Res Catalogue Photograph */}
      {texture && (
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[planeW, planeH]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      )}

      {/* Engraved Black & Gold Rear Plate visible on 360° rotation */}
      {backPlateTexture && (
        <mesh position={[0, 0, -0.056]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[planeW, planeH]} />
          <meshBasicMaterial map={backPlateTexture} />
        </mesh>
      )}
    </group>
  );
}

export function HeroCanvas({
  activeInstrument,
  introPhase,
  reducedMotion,
  scrollProgress,
}: HeroCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [inViewport, setInViewport] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
    const updateSize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    if (typeof window !== 'undefined') {
      updateSize();
      window.addEventListener('resize', updateSize, { passive: true });
      return () => window.removeEventListener('resize', updateSize);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { threshold: 0.02 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const displayImage = activeInstrument?.image ?? COMPANY_INFO.assets.heroHandle;
  const displayLabel = activeInstrument
    ? `${activeInstrument.code} · ${activeInstrument.name}`
    : 'RATHORE SURGICAL · AUTOCLAVABLE 125';

  const fallbackView = (
    <div className="flex h-full w-full items-center justify-center bg-[#050507] p-8">
      <div className="rounded-3xl border border-[#D4AF37]/40 bg-[#0b0c10] p-4 shadow-2xl">
        <img
          src={displayImage}
          alt={displayLabel}
          className="max-h-[340px] w-auto rounded-2xl bg-white object-contain p-3"
        />
      </div>
    </div>
  );

  if (!webglOk) {
    return (
      <div ref={containerRef} className="h-full w-full">
        {fallbackView}
      </div>
    );
  }

  return (
    <WebGLErrorBoundary fallback={fallbackView}>
      <div ref={containerRef} className="relative h-full w-full select-none">
        <Canvas
          shadows={!isMobile}
          frameloop={inViewport || introPhase !== 'complete' ? 'always' : 'demand'}
          dpr={isMobile ? [1, 1.35] : [1, 1.75]}
          camera={{ position: [0, 0.12, 5.4], fov: 40 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#050507']} />
          <fog attach="fog" args={['#050507', 6.5, 14]} />

          <ambientLight intensity={0.45} />
          <directionalLight position={[4, 6, 5]} intensity={1.55} castShadow color="#fff8e6" />
          <spotLight
            position={[-4.5, 5, 4]}
            angle={0.42}
            penumbra={0.85}
            intensity={1.7}
            color="#d4af37"
          />
          <pointLight position={[3, -2, 3]} intensity={0.9} color="#e2e8f0" />

          <Suspense fallback={null}>
            <Environment resolution={128} frames={1}>
              <Lightformer
                intensity={2.4}
                rotation-x={Math.PI / 2}
                position={[0, 5, -1]}
                scale={[8, 4, 1]}
                color="#fff6db"
              />
              <Lightformer
                intensity={1.6}
                rotation-y={Math.PI / 2}
                position={[-5, 1, 2]}
                scale={[6, 2, 1]}
                color="#d4af37"
              />
              <Lightformer
                intensity={1.8}
                rotation-y={-Math.PI / 2}
                position={[5, 1, 2]}
                scale={[6, 2, 1]}
                color="#e2e8f0"
              />
            </Environment>

            <GoldDustField introPhase={introPhase} reducedMotion={reducedMotion} />
            <GoldRSMedallion introPhase={introPhase} reducedMotion={reducedMotion} />
            <HeroInstrumentRig
              imageUrl={displayImage}
              label={displayLabel}
              introPhase={introPhase}
              reducedMotion={reducedMotion}
              scrollProgress={scrollProgress}
            />

            <ContactShadows
              position={[0, -2.05, 0]}
              opacity={0.55}
              scale={9}
              blur={2.6}
              far={4}
              color="#000000"
            />
          </Suspense>

          <OrbitControls
            enablePan={false}
            enableZoom={false}
            enableRotate={introPhase === 'complete'}
            autoRotate={introPhase === 'complete' && !reducedMotion}
            autoRotateSpeed={0.5}
            minPolarAngle={Math.PI * 0.35}
            maxPolarAngle={Math.PI * 0.65}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
