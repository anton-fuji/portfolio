export type SocialLinkName = "GitHub" | "X" | "Zenn" | "Qiita" | "Note";

export interface SocialLink {
  name: SocialLinkName;
  url: string;
}

export type TechName =
  | "Go"
  | "Rust"
  | "Nix"
  | "Linux"
  | "Neovim"
  | "Claude Code"
  | "Codex"
  | "PostgreSQL"
  | "GCP"
  | "AWS"
  | "Turso"
  | "Terraform"
  | "Docker"
  | "GitHub Actions"
  | "React"
  | "TypeScript"
  | "Tailwind CSS"
  | "Vite";

export type ConstellationId = "gemini" | "carina" | "aquarius" | "lyra" | "pictor";

export interface SkillLayer {
  name: string;
  skills: TechName[];
  // Skills の星図で使う実在の星座（src/mydata/constellations.ts）
  constellation?: ConstellationId;
}
