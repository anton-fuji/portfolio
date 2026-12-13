import { useEffect, useRef } from "react";

// 奥ほど行間を詰め、同じ波を少しずつ位相を変えて重ねる。
function drawWave(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
  ctx.clearRect(0, 0, width, height);
  const rows = 24;
  const columns = Math.min(300, Math.ceil(width / 8));
  const tau = 2 * Math.PI;
  // 波の中を通る細い光の帯。両端で自然に消えるようにする。
  const sweep = ((time * 0.25 + 0.29) % 1.6) - 0.3;
  for (let row = 0; row < rows; row++) {
    const depth = row / (rows - 1);
    const phase = depth * 1.38;
    const light = sweep + 0.09 * Math.cos(Math.PI * depth);
    const tint = ctx.createLinearGradient((light - 0.16) * width, 0, (light + 0.16) * width, 0);
    tint.addColorStop(0, "#95caff");
    tint.addColorStop(0.4, "#af86ff");
    tint.addColorStop(0.5, "#e2d3ff");
    tint.addColorStop(0.6, "#af86ff");
    tint.addColorStop(1, "#95caff");
    ctx.fillStyle = tint;
    const center = 0.23 + 0.49 * (0.55 * depth + 0.45 * depth ** 1.65);
    const amplitude = 0.14 + 0.048 * depth;
    ctx.beginPath();
    for (let column = 0; column <= columns; column++) {
      const u = (column + (row % 3) / 3) / columns;
      const swell = Math.sin(tau * u * 1.12 + phase - time);
      const ripple = Math.sin(tau * u * 2.1 - phase * 0.6 + time * 0.57);
      const x = u * width;
      const y = (center - amplitude * (swell + 0.42 * ripple)) * height;
      const crest = (swell + 1) * 0.5;
      const size =
        0.8 + depth * 0.6 + crest * 0.7 + Math.max(0, 1 - Math.abs(u - light) * 9) * 0.85;
      if ((column + row * 3) % 13 === 0) {
        ctx.rect(x - 2.5, y - 0.55, 5, 1.1);
        ctx.rect(x - 0.55, y - 2.5, 1.1, 5);
      } else ctx.rect(x - size / 2, y - size / 2, size, size);
    }
    ctx.globalAlpha = 0.02 + 0.46 * Math.sin(Math.PI * depth) ** 1.1;
    ctx.fill();
  }
}

export default function AsciiWave() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = ref.current;
    const ctx = node?.getContext("2d");
    if (!node || !ctx) return;
    const motion = window.matchMedia(
      "(min-width:1024px) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let frame = 0,
      previous = 0,
      phase = 0;
    let width = 0,
      height = 0;
    let target = 0,
      offset = 0;
    const move = (event: PointerEvent) => {
      target = (event.clientX / window.innerWidth - 0.5) * 0.48;
    };
    function animate(now: number) {
      if (!ctx) return;
      const elapsed = now - previous;
      if (elapsed >= 1000 / 30 - 1) {
        phase += Math.min(elapsed, 100) * 0.00026;
        previous = now;
        offset += (target - offset) * (1 - Math.exp(-elapsed / 450));
        drawWave(ctx, width, height, phase + offset);
      }
      frame = requestAnimationFrame(animate);
    }
    const update = () => {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      width = node.clientWidth;
      height = node.clientHeight;
      const scale = Math.min(2, window.devicePixelRatio);
      node.width = Math.round(width * scale);
      node.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawWave(ctx, width, height, motion.matches ? phase + offset : 0);
      if (motion.matches) {
        previous = performance.now();
        frame = requestAnimationFrame(animate);
      }
    };
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener("pointermove", move, { passive: true });
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return <canvas ref={ref} className="ascii-wave" aria-hidden="true" />;
}
