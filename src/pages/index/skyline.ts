import type { CalendarWeek } from "../projects/contributions/activity";

// 同じ週は描き直しても同じ屋上・窓配置にする。
function noise(seed: number) {
  const n = Math.sin(seed * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

const light = ["#302c36", "#7d6460", "#d18361", "#ffbc81", "#ffebbb"];
const night = "#101018";

export function drawOsaka(canvas: HTMLCanvasElement, weeks: CalendarWeek[], ascii: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  if (ascii) {
    drawTerminalCity(canvas, ctx, weeks);
    return;
  }
  const width = Math.max(270, Math.round(canvas.clientWidth / 1.8));
  const height = 120;
  canvas.width = width;
  canvas.height = height;
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const sky = ctx.createLinearGradient(0, 0, 0, 99);
  sky.addColorStop(0, "#0a0a0a");
  sky.addColorStop(0.42, "#1e1b26");
  sky.addColorStop(0.78, "#64404a");
  sky.addColorStop(1, "#eb9166");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < width / 4; i++) {
    box(noise(i) * width, noise(i + 17) * 68, 1, 1, i % 7 ? "#87757766" : "#fde2bd");
  }
  // 遠景のビル群
  for (let i = 0; i < width / 7; i++) {
    const x = i * 7;
    const y = 43 + noise(i + 2) * 40;
    box(x, y, 6, 100 - y, "#282332");
    box(x + 2, y - 2, 3, 2, "#282332");
    for (let j = 0; j < 8; j++)
      if (noise(i * 47 + j) > 0.55) box(x + 1, y + 3 + j * 4, 4, 1, "#55404b");
  }

  // 梅田スカイビルと通天閣
  const u = Math.round(width * 0.18);
  for (const x of [u - 15, u + 5]) {
    box(x, 29, 11, 70, "#24212d");
    for (let j = 0; j < 18; j++) box(x + 2, 31 + j * 3, 7, 1, j % 3 ? "#66505b" : "#ac7867");
  }
  box(u - 17, 24, 35, 6, "#342933");
  box(u - 16, 25, 33, 1, "#ffc298");
  box(u - 12, 22, 25, 2, "#604855");
  for (let i = 0; i < 10; i++) box(u - 5 + i, 39 - i, 2, 2, "#a77e76");
  const tower = Math.round(width * 0.84);
  box(tower, 5, 1, 38, "#e4ae93");
  box(tower - 1, 4, 3, 2, "#ff825d");
  for (let y = 17; y < 79; y++) {
    const w = y < 26 ? 3 : y < 38 ? 7 : y < 59 ? 4 : 4 + Math.floor((y - 59) * 0.52);
    box(tower - w, y, 2 * w + 1, 1, "#3d2f38");
    box(tower - w, y, 1, 1, "#fdb67b");
    box(tower + w, y, 1, 1, "#e68866");
    if (y % 5 === 0) box(tower - w, y, w * 2 + 1, 1, "#d28460");
  }
  for (const y of [26, 32, 37]) {
    box(tower - 9, y, 19, 2, "#ffbc82");
    box(tower - 7, y + 2, 15, 1, "#a15242");
  }
  box(tower - 1, 43, 3, 15, "#ffdf98");

  // 1棟 = 日曜始まりの1週間。左から右へ、各棟では上から下へ読む。
  const count = weeks.length || 53;
  const cell = width / count;
  const totals = weeks.map((week) => week.reduce((n, d) => n + d.count, 0));
  const peak = Math.max(1, ...totals);
  for (let i = 0; i < count; i++) {
    const x = Math.round(i * cell);
    const w = Math.round((i + 1) * cell) - x - 1;
    const h = weeks.length
      ? 24 + Math.round(42 * Math.sqrt(totals[i] / peak))
      : 26 + Math.round(noise(i + 13) * 26);
    const y = 99 - h;
    box(x, y, w, h, night);
    box(x, y, w, 1, "#54414b");
    box(x + 1, y - 2, Math.floor(w * 0.45), 2, night);
    if (i % 4 === 1) {
      box(x + 2, y - 7, 1, 7, night);
      box(x + 2, y - 8, 1, 1, "#ff8765");
    }
    const cols = Math.max(1, Math.floor((w - 1) / 3));
    for (let d = 0; d < 7; d++) {
      const level = weeks[i]?.[d].level ?? 0;
      const top = y + 3 + (d * (h - 5)) / 7;
      for (let col = 0; col < cols; col++) {
        const lit = col === 0 || noise(i * 74 + d * 3 + col) > 0.32;
        box(
          x + 1 + col * 3,
          top,
          2,
          Math.max(1, Math.floor((h - 5) / 7) - 2),
          light[lit ? level : 0],
        );
      }
    }
  }
  // 高架橋と川の反射
  box(0, 97, width, 23, "#0a0a0a");
  box(0, 97, width, 1, "#9a7468");
  box(0, 100, width, 1, "#483843");
  for (let i = 0; i < width; i += 31) {
    box(i, 101, 6, 6, "#251f28");
    box(i - 2, 101, 10, 2, "#251f28");
    box(i + 8, 88, 1, 9, night);
    box(i + 8, 88, 3, 1, "#ffd5a0");
  }
  for (let i = 0; i < width; i++) {
    const x = noise(i + 236) * width;
    const level = weeks[Math.floor(x / cell)]?.[i % 7].level ?? 0;
    ctx.globalAlpha = noise(i + 5) * 0.36;
    box(x, 105 + noise(i) * 13, 1 + noise(i + 3) * 7, 1, light[level]);
  }
  ctx.globalAlpha = 1;
}

// 文字版でも同じ週・曜日に対応するよう、窓の代わりに活動レベルを印字。
function drawTerminalCity(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  weeks: CalendarWeek[],
) {
  const count = weeks.length || 53;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * 2;
  canvas.height = h * 2;
  ctx.scale(2, 2);
  const cell = w / count;
  const step = h / 17;
  ctx.font = `bold ${Math.min(step, cell * 1.5)}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5) * cell;
    const week = weeks[i];
    const height = week ? week.reduce((sum, d) => sum + d.level, 0) : 0;
    const roof = 6 - Math.round(height / 5);
    ctx.fillStyle = "#ab9288";
    ctx.fillText(i % 6 === 2 ? "†" : "_", x, (roof - 0.55) * step);
    for (let row = 0; row < 7; row++) {
      const level = week?.[row].level ?? 0;
      ctx.fillStyle = level ? light[level] : "#514852";
      const glyph = ".:-+#"[level];
      ctx.fillText(cell > 20 ? `|${glyph}|` : glyph, x, (roof + row + 0.5) * step);
    }
    ctx.fillStyle = "#6b5757";
    for (let row = roof + 7; row < 14; row++) ctx.fillText("|", x, (row + 0.5) * step);
    ctx.fillText("=", x, 14.3 * step);
    ctx.fillText("~", x, (15.5 + noise(i)) * step);
    if (i % 3 === 1) ctx.fillText("*", x, noise(i) * step * 2);
  }
}
