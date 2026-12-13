import type { ReactNode } from "react";
import { BiLogoTypescript } from "react-icons/bi";
import { FaGolang } from "react-icons/fa6";
import { SiAstro, SiLua } from "react-icons/si";
import { SiZig } from "react-icons/si";

import type { LocalizedText } from "../../i18n";

export interface ProjectGroup {
  name: string;
  slug: string;
  icon: ReactNode;
  projects: Project[];
}

export interface Project {
  name: string;
  description: LocalizedText;
  githuburl: string;
  kind: "CLI Tool" | "Web App" | "Environment" | "Portfolio" | "Team Project";
  status?: "active" | "maintained" | "paused" | "archived" | "prototype";
  tags: string[];
  demo?: "ghatop" | "gitviz";
}

export const projectGroups: ProjectGroup[] = [
  {
    name: "Go",
    slug: "go",
    icon: <FaGolang size={30} />,
    projects: [
      {
        name: "ghatop",
        demo: "ghatop",
        description: {
          ja: "GitHub Actions の失敗ログと PR の差分をターミナルで追える TUI",
          en: "Inspect failed GitHub Actions jobs and review pull request diffs in your terminal.",
        },
        githuburl: "https://github.com/anton-fuji/ghatop",
        kind: "CLI Tool",
        status: "active",
        tags: ["Go", "GitHub Actions", "TUI"],
      },
      {
        name: "Tech Feed",
        description: {
          ja: "QiitaやZennの記事をGitHubのREADMEに自動埋め込みするGo製ツール",
          en: "A Go CLI that automatically embeds Qiita and Zenn articles into a GitHub README.",
        },
        githuburl: "https://github.com/anton-fuji/techfeed",
        kind: "CLI Tool",
        status: "active",
        tags: ["Go", "GitHub Actions", "Markdown"],
      },
      {
        name: "mini link",
        description: {
          ja: "FiberでURL Shortener を実装",
          en: "A URL shortener implemented with Fiber.",
        },
        githuburl: "https://github.com/anton-fuji/minilink",
        kind: "Web App",
        status: "paused",
        tags: ["Go", "Fiber", "URL Shortener"],
      },
      {
        name: "gitviz",
        demo: "gitviz",
        description: {
          ja: "Gitのコミット履歴をContributionグラフのようにターミナルで視覚化するCLIツール",
          en: "A CLI that visualizes Git commit history in the terminal like a contribution graph.",
        },
        githuburl: "https://github.com/anton-fuji/gitviz",
        kind: "CLI Tool",
        status: "active",
        tags: ["Go", "Git", "Terminal UI"],
      },
      {
        name: "dibo",
        description: {
          ja: ".dockerignoreファイルのテンプレートを生成するCLIツール",
          en: "A CLI that generates .dockerignore templates.",
        },
        githuburl: "https://github.com/anton-fuji/dibo",
        kind: "CLI Tool",
        status: "active",
        tags: ["Go", "Docker", "Generator"],
      },
    ],
  },
  {
    name: "Lua",
    slug: "lua",
    icon: <SiLua size={30} />,
    projects: [
      {
        name: "dotfiles",
        description: {
          ja: "Neovim + WezTerm 環境構築",
          en: "Neovim and WezTerm environment setup.",
        },
        githuburl: "https://github.com/anton-fuji/dotfiles",
        kind: "Environment",
        status: "active",
        tags: ["Lua", "Neovim", "WezTerm"],
      },
    ],
  },
  {
    name: "Zig",
    slug: "zig",
    icon: <SiZig size={30} />,
    projects: [
      {
        name: "ztree",
        description: {
          ja: "Zig ディレクトリツリーCLI",
          en: "A directory tree CLI written in Zig.",
        },
        githuburl: "https://github.com/anton-fuji/ztree",
        kind: "CLI Tool",
        status: "prototype",
        tags: ["Zig", "File System", "CLI"],
      },
    ],
  },
  {
    name: "TypeScript",
    slug: "typescript",
    icon: <BiLogoTypescript size={30} />,
    projects: [
      {
        name: "Portfolio",
        description: {
          ja: "個人のポートフォリオサイト",
          en: "My personal portfolio site.",
        },
        githuburl: "https://github.com/anton-fuji/portfolio",
        kind: "Portfolio",
        status: "active",
        tags: ["React", "Vike", "Tailwind CSS"],
      },
    ],
  },
  {
    name: "Astro",
    slug: "astro",
    icon: <SiAstro size={30} />,
    projects: [
      {
        name: "fuji.blog",
        description: {
          ja: "Astro で作った個人ブログ",
          en: "My personal blog built with Astro.",
        },
        githuburl: "https://github.com/anton-fuji/fuji.blog",
        kind: "Web App",
        status: "active",
        tags: ["Astro", "TypeScript", "Blog"],
      },
    ],
  },
];

export default projectGroups;
