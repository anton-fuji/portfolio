import { useEffect, useRef } from "react";

// Natural Earth 1:110m Land の正距円筒図法マスク (public domain)
// https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/
import land from "../assets/land.png";

// 文字セルの中心を球面に逆投影。回転中は経度だけをずらす。
function project(width: number, height: number, columns: number, lines: number) {
  const cells = [];
  const tilt = 0.26;
  const latitude = 0.36;
  for (let j = 0; j < lines; j++) {
    for (let i = 0; i < columns; i++) {
      const x = ((i + 0.5) * 2) / columns - 1,
        y = 1 - ((j + 0.5) * 2) / lines;
      const d = x * x + y * y;
      if (d > 1) continue;
      const z = Math.sqrt(1 - d);
      const east = x * Math.cos(tilt) - y * Math.sin(tilt);
      const up = x * Math.sin(tilt) + y * Math.cos(tilt);
      const north = up * Math.cos(latitude) + z * Math.sin(latitude);
      const front = z * Math.cos(latitude) - up * Math.sin(latitude);
      const u = (Math.atan2(east, front) / (2 * Math.PI) + 0.5) * width;
      const v = Math.min(height - 1, Math.floor((0.5 - Math.asin(north) / Math.PI) * height));
      // 斜め上からの光を、地平線に近い文字ほど紫に寄せる。
      const sun = Math.max(0, 0.84 * y + 0.54 * x);
      const rim = sun * d ** 5;
      const shade = Math.max(0, 0.58 * z + 0.61 * y + 0.39 * x);
      cells.push({ i, j, u, v, edge: d > 0.964, shade, rim });
    }
  }
  return cells;
}

export default function AsciiEarth() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const image = new Image();
    image.src = land;
    const media = window.matchMedia(
      "(min-width:1024px) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let disposed = false;
    let timer: number | undefined;
    let rotation = 0,
      target = 0,
      offset = 0;
    let render = () => {};
    const stop = () => window.clearInterval(timer);
    const update = () => {
      stop();
      if (document.hidden) return;
      if (!media.matches) rotation = offset = target = 0;
      render();
      if (media.matches) {
        timer = window.setInterval(() => {
          rotation = (rotation + 0.00048) % 1;
          offset += (target - offset) * 0.14;
          render();
        }, 80);
      }
    };
    const move = (event: PointerEvent) => {
      if (media.matches) target = (event.clientX / window.innerWidth - 0.5) * 0.14;
    };
    const observer = new ResizeObserver(() => {
      const size = canvas.clientWidth;
      if (!size) return;
      const columns = Math.round(size / (size < 550 ? 5 : 6));
      const rows = Math.round(columns * 0.69);
      const w = image.naturalWidth,
        h = image.naturalHeight;
      const sample = document.createElement("canvas");
      sample.width = w;
      sample.height = h;
      const source = sample.getContext("2d");
      if (!source) return;
      source.drawImage(image, 0, 0);
      const data = source.getImageData(0, 0, w, h).data;
      const cells = project(w, h, columns, rows);
      const ratio = 2;
      canvas.width = canvas.height = Math.round(size * ratio);
      const cw = canvas.width / columns,
        ch = canvas.height / rows;
      // 全セルの文字組みを毎フレーム行わないよう、字形を先に描いておく。
      const glyphs = ".:+x%#@";
      const atlas = document.createElement("canvas");
      const aw = Math.ceil(cw),
        ah = Math.ceil(ch);
      atlas.width = aw * glyphs.length;
      const colors = ["#aed4ff", "#d9c4ff", "#af86ff"];
      atlas.height = ah * colors.length;
      const font = atlas.getContext("2d");
      if (!font) return;
      font.font = `bold ${aw * 1.5}px monospace`;
      font.textAlign = "center";
      font.textBaseline = "middle";
      colors.forEach((color, row) => {
        font.fillStyle = color;
        for (let k = 0; k < glyphs.length; k++)
          font.fillText(glyphs[k], aw * (k + 0.5), ah * (row + 0.5), aw);
      });
      render = () => {
        const shift = w * (1 + 126 / 360 - rotation + offset);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const cell of cells) {
          const u = Math.floor((cell.u + shift) % w);
          const solid = data[(cell.v * w + u) * 4] > 127;
          const grid = u % 40 < 2 || cell.v % 40 < 2;
          const glyph = cell.edge
            ? 2
            : solid
              ? Math.min(6, 3 + Math.floor(cell.shade * 4))
              : grid
                ? 1
                : 0;
          ctx.globalAlpha = cell.edge
            ? 0.38 + 0.62 * cell.rim
            : solid
              ? 0.31 + 0.69 * cell.shade
              : grid
                ? 0.42 + 0.48 * cell.rim
                : 0.2 + 0.78 * cell.rim;
          ctx.drawImage(
            atlas,
            glyph * aw,
            (cell.rim > 0.62 ? 2 : cell.rim > 0.2 ? 1 : 0) * ah,
            aw,
            ah,
            Math.round(cell.i * cw),
            Math.round(cell.j * ch),
            aw,
            ah,
          );
        }
      };
      update();
    });
    void image
      .decode()
      .then(() => {
        if (!disposed) observer.observe(canvas);
      })
      .catch(() => {
        /* 背景がなくても本文は表示できる */
      });
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}
