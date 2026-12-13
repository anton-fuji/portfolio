import { useEffect, useRef, useState } from "react";

import portrait from "../../assets/portrait-3d.webp";
import eyes from "../../assets/portrait-eyes.webp";
import { PERSONAL_INFO } from "../../mydata/data";

// 元の顔と目を文字セル単位で合成。
export default function TypePortrait() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext("2d");
    if (!node || !ctx) return;
    const sample = document.createElement("canvas");
    const source = sample.getContext("2d", { willReadFrequently: true });
    if (!source) return;
    const face = new Image(),
      gaze = new Image();
    face.src = portrait;
    gaze.src = eyes;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let disposed = false,
      frame = 0,
      loaded = false;
    let size = 0,
      cols = 0,
      rows = 0;
    let x = -1000,
      y = -1000;
    let cells: { x: number; y: number; tone: number; cheek: boolean; alpha: number }[] = [];
    function draw() {
      if (!ctx) return;
      frame = 0;
      ctx.clearRect(0, 0, size, size);
      const cw = size / cols;
      ctx.font = `bold ${cw * 1.55}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const density = " .:;~+*ox%#@";
      for (const cell of cells) {
        const { tone, cheek, alpha } = cell;
        const dx = cell.x - x,
          dy = cell.y - y;
        const dist = Math.hypot(dx, dy) / size;
        const spread = Math.max(0, 1 - dist * 7) ** 2;
        const char = density[Math.floor(tone * (density.length - 1))];
        ctx.fillStyle = cheek ? "#b094ff" : "#ecf3ff";
        ctx.globalAlpha = alpha * (0.1 + 0.9 * tone);
        ctx.fillText(char, cell.x + dx * spread * 2, cell.y + dy * spread * 2, cw * 1.1);
      }
      ctx.globalAlpha = 1;
    }
    function rasterize() {
      if (!node || !ctx || !source || !loaded || node.clientWidth === 0) return;
      size = node.clientWidth;
      const scale = 2;
      node.width = node.height = Math.round(size * scale);
      ctx.scale(scale, scale);
      cols = Math.round(size / (size < 410 ? 4.8 : 6.6));
      rows = Math.round(cols * 0.65);
      sample.width = cols;
      sample.height = rows;
      for (const layer of [face, gaze])
        source.drawImage(layer, -0.28 * cols, -0.23 * rows, 1.56 * cols, 1.56 * rows);
      const data = source.getImageData(0, 0, cols, rows).data;
      cells = [];
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i],
          g = data[i + 1],
          b = data[i + 2],
          a = data[i + 3];
        if (a < 30) continue;
        const cheek = r - g > 34 && r - b > 40;
        // 固定のディザで階調の境目をぼかし、ポインター移動時のちらつきを防ぐ。
        const seed = Math.sin(i * 37.71) * 43758.5453;
        const dither = (seed - Math.floor(seed) - 0.5) * 0.16;
        const tone = cheek ? 1 : Math.min(1, Math.max(0, (0.3 * r + 0.7 * g - 122) / 120 + dither));
        if (tone === 0) continue;
        cells.push({
          x: ((((i / 4) % cols) + 0.5) * size) / cols,
          y: ((Math.floor(i / 4 / cols) + 0.5) * size) / rows,
          tone,
          cheek,
          alpha: a / 255,
        });
      }
      draw();
      setReady(true);
    }
    const observer = new ResizeObserver(rasterize);
    observer.observe(node);
    Promise.all([face.decode(), gaze.decode()])
      .then(() => {
        if (disposed) return;
        loaded = true;
        rasterize();
      })
      .catch(() => {
        /* WebP が利用できない場合は標準のポートレートを表示する */
      });
    const move = (event: PointerEvent) => {
      if (!motion.matches) return;
      const box = node.getBoundingClientRect();
      x = event.clientX - box.left;
      y = event.clientY - box.top;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const leave = () => {
      x = y = -1000;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);
    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <span className="type-face intro-portrait">
      {!ready && (
        <span className="face-fallback" aria-hidden="true">
          <img src={portrait} alt="" />
          <img src={eyes} alt="" />
        </span>
      )}
      <canvas ref={canvas} aria-label={PERSONAL_INFO.name} role="img" />
    </span>
  );
}
