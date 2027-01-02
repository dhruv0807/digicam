import * as T from "three";
import type fit from "@/data/rearFit.json";

// Visual matches to the reference lighting. Coordinates are in reflected view space.
type Profile = [
  film: number,
  ghost: number,
  tilt: number,
  width: number,
  height: number,
  strength: number,
  roughness: number,
];
const profiles: Record<keyof typeof fit, Profile> = {
  Sony: [0x7752b7, 0xd49a55, -0.37, 0.28, 0.055, 0.32, 0.081],
  Nikon: [0x48a650, 0xe7aa6a, 0.28, 0.105, 0.088, 0.93, 0.048],
  Fujifilm: [0x229886, 0x689bed, 0.85, 0.17, 0.076, 0.52, 0.059],
  Samsung: [0x5531ee, 0x35eafa, -0.21, 0.133, 0.112, 1.2, 0.039],
  Canon: [0x206457, 0x6a967c, -0.6, 0.31, 0.034, 0.21, 0.105],
  Olympus: [0x805480, 0xc1a472, 1.13, 0.087, 0.079, 0.49, 0.071],
  Panasonic: [0x233daa, 0x2775bc, 0.12, 0.32, 0.062, 0.41, 0.05],
  Casio: [0x246475, 0xa5b8ce, 0.71, 0.24, 0.038, 0.25, 0.089],
  Kodak: [0x628744, 0xacc66d, -0.83, 0.18, 0.091, 0.55, 0.065],
  ClearCam: [0x3355ad, 0x63c8ef, 0, 0.33, 0.11, 0.64, 0.076],
};
export function objective(model: keyof typeof fit) {
  const [film, ghost, angle, w, h, energy, roughness] = profiles[model];
  const lens = new T.MeshPhysicalMaterial({
    color: 0x090d12,
    roughness,
    metalness: 0.08,
    ior: 1.52,
    clearcoat: 0.28,
    clearcoatRoughness: roughness,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  lens.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      film: { value: new T.Color(film) },
      ghost: { value: new T.Color(ghost) },
      strip: { value: new T.Vector4(Math.cos(angle), Math.sin(angle), w, h) },
      energy: { value: energy },
    });
    shader.vertexShader =
      "varying vec3 axis;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 axis=normalize(normalMatrix*vec3(0.,0.,1.));`,
      );
    shader.fragmentShader =
      `varying vec3 axis;
 uniform vec3 film,ghost;
 uniform vec4 strip;
 uniform float energy;
 float spot(vec2 p){return exp(-dot(p,p));}
 ` +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
 vec3 eye=normalize(vViewPosition);
 vec3 ray=reflect(-eye,normal);
 vec3 center=reflect(-eye,normalize(axis));
 mat2 rotateField=mat2(strip.x,-strip.y,strip.y,strip.x);
 vec2 key=rotateField*(ray.xy-vec2(-.22,.23));
 vec2 inner=rotateField*(ray.xy-.66*center.xy);
 // A second virtual image from the rear surface walks in the opposite direction.
 vec2 echo=(inner+vec2(.11,-.08)+.18*center.xy)/strip.w;
 float edge=1.-clamp(dot(normal,eye),0.,1.);
 float band=spot(key/strip.zw);
 float flare=spot(echo)+.48*spot((echo+vec2(1.4,-.26))*2.4);
 float arc=spot(vec2((length(inner)-.325)/.049,inner.x*3.));
 outgoingLight=min(outgoingLight,vec3(.082))*(.29+edge);
 outgoingLight+=energy*(film*(.12+.34*arc+band*1.65+.25*spot(inner*3.))+ghost*flare*.68+vec3(.52,.61,.75)*spot(key/strip.zw*2.65));
 #include <opaque_fragment>
 `,
      );
  };
  return lens;
}
