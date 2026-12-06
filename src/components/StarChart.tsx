import { type FC, useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import { FaAws } from "react-icons/fa6";
import { RiOpenaiFill } from "react-icons/ri";
import {
  SiClaude,
  SiDocker,
  SiGithubactions,
  SiGo,
  SiGooglecloud,
  SiLinux,
  SiNeovim,
  SiNixos,
  SiPostgresql,
  SiReact,
  SiRust,
  SiTailwindcss,
  SiTerraform,
  SiTurso,
  SiTypescript,
  SiVite,
} from "react-icons/si";

import { SKILL_LAYERS } from "../mydata/data";
import type { TechName } from "../types";

const techIcons = {
  Go: SiGo,
  Rust: SiRust,
  Nix: SiNixos,
  Linux: SiLinux,
  Neovim: SiNeovim,
  "Claude Code": SiClaude,
  Codex: RiOpenaiFill,
  PostgreSQL: SiPostgresql,
  GCP: SiGooglecloud,
  AWS: FaAws,
  Turso: SiTurso,
  Terraform: SiTerraform,
  Docker: SiDocker,
  "GitHub Actions": SiGithubactions,
  React: SiReact,
  TypeScript: SiTypescript,
  "Tailwind CSS": SiTailwindcss,
  Vite: SiVite,
} satisfies Record<TechName, IconType>;

// 星図の座標系。SSR とクライアントで同じ配置になるよう、乱数はカテゴリ名から決定的に作る。
const VIEW_W = 1000;
const VIEW_H = 500;
const CLUSTER_RADIUS = 80;
// 星座ごとのホバー領域。ラベルとカテゴリ名が収まる余白
const BOX_PAD_X = 40;
const BOX_PAD_Y = 50;
const CLUSTER_CENTERS = [
  [180, 150],
  [500, 140],
  [810, 160],
  [290, 360],
  [700, 365],
] as const;

type Star = { tech: TechName; x: number; y: number };

const hash = (value: string) => {
  let h = 2166136261;
  for (const char of value) {
    h ^= char.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// mulberry32
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const layoutStars = (
  key: string,
  skills: readonly TechName[],
  cx: number,
  cy: number,
  r: number,
): Star[] => {
  const rand = seeded(hash(key));
  const base = rand() * Math.PI * 2;
  return skills.map((tech, i) => {
    const angle = base + (i / skills.length) * Math.PI * 2 + (rand() - 0.5) * 0.5;
    const distance = r * (0.55 + 0.45 * rand());
    return { tech, x: cx + Math.cos(angle) * distance, y: cy + Math.sin(angle) * distance * 0.8 };
  });
};

const toPath = (stars: Star[]) =>
  stars.map(({ x, y }, i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

const average = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length;

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

const backgroundRand = seeded(hash("fuji.site/sky"));
// 星座の外側まで散らし、端はマスクで背景に溶かす
const SKY_PAD = { x: 160, y: 90 };
const SKY_BOX = `${-SKY_PAD.x} ${-SKY_PAD.y} ${VIEW_W + SKY_PAD.x * 2} ${VIEW_H + SKY_PAD.y * 2}`;
const BACKGROUND_STARS = Array.from({ length: 220 }, () => ({
  x: -SKY_PAD.x + backgroundRand() * (VIEW_W + SKY_PAD.x * 2),
  y: -SKY_PAD.y + backgroundRand() * (VIEW_H + SKY_PAD.y * 2),
  r: 0.5 + backgroundRand() * 1.1,
  o: 0.12 + backgroundRand() * 0.4,
}));

const CONSTELLATIONS = SKILL_LAYERS.map((layer, i) => {
  const [cx, cy] = CLUSTER_CENTERS[i % CLUSTER_CENTERS.length];
  return {
    name: layer.name,
    index: i,
    cx,
    cy,
    stars: layoutStars(layer.name, layer.skills, cx, cy, CLUSTER_RADIUS),
    mini: layoutStars(layer.name, layer.skills, 60, 40, 30),
  };
});

const code = (index: number) => `C-${String(index + 1).padStart(2, "0")}`;

const StarChart: FC = () => {
  const chartRef = useRef<HTMLDivElement>(null);
  const skyRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = chartRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // カーソルを望遠鏡のレンズにする: 周囲の背景の星だけ明るく見せる
  useEffect(() => {
    const chart = chartRef.current;
    const sky = skyRef.current;
    if (!chart || !sky) return;
    const move = (event: PointerEvent) => {
      const rect = sky.getBoundingClientRect();
      sky.style.setProperty("--lens-x", `${event.clientX - rect.left}px`);
      sky.style.setProperty("--lens-y", `${event.clientY - rect.top}px`);
      sky.dataset.lens = "on";
    };
    const leave = () => delete sky.dataset.lens;
    chart.addEventListener("pointermove", move);
    chart.addEventListener("pointerleave", leave);
    return () => {
      chart.removeEventListener("pointermove", move);
      chart.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <>
      {/* lg 以上: 1 枚の星図 */}
      <div
        ref={chartRef}
        className="star-chart -mt-6 hidden lg:block"
        data-visible={visible || undefined}
      >
        <div className="relative" style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}>
          <div
            ref={skyRef}
            className="star-chart__sky"
            style={{
              inset: `${-(SKY_PAD.y / VIEW_H) * 100}% ${-(SKY_PAD.x / VIEW_W) * 100}%`,
            }}
            aria-hidden="true"
          >
            <svg viewBox={SKY_BOX} className="h-full w-full">
              {BACKGROUND_STARS.map((star, i) => (
                <circle
                  key={i}
                  cx={star.x}
                  cy={star.y}
                  r={star.r}
                  fill="#f3f0eb"
                  opacity={star.o}
                />
              ))}
            </svg>
          </div>

          {CONSTELLATIONS.map((c) => {
            const box = {
              x: c.cx - CLUSTER_RADIUS - BOX_PAD_X,
              y: c.cy - CLUSTER_RADIUS - BOX_PAD_Y,
              w: (CLUSTER_RADIUS + BOX_PAD_X) * 2,
              h: (CLUSTER_RADIUS + BOX_PAD_Y) * 2,
            };
            return (
              <section
                key={c.name}
                aria-label={c.name}
                className="star-chart__cluster"
                style={{
                  left: pct(box.x, VIEW_W),
                  top: pct(box.y, VIEW_H),
                  width: pct(box.w, VIEW_W),
                  height: pct(box.h, VIEW_H),
                }}
              >
                <svg
                  viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
                  className="absolute inset-0 h-full w-full overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d={toPath(c.stars)}
                    pathLength={1}
                    className="star-chart__line"
                    style={{ transitionDelay: `${0.2 + c.index * 0.18}s` }}
                  />
                  {c.stars.map((star, i) => (
                    <g key={star.tech}>
                      <circle cx={star.x} cy={star.y} r={9} className="star-chart__halo" />
                      <circle
                        cx={star.x}
                        cy={star.y}
                        r={2.6}
                        className="star-chart__star"
                        style={{ animationDelay: `${(hash(star.tech) % 40) / 10 + i * 0.3}s` }}
                      />
                    </g>
                  ))}
                </svg>
                <p
                  className="star-chart__name"
                  style={{
                    left: pct(average(c.stars.map((star) => star.x)) - box.x, box.w),
                    top: pct(Math.min(...c.stars.map((star) => star.y)) - box.y - 34, box.h),
                  }}
                >
                  <span>{code(c.index)}</span>
                  {c.name}
                </p>
                <ul>
                  {c.stars.map((star) => {
                    const Icon = techIcons[star.tech];
                    return (
                      <li
                        key={star.tech}
                        className="star-chart__label"
                        data-side={star.x >= c.cx ? "right" : "left"}
                        style={{
                          left: pct(star.x - box.x, box.w),
                          top: pct(star.y - box.y, box.h),
                        }}
                      >
                        <Icon aria-hidden="true" />
                        {star.tech}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>

      {/* lg 未満: カテゴリごとの小さな星座とリスト */}
      <dl className="mt-10 grid gap-3 lg:hidden">
        {CONSTELLATIONS.map((c) => (
          <div key={c.name} className="star-chart-row">
            <svg viewBox="0 0 120 80" className="star-chart-row__sky" aria-hidden="true">
              <path d={toPath(c.mini)} className="star-chart-row__line" />
              {c.mini.map((star) => (
                <circle key={star.tech} cx={star.x} cy={star.y} r={1.8} fill="#f3f0eb" />
              ))}
            </svg>
            <div className="min-w-0">
              <dt className="star-chart__name">
                <span>{code(c.index)}</span>
                {c.name}
              </dt>
              <dd>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
                  {c.stars.map(({ tech }) => {
                    const Icon = techIcons[tech];
                    return (
                      <li key={tech} className="inline-flex items-center gap-1.5 text-sm text-face">
                        <Icon className="h-3.5 w-3.5 text-face/55" aria-hidden="true" />
                        {tech}
                      </li>
                    );
                  })}
                </ul>
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </>
  );
};

export default StarChart;
