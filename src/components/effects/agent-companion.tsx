"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/providers/i18n-provider";
import { CommandPalette } from "./command-palette";

const lines = {
  pt: {
    intro: "montei essa página. chama no ⌘K",
    systems: "isso aqui tá rodando de verdade",
    experience: "do mais antigo até hoje, sem pular fase",
    capabilities: "as peças que eu sei encaixar",
    impact: "números de operação, não de slide",
    philosophy: "essa é a favorita dele",
    contact: "bora? o e-mail tá logo ali",
    open: "Abrir o agente",
  },
  en: {
    intro: "I built this page. try ⌘K",
    systems: "all of this actually runs",
    experience: "every step, oldest to newest",
    capabilities: "the pieces I know how to fit",
    impact: "production numbers, not slides",
    philosophy: "this one is a favourite",
    contact: "shall we? the email is right there",
    open: "Open the agent",
  },
};
type Section = Exclude<keyof (typeof lines)["pt"], "open">;
const sections: Section[] = ["intro", "systems", "experience", "capabilities", "impact", "philosophy", "contact"];

/** The cursor that assembled the page stays on: it perches under each section label and says one line. */
export function AgentCompanion() {
  const { locale } = useI18n();
  const text = lines[locale === "en" ? "en" : "pt"];
  const agent = useRef<HTMLButtonElement>(null);
  const [section, setSection] = useState<Section>("intro");
  const [typed, setTyped] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const element = agent.current;
    if (!element) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia("(min-width: 900px)");
    let frame = 0;
    let x = 24;
    let y = window.innerHeight - 90;
    let pointerX = 0;
    let pointerY = 0;
    let current: Section = "intro";

    const tick = () => {
      frame = requestAnimationFrame(tick);
      let next: Section = "intro";
      for (const id of sections) {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top < window.innerHeight * .55) next = id;
      }
      if (next !== current) {
        current = next;
        setSection(next);
      }
      // Perch under the section label while it is on screen; otherwise wait in the corner.
      let targetX = 20;
      let targetY = window.innerHeight - 84;
      const label = wide.matches ? document.querySelector(`#${current} .section-heading header > p:first-child`) : null;
      if (label) {
        const rect = label.getBoundingClientRect();
        if (rect.bottom > 90 && rect.bottom < window.innerHeight - 140) {
          targetX = rect.left + 4;
          targetY = rect.bottom + 18;
        }
      }
      targetX += pointerX * 10;
      targetY += pointerY * 10;
      const stiffness = reduced ? 1 : .09;
      const stepX = (targetX - x) * stiffness;
      x += stepX;
      y += (targetY - y) * stiffness;
      element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      element.style.setProperty("--lean", `${reduced ? 0 : Math.max(-24, Math.min(24, stepX * 1.6))}deg`);
    };
    const move = (event: PointerEvent) => {
      pointerX = event.clientX / window.innerWidth - .5;
      pointerY = event.clientY / window.innerHeight - .5;
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  useEffect(() => {
    const line = text[section];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let length = 0;
    const timer = window.setInterval(() => {
      length = reduced ? line.length : length + 1;
      setTyped(line.slice(0, length));
      if (length >= line.length) window.clearInterval(timer);
    }, 28);
    return () => window.clearInterval(timer);
  }, [section, text]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  return (
    <>
      <button ref={agent} type="button" className="agent focus-ring" onClick={() => setOpen(true)} aria-label={`${text.open} (⌘K)`} aria-haspopup="dialog">
        <svg viewBox="0 0 24 28" aria-hidden="true"><path d="M2 2 22 17l-9 1-5 8Z" /></svg>
        <span key={section} className="agent-bubble" aria-hidden="true">{typed}<i /></span>
      </button>
      <CommandPalette open={open} onOpenChange={setOpen} />
    </>
  );
}
