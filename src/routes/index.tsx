import { CameraName, PrintTitle } from "@/components/PrintTitle";
import { CameraGuard } from "@/components/CameraGuard";
import { useExposure } from "@/components/exposure";
import { PlaybackControls } from "@/components/three/Playback";
import { hardware } from "@/data/hardware";
import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { StageBody } from "@/components/three/CameraStage";
import { CameraSpecs } from "@/components/CameraSpecs";
import { Navbar } from "@/components/Navbar";
import { Particles } from "@/components/Particles";
import { PhotoGallery } from "@/components/PhotoGallery";
import { useShutterSound } from "@/components/useShutterSound";
import { CAMERAS, COLOR_VARIANTS } from "@/data/cameras";

import { lazy, Suspense } from "react";
const CameraStage = lazy(async () => ({
  default: (await import("@/components/three/CameraStage")).CameraStage,
}));

export const Route = createFileRoute("/")({
  ssr: false,
  component: DigicamPage,
});

type WorldView = {
  id: string;
  bg: string;
  tone: "light" | "dark";
  body: StageBody;
  cluster?: boolean;
  hideStage?: boolean;
};

const HERO_BODY: StageBody = {
  color: "#c9ced3",
  trim: "#6d7379",
  metalness: 0.95,
  roughness: 0.24,
  style: "compact",
  accent: "#3d6fa0",
  lcdScene: "beach",
  lcdTint: "#bfe3ff",
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

const samsungFinishes = [
  { name: "Purple", color: "#772b9a" },
  { name: "Red", color: "#c21b2a" },
  { name: "White", color: "#ededeb" },
];
const variantsFor = (id: string) => (id === "samsung" ? samsungFinishes : COLOR_VARIANTS);
const originalName = (id: string) =>
  id === "hero" ? "Pearl" : id === "samsung" ? "Navy" : "Original";

function DigicamPage() {
  const reduced = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState("hero");
  const [flash, setFlash] = useState(0);
  const [variantIndex, setVariantIndex] = useState(0);
  const sound = useShutterSound();

  const worlds = useMemo<Record<string, WorldView>>(() => {
    const map: Record<string, WorldView> = {
      hero: {
        id: "hero",
        bg: "radial-gradient(ellipse at 74% 26%,#fffdf2 0%,#aeeaff 27%,#51bdf4 65%,#358fe1 100%)",
        tone: "dark",
        body: { ...HERO_BODY, brand: "ClearCam", color: "pearl" },
      },
    };
    for (const c of CAMERAS) {
      map[c.id] = {
        id: c.id,
        bg: c.tone === "dark" ? c.bg.replace(/#[a-f0-9]{6} 100%/i, "#dedee1 100%") : c.bg,
        tone: c.tone,
        body: {
          brand: c.brand,
          variant: ["Casio", "Olympus"].includes(c.brand)
            ? 2
            : ["Samsung", "Panasonic"].includes(c.brand)
              ? 1
              : 0,
          zoom: c.specs[2]!.value.split(" ")[0]!,
          color: c.body.color,
          trim: c.body.trim,
          metalness: c.body.metalness,
          roughness: c.body.roughness,
          style: c.body.style,
          accent: c.accent,
          lcdScene: c.lcd.scene,
          lcdTint: c.lcd.tint,
        },
      };
    }
    map["flash-era"] = {
      id: "flash-era",
      bg: "radial-gradient(circle at 50% 45%, #1b1b1e 0%, #0b0b0d 55%, #000000 100%)",
      tone: "light",
      body: {
        ...HERO_BODY,
        color: "#2a2d31",
        trim: "#9aa1a8",
        accent: "#ffd76a",
        lcdScene: "party",
        lcdTint: "#ffe6a8",
      },
    };
    map["pocket"] = {
      id: "pocket",
      bg: "radial-gradient(circle at 50% 45%, #eef1f4 0%, #b8c0c7 45%, #c5ced4 100%)",
      tone: "dark",
      cluster: true,
      body: HERO_BODY,
    };
    map["photos"] = {
      id: "photos",
      bg: "radial-gradient(circle at 50% 30%, #17181a 0%, #0c0d0f 60%, #000000 100%)",
      tone: "light",
      body: HERO_BODY,
      hideStage: true,
    };
    const v = COLOR_VARIANTS[variantIndex]!;
    map["colors"] = {
      id: "colors",
      bg: `radial-gradient(ellipse at 50% 47%, #fff 0%, color-mix(in srgb, ${v.color} 44%, white) 55%, #ebeaeb)`,
      tone: "dark",
      body: {
        color: v.color,
        trim: v.trim,
        metalness: v.metalness,
        roughness: v.roughness,
        style: "slim",
        accent: v.accent,
        lcdScene: "city",
        lcdTint: "#cfe6ff",
      },
    };
    map["final"] = {
      id: "final",
      bg: "radial-gradient(circle at 50% 45%, #f4f2ee 0%, #c3c0b8 45%, #d7cfc7 100%)",
      tone: "dark",
      cluster: true,
      body: HERO_BODY,
    };
    return map;
  }, [variantIndex]);

  const [baseDark, setDarkroom] = useState(false);
  useExposure();
  const darkroom = baseDark;
  const world = worlds[activeId] ?? worlds["hero"]!;

  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);
  const [choices, choose] = useState<Record<string, number>>({});
  const [view, setView] = useState({ id: "", rear: false, pose: 0 });
  const finish = variantsFor(activeId)[choices[activeId] ?? -1];
  function controls(id: string) {
    const selected = choices[id] ?? -1;
    const rear = (view.id === "hero") === (id === "hero") && view.rear;
    return (
      <div className="finishes" data-no-drag>
        <div
          hidden={failed}
          style={failed ? { display: "none" } : undefined}
          className="swatches"
          role="group"
          aria-label="Camera finish"
        >
          {[
            {
              name: originalName(id),
              color:
                CAMERAS.find((camera) => camera.id === id)?.body.color ??
                "linear-gradient(120deg,#bbf4ff,#fff,#ffb7ba,#aa82ef)",
            },
            ...variantsFor(id),
          ].map((v, i) => (
            <button
              key={v.name}
              type="button"
              aria-pressed={selected === i - 1}
              title={v.name}
              aria-label={v.name}
              onClick={() => choose((prev) => ({ ...prev, [id]: i - 1 }))}
            >
              <i style={{ background: v.color }} />
            </button>
          ))}
        </div>
        <div className="inspect">
          {failed ? (
            <span>Photo view</span>
          ) : rear && activeId === id ? (
            <PlaybackControls />
          ) : (
            <span>{variantsFor(id)[selected]?.name ?? originalName(id)} · Drag to rotate</span>
          )}
          <button onClick={() => setView({ id, rear: !rear, pose: view.pose + 1 })}>
            {rear ? "View front" : "View back"} ↻
          </button>
        </div>
      </div>
    );
  }
  const clusterBodies = useMemo<StageBody[]>(
    () =>
      COLOR_VARIANTS.slice(0, 6).map((v, i) => ({
        color: v.color,
        trim: v.trim,
        metalness: v.metalness,
        roughness: v.roughness,
        style: (["rounded", "chunky", "slim", "compact", "zoom", "slim"] as const)[i]!,
        accent: v.accent,
        lcdScene: ["beach", "party", "city", "sunset", "friends", "birthday"][i]!,
        lcdTint: "#cfe6ff",
      })),
    [],
  );

  // Section tracking
  useEffect(() => {
    const root = scrollerRef.current;
    if (!root) return;
    const sections = Array.from(root.querySelectorAll<HTMLElement>("section[id]"));
    function syncCamera() {
      const center = root!.getBoundingClientRect().top + root!.clientHeight / 2;
      const current = sections.find((section) => {
        const rect = section.getBoundingClientRect();
        return rect.top <= center && rect.bottom > center;
      });
      if (current) setActiveId(current.id);
    }
    syncCamera();
    root.addEventListener("scroll", syncCamera, { passive: true });
    window.addEventListener("resize", syncCamera);
    return () => {
      root.removeEventListener("scroll", syncCamera);
      window.removeEventListener("resize", syncCamera);
    };
  }, []);

  // Reserve the visible flash for the shutter control.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (reduced) return;
    sound.shutter();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, reduced]);

  const jump = useCallback((id: string) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({
      behavior:
        !el ||
        Math.abs(el.getBoundingClientRect().top) > innerHeight * 1.25 ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      block: "start",
    });
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      const root = scrollerRef.current;
      if (!root) return;
      if (
        e.key !== "ArrowDown" &&
        e.key !== "ArrowUp" &&
        e.key !== "PageDown" &&
        e.key !== "PageUp"
      )
        return;
      const ids = Array.from(root.querySelectorAll<HTMLElement>("section[id]")).map((s) => s.id);
      const i = ids.indexOf(activeId);
      const next = e.key === "ArrowDown" || e.key === "PageDown" ? i + 1 : i - 1;
      if (next >= 0 && next < ids.length) {
        e.preventDefault();
        jump(ids[next]!);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeId, jump]);

  const cameraIndex = CAMERAS.findIndex((c) => c.id === activeId);
  const counterLabel = cameraIndex >= 0 ? CAMERAS[cameraIndex]!.brand.toUpperCase() : "ARCHIVE";
  const counterNum = cameraIndex >= 0 ? String(cameraIndex + 1).padStart(2, "0") : "—";

  return (
    <div
      data-darkroom={baseDark}
      style={{ isolation: "isolate" }}
      className={darkroom || world.tone === "light" ? "world-light" : "world-dark"}
    >
      {/* background world */}
      <div className="fixed inset-0 -z-20">
        <AnimatePresence mode="sync">
          <motion.div
            key={darkroom ? "darkroom" : world.id + world.bg}
            className="absolute inset-0"
            style={{
              background: darkroom
                ? "radial-gradient(ellipse at 66% 49%,#482483 0%,#161a52 40%,#060722 82%)"
                : world.bg,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: reduced ? 0 : 0.5,
              ease: "easeInOut",
            }}
          />
        </AnimatePresence>
        <div
          className="fluid-sky"
          style={{
            background: darkroom
              ? world.bg
              : "radial-gradient(ellipse at 66% 49%,#482483 0%,#161a52 40%,#060722 82%)",
          }}
        />
      </div>

      {/* 3D stage */}
      <motion.div
        className="pointer-events-none fixed inset-0 -z-10"
        animate={{ opacity: world.hideStage ? 0 : 1 }}
        transition={{ duration: 0.6 }}
      >
        {activeId === "hero" && <div className="terrain" />}
        <CameraGuard
          failed={failed}
          fail={fail}
          id={activeId === "hero" || cameraIndex >= 0 ? activeId : "sony"}
          rear={view.rear && (view.id === "hero") === (activeId === "hero")}
        >
          <Suspense fallback={null}>
            <CameraStage
              fail={fail}
              night={darkroom}
              hidden={!!world.hideStage}
              body={{
                ...world.body,
                ...finish,
                rear:
                  (activeId === "hero"
                    ? view.id === "hero"
                    : cameraIndex >= 0 && view.id !== "hero") && view.rear,
                pose: view.pose,
              }}
              cluster={!!world.cluster}
              clusterBodies={clusterBodies}
              flash={reduced ? 0 : flash}
              reduced={reduced}
            />
          </Suspense>
        </CameraGuard>
      </motion.div>

      {/* flash overlay */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-40 bg-white"
        animate={{ opacity: reduced ? 0 : flash * 0.14 }}
        transition={{ duration: 0.12 }}
      />

      <div className="grain pointer-events-none fixed inset-0 z-20" />

      <Navbar
        darkroom={baseDark}
        toggle={() => setDarkroom((d) => !d)}
        onJump={jump}
        active={activeId}
      />

      {/* counter */}
      <div
        hidden={cameraIndex < 0}
        className="text-world pointer-events-none fixed bottom-6 left-5 z-30 font-tech text-[0.65rem] tracking-[0.3em] uppercase md:left-10"
      >
        <div>{counterLabel}</div>
        <div className="text-world-dim">
          {counterNum} / {String(CAMERAS.length).padStart(2, "0")}
        </div>
      </div>

      {/* sound toggle */}
      <button
        onClick={() => sound.setEnabled((s) => !s)}
        hidden={activeId === "hero"}
        aria-pressed={sound.enabled}
        className="sound-control panel-world text-world fixed right-5 bottom-6 z-30 rounded-full px-4 py-2 font-tech text-[0.6rem] tracking-[0.3em] uppercase md:right-10"
      >
        Sound {sound.enabled ? "On" : "Off"}
      </button>

      <main ref={scrollerRef} className="snap-page relative">
        {/* ---------- HERO ---------- */}
        <section id="hero" className="cover">
          {controls("hero")}
          <div className="model-caption">
            <i />
            ClearCam <em>Concept</em>
          </div>
          <div className="cover-type">
            <p className="font-tech">Pocket cameras / 2004–2022</p>
            <h1 className="headline" aria-label="Digital Memories">
              <PrintTitle word="Digital" />
              <PrintTitle word="Memories" />
            </h1>
            <button onClick={() => jump("sony")}>
              Explore the collection <span aria-hidden>↓</span>
            </button>
          </div>
        </section>

        {/* ---------- CAMERA WORLDS ---------- */}
        {CAMERAS.map((c, i) => (
          <section
            key={c.id}
            id={c.id}
            data-rear={view.rear && view.id !== "hero"}
            data-active={activeId === c.id}
            className="exhibit relative flex flex-col justify-between overflow-hidden px-6 py-24 md:px-14"
          >
            <Particles tone={c.tone} />
            <div className="pointer-events-none absolute inset-0 -z-[15] flex items-center justify-center">
              <span className="ghost-word">{c.word}</span>
            </div>

            <div className="relative z-10 flex items-start justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-world-dim font-tech text-[0.58rem] tracking-[0.4em] uppercase">
                  {String(i + 1).padStart(2, "0")} — {c.specs[0]!.value} · {hardware[c.brand]!.code}
                </p>
                <h2
                  className="headline text-world camera-name"
                  aria-label={`${c.brand} ${hardware[c.brand]!.series}`}
                >
                  <CameraName word={c.brand} />
                  <CameraName word={hardware[c.brand]!.series} />
                </h2>
              </div>
              <div className="hidden w-40 shrink-0 lg:block">
                <CameraSpecs specs={c.specs} />
              </div>
            </div>

            <div className="exhibit-footer relative z-10 flex flex-wrap items-end justify-between gap-6">
              <p className="text-world-dim max-w-sm text-sm leading-relaxed">{c.description}</p>
              {controls(c.id)}
            </div>
            <details className="text-world lg:hidden" data-no-drag>
              <summary>Specs</summary>
              <CameraSpecs specs={c.specs} />
            </details>
          </section>
        ))}

        {/* ---------- FLASH ERA ---------- */}
        <section
          id="flash-era"
          className="relative flex flex-col items-center justify-center gap-10 overflow-hidden px-6 py-24 text-center"
        >
          <Particles tone="light" />
          <div className="flash-content relative z-10">
            <p className="text-world-dim font-tech text-[0.58rem] tracking-[0.4em] uppercase">
              Built-in flash
            </p>
            <h2 className="headline text-world mt-5 text-[clamp(2.4rem,9vw,7rem)]">After dark</h2>
            <button
              onClick={() => {
                if (flash) return;
                setFlash(1);
                sound.shutter();
                setTimeout(() => setFlash(0), reduced ? 650 : 220);
              }}
              className="panel-world text-world mt-10 rounded-full px-6 py-3 font-tech text-[0.6rem] tracking-[0.34em] uppercase transition-transform hover:scale-105"
            >
              {flash ? "Captured" : "Fire the flash"}
            </button>
          </div>
        </section>

        {/* ---------- POCKET TECHNOLOGY ---------- */}
        <section
          id="pocket"
          className="relative flex flex-col justify-between overflow-hidden px-6 py-24 md:px-14"
        >
          <Particles tone="dark" />
          <div className="relative z-10 max-w-2xl">
            <p className="text-world-dim font-tech text-[0.58rem] tracking-[0.4em] uppercase">
              The collection
            </p>
            <h2 className="headline text-world mt-5 text-[clamp(2.2rem,7.5vw,5.5rem)]">
              Pocket cameras
            </h2>
          </div>
          <p className="text-world-dim relative z-10 max-w-sm text-sm">
            Six finishes, from brushed silver to champagne.
          </p>
        </section>

        {/* ---------- PHOTOS ---------- */}
        <section
          id="photos"
          className="relative flex flex-col justify-center gap-10 overflow-hidden py-24"
        >
          <div className="px-6 md:px-14">
            <p className="text-world-dim font-tech text-[0.58rem] tracking-[0.4em] uppercase">
              The archive
            </p>
            <h2 className="headline text-world mt-5 text-[clamp(2.2rem,7vw,5rem)]">Camera roll</h2>
          </div>
          <PhotoGallery />
        </section>

        {/* ---------- COLOR COLLECTION ---------- */}
        <section
          id="colors"
          className="relative flex flex-col justify-between overflow-hidden px-6 py-24 md:px-14"
        >
          <Particles tone="dark" />
          <div className="relative z-10 max-w-xl">
            <p className="text-world-dim font-tech text-[0.58rem] tracking-[0.4em] uppercase">
              Finishes
            </p>
            <h2 className="headline text-world mt-5 text-[clamp(2.2rem,7vw,5rem)]">
              {COLOR_VARIANTS[variantIndex]!.name}
            </h2>
          </div>
          <div className="color-choices relative z-10 flex flex-wrap gap-3">
            {COLOR_VARIANTS.map((v, i) => (
              <button
                key={v.name}
                onClick={() => {
                  setVariantIndex(i);
                  sound.beep();
                }}
                aria-pressed={variantIndex === i}
                className={`panel-world text-world flex items-center gap-2 rounded-full px-4 py-2 font-tech text-[0.55rem] tracking-[0.3em] uppercase transition-transform ${
                  variantIndex === i ? "scale-105" : "opacity-70 hover:opacity-100"
                }`}
              >
                <span className="h-3 w-3 rounded-full" style={{ background: v.color }} />
                {v.name}
              </button>
            ))}
          </div>
        </section>

        {/* ---------- FINAL ---------- */}
        <section
          id="final"
          className="relative flex flex-col justify-between overflow-hidden px-6 py-24 text-center md:px-14"
        >
          <Particles tone="dark" />
          <div className="relative z-10 mt-8">
            <h2 className="headline text-world text-[clamp(3rem,12vw,9rem)]" aria-label="Digicam">
              <PrintTitle word="Digicam" />
            </h2>
          </div>
          <div className="relative z-10">
            <p className="text-world-dim mx-auto max-w-sm text-sm leading-relaxed">
              A project by{" "}
              <a
                className="underline underline-offset-4"
                href="https://github.com/dhruv0807/digicam"
              >
                Dhruv Rajput ↗
              </a>
            </p>
            <p className="text-world-dim mt-8 font-tech text-[0.55rem] tracking-[0.34em] uppercase">
              Independent project · No manufacturer affiliation
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
