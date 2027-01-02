import { optics, pearlFlow } from "./pearlFlow";

import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function mountCases(
  host: HTMLElement,
  covers: string[],
  initial: number,
  mode: boolean,
  select: (n: number) => void,
) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.1, 60);
  camera.position.z = 9;
  const pm = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(),
    env = pm.fromScene(room, 0.025);
  scene.environment = env.texture;
  room.dispose();
  pm.dispose();
  const key = new T.DirectionalLight(0xffffff, 0.84);
  key.position.set(-3, 6, 4);
  scene.add(key);
  const glass = new T.MeshPhysicalMaterial({
    color: 0xe5f2ff,
    transparent: true,
    opacity: 0.036,
    ior: 1.585,
    roughness: 0.055,
    clearcoat: 1,
    depthWrite: false,
    side: T.DoubleSide,
    envMapIntensity: 1.55,
  });
  const edge = glass.clone();
  edge.opacity = 0.28;
  edge.metalness = 0.18;
  // Fresnel reflectance of clear polycarbonate increases toward grazing angles.
  for (const mat of [glass, edge]) {
    mat.forceSinglePass = true;
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader =
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        float incidence = abs(dot(normal,normalize(vViewPosition)));
        float fresnel = pow(1.-incidence, 4.);
        vec3 refl = reflect(-normalize(vViewPosition),normal);
        float strip = smoothstep(.79, .99, cos(dot(refl,vec3(9.,6.,-3.))));
        float card = smoothstep(.76,.98,cos(dot(refl,vec3(-4.,11.,2.))));
        float softbox=pow(max(0.,1.-abs(refl.x+.35*refl.y-.29)),38.);
        float rim = smoothstep(.1,.24,opacity);
        float light = clamp(.7*strip+.68*card+.8*softbox+.16*fresnel,0.,1.);
        vec3 silver=mix(vec3(.026,.034,.051),vec3(1.,1.,1.),light);
        outgoingLight=mix(outgoingLight*.32,silver,.68+rim*.31);
        diffuseColor.a=min(.96,.015+.04*softbox+.24*fresnel+rim*(.21+.48*light));
        #include <opaque_fragment>
      `,
        );
    };
  }
  // Local radial grooves diffract light into moving spectral fans.
  const dialog = host.closest("dialog")!;
  const flow = pearlFlow(dialog, renderer);
  const foil = new T.ShaderMaterial({
    uniforms: flow.uniforms,
    side: T.BackSide,
    vertexShader: `
      varying vec2 groove;
      varying vec3 eye;
      void main(){
        groove=position.xy-vec2(.105,0.);
        eye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 groove;
      varying vec3 eye;
      ${optics}
      void main(){
        float r=length(groove);
        vec2 radial=groove/r;
        vec3 v=normalize(eye);
        float drift=clockTime*.54;
        v.xy+=.125*vec2(sin(drift),cos(drift*.83));
        float tracks=smoothstep(.243,.248,r)*(1.-smoothstep(1.019,1.026,r));
        vec3 c=foil(groove,radial,v.xy,tracks);
        c=mix(vec3(.022,.025,.032),c,tracks);
        c+=.55*exp(-160.*abs(r-.242))+.35*exp(-260.*abs(r-.994));
        c+=tracks*.012*cos(620.*r);
        c*=1.-.56*exp(-abs(r-.224)*180.);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  });
  const metal = new T.MeshPhysicalMaterial({
    color: 0xe5e7ee,
    metalness: 0.93,
    roughness: 0.22,
    iridescence: 1,
    iridescenceThicknessRange: [320, 610],
    side: T.DoubleSide,
  });
  const plastic = new T.MeshStandardMaterial({
    color: 0x22242a,
    roughness: 0.32,
    metalness: 0.45,
  });
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => new RoundedBoxGeometry(w, h, d, 1, 0.012).translate(x, y, z);
  const ring = (r: number, t: number, z: number) =>
    new T.TorusGeometry(r, t, 6, 96).toNonIndexed().translate(0.105, 0, z);
  const base = new T.Group(),
    lid = new T.Group();
  function batch(
    parent: T.Group,
    mat: T.Material,
    ...parts: T.BufferGeometry[]
  ) {
    const geo = mergeGeometries(parts);
    parts.forEach((g) => g.dispose());
    parent.add(new T.Mesh(geo, mat));
  }
  batch(base, glass, box(0, 0, -0.093, 2.62, 2.31, 0.035));
  batch(lid, glass, box(0.105, 0, 0.095, 2.41, 2.31, 0.031));
  const ribs = [],
    teeth = [],
    clips = [];
  for (let i = 0; i < 22; i++)
    ribs.push(box(-1.29 + i * 0.0085, 0, 0.035, 0.004, 2.24, 0.065));
  for (let i = 0; i < 16; i++)
    teeth.push(
      box(0, 0.124, 0.018, 0.028, 0.074, 0.084)
        .rotateZ((i * Math.PI) / 8)
        .translate(0.105, 0, 0),
    );
  for (const s of [-1, 1]) {
    clips.push(
      box(-1.19, 1.085 * s, 0.03, 0.225, 0.108, 0.11),
      box(1.274, 0.65 * s, 0.043, 0.052, 0.28, 0.09),
    );
    for (const x of [-0.81, 1.02])
      clips.push(box(x, s * 1.09, 0.061, 0.26, 0.087, 0.052));
  }
  // Clear hinge barrels and paired retaining tabs, recessed into the tray.
  for (const side of [-1, 1]) {
    for (const x of [-1.19, 1.214]) {
      clips.push(
        new T.CylinderGeometry(0.058, 0.058, 0.084, 24, 1, true)
          .rotateX(Math.PI / 2)
          .toNonIndexed()
          .translate(x, side * 1.054, 0.048),
      );
    }
    clips.push(box(-1.188, side * 0.71, 0.04, 0.153, 0.038, 0.085));
    for (const x of [-0.75, 0.96]) {
      clips.push(box(x, side * 1.046, 0.039, 0.218, 0.022, 0.082));
      clips.push(box(x, side * 1.015, 0.068, 0.152, 0.052, 0.017));
    }
    ribs.push(box(0.105, side * 1.107, -0.055, 2.26, 0.011, 0.044));
    ribs.push(box(1.249, side * 0.565, -0.045, 0.012, 1.086, 0.055));
  }
  batch(base, plastic, ring(0.132, 0.024, 0.004));
  batch(base, glass, box(-1.2, 0, -0.02, 0.202, 2.26, 0.11));
  batch(
    base,
    edge,
    ...ribs,
    ...teeth,
    ring(0.057, 0.008, 0.035),
    ring(0.087, 0.008, 0.043),
    ring(0.165, 0.009, 0.032),
    ring(0.203, 0.012, 0.03),
    ring(0.226, 0.006, 0.025),
    ring(1.107, 0.005, -0.029),
    ring(1.091, 0.014, -0.037),
    ring(1.065, 0.009, -0.02),
    ...[-1, 1].flatMap((s) => [
      box(0, s * 1.14, -0.03, 2.61, 0.029, 0.14),
      box(1.292 * s, 0, -0.028, 0.03, 2.28, 0.14),
    ]),
  );
  batch(
    lid,
    edge,
    ...clips,
    ...[-1, 1].flatMap((s) => [
      box(0.1, s * 1.137, 0.068, 2.4, 0.025, 0.07),
      box(0.105 + s * 1.19, 0, 0.077, 0.02, 2.26, 0.043),
    ]),
  );
  const disc = new T.RingGeometry(0.162, 1.048, 128);
  const uv = disc.attributes["uv"]!,
    pos = disc.attributes["position"]!;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, 0.5 + pos.getX(i) / 2.096, 0.5 + pos.getY(i) / 2.096);
  disc.translate(0.105, 0, 0.021);
  const rim = new T.Group();
  batch(
    rim,
    metal,
    new T.RingGeometry(0.145, 1.061, 128)
      .toNonIndexed()
      .translate(0.105, 0, 0.009),
    ring(1.052, 0.009, 0.012),
    ring(0.175, 0.008, 0.021),
    ring(0.19, 0.003, 0.023),
    ring(1.044, 0.003, 0.022),
    ring(1.037, 0.003, -0.002),
    ring(0.232, 0.004, -0.002),
  );
  const loader = new T.TextureLoader();
  let live = true,
    frame = 0,
    last = 0,
    dirty = true;
  const cases = covers.map((url, i) => {
    const body = base.clone(),
      hinge = new T.Group(),
      front = lid.clone();
    hinge.position.set(-1.103, 0, 0.083);
    front.position.copy(hinge.position).negate();
    hinge.add(front);
    body.add(hinge);
    const label = new T.MeshStandardMaterial({
      roughness: 0.48,
      metalness: 0.09,
      envMapIntensity: 0.76,
    });
    function load(src: string) {
      loader.load(
        src,
        (t) => {
          if (!live) {
            t.dispose();
            return;
          }
          t.colorSpace = T.SRGBColorSpace;
          t.anisotropy = 4;
          label.map = t;
          label.needsUpdate = true;
          dirty = true;
        },
        undefined,
        () => {
          label.color.setHex(0x474747);
          dirty = true;
        },
      );
    }
    if (url) load(url);
    else label.color.setHex(0x474747);
    const platter = new T.Group();
    platter.position.set(0.105, 0, 0);
    const face = new T.Mesh(disc, label),
      back = new T.Mesh(disc, foil);
    face.position.x = back.position.x = -0.105;
    back.position.z = -0.022;
    const reflectiveRim = rim.clone();
    reflectiveRim.position.x = -0.105;
    platter.add(face, back, reflectiveRim);
    body.add(platter);
    scene.add(body);
    return { body, hinge, platter, label, i };
  });
  const count = cases.length,
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let value = initial,
    target = initial,
    chosen = initial,
    shelf = mode,
    mix = +mode,
    drag = false,
    down = 0,
    origin = 0,
    stop = 0,
    hover = -1,
    tilt = 0,
    width = 0,
    height = 0;
  const wrap = (x: number) => x - count * Math.floor(x / count + 0.5);
  function go(i: number) {
    if (chosen !== i) {
      target += wrap(i - target);
      chosen = i;
      stop = 0;
    }
  }
  const resize = new ResizeObserver(() => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(devicePixelRatio);
    renderer.setSize(innerWidth, innerHeight, false);
    flow.resize();
    dirty = true;
  });
  let speed = 0,
    flip = false,
    turn = 0,
    lean = 0;
  let lastDraw = -Infinity,
    lastSide = false;
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!height || !width || document.hidden) return;
    if (!drag && now > stop) target = Math.round(target);
    const wanted = Number(flip !== shelf);
    const ease = reduce.matches ? 1 : 1 - Math.exp(-dt * (drag ? 23 : 6.4));
    const motion = target - value;
    const backVisible = turn > 0.48;
    if (backVisible !== lastSide) {
      flow.pulse();
      lastSide = backVisible;
    }

    if (!reduce.matches && now - lastDraw >= 16) dirty = true;
    if (
      !dirty &&
      Math.abs(lean - tilt) < 0.0001 &&
      Math.abs(speed) < 0.001 &&
      Math.abs(turn - wanted) < 0.0001 &&
      Math.abs(motion) < 0.00015 &&
      Math.abs(mix - +shelf) < 0.0001
    )
      return;
    dirty = false;
    lastDraw = now;
    // Analytic critically damped spring, independent of refresh rate.
    const omega = drag ? 32 : 12;
    const decay = Math.exp(-omega * dt);
    const residual = speed - omega * motion;
    speed = reduce.matches ? 0 : (speed - omega * residual * dt) * decay;
    value = reduce.matches
      ? target
      : target + (-motion + residual * dt) * decay;
    turn += (wanted - turn) * ease;
    lean += (tilt - lean) * ease;
    mix += (+shelf - mix) * ease;
    const pick = ((Math.round(value) % count) + count) % count;
    if (pick !== chosen) {
      chosen = pick;
      select(pick);
    }
    const size = Math.min(1.32, camera.aspect * 1.33);
    for (const { body, hinge, platter, i } of cases) {
      const d = wrap(i - value),
        a = Math.abs(d),
        center = Math.exp(-d * d * 2.8),
        hot = i === hover ? 1 : 0;
      const blend = (x: number, y: number) => x + (y - x) * mix;
      const wave = Math.sin(d * 0.52);
      body.scale.setScalar(size * blend(0.97, 0.89));
      body.position.set(
        size *
          blend(1.49 * d, 1.04 * d + 0.94 * Math.tanh(d * 3) + 0.37 * center),
        size * blend(-0.86 * wave, 0) + hot * 0.055,
        1.35 * center - 0.35 * a + hot * 0.18,
      );
      body.rotation.set(
        blend(0.27 + 0.23 * wave, 0.08),
        blend(
          -0.95 + 0.38 * center + 0.11 * wave,
          -Math.sign(d) * 1.32 * (1 - center) - 0.29 * center,
        ) +
          lean * center,
        blend(-0.19 - 0.38 * wave, 0),
        "YXZ",
      );
      const spin = T.MathUtils.smoothstep(turn * center, 0.18, 1);
      const lift = Math.sin(Math.PI * spin);
      hinge.rotation.y =
        -1.75 *
        Math.max(mix * center, T.MathUtils.smoothstep(turn * center, 0, 0.32));
      platter.rotation.y = Math.PI * spin;
      platter.position.z = 0.045 * spin + 1.14 * lift;
      platter.rotation.x = 0.018 * spin + lean * spin * 0.14;
      body.rotation.y += (0.13 * wave * speed) / (1 + Math.abs(speed));
    }
    renderer.setViewport(0, 0, innerWidth, innerHeight);
    flow.tick(now, reduce.matches);
    const rect = host.getBoundingClientRect();
    renderer.setViewport(rect.left, innerHeight - rect.bottom, width, height);
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(scene, camera);
    renderer.autoClear = true;
  }
  const ray = new T.Raycaster();
  function hit(e: PointerEvent) {
    const rect = host.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (e.clientX - rect.left)) / width - 1,
        1 - (2 * (e.clientY - rect.top)) / height,
      ),
      camera,
    );
    let near = Infinity,
      id = -1;
    for (const c of cases) {
      const h = ray.intersectObject(c.body.children[0]!, false)[0];
      if (h && h.distance < near) {
        near = h.distance;
        id = c.i;
      }
    }
    return id;
  }
  host.onpointerdown = (e) => {
    host.setPointerCapture(e.pointerId);
    drag = true;
    down = e.clientX;
    origin = value;
    target = value;
  };
  host.onpointermove = (e) => {
    if (drag)
      target = origin + (down - e.clientX) / Math.min(width * 0.42, 235);
    else {
      hover = hit(e);
      tilt = (e.offsetX / width - 0.5) * 0.42;
      dirty = true;
    }
  };
  host.onpointerleave = () => {
    hover = -1;
    tilt = 0;
    dirty = true;
  };
  host.onpointerup = (e) => {
    drag = false;
    stop = 0;
    if (Math.abs(down - e.clientX) < 6) {
      const i = hit(e);
      if (i >= 0) {
        target = value + wrap(i - value);
        if (i === chosen) {
          shelf = !shelf;
          onMode(shelf);
        }
      }
    }
  };
  host.onpointercancel = () => {
    drag = false;
  };
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || e.target instanceof HTMLInputElement) return;
    e.preventDefault();
    e.stopPropagation();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    target += T.MathUtils.clamp(
      (delta * (e.deltaMode ? 16 : 1)) / 192,
      -0.86,
      0.86,
    );
    target = value + T.MathUtils.clamp(target - value, -2.4, 2.4);
    stop = performance.now() + 115;
  }
  let onMode = (v: boolean) => {
    void v;
  };
  dialog.addEventListener("wheel", wheel, { passive: false });
  canvas.className = "pearl-flow";
  dialog.append(canvas);
  host.dataset["ready"] = "true";
  resize.observe(host);
  frame = requestAnimationFrame(tick);
  return {
    update(
      i: number,
      m: boolean,
      change: (v: boolean) => void,
      reverse: boolean,
    ) {
      flip = reverse;
      dirty = true;
      go(i);
      shelf = m;
      onMode = change;
    },
    dispose() {
      live = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      dialog.removeEventListener("wheel", wheel);
      host.onpointerdown =
        host.onpointerup =
        host.onpointermove =
        host.onpointerleave =
        host.onpointercancel =
          null;
      flow.dispose();
      canvas.remove();
      delete host.dataset["ready"];
      const geometries = new Set<T.BufferGeometry>();
      scene.traverse((o) => {
        if (o instanceof T.Mesh) geometries.add(o.geometry);
      });
      geometries.forEach((g) => g.dispose());
      cases.forEach((c) => {
        c.label.map?.dispose();
        c.label.dispose();
      });
      [foil, metal, glass, plastic, edge].forEach((m) => m.dispose());

      env.dispose();
      renderer.dispose();
    },
  };
}
