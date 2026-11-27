"use client";

import { Suspense, useEffect, useMemo, useRef, type ComponentRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type CoffeeViewControls = {
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
};

type CoffeeExperienceCanvasProps = {
  active: boolean;
  reducedMotion: boolean;
  onReady: () => void;
  onControlsReady: (controls: CoffeeViewControls) => void;
};

const MIN_DISTANCE = 3.1;
const MAX_DISTANCE = 5.4;
const BASE_Y = -0.56;
const BASE_ROTATION_Y = -0.32;

function CoffeeModel({
  reducedMotion,
  onReady,
}: Pick<CoffeeExperienceCanvasProps, "reducedMotion" | "onReady">) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF("/models/coffee.glb");
  const invalidate = useThree((state) => state.invalidate);

  const model = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;

      object.castShadow = true;
      object.receiveShadow = true;

      const sourceMaterials = Array.isArray(object.material)
        ? object.material
        : [object.material];

      const nextMaterials = sourceMaterials.map((material) => {
        if (!(material instanceof THREE.MeshStandardMaterial)) return material;

        const next = material.clone();

        if (material.name.toLowerCase().includes("enamel")) {
          next.color.set("#0b0908");
          next.roughness = 0.82;
          next.metalness = 0.015;

          if (next instanceof THREE.MeshPhysicalMaterial) {
            next.clearcoat = 0.08;
            next.clearcoatRoughness = 0.9;
          }
        }

        next.needsUpdate = true;
        return next;
      });

      object.material = Array.isArray(object.material)
        ? nextMaterials
        : nextMaterials[0];
    });

    return clone;
  }, [scene]);

  useEffect(() => {
    onReady();
    invalidate();
  }, [invalidate, onReady]);

  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;

    const time = state.clock.elapsedTime;
    groupRef.current.position.y = BASE_Y + Math.sin(time * 0.72) * 0.028;
    groupRef.current.rotation.y =
      BASE_ROTATION_Y + Math.sin(time * 0.34) * 0.055;
    groupRef.current.rotation.z = Math.sin(time * 0.28) * 0.012;
  });

  return (
    <group
      ref={groupRef}
      scale={15}
      position={[0, BASE_Y, 0]}
      rotation={[0, BASE_ROTATION_Y, 0]}
    >
      <primitive object={model} />
    </group>
  );
}

export default function CoffeeExperienceCanvas({
  active,
  reducedMotion,
  onReady,
  onControlsReady,
}: CoffeeExperienceCanvasProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls> | null>(null);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    controls.saveState();

    const dolly = (factor: number) => {
      const offset = controls.object.position.clone().sub(controls.target);
      const distance = THREE.MathUtils.clamp(
        offset.length() * factor,
        MIN_DISTANCE,
        MAX_DISTANCE
      );

      offset.setLength(distance);
      controls.object.position.copy(controls.target).add(offset);
      controls.update();
    };

    onControlsReady({
      zoomIn: () => dolly(0.86),
      zoomOut: () => dolly(1.16),
      reset: () => controls.reset(),
    });
  }, [onControlsReady]);

  return (
    <Canvas
      shadows
      dpr={[1, 1.6]}
      frameloop={active ? (reducedMotion ? "demand" : "always") : "never"}
      camera={{ position: [0, 0.35, 4.1], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.72} color="#f5e9da" />
      <directionalLight
        position={[3, 5, 4]}
        intensity={2.1}
        color="#fff3e4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <spotLight
        position={[-4, 3, 2]}
        angle={0.5}
        penumbra={0.9}
        intensity={1.7}
        color="#c58b50"
      />
      <pointLight position={[0, -1.5, 2]} intensity={0.5} color="#7b3f1d" />

      <Suspense fallback={null}>
        <CoffeeModel reducedMotion={reducedMotion} onReady={onReady} />
        <ContactShadows
          position={[0, -0.65, 0]}
          opacity={0.58}
          scale={5}
          blur={2.8}
          far={2.5}
          resolution={512}
          color="#000000"
        />
      </Suspense>

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableDamping
        autoRotate={active && !reducedMotion}
        autoRotateSpeed={0.9}
        dampingFactor={0.08}
        rotateSpeed={0.65}
        zoomSpeed={0.7}
        minDistance={MIN_DISTANCE}
        maxDistance={MAX_DISTANCE}
        minPolarAngle={Math.PI * 0.18}
        maxPolarAngle={Math.PI * 0.72}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_ROTATE }}
      />
    </Canvas>
  );
}
