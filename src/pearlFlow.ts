import * as T from "three";

// Both surfaces sample the same evolving film. Its thickness sets the phase
// of reflected light, while the local slope steers two long studio lights.
export const optics = `
  uniform sampler2D film;
  uniform vec2 pixel;
  uniform float clockTime;
  vec3 nacre(vec2 p, vec2 eye){
    vec4 f=texture2D(film,p);
    float h=f.x;
    vec2 slope=vec2(
      texture2D(film,p+vec2(pixel.x,0.)).x-texture2D(film,p-vec2(pixel.x,0.)).x,
      texture2D(film,p+vec2(0.,pixel.y)).x-texture2D(film,p-vec2(0.,pixel.y)).x);
    // Advected thickness and pigment form different parts of each fold.
    vec3 n=normalize(vec3(slope/pixel*.013,1.));
    vec3 r=reflect(normalize(vec3(eye,-1.)),n);
    float u=h*10.8+f.y*3.2+.15*sin(26.*f.y);
    float fold=.5+.5*sin(u+1.4*r.x-.9*r.y);
    float facing=dot(r.xy,vec2(.82,-.57));
    float glint=exp(-19.*pow(abs(facing-.19),2.));
    float core=exp(-45.*pow(abs(facing+.46),2.));
    float pearl=smoothstep(.12,.96,fold)*(.42+.58*glint);
    vec3 slate=vec3(.048,.049,.069);
    vec3 col=mix(slate,vec3(.91,.94,.99),pearl);
    float flame=.5+.5*sin(9.*f.y+u*.37+2.*r.y);
    vec3 ivory=mix(vec3(.65,.94,1.),vec3(1.,.78,.56),flame);
    col+=ivory*(.29*core+.20*glint*fold);
    // Local thin-film lobes, surrounded by closely spaced silver threads.
    float phase=u*2.6+9.*f.y+2.*facing+.28*sin(clockTime*.48);
    vec3 spectrum=.5+.5*cos(phase*1.78+vec3(0.,2.09,4.19));
    float prism=pow(.5+.5*cos(phase),2.4)*(.38+.62*smoothstep(.25,.79,flame+.3*fold));
    spectrum*=spectrum;
    col=mix(col,vec3(.04,.045,.08)+spectrum*vec3(1.32,1.18,1.47),prism);
    // A secondary reflection separates the cyan and rose edges of each ridge.
    float rim=exp(-38.*(facing-.58)*(facing-.58));
    col+=rim*(.08+.36*fold)*(.5+.5*cos(phase*.83+vec3(2.1,0.,4.2)));
    float filaments=10.*u+3.*sin(2.8*u)+8.*f.y;
    float fine=pow(.5+.5*cos(filaments),9.)*(1.-smoothstep(.55,2.5,fwidth(filaments)));
    float hair=pow(.5+.5*cos(2.52*filaments),6.)*(1.-smoothstep(.24,1.3,fwidth(filaments)));
    float strand=filaments*.59+sin(u*4.+f.y)*1.7;
    float silver=pow(.5+.5*sin(strand),19.)*(1.-smoothstep(.45,2.,fwidth(strand)));
    float split=pow(.5+.5*sin(strand+.78),26.)*(1.-smoothstep(.45,2.,fwidth(strand)));
    col*=1.-.18*split;
    col+=ivory*(fine*.41+hair*.22+silver*.56)*(.55+.45*abs(r.y));
    // Fine, stationary foil grain catches light as the ridges move.
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    float reflection=pow(core,4.)*(.26+.74*fold)*(1.-.75*prism);
    col+=vec3(.98,1.,1.04)*reflection*(.84+grain*.86);
    col*=1.+grain*(.09+.22*glint);
    col+=vec3(1.,.91,.76)*pow(glint,14.)*pow(fold,5.)*.72;
    // Keep detail in the warm highlights as the broad reflections overlap.
    float luminance=dot(col,vec3(.2126,.7152,.0722));
    col=max(vec3(0.),mix(vec3(luminance),col,1.27));
    return min(col,.79)+.21*(1.-exp(-max(col-.79,vec3(0.))/.21));
  }
  vec3 fan(float x){
    vec3 band=(vec3(.65,.53,.43)-abs(x))*10.;
    return exp(-band*band);
  }
  // The disc and the backdrop share the same diffraction and polished silver.
  vec3 foil(vec2 groove, vec2 radial, vec2 viewDir, float tracks){
    float a=dot(radial,viewDir+vec2(.6,.57));
    float b=dot(radial,viewDir+vec2(-.53,.76));
    float glow=pow(abs(dot(radial,normalize(vec2(.67,-.32)+viewDir))),8.);
    vec3 hue=fan(a*1.57)*.92+fan(b*1.56)*.22;
    float grain=fract(sin(dot(gl_FragCoord.xy,vec2(11.91,38.37)))*438.156);
    vec2 uv=.5+groove*vec2(.48,.31)+viewDir*.34;
    uv+=.032*vec2(sin(7.*uv.y+viewDir.x),cos(8.*uv.x+viewDir.y));
    vec3 oil=nacre(.5+(uv-.5)*.68,viewDir);
    float sheen=dot(oil,vec3(.21,.71,.08));
    vec3 c=mix(vec3(.045),oil,.83)+.085*glow+.012*grain;
    float phase=dot(oil,vec3(2.7,2.3,1.7))+a*3.+b*1.8;
    vec3 fringe=.5+.5*cos(phase*2.+vec3(0.,2.,4.));
    c+=tracks*(fringe*.14*pow(max(0.,1.-sheen),2.)+.04*sin(phase*6.));
    return c+tracks*.40*hue;
  }`;

