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
    const glass = new T.MeshPhysicalMaterial({
      color: "#12203a",
      transparent: true,
      opacity: 0.19,
      depthWrite: false,
      roughness: 0.076,
      metalness: 0.075,
      ior: 1.56,
      clearcoat: 0.95,
      clearcoatRoughness: 0.038,
      iridescence: 0.95,
      iridescenceIOR: 1.38,
      iridescenceThicknessRange: [295, 445],
    });
    glass.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        vec3 ray=reflect(-normalize(vViewPosition),normal);
        vec2 glint = (ray.xy-vec2(-.26,.32))*vec2(3.,9.);
        vec2 green=(ray.xy-vec2(.21,-.23))*vec2(8.,6.);
        outgoingLight+=vec3(.47,.65,.92)*exp(-dot(glint,glint))+vec3(.05,.45,.29)*exp(-dot(green,green));
        #include <opaque_fragment>
      `,
      );
    };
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
    copy.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.material.name === "Multi coat") {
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
              value: brushed ? new T.Vector2(4, 840) : new T.Vector2(460, 460),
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
           vec2 cell=floor((localPt.xy+localPt.z*vec2(.72,.42))*grainScale);
           float grain=fract(52.982*fract(dot(cell,vec2(.06711,.00583))))-.5;
           roughnessFactor+=grain*.078;
           diffuseColor.rgb*=1.+grain*.054;
          `,
              );
          };
        }
        o.material = paint;
      }
      if (o.material.name === "Silkscreen") o.material = print;
      if (o.material.name === "Xenon") o.material = bulb;
    });
    return { copy, lens, bulb, paint, print, glass };
  }, [scene, color, metalness, roughness, model]);
  useEffect(
    () => () => {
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
            : 0.214;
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
        <BlenderRear brand={model} scene={lcdScene || "city"} />
      </group>
    </group>
  );
}
