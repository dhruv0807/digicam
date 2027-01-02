import { lightLayer } from "../exposure";
import { CAMERAS } from "@/data/cameras";
import { useGLTF, ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { CameraModel, type CameraModelProps } from "./CameraModel";

export type StageBody = Omit<CameraModelProps, "lensExtend" | "flash">;

type StageProps = {
  fail: () => void;
  night?: boolean;
  hidden?: boolean;
  body: StageBody;
  /** show an orbiting collection instead of a single hero camera */
  cluster?: boolean | undefined;
  clusterBodies?: StageBody[] | undefined;
  flash?: number | undefined;
  reduced?: boolean | undefined;
};

function usePointer(reduced: boolean) {
  const pointer = useRef({ x: 0, y: 0 });
  const drag = useRef({ active: false, x: 0, y: 0, ry: 0, rx: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (drag.current.active) {
        drag.current.ry +=
          ((e.clientX - drag.current.x) * Math.PI) / Math.min(360, innerWidth * 0.64);
        drag.current.rx = THREE.MathUtils.clamp(
          drag.current.rx + (e.clientY - drag.current.y) * 0.008,
          -1.25,
          1.25,
        );
        drag.current.x = e.clientX;
        drag.current.y = e.clientY;
      }
    };
    const onDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && el.closest("a,button,input,[data-no-drag]")) return;
      drag.current.active = true;
      drag.current.x = e.clientX;
      drag.current.y = e.clientY;
    };
    const onUp = () => {
      drag.current.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [reduced]);

  return { pointer, drag };
}

function HeroCamera({
  body,
  flash = 0,
  reduced = false,
}: {
  body: StageBody;
  flash?: number;
  reduced?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const { pointer, drag } = usePointer(reduced);
  const [extend, setExtend] = useState(0);
  const clear = body.brand === "ClearCam";

  useEffect(() => {
    drag.current.ry = body.rear ? Math.PI : 0;
    drag.current.rx = 0;
  }, [body.rear, body.brand, body.pose, drag]);
  const key = `${body.brand}-${body.style}-${body.lcdScene}`;

  useEffect(() => {
    setExtend(0);
    const t = setTimeout(() => setExtend(1), 240);
    return () => clearTimeout(t);
  }, [key]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const px = reduced || body.rear ? 0 : pointer.current.x;
    const py = reduced || body.rear ? 0 : pointer.current.y;
    const idle = reduced || body.rear ? 0 : Math.sin(t * 0.32) * 0.18;

    const width = state.viewport.width;
    const portrait = state.size.width / state.size.height <= 1.2;
    const tilted = clear && !body.rear;
    const targetY =
      (tilted ? 0.78 : body.rear ? 0.17 : 0.53) + idle * 0.51 + px * 0.097 + drag.current.ry;
    const targetX = (tilted ? -0.16 : body.rear ? -0.07 : 0.09) + py * 0.085 + drag.current.rx;
    const k = reduced ? 1 : 1 - Math.exp(-(drag.current.active ? 19 : 8) * dt);
    g.rotation.order = "ZXY";
    g.rotation.y += (targetY - g.rotation.y) * k;
    g.rotation.x += (targetX - g.rotation.x) * k;
    g.rotation.z +=
      ((tilted ? 0.285 * Math.max(0, Math.cos(drag.current.ry)) : 0) - g.rotation.z) * k;
    g.position.y =
      (reduced || body.rear ? 0 : Math.sin(t * 0.65) * 0.04) + (clear && portrait ? -1.03 : -0.1);
    g.position.x = clear ? (portrait ? 0 : width * 0.177) : width > 8 ? 0.14 : 0;
    const s = clear
      ? portrait
        ? Math.min(0.81, width * 0.214)
        : Math.min(1.31, width * 0.137)
      : Math.min(state.size.width >= 1024 ? Math.min(1.13, width * 0.123) : 1.12, width * 0.222);
    const targetScale = body.rear && !clear ? Math.min(1.31, width * 0.242) : s;
    g.scale.setScalar(g.scale.x + (targetScale - g.scale.x) * k);
  });

  return (
    <group ref={group} scale={0.68} position={[0.95, -0.45, 0]}>
      <CameraModel key={key} {...body} lensExtend={reduced ? 1 : extend} flash={flash} />
    </group>
  );
}

