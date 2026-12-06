import { type RefObject, useEffect, useState } from "react";

/** Whether a sideways-scrolling box has more content past its left and right edges. */
export interface Edges {
  left: boolean;
  right: boolean;
}

/** Reads the edges from a box's scroll position, with a pixel of slack for rounding. */
export function scrollEdges(box: { scrollLeft: number; clientWidth: number; scrollWidth: number }): Edges {
  return {
    left: box.scrollLeft > 1,
    right: box.scrollLeft + box.clientWidth < box.scrollWidth - 1,
  };
}

/**
 * Keeps `Edges` current for the box in `ref`: on scroll, when the box changes size, and once
 * the web fonts have loaded (they change the content's width).
 */
export function useScrollEdges(ref: RefObject<HTMLElement | null>): Edges {
  const [edges, setEdges] = useState<Edges>({ left: false, right: false });

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    let live = true;
    const update = () => {
      if (!live) return;
      const next = scrollEdges(box);
      setEdges((now) => (now.left === next.left && now.right === next.right ? now : next));
    };
    update();
    box.addEventListener("scroll", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(box);
    if ("fonts" in document) void document.fonts.ready.then(update);
    return () => {
      live = false;
      box.removeEventListener("scroll", update);
      observer?.disconnect();
    };
  }, [ref]);

  return edges;
}
