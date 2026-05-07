import { useRef, useState, useEffect, Suspense, useCallback } from 'react';
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber';
import {
  Sparkles, ContactShadows, Environment, Float,
  PresentationControls, useTexture
} from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { X, RotateCcw, ZoomIn, ZoomOut, Box, Sparkles as SparklesIcon } from 'lucide-react';
import type { Product } from '../lib/store';

// ─── Photo Plane — the real product image rendered in 3D space ──────────────

function PhotoPlane({ imageUrl, autoRotate }: { imageUrl: string; autoRotate: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const texture = useTexture(imageUrl);

  // Make texture sharp
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;

  const imgRatio = texture.image
    ? texture.image.width / texture.image.height
    : 1;
  const planeW = imgRatio >= 1 ? 2.8 : 2.0;
  const planeH = imgRatio >= 1 ? 2.8 / imgRatio : 2.0 / imgRatio;

  useFrame((state) => {
    if (!meshRef.current || !glowRef.current) return;
    const t = state.clock.elapsedTime;

    if (autoRotate) {
      meshRef.current.rotation.y = Math.sin(t * 0.35) * 0.28;
      meshRef.current.rotation.x = Math.sin(t * 0.22) * 0.10;
    }

    // glow pulse
    const mat = glowRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = 0.18 + Math.sin(t * 1.4) * 0.08;
  });

  return (
    <group>
      {/* Glow halo behind the product */}
      <mesh ref={glowRef} position={[0, 0, -0.12]}>
        <planeGeometry args={[planeW + 0.9, planeH + 0.9]} />
        <meshBasicMaterial
          color="#6366f1"
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Soft secondary glow */}
      <mesh position={[0, 0, -0.25]}>
        <planeGeometry args={[planeW + 2, planeH + 2]} />
        <meshBasicMaterial
          color="#8b5cf6"
          transparent
          opacity={0.08}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Main product photo plane */}
      <mesh ref={meshRef} castShadow>
        <planeGeometry args={[planeW, planeH]} />
        <meshStandardMaterial
          map={texture}
          transparent
          alphaTest={0.05}
          roughness={0.1}
          metalness={0.05}
          envMapIntensity={0.4}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* Subtle reflection plane below */}
      <mesh position={[0, -(planeH / 2 + 0.02), -0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[planeW, 0.7]} />
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          blending={THREE.NormalBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

// ─── Floating particles ──────────────────────────────────────────────────────

function SceneParticles() {
  return (
    <>
      <Sparkles count={80} scale={6} size={1.5} speed={0.35} opacity={0.55} color="#8b5cf6" />
      <Sparkles count={30} scale={4} size={0.8} speed={0.6} opacity={0.3} color="#6366f1" />
    </>
  );
}

// ─── Ambient drifting orbs ───────────────────────────────────────────────────

function AmbientOrbs() {
  const a = useRef<THREE.Mesh>(null);
  const b = useRef<THREE.Mesh>(null);
  const c = useRef<THREE.Mesh>(null);

  useFrame(({ clock: { elapsedTime: t } }) => {
    if (a.current) {
      a.current.position.set(Math.sin(t * 0.4) * 3, Math.cos(t * 0.28) * 2, -2.5);
    }
    if (b.current) {
      b.current.position.set(Math.cos(t * 0.35) * 3.2, Math.sin(t * 0.5) * 1.8, -3);
    }
    if (c.current) {
      c.current.position.set(Math.sin(t * 0.2) * 2, Math.cos(t * 0.4) * 2.5, -3.5);
    }
  });

  const OrbMat = ({ color }: { color: string }) => (
    <meshBasicMaterial
      color={color}
      transparent
      opacity={0.12}
      blending={THREE.AdditiveBlending}
      depthWrite={false}
    />
  );

  return (
    <>
      <mesh ref={a}><sphereGeometry args={[0.55, 16, 16]} /><OrbMat color="#6366f1" /></mesh>
      <mesh ref={b}><sphereGeometry args={[0.4, 16, 16]} /><OrbMat color="#8b5cf6" /></mesh>
      <mesh ref={c}><sphereGeometry args={[0.3, 16, 16]} /><OrbMat color="#a78bfa" /></mesh>
    </>
  );
}

// ─── Camera zoom sync ────────────────────────────────────────────────────────

function CameraSync({ fov }: { fov: number }) {
  const { camera } = useThree();
  useEffect(() => {
    (camera as THREE.PerspectiveCamera).fov = fov;
    camera.updateProjectionMatrix();
  }, [camera, fov]);
  return null;
}

// ─── Full Scene ──────────────────────────────────────────────────────────────

function Scene({ imageUrl, autoRotate, fov }: {
  imageUrl: string;
  autoRotate: boolean;
  fov: number;
}) {
  return (
    <>
      <CameraSync fov={fov} />

      <ambientLight intensity={0.5} />
      <pointLight position={[3, 4, 4]} intensity={2.5} color="#ffffff" />
      <pointLight position={[-3, -2, 3]} intensity={1.8} color="#6366f1" />
      <pointLight position={[0, 5, 1]} intensity={1.2} color="#a78bfa" />
      <pointLight position={[0, -4, 2]} intensity={0.6} color="#8b5cf6" />

      <AmbientOrbs />
      <SceneParticles />

      <PresentationControls
        global
        rotation={[0, 0, 0]}
        polar={[-Math.PI / 5, Math.PI / 5]}
        azimuth={[-Math.PI / 2.5, Math.PI / 2.5]}
        config={{ mass: 1.2, tension: 160, friction: 26 }}
        snap={{ mass: 2, tension: 180, friction: 32 }}
        enabled={!autoRotate}
      >
        <Float
          speed={autoRotate ? 2 : 1}
          rotationIntensity={autoRotate ? 0.4 : 0.15}
          floatIntensity={autoRotate ? 1 : 0.5}
        >
          <PhotoPlane imageUrl={imageUrl} autoRotate={autoRotate} />
        </Float>
      </PresentationControls>

      <ContactShadows
        position={[0, -2.2, 0]}
        opacity={0.35}
        scale={7}
        blur={3}
        far={3.5}
        color="#6366f1"
      />

      <Environment preset="city" environmentIntensity={0.3} />
    </>
  );
}

// ─── Tilt card effect on the trigger button area ─────────────────────────────

function TiltPreview({ imageUrl, onClick }: { imageUrl: string; onClick: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [12, -12]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-12, 12]), { stiffness: 300, damping: 30 });
  const glowX = useTransform(x, [-0.5, 0.5], ['0%', '100%']);
  const glowY = useTransform(y, [-0.5, 0.5], ['0%', '100%']);

  const handleMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }, [x, y]);

  const handleLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      style={{ rotateX, rotateY, transformStyle: 'preserve-3d', perspective: 800 }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className="relative cursor-pointer select-none"
    >
      {/* Dynamic shine */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none z-10 opacity-0 group-hover:opacity-100"
        style={{
          background: useTransform(
            [glowX, glowY],
            ([gx, gy]) => `radial-gradient(circle at ${gx} ${gy}, rgba(99,102,241,0.25) 0%, transparent 60%)`
          ),
        }}
      />

      {/* Badge */}
      <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
        <span className="flex items-center gap-1 bg-black/70 backdrop-blur-sm border border-primary/40 text-primary text-[10px] font-mono font-bold uppercase px-2 py-1 rounded-full">
          <Box size={9} />
          3D
        </span>
      </div>

      {/* Image */}
      <div className="w-full aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-[#0d0d1a] to-[#1a0533]">
        <img
          src={imageUrl}
          alt="product"
          className="w-full h-full object-cover"
          style={{ transform: 'translateZ(20px)' }}
          draggable={false}
        />
      </div>

      {/* Bottom CTA hint */}
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        whileHover={{ opacity: 1, y: 0 }}
        className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-primary/30 text-white text-xs font-semibold pointer-events-none"
      >
        <SparklesIcon size={11} className="text-primary" />
        3D-ში ნახვა
      </motion.div>
    </motion.div>
  );
}

