export const siteConfig = {
  name: "Wilker Quirino",
  url: "https://uiukis.vercel.app",
  email: "wilker.quirino99@gmail.com",
  phone: "+55 85 99428-6518",
  linkedin: "https://linkedin.com/in/wilkerquirino",
  github: "https://github.com/uiukis",
  cvPath: "/Wilker-Quirino-CV.pdf",
  isInDevelopment: false,
} as const;

export const navHrefs = [
  { key: "systems" as const, href: "#systems" },
  { key: "experience" as const, href: "#experience" },
  { key: "capabilities" as const, href: "#capabilities" },
  { key: "contact" as const, href: "#contact" },
] as const;

export const capabilityIcons = ["brain", "layers", "network", "plug"] as const;

export const projectIds = ["nook", "easycards", "atol", "turno", "mutua", "vidi", "cerus"] as const;

export type ProjectId = (typeof projectIds)[number];

export const projectGroups = [
  { key: "personal" as const, projectIds: ["nook", "easycards", "atol", "turno"] as const },
  { key: "client" as const, projectIds: ["cerus", "mutua", "vidi"] as const },
] as const;

export const projectStacks: Record<ProjectId, readonly string[]> = {
  nook: ["SwiftUI", "macOS", "Windows", "AI agents"],
  easycards: ["Next.js", "TypeScript", "Supabase", "PWA"],
  atol: ["Swift", "SpriteKit", "Node.js", "MCP"],
  turno: ["Node.js", "WebSocket", "WebRTC", "Cloudflare"],
  mutua: ["NestJS", "Kafka", "Prisma", "Docuscan AI", "Next.js"],
  vidi: ["NestJS 11", "BullMQ", "Prisma", "PostgreSQL", "PM2"],
  cerus: ["NestJS 10", "Angular 19", "RabbitMQ", "PostgreSQL", "S3", "PM2"],
};

export const projectLinks: Partial<Record<ProjectId, string>> = {
  nook: "https://nook-notch-beta.vercel.app/",
  easycards: "https://easycardstcg.com.br",
  atol: "https://atol-site.vercel.app",
  turno: "https://app.meuturno.workers.dev",
};

export const projectImages: Partial<Record<ProjectId, { src: string; alt: string }>> = {
  nook: { src: "/projects/nook.webp", alt: "Nook" },
  easycards: { src: "/projects/easy-cards-site.webp", alt: "Easy Cards" },
  atol: { src: "/projects/atol.webp", alt: "Atol" },
  turno: { src: "/projects/turno.webp", alt: "Turno" },
};
