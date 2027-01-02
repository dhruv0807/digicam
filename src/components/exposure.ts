import { useEffect } from "react";
import "./exposure.css";
import { lightType } from "./lightType";

// A viewport-space dye and momentum grid. Backtrace through the velocity
// field so earlier strokes stretch, roll and mix with incoming motion.
function flow(archive: boolean) {
  let type: ReturnType<typeof lightType>;
  const mask = document.createElement("canvas");
  const scale = 224 / Math.max(innerWidth, innerHeight);
  const w = (mask.width = Math.max(2, Math.round(innerWidth * scale))),
    h = (mask.height = Math.max(2, Math.round(innerHeight * scale)));
  const context = mask.getContext("2d")!;
  const image = context.createImageData(w, h);
  const grid = () => new Float32Array(w * h);
  let dye = grid(),
    next = grid(),
    u = grid(),
    v = grid(),
    nu = grid(),
    nv = grid();
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    speed = 0,
    last = -Infinity,
    lastFrame = 0,
    animation = 0;
  let scroll = 0,
    scrollTime = -Infinity;
  const unit = Math.min(w, h);
  // Accumulate distance relative to the viewport, then let the night front
  // advance continuously from the first stroke even on slower displays.
  let charge = 0,
    level = 0,
    originX = 0,
    originY = 0,
    solid = false,
    travel = 0;
  const waves = grid(),
    column = new Float32Array(w);
  const smooth = (x: number) => {
    const t = Math.min(1, Math.max(0, x));
    return t * t * (3 - 2 * t);
  };
  const root = document.documentElement;
  function sample(data: Float32Array, i: number, a: number, b: number) {
    return (
      (1 - b) * (data[i]! * (1 - a) + data[i + 1]! * a) +
      b * (data[i + w]! * (1 - a) + data[i + w + 1]! * a)
    );
  }
  function clear() {
    type?.remove();
    type = undefined;
    cancelAnimationFrame(animation);
    animation = 0;
    last = -Infinity;
    scroll = 0;
    scrollTime = -Infinity;
    speed = 0;
    charge = level = travel = 0;
    solid = false;
    root.style.removeProperty("--reveal");
    root.style.removeProperty("--night");
    if (!archive) root.style.removeProperty("--crt-speed");
    delete root.dataset["flow"];
  }
  function step(now: number) {
    const rolling = now - scrollTime < 155;
    if (rolling) last = now;
    if (now - last > (archive ? 1100 : 3000) && level < 0.002) {
      clear();
      return;
    }
    if (now - lastFrame < 15) {
      animation = requestAnimationFrame(step);
      return;
    }
    const elapsed = Math.max(0.001, Math.min(0.1, (now - lastFrame) / 1000));
    const dt = Math.min(elapsed, 0.045);
    const idle = Math.max(0, now - last - (archive ? 75 : 220));
    // Spread sparse pointer events over several frames without storing a long tail.
    travel = idle ? 0 : Math.min(unit * 1.05, travel);
    const consumed = Math.min(travel, elapsed * unit * 2);
    charge = archive ? 0 : Math.min(1, charge + consumed / (unit * 3.9));
    travel -= consumed;
    if (idle > 0) charge = Math.max(0, charge - elapsed * (0.38 + 0.28 * smooth(idle / 725)));
    level += (charge - level) * (1 - Math.exp(-elapsed * (idle ? 6.6 : 2.6)));
    const flood = smooth((level - 0.1) / 0.88);
    root.style.setProperty("--night", flood.toFixed(3));
    lastFrame = now;
    const dx = (tx - x) * (1 - Math.exp(-dt * 25)),
      dy = (ty - y) * (1 - Math.exp(-dt * 25));
    const length = Math.hypot(dx, dy);
    speed += (Math.min(1, length / (unit * dt * 1.6)) - speed) * (1 - Math.exp(-dt * 11));
    if (!archive) root.style.setProperty("--crt-speed", speed.toFixed(2));
    scroll *= Math.exp(-dt * 5);
    const radius = Math.max(3, unit * (0.046 + 0.18 * speed + 0.048 * Math.abs(scroll)));
    if (flood >= 0.999) {
      if (!solid) {
        root.style.setProperty("--reveal", "linear-gradient(black,black)");
        solid = true;
      }
      x = tx;
      y = ty;
      type?.sync(now, image.data, w, h, true);
      animation = requestAnimationFrame(step);
      return;
    }
    if (solid) {
      solid = false;
      dye.fill(0);
      u.fill(0);
      v.fill(0);
    }
    for (let i = 0; i < w; i++) column[i] = Math.cos(i * 0.121 - now * 0.0021);
    const damp = Math.exp(-dt * 1.85),
      fade = archive
        ? Math.exp(-elapsed * (1.35 + idle * 0.008))
        : Math.exp(-dt * ((rolling ? 0.16 : 0.4) + idle * 0.0038));
    const feed = now - last < (archive ? 65 : 135) || length > 0.28;
    const k = 1 / Math.max(0.001, length * length);
    for (let j = 0; j < h; j++) {
      const swirl = Math.sin(j * 0.114 + now * 0.0019) * unit * 0.062;
      for (let i = 0; i < w; i++) {
        const p = j * w + i;
        const px = Math.max(0, Math.min(w - 1.001, i - (u[p]! + swirl * 0.6) * dt)),
          py = Math.max(0, Math.min(h - 1.001, j - (v[p]! + column[i]! * unit * 0.033) * dt));
        const ix = px | 0,
          iy = py | 0,
          index = iy * w + ix,
          a = px - ix,
          b = py - iy;
        let density = sample(dye, index, a, b) * fade;
        let vx = sample(u, index, a, b) * damp,
          vy = sample(v, index, a, b) * damp;
        if (density > 0.01) {
          vx += swirl * dt * 3;
          vy += (column[i]! * 0.064 - 0.033 - scroll * 0.28) * unit * dt * 3;
        }
        if (feed) {
          const t = Math.min(1, Math.max(0, ((i - x) * dx + (j - y) * dy) * k));
          const rx = i - x - t * dx,
            ry = j - y - t * dy;
          const along = (rx * dx + ry * dy) / Math.max(0.001, length);
          const d = (rx * rx + ry * ry - 0.54 * along * along) / (radius * radius);
          if (d < 1.6) {
            const fall = Math.max(0, 1 - d);
            const weight = Math.max(0, 1 - d * 0.625) ** 2;
            density = Math.min(1.15, density + fall * fall * dt * 43);
            const curl = (rx * dy - ry * dx) / Math.max(0.001, length * radius);
            const f = weight * (1 - Math.exp(-dt * 9));
            vx += f * ((dx / dt) * 0.19 - ry * curl * 4 - vx);
            vy += f * ((dy / dt) * 0.19 + rx * curl * 4 - vy);
          }
        }
        next[p] = density;
        nu[p] = vx;
        nv[p] = vy;
        const boundary = waves[p]! + 0.065 * column[i]! + (0.65 * swirl) / unit;
        const swell = archive ? 0 : smooth((flood * 1.57 - boundary - 0.12) / 0.22);
        const edge = Math.max(swell, Math.min(1, Math.max(0, (density - 0.139) / 0.176)));
        // Feather the oil film with the local eddies as the trail thins.
        const film = archive
          ? smooth(
              Math.max(0, Math.min(1, density * (1.05 + 0.28 * column[i]! + (3 * swirl) / unit))),
            ) * 0.78
          : edge * edge * (3 - 2 * edge);
        image.data[p * 4 + 3] = 255 * film;
      }
    }
    [dye, next] = [next, dye];
    [u, nu] = [nu, u];
    [v, nv] = [nv, v];
    x += dx;
    y += dy;
    type?.sync(now, image.data, w, h, false);
    context.putImageData(image, 0, 0);
    root.style.setProperty("--reveal", "url(" + mask.toDataURL() + ")");
    animation = requestAnimationFrame(step);
  }
  function move(e: PointerEvent) {
    if (!animation) {
      type = lightType(archive);
      lastFrame = performance.now() - 16;
      x = e.clientX * scale;
      y = e.clientY * scale;
      originX = tx = x;
      originY = ty = y;
      const maxDistance = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          waves[j * w + i] =
            Math.hypot(i - originX, j - originY) / maxDistance +
            0.07 * Math.sin(i * 0.064 + j * 0.046);
        }
      u.fill(0);
      v.fill(0);
      dye.fill(0);
      root.dataset["flow"] = archive ? "disc" : "scene";
      animation = requestAnimationFrame(step);
    }
    travel += Math.hypot(e.clientX * scale - tx, e.clientY * scale - ty);
    tx = e.clientX * scale;
    ty = e.clientY * scale;
    last = performance.now();
  }
  function wheel(e: WheelEvent) {
    if (!animation || e.ctrlKey) return;
    scrollTime = performance.now();
    const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    scroll = Math.max(-1, Math.min(1, scroll + delta * 0.009));
  }
  return { move, clear, wheel };
}

