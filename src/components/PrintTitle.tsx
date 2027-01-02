import { useId, useEffect, useRef, useState, type ReactNode } from "react";
import wordmarks from "@/data/wordmarks.json";

// Original display lettering on a 100-unit cap height. Narrow i's keep the
// rhythm of the wide M and G without scaling the whole line horizontally.
const letters = {
  D: [
    72,
    "M0 10Q0 0 10 0H30C60 0 72 15 72 50S60 100 30 100H10Q0 100 0 90ZM29 23V77H32Q43 77 43 50T32 23Z",
  ],
  I: [
    27,
    "M0 13Q0 0 13 0H14Q27 0 27 13Q27 25 14 25H13Q0 25 0 13M0 40Q0 29 12 29H15Q27 29 27 40V89Q27 100 15 100H12Q0 100 0 89Z",
  ],
  G: [
    76,
    "M76 53V69Q76 100 39 100C9 100 0 85 0 50C0 16 11 0 40 0Q74 0 75 28Q75 36 66 36H55Q49 36 46 28Q44 22 39 22Q29 22 29 50T39 78Q49 78 49 65V63H45Q39 63 39 56V49Q39 42 46 42H66Q76 42 76 53Z",
  ],
  T: [
    54,
    "M0 9Q0 0 9 0H45Q54 0 54 9V15Q54 24 45 24H40V90Q40 100 30 100H24Q14 100 14 90V24H9Q0 24 0 15Z",
  ],
  A: [
    73,
    "M1 88L19 9Q21 0 30 0H44Q53 0 55 9L72 88Q75 100 64 100H55Q47 100 46 92L45 85H28L27 92Q26 100 18 100H9Q-2 100 1 88ZM36 31L31 64H42L37 31Z",
  ],
  L: [52, "M0 10Q0 0 10 0H18Q28 0 28 10V76H43Q52 76 52 85V91Q52 100 43 100H10Q0 100 0 90Z"],
  M: [
    87,
    "M0 90V10Q0 0 10 0H22Q31 0 33 9L44 46L54 9Q56 0 65 0H77Q87 0 87 10V90Q87 100 77 100H72Q62 100 62 90V54L53 91Q51 99 44 99Q36 99 34 91L25 54V90Q25 100 15 100H10Q0 100 0 90Z",
  ],
  E: [
    53,
    "M0 10Q0 0 10 0H44Q53 0 53 9V14Q53 23 44 23H26V38H40Q49 38 49 47V51Q49 60 40 60H26V77H44Q53 77 53 86V91Q53 100 44 100H10Q0 100 0 90Z",
  ],
  O: [73, "M0 50Q0 0 36.5 0T73 50T36.5 100T0 50M28 50Q28 22 36.5 22T45 50T36.5 78T28 50"],
  R: [
    62,
    "M0 90V10Q0 0 10 0H30Q61 0 61 32Q61 51 49 59L61 89Q65 100 54 100H46Q38 100 36 92L26 64V90Q26 100 16 100H10Q0 100 0 90ZM26 21V45H28Q36 45 36 33T28 21Z",
  ],
  S: [
    64,
    "M63 26Q64 34 56 34H45Q39 34 37 27Q36 21 31 21Q26 21 26 28C26 40 64 41 64 71Q64 100 32 100Q1 100 0 74Q0 65 9 65H18Q25 65 27 73Q28 79 33 79Q38 79 38 72C38 59 1 58 1 29Q1 0 32 0Q61 0 63 26Z",
  ],
  C: [
    69,
    "M69 33Q69 40 61 40H50Q43 40 42 31Q41 22 35 22Q27 22 27 50T35 78Q41 78 42 68Q43 59 50 59H61Q69 59 69 67Q68 100 35 100Q0 100 0 50T35 0Q68 0 69 33Z",
  ],
} as const;

export function PrintTitle({ word }: { word: "Digital" | "Memories" | "Digicam" }) {
  let width = 0;
  const glyphs = [...word.toUpperCase()].map((char, index) => {
    const [advance, path] = letters[char as keyof typeof letters];
    if (char === "T") width -= 1;
    if (char === "A" && word[index - 1] === "t") width -= 9;
    const x = width;
    width += advance + 4;
    return <path key={index} d={path} transform={`translate(${x} 0)`} />;
  });
  return <CrtLettering word={word} width={width - 4} glyphs={glyphs} />;
}

