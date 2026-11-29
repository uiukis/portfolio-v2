"use client";

import { useEffect } from "react";

/** The letters of the name flee the pointer and scatter on click. Uses `translate`, so it never fights GSAP. */
export function HeroMagnet() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame: number | undefined;
    let timer: number | undefined;
    let x = 0;
    let y = 0;
    let busy = false;
    const letters = () => document.querySelectorAll<HTMLElement>(".hero-letter");
    const apply = () => {
      frame = undefined;
      if (busy) return;
      letters().forEach((letter) => {
        const rect = letter.getBoundingClientRect();
        const dx = rect.left + rect.width / 2 - x;
        const dy = rect.top + rect.height / 2 - y;
        const distance = Math.hypot(dx, dy) || 1;
        const force = Math.max(0, 1 - distance / 170) * 34;
        letter.style.translate = force ? `${(dx / distance) * force}px ${(dy / distance) * force}px` : "";
        letter.style.color = force > 12 ? "var(--accent)" : "";
      });
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || window.scrollY > window.innerHeight) return;
      x = event.clientX;
      y = event.clientY;
      frame ??= requestAnimationFrame(apply);
    };
    const scatter = (event: PointerEvent) => {
      if (!(event.target as Element).closest(".hero-display")) return;
      busy = true;
      letters().forEach((letter) => {
        letter.style.translate = `${(Math.random() - .5) * 340}px ${(Math.random() - .5) * 260}px`;
        letter.style.rotate = `${(Math.random() - .5) * 220}deg`;
      });
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        busy = false;
        letters().forEach((letter) => { letter.style.translate = ""; letter.style.rotate = ""; letter.style.color = ""; });
      }, 750);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", scatter);
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", scatter);
    };
  }, []);

  return null;
}
