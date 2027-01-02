import { Suspense, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Mesh, MeshStandardMaterial } from "three";
import fit from "@/data/rearFit.json";
import { PlaybackPad } from "./Playback";
import { Ink, Rear } from "./Rear";
import { Backplate } from "./Backplate";

type Brand = keyof typeof fit;
function Assembly({
  brand,
  scene,
  paint,
  print,
}: {
  paint: MeshStandardMaterial;
  print: MeshStandardMaterial;
  brand: Brand;
  scene: string;
}) {
  const { scene: source } = useGLTF("/hardware/" + brand + ".glb");
  const { width, height, x, y, r } = fit[brand];
  const parts = useMemo(() => {
    const copy = source.clone(true);
    const pad = copy.children.find((child) => child.name.endsWith("pad"))!;
    copy.remove(pad);
    const pivot = pad.position.clone();
    pad.position.set(0, 0, 0);
    for (const part of [copy, pad])
      part.traverse((node) => {
        if (node instanceof Mesh) {
          const mat = node.material as MeshStandardMaterial;
          if (mat.name === "ST72 rear") node.material = paint;
          if (mat.name === "ST72 legends") node.material = print;
          node.receiveShadow = true;
          node.castShadow = !["Pad print", "Enamel", "Playback blue", "LCD glass"].includes(
            mat.name,
          );
        }
      });
    return { copy, pad, pivot };
  }, [source, paint, print]);
  return (
    <group scale-y={brand === "ClearCam" ? 1 : 2 / height} dispose={null}>
      <primitive object={parts.copy} />
      <group position={parts.pivot}>
        <primitive object={parts.pad} />
        <PlaybackPad radius={r} />
      </group>
      <group position={[x, y, 0.065]}>
        <Ink brand={brand} text="" scene={scene} w={width} h={width * 0.75} />
        <mesh position-z={0.003}>
          <planeGeometry args={[width + 0.012, width * 0.75 + 0.012]} />
          <meshPhysicalMaterial
            color="#162636"
            clearcoat={1}
            roughness={0.16}
            transparent
            opacity={0.045}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
}
export function BlenderRear({
  brand,
  scene,
  paint,
  print,
}: {
  paint: MeshStandardMaterial;
  print: MeshStandardMaterial;
  brand: string;
  scene: string;
}) {
  const fallback =
    brand === "ClearCam" ? (
      <Rear brand={brand} scene={scene} />
    ) : (
      <Backplate brand={brand} scene={scene} />
    );
  return (
    <Suspense key={brand} fallback={fallback}>
      <Assembly print={print} paint={paint} brand={brand as Brand} scene={scene} />
    </Suspense>
  );
}
