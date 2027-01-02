import { useState, useRef } from "react";
import { frames, captions } from "./three/playbackState";

const PHOTOS = frames.map((name, index) => ({
  src: "/digicam/photo-" + name + ".jpg",
  category: captions[index]!,
  file: name.toUpperCase() + ".JPG",
}));

export function PhotoGallery() {
  const [selected, setSelected] = useState(0);
  const lightbox = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const photo = PHOTOS[selected]!;
  function move(step: number) {
    setSelected((i) => (i + step + PHOTOS.length) % PHOTOS.length);
  }
  function scroll(step: number) {
    const el = strip.current;
    if (!el) return;
    const distance =
      el.children[1]!.getBoundingClientRect().left - el.children[0]!.getBoundingClientRect().left;
    const end = el.scrollWidth - el.clientWidth;
    el.scrollTo({
      left:
        step > 0 && el.scrollLeft >= end - 2
          ? 0
          : step < 0 && el.scrollLeft < 2
            ? end
            : el.scrollLeft + distance * step,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  return (
    <div className="w-full roll-gallery">
      <div className="roll-arrows">
        <button aria-label="Scroll photos left" onClick={() => scroll(-1)}>
          ←
        </button>
        <button aria-label="Scroll photos right" onClick={() => scroll(1)}>
          →
        </button>
      </div>
      <dialog
        className="viewer"
        data-no-drag
        aria-label="Photo viewer"
        ref={lightbox}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        onClick={(e) => {
          if (e.target === lightbox.current) lightbox.current.close();
        }}
      >
        <div>
          <header>
            <span>{photo.file}</span>
            <button aria-label="Close photo" onClick={() => lightbox.current?.close()}>
              ×
            </button>
          </header>
          <img src={photo.src} alt={photo.category} />
          <footer>
            <button onClick={() => move(-1)} aria-label="Previous photo">
              ←
            </button>
            <span aria-live="polite">
              {photo.category} · {String(selected + 1).padStart(2, "0")} / {PHOTOS.length}
            </span>
            <button onClick={() => move(1)} aria-label="Next photo">
              →
            </button>
          </footer>
        </div>
      </dialog>
      <div
        ref={strip}
        className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-6 md:px-16"
        data-no-drag
        style={{ scrollbarWidth: "thin" }}
      >
        {PHOTOS.map((p, i) => (
          <figure key={p.file} className="w-[78vw] shrink-0 snap-center sm:w-[46vw] lg:w-[30vw]">
            <div className="panel-world overflow-hidden rounded-sm p-3">
              <button
                className="frame"
                aria-label={"Enlarge " + p.category}
                onClick={() => {
                  setSelected(i);
                  lightbox.current?.showModal();
                }}
              >
                <img
                  src={p.src}
                  alt={p.category}
                  loading="lazy"
                  width={944}
                  height={704}
                  className="aspect-[4/3] w-full object-cover object-center"
                />
              </button>
              <figcaption className="text-world-dim mt-3 flex items-center justify-between font-tech text-[0.6rem] tracking-[0.2em] uppercase">
                <span>{p.file}</span>
              </figcaption>
            </div>
            <p className="text-world mt-3 font-tech text-[0.65rem] tracking-[0.3em] uppercase">
              {p.category}
            </p>
          </figure>
        ))}
      </div>
    </div>
  );
}
