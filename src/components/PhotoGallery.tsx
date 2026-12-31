import { useState, useRef } from "react";
import friends from "@/assets/photo-friends.jpg";
import holiday from "@/assets/photo-holiday.jpg";
import school from "@/assets/photo-school.jpg";
import roadtrip from "@/assets/photo-roadtrip.jpg";
import birthday from "@/assets/photo-birthday.jpg";
import city from "@/assets/photo-city.jpg";

const PHOTOS = [
  { src: "/digicam/photo-metro.jpg", category: "Aqua Line", file: "METRO.JPG", date: "", mp: "" },
  { src: "/digicam/photo-kuromi.jpg", category: "Kuromi", file: "KUROMI.JPG", date: "", mp: "" },
  { src: "/digicam/photo-beach.jpg", category: "Low tide", file: "BEACH.JPG", date: "", mp: "" },
  {
    src: "/digicam/photo-cinema.jpg",
    category: "Cinema lights",
    file: "CINEMA.JPG",
    date: "",
    mp: "",
  },

  { src: "/digicam/photo-gin.jpg", category: "Bottle shop", file: "GIN.JPG", date: "", mp: "" },
  {
    src: "/digicam/photo-lobby.jpg",
    category: "Holiday lobby",
    file: "LOBBY.JPG",
    date: "",
    mp: "",
  },
  { src: friends, category: "Friends", file: "IMG_0382.JPG", date: "04/16/2005", mp: "5.1 MP" },
  { src: holiday, category: "Holidays", file: "IMG_0741.JPG", date: "07/16/2006", mp: "6.0 MP" },
  { src: school, category: "School", file: "IMG_0118.JPG", date: "10/26/2004", mp: "4.0 MP" },
  { src: birthday, category: "Parties", file: "IMG_1204.JPG", date: "02/09/2005", mp: "5.1 MP" },
  { src: roadtrip, category: "Road Trips", file: "IMG_2276.JPG", date: "08/03/2007", mp: "7.2 MP" },
  { src: city, category: "Random Tuesday", file: "IMG_3051.JPG", date: "11/18/2008", mp: "10 MP" },
];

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
                  className={
                    p.date
                      ? "photo-ccd aspect-[4/3] w-full object-cover"
                      : "aspect-[4/3] w-full object-cover object-center"
                  }
                />
              </button>
              <figcaption className="text-world-dim mt-3 flex items-center justify-between font-tech text-[0.6rem] tracking-[0.2em] uppercase">
                <span>{p.file}</span>
                <span>{p.date}</span>
                <span>{p.mp}</span>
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