// ─── Main exported component ─────────────────────────────────────────────────

interface Product3DViewerProps {
  product: Product;
}

export default function Product3DViewer({ product }: Product3DViewerProps) {
  const [open, setOpen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [fov, setFov] = useState(42);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const imageUrl = product.images?.[0] || product.image;

  return (
    <>
      {/* ── Trigger: tilt card ── */}
      <div className="group">
        <TiltPreview imageUrl={imageUrl} onClick={() => setOpen(true)} />
      </div>

      {/* ── Fullscreen 3D Viewer ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] flex flex-col"
            style={{ background: 'radial-gradient(ellipse at 40% 40%, #0f0f1f 0%, #050508 100%)' }}
          >
            {/* grid bg */}
            <div
              className="absolute inset-0 opacity-[0.025] pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px)',
                backgroundSize: '56px 56px',
              }}
            />

            {/* ── Top bar ── */}
            <motion.div
              initial={{ y: -48, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.12, type: 'spring', stiffness: 300, damping: 30 }}
              className="relative z-20 flex items-center justify-between px-5 py-3.5 border-b border-white/[0.06]"
            >
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-white/35 text-[11px] font-mono uppercase tracking-widest">3D Viewer</span>
                </div>
                <div className="hidden sm:block h-4 w-px bg-white/10" />
                <div className="hidden sm:block">
                  <p className="text-white font-display font-bold text-sm leading-tight">{product.name}</p>
                  <p className="text-white/35 text-[11px] font-mono">{product.brand}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {/* zoom out */}
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setFov(f => Math.min(70, f + 6))}
                  title="Zoom out"
                  className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.10] border border-white/[0.08] flex items-center justify-center text-white/50 hover:text-white transition-all"
                >
                  <ZoomOut size={14} />
                </motion.button>

                {/* zoom in */}
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setFov(f => Math.max(20, f - 6))}
                  title="Zoom in"
                  className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-white/[0.10] border border-white/[0.08] flex items-center justify-center text-white/50 hover:text-white transition-all"
                >
                  <ZoomIn size={14} />
                </motion.button>

                {/* auto rotate */}
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setAutoRotate(v => !v)}
                  title={autoRotate ? 'Manual mode' : 'Auto rotate'}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
                    autoRotate
                      ? 'gradient-bg border-transparent text-white shadow-lg shadow-primary/30'
                      : 'bg-white/[0.05] border-white/[0.08] text-white/50 hover:text-white'
                  }`}
                >
                  <RotateCcw
                    size={14}
                    className={autoRotate ? 'animate-spin' : ''}
                    style={{ animationDuration: '3s' }}
                  />
                </motion.button>

                <div className="w-px h-5 bg-white/10 mx-1" />

                {/* close */}
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setOpen(false)}
                  className="w-9 h-9 rounded-xl bg-white/[0.05] hover:bg-destructive/20 border border-white/[0.08] hover:border-destructive/30 flex items-center justify-center text-white/50 hover:text-destructive transition-all"
                >
                  <X size={16} />
                </motion.button>
              </div>
            </motion.div>

            {/* ── Canvas ── */}
            <div className="flex-1 relative">
              <Canvas
                camera={{ position: [0, 0, 4.5], fov }}
                gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
                dpr={[1, 2]}
              >
                <Suspense fallback={null}>
                  <Scene imageUrl={imageUrl} autoRotate={autoRotate} fov={fov} />
                </Suspense>
              </Canvas>

              {/* loading overlay */}
              <Suspense>
                <></>
              </Suspense>
            </div>

            {/* ── Bottom bar ── */}
            <motion.div
              initial={{ y: 48, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.18, type: 'spring', stiffness: 300, damping: 30 }}
              className="relative z-20 flex items-center justify-between px-5 py-4 border-t border-white/[0.06]"
            >
              {/* Hint */}
              <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex items-center gap-3 text-white/30 text-xs font-mono">
                  {autoRotate ? (
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                      ავტო-ბრუნვა
                    </span>
                  ) : (
                    <span>Drag to rotate • Scroll to zoom</span>
                  )}
                </div>
              </div>

              {/* Price + CTA */}
              <div className="flex items-center gap-5">
                <div className="text-right">
                  <p className="text-white/35 text-[11px] font-mono">{product.brand}</p>
                  <p className="text-white font-display font-black text-xl leading-tight">
                    {product.price.toLocaleString()}
                    <span className="text-primary ml-1">₾</span>
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setOpen(false)}
                  className="gradient-bg text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg shadow-primary/30 hover:opacity-90 transition-opacity"
                >
                  გვერდზე დაბრუნება
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
