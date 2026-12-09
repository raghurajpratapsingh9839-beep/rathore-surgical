import { ComponentRef, forwardRef, Suspense, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Center, ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { AlertCircle, Loader2 } from 'lucide-react';
import { PrimaryProduct } from '../../data/catalogue';
import { WebGLErrorBoundary } from '../common/WebGLErrorBoundary';
import { isWebGLAvailable } from '../../utils/webgl';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface Product3DStageHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
}

interface Product3DStageProps {
  product: PrimaryProduct;
  autoRotate: boolean;
  zoomEnabled: boolean;
  studioTheme: 'obsidian' | 'silver';
  className?: string;
}

function GLTFInstrumentModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(), [scene]);
  return (
    <Center>
      <primitive object={cloned} />
    </Center>
  );
}

function PhotoSpecimenModel({
  product,
  studioTheme,
  reducedMotion,
  onLoadStart,
  onLoadComplete,
  onLoadError,
}: {
  product: PrimaryProduct;
  studioTheme: 'obsidian' | 'silver';
  reducedMotion: boolean;
  onLoadStart: () => void;
  onLoadComplete: () => void;
  onLoadError: (msg: string) => void;
}) {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [backTexture, setBackTexture] = useState<THREE.CanvasTexture | null>(null);
  const [dims, setDims] = useState<[number, number]>(
    product.aspect === 'portrait' ? [2.15, 2.85] : [3.25, 2.2],
  );
  const holderRef = useRef<THREE.Group>(null);
  const scaleRef = useRef(reducedMotion ? 1 : 0.9);
  const { pointer } = useThree();

  useEffect(() => {
    scaleRef.current = reducedMotion ? 1 : 0.88;
    let active = true;
    let created: THREE.Texture | null = null;
    onLoadStart();
    const loader = new THREE.TextureLoader();
    loader.load(
      product.image,
      (loaded) => {
        if (!active) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = 8;
        created = loaded;
        const img = loaded.image as { width?: number; height?: number } | undefined;
        const w = img?.width || 1280;
        const h = img?.height || 956;
        const aspect = w / h;
        const maxW = 3.3;
        const maxH = 2.75;
        let planeW = maxW;
        let planeH = planeW / aspect;
        if (planeH > maxH) {
          planeH = maxH;
          planeW = planeH * aspect;
        }
        setDims([planeW, planeH]);
        setTexture(loaded);
        onLoadComplete();
      },
      undefined,
      () => {
        if (!active) return;
        onLoadError(`Could not load catalogue photograph for ${product.code}.`);
      },
    );

    return () => {
      active = false;
      created?.dispose();
    };
  }, [product.image, product.code, reducedMotion, onLoadStart, onLoadComplete, onLoadError]);

  useFrame(({ clock }, delta) => {
    if (!holderRef.current) return;
    if (reducedMotion) {
      holderRef.current.scale.setScalar(1);
      return;
    }
    scaleRef.current = THREE.MathUtils.lerp(scaleRef.current, 1, Math.min(1, delta * 7));
    holderRef.current.scale.setScalar(scaleRef.current);

    // Subtle ambient hover breath + pointer depth response
    const floatY = Math.sin(clock.getElapsedTime() * 1.4) * 0.035;
    holderRef.current.position.y = THREE.MathUtils.lerp(
      holderRef.current.position.y,
      0.14 + floatY + pointer.y * 0.04,
      Math.min(1, delta * 5),
    );
  });

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#07080b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 5;
      ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

      ctx.fillStyle = '#f3d578';
      ctx.font = 'bold 28px monospace';
      ctx.fillText(`${product.code}  ·  PAGE ${product.cataloguePage}`, 58, 92);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 34px sans-serif';
      const words = product.name.split(' ');
      let line1 = '';
      let line2 = '';
      for (const word of words) {
        if ((line1 + ' ' + word).trim().length <= 24) {
          line1 = (line1 + ' ' + word).trim();
        } else {
          line2 = (line2 + ' ' + word).trim();
        }
      }
      ctx.fillText(line1, 58, 158);
      if (line2) ctx.fillText(line2, 58, 204);

      ctx.strokeStyle = 'rgba(203, 213, 225, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(58, 244);
      ctx.lineTo(742, 244);
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '22px monospace';
      ctx.fillText('SPECIFICATION — SIZE', 58, 300);
      ctx.fillText('SPECIFICATION — LENGTH', 420, 300);

      ctx.fillStyle = '#f3d578';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(product.size, 58, 348);
      ctx.fillText(product.length, 420, 348);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '20px sans-serif';
      ctx.fillText('RATHORE SURGICAL · LAPAROSCOPIC & SURGICAL INSTRUMENTS', 58, 456);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px monospace';
      ctx.fillText('2D CATALOGUE PHOTO STAGE · GLB/GLTF ARCHITECTURE READY', 58, 504);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    setBackTexture(tex);
    return () => {
      tex.dispose();
    };
  }, [product]);

  const [planeW, planeH] = dims;
  const frameColor = studioTheme === 'obsidian' ? '#171921' : '#cbd5e1';

  return (
    <group ref={holderRef} position={[0, 0.14, 0]}>
      {/* Brushed Metallic Obsidian / Silver Chassis */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[planeW + 0.24, planeH + 0.24, 0.1]} />
        <meshStandardMaterial color={frameColor} metalness={0.9} roughness={0.22} />
      </mesh>

      {/* Chamfered Champagne Gold Trim */}
      <mesh>
        <boxGeometry args={[planeW + 0.15, planeH + 0.15, 0.106]} />
        <meshStandardMaterial
          color="#d4af37"
          emissive="#8a6a17"
          emissiveIntensity={studioTheme === 'obsidian' ? 0.26 : 0.14}
          metalness={0.92}
          roughness={0.2}
        />
      </mesh>

      {/* Optical White Specimen Backing */}
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[planeW + 0.04, planeH + 0.04]} />
        <meshStandardMaterial color="#ffffff" roughness={0.28} metalness={0.03} />
      </mesh>

      {/* Actual High-Res Catalogue Photograph */}
      {texture && (
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[planeW, planeH]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      )}

      {/* Rear Black & Gold Calibration Spec Plate visible on 360° orbit */}
      {backTexture && (
        <mesh position={[0, 0, -0.056]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[planeW, planeH]} />
          <meshBasicMaterial map={backTexture} />
        </mesh>
      )}
    </group>
  );
}

