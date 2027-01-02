import { PrintTitle } from "./PrintTitle";
import { Listening } from "../Listening";
import { useRef } from "react";
import { CAMERAS } from "@/data/cameras";
import { hardware } from "@/data/hardware";

const pages = [
  ["photos", "Camera roll"],
  ["colors", "Finishes"],
  ["final", "About"],
] as const;

export function Navbar({
  onJump,
  active,
  darkroom,
  toggle,
}: {
  darkroom: boolean;
  toggle: () => void;
  onJump: (id: string) => void;
  active: string;
}) {
  const index = useRef<HTMLDialogElement>(null);
  const go = (id: string) => {
    index.current?.close();
    onJump(id);
  };
  return (
    <>
      <header className="mast">
        <button className="logotype" onClick={() => go("hero")} aria-label="Digicam home">
          <img alt="" width="33" height="33" src="/favicon.svg" />
          <PrintTitle word="Digicam" />
        </button>
        <nav aria-label="Exhibition">
          {pages.map(([id, name]) => (
            <button
              key={id}
              aria-current={id === active ? "location" : undefined}
              onClick={() => go(id)}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className="mast-tools">
          <Listening />
          <button
            className="darkroom"
            aria-label="Darkroom"
            title="Darkroom"
            aria-pressed={darkroom}
            onClick={toggle}
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" />
            </svg>
          </button>
          <button
            aria-haspopup="dialog"
            className="directory"
            onClick={() => index.current?.showModal()}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z" />
            </svg>
            Camera index
          </button>
        </div>
      </header>
      <dialog
        ref={index}
        data-no-drag
        className="catalog"
        aria-label="Camera index"
        onClick={(e) => {
          if (e.target === index.current) index.current.close();
        }}
      >
        <div>
          <div className="catalog-head">
            <h2>Camera index</h2>
            <button aria-label="Close index" onClick={() => index.current?.close()}>
              ×
            </button>
          </div>
          {CAMERAS.map((cam, i) => (
            <button
              key={cam.id}
              className="entry"
              aria-current={active === cam.id ? "location" : undefined}
              onClick={() => go(cam.id)}
            >
              <small>0{i + 1}</small>
              <strong>{cam.brand}</strong>
              <span>{hardware[cam.brand]!.code}</span>
              <small>{cam.specs[0]!.value}</small>
            </button>
          ))}
          <footer>
            {pages.map(([id, name]) => (
              <button key={id} onClick={() => go(id)}>
                {name}
              </button>
            ))}
          </footer>
        </div>
      </dialog>
    </>
  );
}
