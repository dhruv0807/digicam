import { useExposure } from "./components/exposure";
import { useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import "./listening.css";

import favorites from "./favorites.json";
type Entry = {
  cover?: string;
  link?: string;
  album?: string;
  title: string;
  artist: string;
  plays?: number;
};
type Collection = { songs: Entry[]; albums: Entry[] };

const picks: Collection = {
  songs: favorites.map((record) => ({ ...record, title: record.song })),
  albums: [1, 8, 0, 4, 5, 2, 3, 6, 7, 9, 10, 11].map((i) => ({
    ...favorites[i]!,
    title: favorites[i]!.album,
  })),
};
const sleeves: Record<string, string[]> = {
  "This Old Dog": ["#dc9056", "#428882"],
  Graduation: ["#b433cd", "#ff8228"],
  "BALLADS 1": ["#355192", "#af5262"],
  "OK Computer": ["#66b4cf", "#4561a3"],
  "The Dark Side of the Moon": ["#744ad9", "#24bda0"],
  "My Beautiful Dark Twisted Fantasy": ["#cc1d35", "#db9230"],
  ASTROWORLD: ["#ea9d25", "#276db6"],
  "Take Care": ["#b88a43", "#55522b"],
  Blonde: ["#529b5b", "#94b0bb"],
  "In Rainbows": ["#f76226", "#0f9ac9"],
  Rodeo: ["#916c56", "#58536e"],
  "Salad Days": ["#789cbc", "#a29170"],
};
const key = "listening-ranks-v1";
const num = (n: number) => String(n).padStart(2, "0");

async function rank(files: File[]) {
  const songs = new Map<string, Entry>(),
    albums = new Map<string, Entry>();
  function count(map: Map<string, Entry>, title: string, artist: string) {
    if (!title || !artist) return;
    const id = JSON.stringify([title, artist]);
    map.set(id, { title, artist, plays: (map.get(id)?.plays ?? 0) + 1 });
  }
  for (const file of files) {
    const history = JSON.parse(await file.text());
    if (!Array.isArray(history)) throw Error();
    for (const item of history) {
      if (!(item.ms_played >= 30000)) continue;
      const artist = item.master_metadata_album_artist_name;
      count(songs, item.master_metadata_track_name, artist);
      count(albums, item.master_metadata_album_album_name, artist);
    }
  }
  function top(map: Map<string, Entry>) {
    return [...map.values()].sort((a, b) => b.plays! - a.plays!).slice(0, 12);
  }
  if (!songs.size || !albums.size) throw Error();
  return { songs: top(songs), albums: top(albums) };
}
export function Listening() {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef(0);
  const [baseDay, daylight] = useState(true);
  const [mounted, show] = useState(false);
  useExposure(true, mounted);
  const day = baseDay;
  const [data, set] = useState<Collection | null>(null);
  const [tab, select] = useState<keyof Collection>("songs");
  const [shelf, toggle] = useState(false);
  const [index, focus] = useState(0);
  const [edit, manage] = useState(false);
  const [message, status] = useState("");
  const items = (data ?? picks)[tab];
  useEffect(() => {
    if (mounted) dialog.current?.showModal();
  }, [mounted]);
  const stage = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof import("./cases").mountCases> | null>(null);
  const [reverse, flip] = useState(false);
  const view = useRef({ index, shelf, reverse });
  useEffect(() => {
    view.current = { index, shelf, reverse };
    engine.current?.update(index, shelf, toggle, reverse);
  }, [index, shelf, reverse]);
  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;
    import("./cases")
      .then(({ mountCases }) => {
        if (cancelled || !stage.current) return;
        const { index, shelf, reverse } = view.current;
        engine.current = mountCases(
          stage.current,
          items.map((item) => item.cover ?? ""),
          index,
          shelf,
          focus,
        );
        engine.current.update(index, shelf, toggle, reverse);
      })
      .catch(() => console.warn("Using the accessible disc gallery"));
    return () => {
      cancelled = true;
      engine.current?.dispose();
      engine.current = null;
    };
  }, [mounted, items]);
  const current = items[index]!;
  const hue = Array.from(current.title).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 0);
  const [a, b] = sleeves[current.album ?? current.title] ?? [
    `hsl(${hue} 55% 50%)`,
    `hsl(${hue + 75} 58% 55%)`,
  ];

  const step = (n: number) => focus((i) => (i + n + items.length) % items.length);
  function open() {
    try {
      set(JSON.parse(localStorage.getItem(key) ?? "null"));
    } catch {
      set(null);
    }
    focus(0);
    manage(false);
    show(true);
  }
  return (
    <>
      <button className="record-link" aria-haspopup="dialog" onClick={open}>
        <span aria-hidden="true">◎</span> Music
      </button>
      {mounted &&
        createPortal(
          <dialog
            ref={dialog}
            className="records"
            style={{ "--sleeve-a": a, "--sleeve-b": b } as React.CSSProperties}
            data-day={day}
            aria-label="Listening archive"
            onClose={() => show(false)}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "ArrowLeft") step(-1);
              if (e.key === "ArrowRight") step(1);
            }}
          >
            <div className="record-bar">
              <strong>On repeat</strong>
              <div>
                {(["songs", "albums"] as const).map((t) => (
                  <button
                    key={t}
                    aria-pressed={tab === t}
                    onClick={() => {
                      select(t);
                      focus(0);
                    }}
                  >
                    {data ? "Top " : ""}
                    {t === "songs" ? "Songs" : "Albums"}
                  </button>
                ))}
              </div>
              <div>
                {["Wave", "Shelf"].map((name, i) => (
                  <button key={name} aria-pressed={shelf === !!i} onClick={() => toggle(!!i)}>
                    {name}
                  </button>
                ))}
              </div>
              <button
                className="disc-light"
                aria-label="Switch album lighting"
                title="Switch album lighting"
                aria-pressed={baseDay}
                onClick={() => daylight((v) => !v)}
              >
                {baseDay ? "☾" : "☀"}
              </button>
              <button aria-label="Close music" onClick={() => dialog.current?.close()}>
                ✕
              </button>
            </div>
            <div className="record-source">
              <button aria-expanded={edit} onClick={() => manage(!edit)}>
                {data ? "Local history" : "Dhruv’s picks"} {edit ? "−" : "+ Import"}
              </button>
              <button className="flip-cd" onClick={() => flip(!reverse)}>
                {reverse !== shelf ? "Show label" : "Flip disc"} ↻
              </button>
              {edit && (
                <div>
                  <p>
                    Choose Spotify Extended Streaming History audio JSON files. Plays of 30 seconds
                    or more count toward the top 12. Only the rankings stay in this browser on this
                    site.
                  </p>
                  <input
                    aria-label="Spotify history files"
                    type="file"
                    accept=".json"
                    multiple
                    onChange={async (e) => {
                      const files = Array.from(e.target.files ?? []);
                      if (!files.length) return;
                      status("Reading history…");
                      try {
                        const result = await rank(files);
                        localStorage.setItem(key, JSON.stringify(result));
                        focus(0);
                        set(result);
                        manage(false);
                        status("");
                      } catch {
                        status("Choose extended audio history JSON with track and album names.");
                      }
                    }}
                  />
                  <p role="status">{message}</p>
                  {data && (
                    <button
                      onClick={() => {
                        localStorage.removeItem(key);
                        focus(0);
                        set(null);
                        manage(false);
                      }}
                    >
                      Clear rankings
                    </button>
                  )}
                </div>
              )}
            </div>
            <div
              ref={stage}
              className={shelf ? "case-stage shelf" : "case-stage wave"}
              onTouchStart={(e) => (start.current = e.touches[0]!.clientX)}
              onTouchEnd={(e) => {
                const dx = start.current - e.changedTouches[0]!.clientX;
                if (!engine.current && !shelf && Math.abs(dx) > 45) step(Math.sign(dx));
              }}
            >
              {items.map((item, i) => {
                const half = Math.floor(items.length / 2);
                const d = ((i - index + items.length + half) % items.length) - half;
                return (
                  <button
                    key={tab + i}
                    className="jewel"
                    aria-label={num(i + 1) + " " + item.title}
                    aria-pressed={index === i}
                    onClick={() => focus(i)}
                    onFocus={(e) => {
                      if (!shelf && e.currentTarget.matches(":focus-visible")) focus(i);
                    }}
                    style={
                      shelf
                        ? {}
                        : {
                            zIndex: 20 - Math.abs(d),
                            transform:
                              "translate(-50%,-50%) translate(" +
                              d * 51 +
                              "%," +
                              Math.sin(d * 0.7) * 22 +
                              "%) rotateZ(" +
                              (d ? d * 7 : -6) +
                              "deg) rotateY(" +
                              (d ? -52 : -21) +
                              "deg) rotateX(10deg)",
                          }
                    }
                  >
                    <span className="tray">
                      <span
                        className="disc-print"
                        style={{
                          backgroundImage: item.cover
                            ? "url(" + item.cover + "),linear-gradient(140deg,#595959,#101010)"
                            : "linear-gradient(140deg,#595959,#101010)",
                        }}
                      >
                        {!item.cover && <b>{item.title}</b>}
                        {!item.cover && <small>DR / {num(i + 1)}</small>}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="record-ruler">
              {items.map((_, i) => (
                <button
                  key={i}
                  aria-label={num(i + 1) + " " + items[i]!.title}
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => focus(i)}
                >
                  {num(i + 1)}
                </button>
              ))}
            </div>
            <div className="record-info">
              <div aria-live="polite">
                <small>
                  {num(index + 1)} / {num(items.length)} {current.artist}
                  {current.plays ? " " + current.plays + " plays" : ""}
                </small>
                <h2>{current.title}</h2>
                {current.link && (
                  <a href={current.link} target="_blank" rel="noreferrer">
                    {tab === "songs" ? current.album + " · " : ""}Apple Music ↗
                  </a>
                )}
              </div>
              <button aria-label="Previous record" onClick={() => step(-1)}>
                ←
              </button>
              <button aria-label="Next record" onClick={() => step(1)}>
                →
              </button>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
