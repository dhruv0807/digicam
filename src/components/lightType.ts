// Only tint the original text. A visibility observer limits sampling to the
// active chapter, and reads run together before any style writes.
const scene = [
  ".print-night",
  "main h1",
  "main h2",
  "main h3",
  "main p",
  ".mast nav button",
  ".mast .logotype",
  ".studio-nav .wordmark",
  ".chapter-nav button",
  ".story a",
  ".story .font-mono-code",
  ".cover-type button",
  ".inspect button",
  ".inspect>span",
  ".model-caption",
  ".exhibit dt",
  ".exhibit dd",
  ".exhibit summary",
  ".discipline button",
  ".playback span",
  ".playback button",
  ".story h1 span",
  "main .headline em",
].join(",");
const disc =
  ".record-bar strong,.record-info h2,.record-info small,.record-info a,.record-ruler button";

export function lightType(archive: boolean) {
  const host = archive ? document.querySelector("dialog.records[open]") : document.body;
  if (!host) return;
  const visible = new Set<HTMLElement>(),
    tracked = new Set<HTMLElement>();
  function reset(el: HTMLElement) {
    el.style.removeProperty("--print-position");
    el.style.removeProperty("--lit");
    el.removeAttribute("data-ink");
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const el = entry.target as HTMLElement;
      if (entry.isIntersecting) visible.add(el);
      else {
        visible.delete(el);
        reset(el);
      }
    }
  });
  function scan() {
    for (const el of host!.querySelectorAll<HTMLElement>(archive ? disc : scene)) {
      if (!tracked.has(el)) {
        tracked.add(el);
        observer.observe(el);
      }
    }
  }
  scan();
  const changes = new MutationObserver(scan);
  changes.observe(host, { childList: true, subtree: true });
  let last = 0;
  function sync(now: number, data: Uint8ClampedArray, w: number, h: number, full: boolean) {
    if (now - last < 30) return;
    last = now;
    const results = [];
    const masks = [];
    for (const el of visible) {
      if (!el.isConnected) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      // Anchor each padded SVG to the same viewport mask as the sky.
      if (el.classList.contains("print-night")) {
        masks.push({ el, position: `${-r.left}px ${-r.top}px` });
        continue;
      }
      let amount = 0;
      if (full) amount = 1;
      else {
        const cols = Math.max(3, Math.min(14, Math.ceil(r.width / 36)));
        let total = 0,
          peak = 0;
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < cols; i++) {
            const x = Math.floor(((r.left + (r.width * (i + 0.5)) / cols) * w) / innerWidth);
            const y = Math.floor(((r.top + (r.height * (j + 0.5)) / 3) * h) / innerHeight);
            const value = x < 0 || x >= w || y < 0 || y >= h ? 0 : data[(y * w + x) * 4 + 3]! / 255;
            total += value;
            peak = Math.max(peak, value);
          }
        amount = Math.min(1, 0.42 * peak + (1.05 * total) / (3 * cols));
      }
      results.push({ el, amount: Math.round(amount * 100) });
    }
    for (const { el, position } of masks) {
      el.style.setProperty("--print-position", position);
    }
    for (const { el, amount } of results) {
      if (!amount) {
        if (el.hasAttribute("data-ink")) reset(el);
        continue;
      }
      const value = amount + "%";
      if (el.style.getPropertyValue("--lit") === value) continue;
      el.style.setProperty("--lit", value);
      if (!el.hasAttribute("data-ink")) el.setAttribute("data-ink", "");
    }
  }
  return {
    sync,
    remove() {
      observer.disconnect();
      changes.disconnect();
      tracked.forEach(reset);
    },
  };
}