function StudioFloor({ studioTheme }: { studioTheme: 'obsidian' | 'silver' }) {
  return (
    <group position={[0, -1.62, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[2.6, 64]} />
        <meshStandardMaterial
          color={studioTheme === 'obsidian' ? '#0d0e13' : '#e2e8f0'}
          metalness={studioTheme === 'obsidian' ? 0.72 : 0.28}
          roughness={studioTheme === 'obsidian' ? 0.28 : 0.45}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[2.5, 2.56, 96]} />
        <meshStandardMaterial
          color="#d4af37"
          emissive="#d4af37"
          emissiveIntensity={0.35}
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[1.68, 1.71, 96]} />
        <meshBasicMaterial color="#cbd5e1" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

type OrbitControlsRef = ComponentRef<typeof OrbitControls>;

interface StageControllerProps {
  controlsRef: React.RefObject<OrbitControlsRef>;
  autoRotate: boolean;
  zoomEnabled: boolean;
}

function StageOrbitControls({ controlsRef, autoRotate, zoomEnabled }: StageControllerProps) {
  const { camera, size } = useThree();

  useEffect(() => {
    const isNarrow = size.width < 520;
    camera.position.set(0.75, 0.35, isNarrow ? 6.2 : 4.9);
    camera.lookAt(0, 0.05, 0);
  }, [camera, size.width]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      enableZoom={zoomEnabled}
      minDistance={2.2}
      maxDistance={8.4}
      autoRotate={autoRotate}
      autoRotateSpeed={1.55}
      minPolarAngle={0.28}
      maxPolarAngle={Math.PI - 0.28}
    />
  );
}

export const Product3DStage = forwardRef<Product3DStageHandle, Product3DStageProps>(
  function Product3DStage({ product, autoRotate, zoomEnabled, studioTheme, className = '' }, ref) {
    const controlsRef = useRef<OrbitControlsRef>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const reducedMotion = useReducedMotion();
    const [webglOk, setWebglOk] = useState(true);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [inViewport, setInViewport] = useState(true);
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
      setWebglOk(isWebGLAvailable());
      const updateSize = () => setIsMobile(window.innerWidth < 768);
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
        { threshold: 0.05 },
      );
      obs.observe(el);
      return () => obs.disconnect();
    }, []);

    const handleLoadStart = useMemo(
      () => () => {
        setIsLoading(true);
        setLoadError(null);
      },
      [],
    );

    const handleLoadComplete = useMemo(
      () => () => {
        setIsLoading(false);
        setLoadError(null);
      },
      [],
    );

    const handleLoadError = useMemo(
      () => (msg: string) => {
        setIsLoading(false);
        setLoadError(msg);
      },
      [],
    );

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const ctrl = controlsRef.current;
        if (!ctrl) return;
        const cam = ctrl.object;
        const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position);
        const dist = dir.length();
        if (dist > 2.35) {
          cam.position.addScaledVector(dir.normalize(), 0.6);
          ctrl.update();
        }
      },
      zoomOut: () => {
        const ctrl = controlsRef.current;
        if (!ctrl) return;
        const cam = ctrl.object;
        const dir = new THREE.Vector3().subVectors(ctrl.target, cam.position);
        const dist = dir.length();
        if (dist < 7.2) {
          cam.position.addScaledVector(dir.normalize(), -0.6);
          ctrl.update();
        }
      },
      resetView: () => {
        const ctrl = controlsRef.current;
        if (!ctrl) return;
        const containerW = containerRef.current?.clientWidth ?? (typeof window !== 'undefined' ? window.innerWidth : 1024);
        const resetZ = containerW < 520 ? 6.2 : 4.9;
        ctrl.object.position.set(0.75, 0.35, resetZ);
        ctrl.target.set(0, 0.05, 0);
        ctrl.update();
      },
    }));

    const fallbackNode = (
      <div
        className={`flex h-full w-full flex-col items-center justify-center rounded-2xl p-8 ${
          studioTheme === 'obsidian' ? 'bg-[#08090d]' : 'bg-zinc-200'
        }`}
      >
        <img
          src={product.image}
          alt={product.name}
          className="max-h-[360px] w-auto rounded-xl bg-white object-contain p-4 shadow-xl"
        />
        <p className="mt-4 text-xs text-zinc-400">
          Studio fallback view active (WebGL context unavailable)
        </p>
      </div>
    );

    if (!webglOk) {
      return <div className={`relative h-full w-full ${className}`}>{fallbackNode}</div>;
    }

    return (
      <WebGLErrorBoundary fallback={fallbackNode}>
        <div
          ref={containerRef}
          className={`relative h-full w-full overflow-hidden ${
            studioTheme === 'obsidian'
              ? 'bg-[radial-gradient(circle_at_center,#171820_0%,#08090d_68%,#040406_100%)]'
              : 'bg-[radial-gradient(circle_at_center,#ffffff_0%,#eaedf2_68%,#d4dae3_100%)]'
          } ${className}`}
        >
          <Canvas
            shadows={!isMobile}
            frameloop={inViewport ? 'always' : 'demand'}
            dpr={isMobile ? [1, 1.35] : [1, 1.75]}
            camera={{ position: [0.75, 0.35, isMobile ? 6.2 : 4.9], fov: 40 }}
            gl={{ antialias: true, powerPreference: 'high-performance' }}
          >
            <ambientLight intensity={studioTheme === 'obsidian' ? 0.65 : 1.0} />
            <directionalLight
              position={[4, 6, 5]}
              intensity={1.55}
              castShadow
              shadow-mapSize={[1024, 1024]}
              color="#fff8ea"
            />
            <spotLight
              position={[-4.5, 4.5, 3.5]}
              angle={0.45}
              penumbra={0.85}
              intensity={1.35}
              color="#d4af37"
            />
            <directionalLight position={[0, 3, -5]} intensity={0.9} color="#e2e8f0" />

            <Suspense fallback={null}>
              <Environment resolution={128} frames={1}>
                <Lightformer
                  intensity={2.2}
                  rotation-x={Math.PI / 2}
                  position={[0, 5, 0]}
                  scale={[8, 6, 1]}
                  color="#fff8e8"
                />
                <Lightformer
                  intensity={1.5}
                  rotation-y={Math.PI / 2}
                  position={[-5, 2, 1]}
                  scale={[6, 3, 1]}
                  color="#d4af37"
                />
                <Lightformer
                  intensity={1.6}
                  rotation-y={-Math.PI / 2}
                  position={[5, 2, 1]}
                  scale={[6, 3, 1]}
                  color="#e2e8f0"
                />
              </Environment>

              {product.modelUrl ? (
                <GLTFInstrumentModel url={product.modelUrl} />
              ) : (
                <PhotoSpecimenModel
                  product={product}
                  studioTheme={studioTheme}
                  reducedMotion={reducedMotion}
                  onLoadStart={handleLoadStart}
                  onLoadComplete={handleLoadComplete}
                  onLoadError={handleLoadError}
                />
              )}

              <StudioFloor studioTheme={studioTheme} />
              <ContactShadows
                position={[0, -1.6, 0]}
                opacity={studioTheme === 'obsidian' ? 0.6 : 0.32}
                scale={6.5}
                blur={2.2}
                far={3.5}
                color="#000000"
              />
            </Suspense>

            <StageOrbitControls
              controlsRef={controlsRef}
              autoRotate={autoRotate && !reducedMotion}
              zoomEnabled={zoomEnabled}
            />
          </Canvas>

          {isLoading && !product.modelUrl && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#050507]/60 backdrop-blur-[2px]">
              <div className="flex items-center gap-2.5 rounded-full border border-[#D4AF37]/40 bg-[#0b0c10]/95 px-4 py-2 text-xs font-medium text-[#F3D578] shadow-lg">
                <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" />
                <span>Calibrating {product.code} stage...</span>
              </div>
            </div>
          )}

          {loadError && (
            <div className="absolute inset-x-4 bottom-4 z-20 flex items-center gap-2 rounded-xl border border-rose-400/40 bg-rose-950/90 px-4 py-2.5 text-xs text-rose-100">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{loadError}</span>
            </div>
          )}
        </div>
      </WebGLErrorBoundary>
    );
  },
);
