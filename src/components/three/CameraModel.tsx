import { objective } from "./Objective";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as T from "three";
import type { CameraStyle } from "@/data/cameras";
import fit from "@/data/rearFit.json";
import { BlenderRear } from "./BlenderRear";
export type CameraModelProps = {
  brand?: string;
  rear?: boolean;
  pose?: number;
  zoom?: string;
  color: string;
  trim: string;
  metalness: number;
  roughness: number;
  style: CameraStyle;
  accent: string;
  lcdScene: string;
  lcdTint: string;
  /** 0 = lens retracted, 1 = fully extended */
  lensExtend?: number;
  /** industrial-design variant: 0 classic, 1 chunky zoom, 2 slim */
  variant?: 0 | 1 | 2 | undefined;
  flash?: number;
};
// Modulate the base coat only. Studio reflections and cast shadows remain physical.
function pearl(shader: { fragmentShader: string }) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <normal_fragment_maps>",
    `
#include <normal_fragment_maps>
vec3 eye=normalize(vViewPosition);
float rim=1.-clamp(dot(eye,normal),0.,1.);
vec3 reflected=reflect(-eye,normal);
float path=reflected.y+.31*reflected.x+.085*sin(4.*reflected.x)+.38*rim;
vec3 film=.5+.5*cos(6.283*(path*1.43+vec3(.04,.34,.67)));
float saturation=.12+.49*rim+.32*exp(-11.*abs(path+.24));
diffuseColor.rgb=mix(diffuseColor.rgb,film,saturation);
`,
  );
}
export function CameraModel({
  brand = "Sony",
  color,
  metalness,
  roughness,
  lcdScene,
  lensExtend = 1,
  flash = 0,
}: CameraModelProps) {
  const model = Object.hasOwn(fit, brand) ? (brand as keyof typeof fit) : "Sony";
  const { depth, height } = fit[model];
  const { scene } = useGLTF("/hardware/" + model + "Front.glb");
  const parts = useMemo(() => {
    const copy = scene.clone(true);
    const lens = copy.children.find((c) => c.name.endsWith("lens"))!;
    const paint = new T.MeshPhysicalMaterial({
      color: color === "pearl" ? "#ede7f6" : color,
      metalness,
      roughness,
      clearcoat: 0.24,
      clearcoatRoughness: 0.18,
    });
    if (model === "ClearCam") {
      paint.iridescence = 0.85;
      paint.clearcoat = 0.93;
      paint.iridescenceThicknessRange = [280, 460];
      if (color === "pearl") paint.onBeforeCompile = pearl;
    }
    const glass = objective(model);
    const print = new T.MeshStandardMaterial({
      color: paint.color.getHSL({ h: 0, s: 0, l: 0 }).l < 0.43 ? "#efefea" : "#232329",
      roughness: 0.42,
    });
    const bulb = new T.MeshStandardMaterial({
      color: "#fff5df",
      emissive: "#fff9ef",
      emissiveIntensity: 0,
      roughness: 0.2,
    });
    const finishes = new Map<string, T.MeshStandardMaterial>();
    if (model === "Samsung" && color !== "#202b42") {
      finishes.set(
        "ST72 barrel",
        new T.MeshStandardMaterial({ color: "#c7c8cd", metalness: 0.8, roughness: 0.26 }),
      );
      finishes.set(
        "ST72 lettering",
        new T.MeshStandardMaterial({ color: "#49484b", roughness: 0.42 }),
      );
      if (color === "#ededeb")
        finishes.set(
          "Raised silver",
          new T.MeshStandardMaterial({ color: "#99999b", metalness: 0.45, roughness: 0.28 }),
        );
    }
    copy.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      o.material = finishes.get(o.material.name) ?? o.material;
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.material.name.startsWith("Multi coat")) {
        o.material = glass;
        o.castShadow = false;
      }
      if (o.material.name.startsWith("Lacquer")) {
        if (model !== "ClearCam") {
          paint.roughness = (roughness + 2 * o.material.roughness) / 3;
          paint.metalness = (metalness + 2 * o.material.metalness) / 3;
          const brushed = ["Sony", "Casio", "Olympus", "Fujifilm"].includes(model);
          paint.onBeforeCompile = (shader) => {
            shader.uniforms["grainScale"] = {
              value: brushed ? new T.Vector2(7, 245) : new T.Vector2(210, 210),
            };
            shader.vertexShader =
              "varying vec3 localPt;\n" +
              shader.vertexShader.replace(
                "#include <begin_vertex>",
                "#include <begin_vertex>\nlocalPt=position;",
              );
            shader.fragmentShader =
              "varying vec3 localPt;uniform vec2 grainScale;\n" +
              shader.fragmentShader.replace(
                "#include <roughnessmap_fragment>",
                `
           #include <roughnessmap_fragment>
           vec2 uvGrain=(localPt.xy+localPt.z*vec2(.72,.42))*grainScale;
           vec2 cell=floor(uvGrain);
           float grain=fract(52.982*fract(dot(cell,vec2(.06711,.00583))))-.5;
           grain*=1.-smoothstep(.7,3.,max(fwidth(uvGrain.x),fwidth(uvGrain.y)));
           roughnessFactor+=grain*.078;
           diffuseColor.rgb*=1.+grain*.054;
          `,
              );
          };
        }
        o.material = paint;
      }
      if (o.material.name.startsWith("Silkscreen")) {
        o.material = print;
        o.castShadow = false;
      }
      if (o.material.name === "Xenon") o.material = bulb;
    });
    return { finishes, copy, lens, bulb, paint, print, glass };
  }, [scene, color, metalness, roughness, model]);
  useEffect(
    () => () => {
      parts.finishes.forEach((material) => material.dispose());
      parts.glass.dispose();
      parts.paint.dispose();
      parts.print.dispose();
      parts.bulb.dispose();
    },
    [parts],
  );
  useFrame((_, dt) => {
    const extension =
      model === "Panasonic"
        ? 0.366
        : model === "ClearCam"
          ? 0.072
          : ["Casio", "Fujifilm", "Olympus"].includes(model)
            ? 0.103
            : model === "Sony"
              ? 0.214
              : 0.06;
    parts.lens.position.z = T.MathUtils.damp(
      parts.lens.position.z,
      -depth - extension * T.MathUtils.clamp(lensExtend * 2 - 0.6, 0, 1),
      5,
      dt,
    );
    parts.bulb.emissiveIntensity = T.MathUtils.damp(
      parts.bulb.emissiveIntensity,
      flash * 14,
      12,
      dt,
    );
  });
  return (
    <group rotation-y={Math.PI} position-z={-depth / 2}>
      <primitive object={parts.copy} />
      <group scale-y={model === "ClearCam" ? 1 : height / 2} position-z={0.001}>
        <BlenderRear
          print={parts.print}
          paint={parts.paint}
          brand={model}
          scene={lcdScene || "city"}
        />
      </group>
    </group>
  );
}