const vertexShader = `
  varying vec2 st;
  void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
const common = `
  varying vec2 st;
  uniform sampler2D velocity,pressure,divergence,film;
  uniform vec2 stepSize,strokeA,strokeB;
  uniform float dt,clockTime,aspect,impact;
  #define scale vec2(aspect,1.)
  #define dx vec2(stepSize.x,0.)
  #define dy vec2(0.,stepSize.y)
  vec2 vel(vec2 p){return texture2D(velocity,p).xy;}
  vec2 delta(vec2 p){
    vec2 ab=(strokeB-strokeA)*scale;
    vec2 ap=(p-strokeA)*scale;
    return ap-ab*clamp(dot(ap,ab)/max(dot(ab,ab),1.e-7),0.,1.);
  }
  float stamp(vec2 p){vec2 d=delta(p);return exp(-dot(d,d)*91.);}
  float speed(){return min(1.,length((strokeB-strokeA)*scale)/max(dt,.001));}
`;

// Semi-Lagrangian advection, followed by a pressure projection.
const momentum = `
  void main(){
    vec2 v=vel(st-dt*vel(st)/scale)*exp(-dt*.59);
    vec2 p=(st-.5)*scale;
    float t=clockTime*.34;
    v+=dt*.032*vec2(sin(8.*p.y+t)+.55*cos(15.*p.y-1.4*t),
                      cos(7.*p.x-.89*t)+.64*sin(13.*p.x+t));
    vec2 d=delta(st);
    vec2 push=(strokeB-strokeA)*scale;
    v+=stamp(st)*(push*2.3+vec2(-d.y,d.x)*speed()*.17);
    float wave=length(p)-impact*.52;
    v+=dt*exp(-wave*wave*170.)*max(0.,1.-impact*.62)*vec2(-p.y,p.x)*3.;
    v*=smoothstep(vec2(0.),vec2(.032),min(st,1.-st));
    gl_FragColor=vec4(v/max(1.,length(v)*1.4),0.,1.);
  }`;
const divergence = `
  void main(){
    float div=.5*(vel(st+dx).x-vel(st-dx).x+vel(st+dy).y-vel(st-dy).y);
    gl_FragColor=vec4(div,0.,0.,1.);
  }`;
const jacobi = `
  float P(vec2 p){return texture2D(pressure,p).x;}
  void main(){
    float sum=P(st-dx)+P(st+dx)+P(st-dy)+P(st+dy);
    gl_FragColor=vec4((sum-texture2D(divergence,st).x)*.25,0.,0.,1.);
  }`;
const project = `
  float P(vec2 p){return texture2D(pressure,p).x;}
  void main(){
    vec2 gradient=.5*vec2(P(st+dx)-P(st-dx),P(st+dy)-P(st-dy));
    gl_FragColor=vec4(vel(st)-gradient,0.,1.);
  }`;
const transport = `
  uniform bool seed;
  void main(){
    vec2 p=(st-.5)*scale;
    float t=clockTime*.12;
    vec2 q=vec2(p.x+p.y*.68,p.y-p.x*.78)*3.8;
    for(int i=0;i<4;i++){
      q+=.39*vec2(sin(q.y*1.37+t),cos(q.x*1.26-t));
      q=mat2(.99,.14,-.14,.99)*q;
    }
    vec2 source=.5+.245*sin(vec2(q.y*1.72,q.x)+vec2(t,-t))
      +.093*cos(q.yx*2.9)+.032*sin(q.yx*5.4+q)+.009*sin(q*12.+q.yx);
    vec2 mid=st-.5*dt*vel(st)/scale;
    vec4 prior=texture2D(film,st-dt*vel(mid)/scale);
    float ink=stamp(st)*speed();
    vec2 dye=seed?source:mix(prior.xy,source,1.-exp(-dt*.18));
    dye=mix(dye,vec2(.65+.22*sin(17.*p.x+clockTime),.89),ink*dt*3.);
    float streak=.78+.22*sin(19.*dye.x+8.*dye.y);
    float activity=seed?0.:min(1.,prior.z*exp(-dt*1.35)+ink*streak*dt*28.);
    gl_FragColor=vec4(dye,activity,1.);
  }`;

export function pearlFlow(
  dialog: HTMLDialogElement,
  renderer: T.WebGLRenderer,
) {
  const supported = renderer.extensions.has("EXT_color_buffer_float");
  const make = () =>
    new T.WebGLRenderTarget(1, 1, {
      type: supported ? T.HalfFloatType : T.UnsignedByteType,
      depthBuffer: false,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
    });
  let v = make(),
    vNext = make(),
    p = make(),
    pNext = make(),
    dye = make(),
    dyeNext = make();
  const div = make();
  const uniforms = {
    velocity: { value: v.texture },
    pressure: { value: p.texture },
    divergence: { value: div.texture },
    film: { value: dye.texture },
    stepSize: { value: new T.Vector2() },
    pixel: { value: new T.Vector2() },
    strokeA: { value: new T.Vector2(0.5, 0.5) },
    strokeB: { value: new T.Vector2(0.5, 0.5) },
    clockTime: { value: 0 },
    impact: { value: 2 },
    dt: { value: 0 },
    aspect: { value: 1 },
    seed: { value: true },
  };
  const camera = new T.Camera();
  const material = (fragmentShader: string) =>
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    });
  const passes = [momentum, divergence, jacobi, project, transport].map(
    (code) => material(common + code),
  );
  const display = material(`
    varying vec2 st;
    ${optics}
    void main(){
      float drift=clockTime*.54;
      vec2 viewDir=.125*vec2(sin(drift),cos(drift*.83));
      // Bend the sampling coordinates, leaving the foil's fine detail intact.
      vec2 p=st-.5;
      vec2 bend=sin(5.*p.yx+drift*.45+sin(4.*p+viewDir));
      vec2 groove=p*vec2(2.38,3.62)+.12*bend;
      vec3 layer=texture2D(film,st).xyz;
      float angle=2.2*p.x-1.8*p.y+.72*bend.x+.56*bend.y
                 +1.45*layer.x+.83*layer.y+drift*.3;
      vec2 direction=vec2(cos(angle),sin(angle));
      vec3 c=foil(groove,direction,viewDir,1.);
      float motion=layer.z;
      float mask=motion*(1.6-.6*motion);
      // Keep the ruler and title legible even at peak reflection.
      float window=smoothstep(.22,.44,st.y)*smoothstep(.045,.24,1.-st.y);
      float sheen=dot(c,vec3(.21,.71,.08));
      float ambient=.14+.23*smoothstep(.35,1.,sheen);
      gl_FragColor=vec4(c*mix(ambient,1.,mask)*(.055+.945*window),1.);
      #include <colorspace_fragment>
    }`);
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), display);
  const target = new T.Vector2(0.5, 0.5);
  let first = true,
    last = 0;
  function move(e: PointerEvent) {
    target.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight);
    if (first) {
      uniforms.strokeA.value.copy(target);
      uniforms.strokeB.value.copy(target);
      first = false;
    }
  }
  dialog.addEventListener("pointermove", move);
  function resize() {
    const aspect = innerWidth / innerHeight;
    uniforms.aspect.value = aspect;
    const h = Math.round(304 / Math.max(1, aspect)),
      w = Math.round(h * aspect);
    for (const buffer of [v, vNext, p, pNext, div]) buffer.setSize(w, h);
    uniforms.stepSize.value.set(1 / w, 1 / h);
    const { x: fw, y: fh } = renderer.getDrawingBufferSize(new T.Vector2());
    dye.setSize(fw, fh);
    dyeNext.setSize(fw, fh);
    uniforms.pixel.value.set(1 / fw, 1 / fh);
    uniforms.seed.value = true;
  }
  function run(index: number, out: T.WebGLRenderTarget) {
    quad.material = passes[index]!;
    renderer.setRenderTarget(out);
    renderer.render(quad, camera);
  }
  function tick(now: number, still: boolean) {
    const dt = still || !last ? 0 : Math.min(0.045, (now - last) / 1000);
    last = now;
    // Slow only the film. Pointer sampling and case controls stay in real time.
    const filmStep = dt * .42;
    uniforms.dt.value = filmStep;
    uniforms.clockTime.value += filmStep;
    uniforms.impact.value = Math.min(2, uniforms.impact.value + filmStep);
    uniforms.strokeA.value.copy(uniforms.strokeB.value);
    uniforms.strokeB.value.lerp(target, 1 - Math.exp(-dt * 9));
    if (dt && supported) {
      run(0, vNext);
      [v, vNext] = [vNext, v];
      uniforms.velocity.value = v.texture;
      run(1, div);
      for (let i = 0; i < 10; i++) {
        run(2, pNext);
        [p, pNext] = [pNext, p];
        uniforms.pressure.value = p.texture;
      }
      run(3, vNext);
      [v, vNext] = [vNext, v];
      uniforms.velocity.value = v.texture;
    }
    if (dt || uniforms.seed.value) {
      run(4, dyeNext);
      [dye, dyeNext] = [dyeNext, dye];
      uniforms.film.value = dye.texture;
      uniforms.seed.value = false;
    }
    quad.material = display;
    renderer.setRenderTarget(null);
    renderer.render(quad, camera);
  }
  return {
    uniforms,
    resize,
    tick,
    pulse() {
      uniforms.impact.value = 0;
    },
    dispose() {
      dialog.removeEventListener("pointermove", move);
      for (const buffer of [v, vNext, p, pNext, div, dye, dyeNext])
        buffer.dispose();
      for (const pass of [...passes, display]) pass.dispose();
      quad.geometry.dispose();
    },
  };
}
