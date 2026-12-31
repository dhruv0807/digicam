import { useSyncExternalStore } from "react";
export const frames = ["metro", "kuromi", "beach", "cinema", "gin", "lobby"];
export const captions = [
  "Aqua Line",
  "Kuromi",
  "Low tide",
  "Cinema lights",
  "Bottle shop",
  "Holiday lobby",
];
let index = 0;
const subscribers = new Set<() => void>();
function subscribe(fn: () => void) {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}
export function useFrameIndex() {
  return useSyncExternalStore(
    subscribe,
    () => index,
    () => 0,
  );
}
export function advance(by: number) {
  index = (index + by + frames.length) % frames.length;
  subscribers.forEach((fn) => fn());
}
