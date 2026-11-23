import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useEffect, useRef, type RefObject } from "react";
import type { Group, Mesh } from "three";

export interface HeroSceneProps {
  mobile: boolean;
  reducedMotion: boolean;
  active: boolean;
  cyan: string;
  pink: string;
  host: RefObject<HTMLDivElement | null>;
}

function Shapes({ mobile, reducedMotion, active, cyan, pink, host }: HeroSceneProps) {
  const group = useRef<Group>(null);
  const knot = useRef<Mesh>(null);
  const crystal = useRef<Mesh>(null);
  const sphere = useRef<Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const time = useRef(0);
  const ready = useRef(false);
  const { viewport, invalidate } = useThree();

  useEffect(() => {
    if (mobile || reducedMotion) return;
    const hero = host.current?.closest("section");
    if (!hero) return;
    const move = (event: Event) => {
      if (!(event instanceof PointerEvent)) return;
      const bounds = hero.getBoundingClientRect();
      pointer.current.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      pointer.current.y = -((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    };
    const reset = () => { pointer.current = { x: 0, y: 0 }; };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
    };
  }, [host, mobile, reducedMotion]);

  useEffect(() => {
    invalidate();
    if (!active || reducedMotion) return;
    const timer = window.setInterval(invalidate, 1000 / (mobile ? 18 : 30));
    return () => window.clearInterval(timer);
  }, [active, invalidate, mobile, reducedMotion]);

  useFrame((_, delta) => {
    if (!ready.current) {
      ready.current = true;
      requestAnimationFrame(() => host.current?.setAttribute("data-scene-ready", "true"));
    }
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion && active) time.current += dt * (mobile ? 0.35 : 1);
    const t = time.current;
    const damping = 1 - Math.exp(-3 * dt);
    if (group.current) {
      group.current.position.x += (pointer.current.x * 0.2 - group.current.position.x) * damping;
      group.current.position.y += (pointer.current.y * 0.15 - group.current.position.y) * damping;
      group.current.rotation.y += (pointer.current.x * 0.08 - group.current.rotation.y) * damping;
    }
    if (knot.current) {
      knot.current.position.set(viewport.width * 0.35, viewport.height * 0.27 + Math.sin(t * 0.55) * 0.12, -0.3);
      knot.current.rotation.set(0.3 + t * 0.07, t * 0.11, 0.3);
    }
    if (crystal.current) {
      crystal.current.position.set(-viewport.width * (mobile ? 0.4 : 0.39), viewport.height * 0.32 + Math.sin(t * 0.65 + 2) * 0.14, -0.8);
      crystal.current.rotation.set(0.4 + t * 0.09, 0.5 + t * 0.13, 0.2);
    }
    if (sphere.current) {
      sphere.current.position.set(viewport.width * (mobile ? 0.39 : 0.36), -viewport.height * 0.29 + Math.sin(t * 0.6 + 4) * 0.1, 0);
      sphere.current.rotation.set(t * 0.08, t * 0.12, 0);
    }
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 4]} intensity={2} color={cyan} />
      <pointLight position={[-4, 0, 3]} intensity={12} color={pink} />
      <Environment resolution={mobile ? 64 : 128}>
        <Lightformer intensity={4} position={[0, 4, 3]} scale={[8, 3, 1]} />
        <Lightformer intensity={3} color={cyan} position={[4, 0, 2]} rotation-y={-Math.PI / 3} scale={[3, 6, 1]} />
        <Lightformer intensity={3} color={pink} position={[-4, 1, 2]} rotation-y={Math.PI / 3} scale={[3, 5, 1]} />
      </Environment>
      <group ref={group}>
        {!mobile && <mesh ref={knot} scale={0.75}>
          <torusKnotGeometry args={[0.8, 0.23, 96, 12]} />
          <meshPhysicalMaterial color={cyan} metalness={0.78} roughness={0.16} clearcoat={1} clearcoatRoughness={0.1} emissive={cyan} emissiveIntensity={0.18} />
        </mesh>}
        <mesh ref={crystal} scale={mobile ? 0.48 : 0.81}>
          <icosahedronGeometry args={[0.8, 0]} />
          <meshPhysicalMaterial color={pink} metalness={0.5} roughness={0.12} clearcoat={1} flatShading emissive={pink} emissiveIntensity={0.12} />
        </mesh>
        <mesh ref={sphere} scale={mobile ? 0.34 : 0.48}>
          <sphereGeometry args={[1, mobile ? 16 : 32, mobile ? 12 : 24]} />
          <meshPhysicalMaterial color={cyan} metalness={0.85} roughness={0.12} clearcoat={1} emissive={cyan} emissiveIntensity={0.1} />
        </mesh>
      </group>
      {!mobile && <EffectComposer multisampling={0}>
        <Bloom intensity={0.3} luminanceThreshold={1} luminanceSmoothing={0.4} mipmapBlur />
      </EffectComposer>}
    </>
  );
}

export default function HeroScene(props: HeroSceneProps) {
  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 45 }} dpr={props.mobile ? 1 : [1, 1.5]} frameloop="demand" gl={{ alpha: true, antialias: !props.mobile, powerPreference: "low-power" }} fallback={null}>
      <Shapes {...props} />
    </Canvas>
  );
}