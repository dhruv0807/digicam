import { PlaybackPad } from "./Playback";
import { useFrameIndex, frames } from "./playbackState";
import { hardware } from "@/data/hardware";
import { RoundedBox } from "@react-three/drei";
import { useMemo, useEffect } from "react";
import * as T from "three";
import wordmarks from "@/data/wordmarks.json";

function usePrint(text: string, scene: string, aspect: number, brand?: string) {
  const selected = useFrameIndex();
  const frame = scene ? selected : 0;
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = scene ? 384 : 128;
    const g = c.getContext("2d")!;
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    g.textAlign = "center";
    g.fillStyle = "#f6f8ff";
    // Match the baked bezel ink while the full Blender assembly streams in.
    if (!scene && Object.hasOwn(wordmarks, text)) {
      const mark = wordmarks[text as keyof typeof wordmarks];
      const scale = Math.min(0.8, (aspect * 100) / mark.width);
      g.translate(256, 64);
      g.scale((512 * scale) / (100 * aspect), (128 * scale) / 100);
      g.translate(-mark.width / 2, -50);
      for (const path of mark.paths) g.fill(new Path2D(path), "evenodd");
    } else if (!scene) {
      g.scale(Math.min(4, 7 / text.length), 1);
      g.translate(256 / Math.min(4, 7 / text.length) - 256, 0);
      g.font = "bold 95px Arial";
      g.fillText(text, 256, 94, 480);
    }
    return t;
  }, [text, scene, aspect]);
  useEffect(() => {
    const img = new Image();
    if (scene) {
      const file = frames[frame]!;
      img.onload = () => {
        const g = tex.image.getContext("2d")!;
        g.fillStyle = "#070a0d";
        g.fillRect(0, 0, 512, 384);
        const k = Math.min(512 / img.width, 384 / img.height);
        g.drawImage(
          img,
          (512 - img.width * k) / 2,
          (384 - img.height * k) / 2,
          img.width * k,
          img.height * k,
        );
        g.fillStyle = "#0001";
        for (let y = 0; y < 384; y += 3) g.fillRect(0, y, 512, 1);
        if (brand === "Nikon" || brand === "Samsung" || brand === "Kodak") {
          // Keep the full photograph visible. Playback indicators sit on the LCD edges.
          g.textAlign = "left";
          g.font = "bold 18px monospace";
          g.shadowColor = "#000";
          g.shadowBlur = 3;
          g.fillStyle = "#fff";
          const counter = frame + 1 + "/" + frames.length;
          if (brand === "Nikon") {
            g.fillText("DSCN" + String(frame + 1).padStart(4, "0") + ".JPG", 12, 26);
            g.fillText(counter, 462, 369);
          } else if (brand === "Samsung") {
            g.fillStyle = "#84cbff";
            g.fillText("▶", 13, 26);
            g.fillStyle = "#fff";
            g.fillText("100-" + String(frame + 1).padStart(4, "0"), 411, 26);
          } else {
            g.fillStyle = "#ffce32";
            g.fillText("▶", 13, 26);
            g.fillStyle = "#fff";
            g.fillText(counter, 462, 26);
          }
          g.shadowBlur = 0;
        } else {
          g.fillStyle = "#0006";
          g.fillRect(0, 0, 512, 40);
          g.fillRect(0, 344, 512, 40);
          g.textAlign = "left";
          g.fillStyle = "white";
          g.font = "bold 24px monospace";
          g.fillText("▶  100-000" + (frame + 1), 16, 29);
          g.fillText(frame + 1 + " / " + frames.length, 335, 29);
          g.strokeStyle = "white";
          g.lineWidth = 3;
          g.strokeRect(451, 11, 37, 17);
          g.fillRect(455, 15, 24, 9);
          g.fillRect(490, 15, 4, 9);
          g.fillText("◀  PREV", 15, 373);
          g.fillStyle = "#ffc062";
          g.fillText("NEXT  ▶", 388, 373);
        }
        tex.needsUpdate = true;
      };
      img.src = "/digicam/photo-" + file + ".jpg";
    }
    return () => {
      img.onload = null;
    };
  }, [tex, scene, frame, brand]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}
