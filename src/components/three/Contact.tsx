// Local occlusion at the junction of an inset component and its housing.
export function Contact({
  w,
  h,
  r = 0.04,
  z = 0.003,
  falloff = 0.06,
}: {
  w: number;
  h: number;
  r?: number;
  z?: number;
  falloff?: number;
}) {
  return (
    <mesh position-z={z}>
      <planeGeometry args={[w + falloff * 2, h + falloff * 2]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={{
          box: { value: [w / 2, h / 2] },
          radius: { value: r },
          spread: { value: falloff },
        }}
        vertexShader={`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`}
        fragmentShader={`varying vec2 p;uniform vec2 box;uniform float radius,spread;
 void main(){
 vec2 q=abs(p+vec2(-.13,.2)*spread)-box+radius;
 float d=length(max(q,0.))+min(max(q.x,q.y),0.)-radius;
 gl_FragColor=vec4(.025,.018,.015,.54*pow(1.-smoothstep(-.24*spread,spread,d),2.));}`}
      />
    </mesh>
  );
}
