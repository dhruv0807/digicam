import { useEffect, useRef } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as T from "three";

import { useFrameIndex, frames, captions, advance } from "./playbackState";
export function PlaybackControls() {
  const current = useFrameIndex();
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (document.querySelector("dialog[open]") || e.metaKey || e.altKey || e.ctrlKey) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        advance(e.key === "ArrowLeft" ? -1 : 1);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <div className="playback">
      <button aria-label="Previous LCD photo" onClick={() => advance(-1)}>
        ←
      </button>
      <span aria-live="polite">
        {captions[current]} · {current + 1}/{frames.length}
      </span>
      <button aria-label="Next LCD photo" onClick={() => advance(1)}>
        →
      </button>
    </div>
  );
}

// The scrolling document covers the canvas. Project touches onto the physical pad
// in local coordinates so hits follow camera rotation and different body sizes.
export function PlaybackPad({ radius = 0.32 }: { radius?: number }) {
  const ref = useRef<T.Mesh>(null);
  const { camera, gl } = useThree();
  const held = useRef(0);
  useFrame((_, dt) => {
    const pad = ref.current?.parent;
    if (pad) pad.rotation.y = T.MathUtils.damp(pad.rotation.y, held.current * 0.058, 30, dt);
  });
  useEffect(() => {
    const ray = new T.Raycaster();
    function hit(e: PointerEvent) {
      const obj = ref.current;
      if (
        !obj ||
        document.querySelector("dialog[open]") ||
        (e.target as Element)?.closest("button,a,input,[data-no-drag]")
      )
        return 0;
      const r = gl.domElement.getBoundingClientRect();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - r.left) * 2) / r.width - 1,
          1 - ((e.clientY - r.top) * 2) / r.height,
        ),
        camera,
      );
      const touch = ray.intersectObject(obj, false)[0];
      if (!touch) return 0;
      const p = obj.worldToLocal(touch.point);
      if (Math.abs(p.x) < radius * 0.28 || Math.abs(p.y) > 0.21) return 0;
      return Math.sign(p.x);
    }
    let press = 0,
      x = 0,
      y = 0;
    function down(e: PointerEvent) {
      press = e.button === 0 ? hit(e) : 0;
      held.current = press;
      x = e.clientX;
      y = e.clientY;
    }
    function up(e: PointerEvent) {
      if (press && Math.hypot(x - e.clientX, y - e.clientY) < 9 && press === hit(e)) advance(press);
      cancel();
    }
    function cancel() {
      press = 0;
      held.current = 0;
    }
    function move(e: PointerEvent) {
      if (press && Math.hypot(e.clientX - x, e.clientY - y) > 8) cancel();
    }
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", cancel);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [camera, gl, radius]);
  return (
    <mesh position-z={0.105} ref={ref}>
      <planeGeometry args={[radius * 2.63, 0.44]} />
      <meshBasicMaterial visible={false} />
    </mesh>
  );
}
