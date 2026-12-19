"use client";

import { useState } from "react";
import { useI18n } from "@/providers/i18n-provider";
import { projectLinks, siteConfig } from "@/lib/site-config";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const copy = {
  pt: {
    title: "Pergunte ao agente", hint: "Digite um comando e aperte Enter", placeholder: "projetos, contato, cv...", empty: "Não achei esse comando.",
    projects: "Ver os projetos", experience: "Ver a trajetória", capabilities: "Ver as especialidades", contact: "Ir para o contato",
    nook: "Abrir o Nook", easy: "Abrir o Easy Cards", mail: "Mandar um e-mail", cv: "Baixar o CV", github: "Abrir o GitHub", language: "Switch to English", intro: "Rever a abertura",
  },
  en: {
    title: "Ask the agent", hint: "Type a command and press Enter", placeholder: "projects, contact, resume...", empty: "No command matches.",
    projects: "See the projects", experience: "See the experience", capabilities: "See the capabilities", contact: "Go to contact",
    nook: "Open Nook", easy: "Open Easy Cards", mail: "Send an email", cv: "Download resume", github: "Open GitHub", language: "Mudar para português", intro: "Replay the intro",
  },
};

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { locale, setLocale } = useI18n();
  const text = copy[locale === "en" ? "en" : "pt"];
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const go = (id: string) => () => {
    // Wait for the dialog to release the scroll lock.
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 250);
  };
  const visit = (href: string) => () => { window.open(href, "_blank", "noopener,noreferrer"); };

  const commands = [
    { label: text.projects, words: "projetos projects nook easy atol turno folga navegio", run: go("systems") },
    { label: text.experience, words: "trajetoria experiencia experience career", run: go("experience") },
    { label: text.capabilities, words: "especialidades capabilities skills", run: go("capabilities") },
    { label: text.contact, words: "contato contact", run: go("contact") },
    { label: text.nook, words: "nook notch", run: visit(projectLinks.nook!) },
    { label: text.easy, words: "easy cards pokemon", run: visit(projectLinks.easycards!) },
    { label: text.mail, words: "email mail contratar hire", run: () => { window.location.href = `mailto:${siteConfig.email}`; } },
    { label: text.cv, words: "cv curriculo resume", run: () => { const link = document.createElement("a"); link.href = siteConfig.cvPath; link.download = ""; link.click(); } },
    { label: text.github, words: "github codigo code", run: visit(siteConfig.github) },
    { label: text.language, words: "idioma language english portugues", run: () => setLocale(locale === "pt" ? "en" : "pt") },
    { label: text.intro, words: "intro abertura replay", run: () => { window.setTimeout(() => { window.scrollTo({ top: 0, behavior: "instant" }); window.dispatchEvent(new Event("portfolio-replay-intro")); }, 250); } },
  ];

  const plain = (value: string) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  const found = commands.filter((command) => plain(`${command.label} ${command.words}`).includes(plain(query.trim())));
  const active = Math.min(cursor, Math.max(0, found.length - 1));

  const run = (index: number) => {
    const command = found[index];
    if (!command) return;
    onOpenChange(false);
    setQuery("");
    setCursor(0);
    command.run();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <DialogContent className="palette">
          <DialogTitle>{text.title}</DialogTitle>
          <DialogDescription>{text.hint}</DialogDescription>
          <input
            className="palette-input focus-ring"
            autoFocus
            value={query}
            placeholder={text.placeholder}
            aria-label={text.title}
            aria-controls="palette-list"
            aria-activedescendant={found.length ? `command-${active}` : undefined}
            onChange={(event) => { setQuery(event.target.value); setCursor(0); }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const step = event.key === "ArrowDown" ? 1 : -1;
                setCursor((active + step + found.length) % Math.max(1, found.length));
              }
              if (event.key === "Enter") { event.preventDefault(); run(active); }
            }}
          />
          <ul id="palette-list" className="palette-list" role="listbox">
            {found.map((command, index) => (
              <li key={command.label} id={`command-${index}`} role="option" aria-selected={index === active}>
                <button type="button" tabIndex={-1} onPointerMove={() => setCursor(index)} onClick={() => run(index)}>{command.label}</button>
              </li>
            ))}
          </ul>
          {!found.length && <p className="text-sm text-muted-foreground">{text.empty}</p>}
        </DialogContent>
      ) : null}
    </Dialog>
  );
}