export function Ink({
  brand,
  text,
  w,
  h,
  scene = "",
  color = "white",
}: {
  text: string;
  w: number;
  h: number;
  scene?: string;
  brand?: string;
  color?: string;
}) {
  const map = usePrint(text, scene, w / h, brand);
  return (
    <mesh>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial color={color} map={map} transparent={!scene} toneMapped={false} />
    </mesh>
  );
}
function Key({ x, y, w, label }: { x: number; y: number; w: number; label: string }) {
  return (
    <group position={[x, y, 0]}>
      <RoundedBox args={[w + 0.025, 0.178, 0.046]} radius={0.022}>
        <meshStandardMaterial color="#07080c" />
      </RoundedBox>
      <RoundedBox args={[w, 0.15, 0.09]} radius={0.044} position-z={0.024}>
        <meshStandardMaterial color="#3a3c42" metalness={0.55} roughness={0.29} />
      </RoundedBox>
      <group position-z={0.071}>
        <Ink text={label} w={w * 0.86} h={0.104} />
      </group>
    </group>
  );
}
export function Rear({ brand, scene }: { brand: string; scene: string }) {
  const ref = hardware[brand];
  const row = !!ref && ref.lcd < 2;
  const slim = ref ? !ref.finder : brand === "ClearCam";
  const size = ref ? Math.min(2.02, (ref.lcd * 25.4 * 0.8 * 3.3) / ref.mm[0]) : 1.9;
  const y = slim ? 0 : row ? 0.018 : -0.095;
  const sy = ref ? ((ref.mm[0] / ref.mm[1]) * 2) / 3.3 : 1;
  const padX = brand === "Panasonic" ? 1.13 : row ? 0.745 : 1.01;
  return (
    <group>
      <group position={[row ? -0.405 : -0.455, y, 0]} scale-y={sy}>
        <RoundedBox args={[size + 0.165, size * 0.75 + 0.205, 0.087]} radius={0.043}>
          <meshStandardMaterial color="#75797e" roughness={0.25} metalness={0.85} />
        </RoundedBox>
        <RoundedBox
          args={[size + 0.135, size * 0.75 + 0.175, 0.072]}
          radius={0.032}
          position-z={0.025}
        >
          <meshStandardMaterial color="#111216" roughness={0.32} />
        </RoundedBox>
        <group position={[0, 0.025, 0.063]}>
          <Ink text="" scene={scene} w={size} h={size * 0.75} />
        </group>
        <group position={[0, -size * 0.375 - 0.03, 0.064]}>
          <Ink text={brand.toUpperCase()} w={0.38} h={0.08} />
        </group>
        <mesh position-z={0.069}>
          <planeGeometry args={[size + 0.11, size * 0.75 + 0.15]} />
          <meshPhysicalMaterial
            transparent
            opacity={0.085}
            roughness={0.09}
            clearcoat={1}
            depthWrite={false}
          />
        </mesh>
      </group>
      {!slim && (
        <group position={[-0.65, 0.787, 0]}>
          <RoundedBox args={[0.42, 0.193, 0.14]} radius={0.06}>
            <meshStandardMaterial color="#222328" />
          </RoundedBox>
          <RoundedBox args={[0.218, 0.126, 0.06]} position-z={0.055} radius={0.026}>
            <meshPhysicalMaterial color="#132934" clearcoat={1} roughness={0.12} />
          </RoundedBox>
          <mesh position={[0.294, 0, 0.036]}>
            <sphereGeometry args={[0.027]} />
            <meshBasicMaterial color="#98fc7b" />
          </mesh>
        </group>
      )}
      {["Canon", "Panasonic"].includes(brand) ? (
        <Key x={1.05} y={0.68} w={0.55} label="▶     ◉" />
      ) : brand === "Nikon" ? (
        <>
          <Key x={0.689} y={0.669} w={0.285} label="W" />
          <Key x={1.08} y={0.669} w={0.285} label="T" />
        </>
      ) : (
        <Key x={1.01} y={0.676} w={0.746} label="W     −     +     T" />
      )}
      {row &&
        ["DISP", "▶", "DEL"].map((l, i) => (
          <Key key={l} x={-1.265} y={0.375 - i * 0.369} w={0.243} label={l} />
        ))}
      {brand === "Kodak" && (
        <group position={[1.27, -0.466, 0.014]}>
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.112, 0.123, 0.075, 40]} />
            <meshStandardMaterial color="#c61428" />
          </mesh>
          <group position-z={0.046}>
            <Ink text="Share" w={0.17} h={0.07} />
          </group>
        </group>
      )}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[0.77 + i * 0.08, 0.45, 0.01]}>
          <sphereGeometry args={[0.025, 10, 6]} />
          <meshStandardMaterial color="#626467" metalness={0.6} />
        </mesh>
      ))}
      <group position={[padX, -0.066, 0.04]} scale={[0.94, 0.94 * sy, 1]}>
        <PlaybackPad />
        {[0.388, 0.36, 0.318, 0.16, 0.138].map((r, i) => (
          <mesh key={r} rotation-x={Math.PI / 2} position-z={i * 0.014}>
            <cylinderGeometry args={[r, r + 0.006, 0.048, 64]} />
            <meshStandardMaterial
              color={["#151518", "#bfc2c3", "#303238", "#101114", "#44464c"][i]!}
              metalness={0.66}
              roughness={0.3}
            />
          </mesh>
        ))}
        <group position-z={0.084}>
          <Ink text={brand === "Canon" ? "SET" : "OK"} w={0.23} h={0.15} />
        </group>
        {["▲", "◀", "▼", "▶"].map((s, i) => (
          <group
            key={s}
            position={[
              -Math.sin((i * Math.PI) / 2) * 0.237,
              Math.cos((i * Math.PI) / 2) * 0.237,
              0.059,
            ]}
          >
            <Ink text={s} w={0.143} h={0.119} />
          </group>
        ))}
      </group>
      {row ? (
        ["ISO", "EV", "MENU", "AF"].map((l, i) => (
          <Key key={l} x={-1.12 + i * 0.42} y={-0.808} w={0.34} label={l} />
        ))
      ) : (
        <>
          <Key x={0.787} y={-0.65} w={0.32} label="MENU" />
          <Key x={1.214} y={-0.65} w={0.32} label="DISP" />
        </>
      )}
      {row && <Key x={1} y={-0.665} w={0.43} label="MODE" />}
    </group>
  );
}
