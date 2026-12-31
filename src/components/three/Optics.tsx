// The iris sits behind a convex coated element. Reflection direction is evaluated
// per fragment so the softboxes stay in the studio as the camera turns.
export function Optics({ radius }: { radius: number }) {
  return (
    <group scale={radius}>
      <mesh>
        <circleGeometry args={[1, 96]} />
        <shaderMaterial
          vertexShader={`
 varying vec2 disc;
 varying vec3 sight;
 void main(){
 disc=position.xy;
 vec4 mv=modelViewMatrix*vec4(position,1.);
 sight=(-mv.xyz)*mat3(modelViewMatrix);
 gl_Position=projectionMatrix*mv;
 }`}
          fragmentShader={`
 varying vec2 disc;
 varying vec3 sight;
 void main(){
 vec3 v=normalize(sight);
 vec2 p=disc+.075*v.xy;
 float d=length(p);
 float a=atan(p.y,p.x)+.55*d;
 float blade=fract(a*1.1140846);
 float edge=d*cos((blade-.5)*.8976);
 vec3 tint=mix(vec3(.009,.011,.018),vec3(.078,.088,.114),blade);
 vec3 c=mix(vec3(.001,.002,.006),tint,smoothstep(.31,.34,edge));
 c=mix(c,vec3(.008,.009,.016)+.008*cos(112.*d),smoothstep(.65,.68,d));
 c+=vec3(.05,.09,.13)*exp(-80.*abs(d-.72));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}
        />
      </mesh>
      <mesh scale={[1, 1, 0.23]} position-z={0.018}>
        <sphereGeometry args={[0.994, 64, 32]} />
        <shaderMaterial
          vertexShader={`
 varying vec3 reflection;
 void main(){
 vec4 mv=modelViewMatrix*vec4(position,1.);
 reflection=reflect(normalize(mv.xyz),normalize(normalMatrix*normal));
 gl_Position=projectionMatrix*mv;
 }`}
          transparent
          depthWrite={false}
          fragmentShader={`
 varying vec3 reflection;
 void main(){
 vec3 r=normalize(reflection);
 float soft=pow(max(dot(r,normalize(vec3(-.42,.55,.77))),0.),12.);
 float strip=exp(-120.*abs(r.x-.26*r.y+.33))*smoothstep(.1,.5,r.y);
 float glint=pow(max(dot(r,normalize(vec3(.56,-.25,.78))),0.),75.);
 vec3 c=vec3(.025,.053,.124)+soft*vec3(.06,.42,.49)+glint*vec3(.49,.17,.58)+strip;
 gl_FragColor=vec4(c,.19+.32*soft+.35*glint+.42*strip);
 #include <colorspace_fragment>
 }`}
        />
      </mesh>
    </group>
  );
}
