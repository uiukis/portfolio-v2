"use client";

import { useEffect } from "react";
import { noise, sample, type Cloud, type Source } from "@/lib/particles";

const shapes: Record<string, Source> = {
  nook: { kind: "image", src: "/projects/nook-icon.svg", dropTile: true },
  easycards: { kind: "image", src: "/projects/easy-cards-mascot.webp" },
  atol: { kind: "image", src: "/projects/atol-logo.svg", dropTile: true },
  turno: { kind: "image", src: "/projects/turno-logo.svg", dropTile: true },
  folga: { kind: "image", src: "/projects/folga-logo.svg", dropTile: true },
  navegio: { kind: "image", src: "/projects/navegio-logo.svg", dropTile: true },
  mark: { kind: "mark" },
};

const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

function draw(context: CanvasRenderingContext2D, buckets: Map<string, number[]>, dot: number) {
  buckets.forEach((points, color) => {
    if (!points.length) return;
    context.fillStyle = color;
    context.beginPath();
    for (let i = 0; i < points.length; i += 2) context.rect(points[i], points[i + 1], dot, dot);
    context.fill();
    points.length = 0;
  });
}

/**
 * Pieces fly in and assemble a project's mark over its print, then burst away to reveal it.
 * The contact mark stays assembled and reacts to the pointer.
 */
function play(host: HTMLElement, name: string, stay: boolean) {
  const canvas = document.createElement("canvas");
  canvas.className = stay ? "particles particles-stay" : "particles";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);
  // The print steps back while the mark assembles, so the shape reads clearly.
  if (!stay) host.dataset.assembling = "1";
  const context = canvas.getContext("2d")!;
  const count = window.innerWidth >= 900 ? 2600 : 1400;
  const buckets = new Map<string, number[]>();
  const offset = new Float32Array(count * 4);
  const pointer = { x: -9999, y: -9999 };
  let frame = 0;
  let stopped = false;
  let visible = true;
  let started = 0;

  const stop = () => {
    stopped = true;
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", move);
    watcher.disconnect();
    canvas.remove();
    delete host.dataset.assembling;
  };
  const move = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
  };
  let loop: (time: number) => void = () => undefined;
  const watcher = new IntersectionObserver(([entry]) => {
    const was = visible;
    visible = entry.isIntersecting;
    if (!was && visible && !stopped && started) frame = requestAnimationFrame(loop);
  });
  watcher.observe(host);

  void sample(shapes[name], count).then((cloud: Cloud) => {
    if (stopped) return;
    if (stay) window.addEventListener("pointermove", move, { passive: true });
    loop = (time: number) => {
      if (stopped || !visible) return;
      started ||= time;
      const elapsed = (time - started) / 1000;
      if (!stay && elapsed > 2.3) return stop();
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const { clientWidth: width, clientHeight: height } = canvas;
      if (canvas.width !== Math.round(width * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const size = Math.min(width, height) * .92;
      const dot = Math.max(1.5, size / 180);
      const leave = stay ? 0 : ease((elapsed - 1.5) / .8);
      context.globalAlpha = 1 - leave;
      if (leave > 0) delete host.dataset.assembling;
      for (let i = 0; i < count; i++) {
        const arrive = ease((elapsed - noise(i) * .45) / .85);
        const angle = noise(i * 5) * Math.PI * 2;
        const far = size * (.6 + noise(i * 7));
        let x = width / 2 + cloud.x[i] * size + Math.cos(angle + (1 - arrive) * 3) * far * (1 - arrive) + Math.cos(angle) * far * leave;
        let y = height / 2 + cloud.y[i] * size + Math.sin(angle + (1 - arrive) * 3) * far * (1 - arrive) + Math.sin(angle) * far * leave;
        if (stay) {
          const j = i * 4;
          const dx = x + offset[j] - pointer.x;
          const dy = y + offset[j + 1] - pointer.y;
          const distance = dx * dx + dy * dy;
          if (distance < 6400 && distance > .01) {
            const force = (1 - distance / 6400) * 3 / Math.sqrt(distance);
            offset[j + 2] += dx * force;
            offset[j + 3] += dy * force;
          }
          offset[j + 2] = (offset[j + 2] - offset[j] * .045) * .86;
          offset[j + 3] = (offset[j + 3] - offset[j + 1] * .045) * .86;
          offset[j] += offset[j + 2];
          offset[j + 1] += offset[j + 3];
          x += offset[j] + Math.sin(time / 900 + i) * .6;
          y += offset[j + 1] + Math.cos(time / 1100 + i) * .6;
        }
        let bucket = buckets.get(cloud.color[i]);
        if (!bucket) buckets.set(cloud.color[i], (bucket = []));
        bucket.push(x, y);
      }
      draw(context, buckets, dot);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
  }).catch(stop);

  return stop;
}

export function ParticleReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.getElementById("main-content");
    if (!main) return;
    const running = new Set<() => void>();
    const watched = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const host = entry.target as HTMLElement;
        observer.unobserve(host);
        const name = host.dataset.particles ?? host.dataset.project ?? "mark";
        if (shapes[name]) running.add(play(host, name, name === "mark"));
      }
    }, { threshold: .45 });
    const scan = () => {
      main.querySelectorAll(".project-stage, [data-particles]").forEach((host) => {
        if (watched.has(host)) return;
        watched.add(host);
        observer.observe(host);
      });
    };
    // Sections mount lazily, so rescan when the layout moves.
    const resize = new ResizeObserver(scan);
    resize.observe(main);
    scan();
    return () => {
      resize.disconnect();
      observer.disconnect();
      running.forEach((stop) => stop());
    };
  }, []);

  return null;
}