// 100-unit vector outlines. See REFERENCES.md for the source of each mark.
export function CameraName({ word }: { word: string }) {
  const marks: Record<string, { width: number; paths: string[] }> = wordmarks;
  const mark = marks[word];
  if (!mark) return <span>{word}</span>;
  return (
    <CrtLettering
      word={word}
      width={mark.width}
      glyphs={mark.paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
      camera
    />
  );
}

// Sample the actual outlines once. Each contiguous ink run becomes a single
// round-ended stroke, so letter counters and diagonal edges stay open.
function scanRows(source: SVGGElement, width: number, count: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * 2);
  canvas.height = count;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.scale(2, count / 100);
  for (const path of source.querySelectorAll("path")) {
    ctx.save();
    const transform = path.transform.baseVal;
    if (transform.numberOfItems) ctx.translate(transform.getItem(0).matrix.e, 0);
    ctx.fill(new Path2D(path.getAttribute("d")!), "evenodd");
    ctx.restore();
  }
  const pixels = ctx.getImageData(0, 0, canvas.width, count).data;
  const runs = [];
  const pitch = 100 / count;
  for (let row = 0; row < count; row++) {
    let start = -1;
    for (let x = 0; x <= canvas.width; x++) {
      const on = x < canvas.width && pixels[4 * (row * canvas.width + x) + 3]! > 85;
      if (on && start < 0) start = x;
      if (!on && start >= 0) {
        const inset = Math.min((x - start) / 4 - 0.01, pitch * 0.28);
        runs.push(
          `M${(start / 2 + inset).toFixed(2)} ${((row + 0.5) * pitch).toFixed(2)}H${(x / 2 - inset).toFixed(2)}`,
        );
        start = -1;
      }
    }
  }
  return runs.join("");
}

function CrtLettering({
  word,
  width,
  glyphs,
  camera = false,
}: {
  word: string;
  width: number;
  glyphs: ReactNode;
  camera?: boolean;
}) {
  const id = "print-" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const outline = useRef<SVGGElement>(null);
  const count = camera ? 13 : 19;
  const pitch = 100 / count;
  const [rows, setRows] = useState("");
  useEffect(() => {
    if (outline.current) setRows(scanRows(outline.current, width, count));
  }, [word, width, count]);
  const viewBox = `0 0 ${width} 100`;
  return (
    <span
      className="print-title"
      role="img"
      aria-label={word}
      style={{
        aspectRatio: `${width}/100`,
        height: camera ? `min(1em, calc(var(--mark-width) * ${100 / width}))` : undefined,
      }}
    >
      <svg viewBox={viewBox} aria-hidden="true" fill="currentColor">
        <defs>
          <g ref={outline} id={id} fillRule="evenodd">
            {glyphs}
          </g>
          <filter
            id={id + "-halo"}
            x="-15%"
            y="-50%"
            width="130%"
            height="200%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <path id={id + "-rows"} d={rows} fill="none" strokeLinecap="round" />
          <pattern id={id + "-scan"} width="12" height={pitch} patternUnits="userSpaceOnUse">
            <rect width="12" height={pitch * 0.23} fill="#91eaff" opacity=".16" />
          </pattern>
          <filter
            id={id + "-grain"}
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              baseFrequency={camera ? 0.27 : 0.47}
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 0 0 .8  0 0 0 1 0" />
          </filter>
          <pattern id={id + "-dust"} width="64" height="64" patternUnits="userSpaceOnUse">
            <rect width="64" height="64" filter={`url(#${id}-grain)`} />
          </pattern>
          <clipPath id={id + "-face"} clipRule="evenodd">
            {glyphs}
          </clipPath>
        </defs>
        <use className="print-base" href={"#" + id} />
        {rows && (
          <use
            className="print-pulse"
            href={"#" + id + "-rows"}
            stroke="#005aff"
            strokeWidth={pitch * 0.52}
          />
        )}
      </svg>
      <span className="print-night" aria-hidden="true">
        <svg viewBox={viewBox}>
          <use className="print-bloom" href={"#" + id} fill="#1364ff" filter={`url(#${id}-halo)`} />
          {rows ? (
            <>
              <use
                href={"#" + id + "-rows"}
                stroke="#1549ff"
                strokeWidth={pitch * 0.86}
                x="-1.15"
                y=".62"
              />
              <use href={"#" + id + "-rows"} stroke="#00bdff" strokeWidth={pitch * 0.69} x=".7" />
              <use href={"#" + id + "-rows"} stroke="#c3f5ff" strokeWidth={pitch * 0.43} y="-.24" />
            </>
          ) : (
            <use href={"#" + id} fill="#c3f5ff" />
          )}
        </svg>
      </span>
      <svg viewBox={viewBox} className="print-texture" aria-hidden="true">
        <g clipPath={`url(#${id}-face)`}>
          <rect
            className="print-lines"
            y="-9"
            width={width}
            height="112"
            fill={`url(#${id}-scan)`}
          />
          <rect
            className="print-grain"
            x="-64"
            y="-64"
            width={width + 128}
            height="228"
            fill={`url(#${id}-dust)`}
            opacity={camera ? 0.22 : 0.15}
          />
        </g>
      </svg>
    </span>
  );
}