export function useExposure(archive = false, enabled = true) {
  useEffect(() => {
    if (!enabled || !CSS.supports("mask-image", "linear-gradient(black,transparent)")) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let field = flow(archive);
    const controller = new AbortController();
    const opts = { capture: true, passive: true, signal: controller.signal };
    function move(e: PointerEvent) {
      if (e.pointerType === "touch" || media.matches) return;
      const dialog = document.querySelector("dialog[open]");
      if (archive ? !dialog?.matches(".records") : !!dialog) return;
      field.move(e);
    }
    window.addEventListener("pointermove", move, opts);
    window.addEventListener("wheel", (e) => field.wheel(e), opts);
    window.addEventListener(
      "resize",
      () => {
        field.clear();
        field = flow(archive);
      },
      opts,
    );
    if (!archive)
      window.addEventListener(
        "toggle",
        (e) => {
          if (e.target instanceof HTMLDialogElement && e.target.open) field.clear();
        },
        opts,
      );
    media.addEventListener("change", () => field.clear(), opts);
    return () => {
      controller.abort();
      field.clear();
    };
  }, [archive, enabled]);
}

// Copy the alternate light pass before the main pass. Both use the same
// geometry and camera transforms, including during drag and scroll.
export function lightLayer(source: HTMLCanvasElement, archive = false) {
  const layer = document.createElement("canvas");
  layer.className = "fluid-light";
  layer.setAttribute("aria-hidden", "true");
  const ctx = layer.getContext("2d")!;
  source.after(layer);
  function active() {
    return document.documentElement.dataset["flow"] === (archive ? "disc" : "scene");
  }
  function capture() {
    const rect = source.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width * 0.88)),
      height = Math.max(1, Math.round(rect.height * 0.88));
    if (layer.width !== width || layer.height !== height) {
      layer.width = width;
      layer.height = height;
    }
    layer.style.maskPosition = -rect.left + "px " + -rect.top + "px";
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(source, 0, 0, width, height);
  }
  return { active, capture, dispose: () => layer.remove() };
}