function ClusterCamera({ bodies, reduced }: { bodies: StageBody[]; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { pointer } = usePointer(reduced);
  const shadowTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    grd.addColorStop(0, "rgba(0,0,0,0.8)");
    grd.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    g.scale.setScalar(Math.min(0.49, state.viewport.width * 0.069));
    if (reduced) {
      g.rotation.x = 0.27;
      return;
    }
    g.rotation.y += dt * 0.12;
    const tilt = 0.27 + pointer.current.y * 0.12;
    g.rotation.x += (tilt - g.rotation.x) * (1 - Math.exp(-3 * dt));

    g.children.forEach((child, i) => {
      child.position.y = Math.sin(state.clock.elapsedTime * 0.5 + i) * 0.22;
      child.rotation.y += dt * (0.18 + i * 0.04);
    });
  });

  return (
    <group ref={group} scale={0.4}>
      {bodies.map((b, i) => {
        const a = (i / bodies.length) * Math.PI * 2 + [0, 0.18, -0.12, 0.1, -0.2, 0.05][i % 6]!;
        const r = 4.6 + [0, 0.5, -0.4, 0.3, -0.2, 0.6][i % 6]!;
        const sc = [1, 1.08, 0.9, 0.96, 1.04, 0.92][i % 6]!;
        return (
          <group key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]}>
            <group scale={sc}>
              <CameraModel {...b} lensExtend={1} variant={(i % 3) as 0 | 1 | 2} />
            </group>
            <mesh position={[0, -1.9, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={sc}>
              <planeGeometry args={[4.2, 2.4]} />
              <meshBasicMaterial map={shadowTex} transparent depthWrite={false} opacity={0.5} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Rig({ night, fail }: { night: boolean; fail: () => void }) {
  const painted = useRef(false);
  const gl = useThree((s) => s.gl);
  const layer = useRef<ReturnType<typeof lightLayer> | null>(null);
  useEffect(() => {
    gl.domElement.addEventListener("webglcontextlost", fail);
    const pass = lightLayer(gl.domElement);
    layer.current = pass;
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", fail);
      pass.dispose();
      layer.current = null;
    };
  }, [gl, fail]);
  useFrame(({ scene, camera }) => {
    const fill = scene.getObjectByName("night-fill");
    const key = scene.getObjectByName("day-key") as THREE.DirectionalLight;
    if (fill && key && layer.current?.active()) {
      const intensity = scene.environmentIntensity;
      const shadows = gl.shadowMap.autoUpdate;
      gl.shadowMap.autoUpdate = false;
      fill.visible = !night;
      key.intensity = night ? 1.55 : 0.63;
      key.color.set(night ? "#ffffff" : "#88acff");
      scene.environmentIntensity = night ? 1 : 0.4;
      gl.render(scene, camera);
      layer.current.capture();
      fill.visible = night;
      key.intensity = night ? 0.63 : 1.55;
      key.color.set(night ? "#88acff" : "#ffffff");
      scene.environmentIntensity = intensity;
      gl.shadowMap.autoUpdate = shadows;
    }
    gl.render(scene, camera);
    if (!painted.current && gl.info.render.triangles > 100) {
      painted.current = true;
      window.dispatchEvent(new Event("camera-painted"));
    }
  }, 1);
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(1.4, 1.1, 9.6);
    camera.lookAt(0, 0, 0);
  }, [camera]);
  return null;
}

export function CameraStage({
  fail,
  night,
  hidden,
  body,
  cluster,
  clusterBodies,
  flash = 0,
  reduced = false,
}: StageProps) {
  useEffect(() => {
    const current = CAMERAS.findIndex((item) => item.brand === body.brand);
    for (const index of [current + 1, current - 1]) {
      const neighbor = CAMERAS[index];
      if (!neighbor) continue;
      useGLTF.preload("/hardware/" + neighbor.brand + "Front.glb");
      useGLTF.preload("/hardware/" + neighbor.brand + ".glb");
    }
  }, [body.brand]);
  const bodies = useMemo(
    () => (clusterBodies && clusterBodies.length ? clusterBodies : [body]),
    [clusterBodies, body],
  );

  const pearl = body.brand === "ClearCam";
  return (
    <Canvas
      frameloop={hidden ? "never" : "always"}
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [1.4, 1.1, 9.6], fov: 34 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
    >
      <Rig fail={fail} night={!!night} />
      <group name="night-fill" visible={night === true}>
        <directionalLight
          color={pearl ? "#be52ff" : "#b4c8ff"}
          intensity={pearl ? 3.4 : 1.65}
          position={[5, 2, -2]}
        />
        <directionalLight
          color={pearl ? "#32ccff" : "#b3e4ff"}
          intensity={pearl ? 2.5 : 1.26}
          position={[-5, -1, 1]}
        />
        <pointLight
          color={pearl ? "#ff3879" : "#ffdbba"}
          intensity={pearl ? 9 : 4.1}
          position={[2, -2, 1]}
        />
      </group>
      <ambientLight intensity={0.21} />
      <directionalLight
        name="day-key"
        position={[-4, 6, 4]}
        color={night ? "#88acff" : "#ffffff"}
        intensity={night ? 0.63 : 1.55}
        castShadow
        shadow-normalBias={0.006}
        shadow-bias={-0.00015}
        shadow-radius={3}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-3.3}
        shadow-camera-right={3.3}
        shadow-camera-top={3.3}
        shadow-camera-bottom={-3.3}
      />
      <directionalLight position={[-6, 2, -4]} intensity={0.9} color="#a8c8ff" />
      <pointLight position={[0, -3, 3]} intensity={2.5} distance={12} color="#ffffff" />
      <directionalLight position={[1.5, 1.5, 9]} intensity={0.16} color="#ffffff" />

      <Environment environmentIntensity={night ? 0.4 : 1} resolution={256}>
        <Lightformer intensity={2.1} position={[-3, 3, 5]} rotation-z={-0.48} scale={[6, 2.1, 1]} />
        <Lightformer intensity={1.25} position={[4, -1, 5]} rotation-z={-0.33} scale={[1, 6, 1]} />
        <Lightformer intensity={2.8} position={[0, 3, -4]} scale={[9, 1, 1]} />
        <Lightformer
          intensity={4.5}
          position={[0, 5, 2]}
          rotation-x={-Math.PI / 2}
          scale={[10, 3, 1]}
        />
        <Lightformer
          intensity={1.8}
          color="#bcd4ff"
          position={[-6, 1, 1]}
          rotation-y={Math.PI / 2}
          scale={[16, 3, 1]}
        />
        <Lightformer
          intensity={1.4}
          color="#ffd9c0"
          position={[6, 0, 1]}
          rotation-y={-Math.PI / 2}
          scale={[16, 3, 1]}
        />
        <Lightformer intensity={0.4} position={[0, -4, -3]} scale={[12, 6, 1]} />
      </Environment>

      {cluster ? (
        <ClusterCamera bodies={bodies} reduced={reduced} />
      ) : (
        <HeroCamera body={body} flash={flash} reduced={reduced} />
      )}

      <ContactShadows
        position={[0, -1.7, 0]}
        opacity={0.55}
        scale={14}
        blur={2.6}
        far={5}
        resolution={512}
        color="#000000"
      />
    </Canvas>
  );
}
