import { useEffect, useRef, useId, useState } from "react";

import portrait from "../../assets/portrait-3d.webp";
import eyes from "../../assets/portrait-eyes.webp";
import { PERSONAL_INFO } from "../../mydata/data";
import TypePortrait from "./TypePortrait";

// アイコン（anton-fuji.png）を SVG で描き直したもの。目だけを別パーツにしてカーソルを追わせる。
const EYES = [
  { x1: 282, y1: 582, x2: 249, y2: 700 },
  { x1: 628, y1: 688, x2: 592, y2: 805 },
] as const;

const formats = ["ascii", "3d", "flat"] as const;
type Format = (typeof formats)[number];

const MAX_EYE_SHIFT = 28;

export function Portrait({ format = "intro" }: { format?: "3d" | "flat" | "intro" }) {
  const intro = format === "intro";
  const id = useId();
  const faceRef = useRef<SVGGElement>(null);
  const renderedEyes = useRef<SVGImageElement>(null);
  const eyeRefs = useRef<(SVGLineElement | null)[]>([]);

  useEffect(() => {
    const face = faceRef.current;
    if (
      !face ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !window.matchMedia("(pointer: fine)").matches
    ) {
      return;
    }

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const update = () => {
      frame = 0;
      const matrix = face.getScreenCTM();
      if (!matrix) return;
      const track = (element: SVGGraphicsElement, x: number, y: number) => {
        const { x: centerX, y: centerY } = new DOMPoint(x, y).matrixTransform(matrix);
        const dx = pointerX - centerX;
        const dy = pointerY - centerY;
        const distance = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, distance / 400) * MAX_EYE_SHIFT;
        element.style.transform = `translate(${(dx / distance) * reach}px, ${(dy / distance) * reach}px)`;
      };
      if (renderedEyes.current) {
        track(renderedEyes.current, -18, 54);
        return;
      }
      EYES.forEach((eye, index) => {
        const element = eyeRefs.current[index];
        if (element) track(element, (eye.x1 + eye.x2) / 2, (eye.y1 + eye.y2) / 2);
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(frame);
    };
  }, [format]);

  if (format === "3d") {
    return (
      <svg
        viewBox="-800 -800 1600 1600"
        role="img"
        aria-label={PERSONAL_INFO.name}
        className="intro-portrait w-full"
      >
        <g ref={faceRef} transform="translate(0 64) scale(1.1)">
          <image href={portrait} x="-800" y="-800" width="1600" height="1600" />
          <g className="orbit-eyes">
            <image
              ref={renderedEyes}
              href={eyes}
              x="-800"
              y="-800"
              width="1600"
              height="1600"
              className="transition-transform duration-300 ease-out"
              style={{ filter: "drop-shadow(0 9px 7px #431d1240)" }}
            />
          </g>
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="-800 -800 1600 1600"
      role="img"
      aria-label={PERSONAL_INFO.name}
      className="intro-portrait w-full"
    >
      <defs>
        <clipPath id={id + "-disk"}>
          <circle r="565" />
        </clipPath>
        <pattern
          id={id + "-chars"}
          width="180"
          height="120"
          patternTransform="scale(1.55)"
          patternUnits="userSpaceOnUse"
        >
          <text className="fill-face font-mono text-[33px] font-bold">
            <tspan x="0" y="27">
              #01@%+=$#
            </tspan>
            <tspan x="0" y="57">
              +@#/01#@%
            </tspan>
            <tspan x="0" y="87">
              01=%#@*01
            </tspan>
            <tspan x="0" y="117">
              @*+#$1%#=
            </tspan>
          </text>
        </pattern>
        <path id={id + "-star"} d="M0 -48 Q4 -4 38 0 Q4 4 0 48 Q-4 4 -38 0 Q-4 -4 0 -48" />
      </defs>
      {intro && (
        <g fill="none" className="stroke-blush" strokeWidth="2">
          <circle r="606" strokeDasharray="2 16" strokeWidth="13" opacity=".55" />
          <circle r="565" className="fill-ink" opacity=".8" />
          <ellipse rx="810" ry="405" transform="rotate(-26)" opacity=".6" />
        </g>
      )}
      <g clipPath={intro ? `url(#${id}-disk)` : undefined}>
        <g
          ref={faceRef}
          transform={intro ? "translate(-470 -620)" : "scale(1.14) translate(-445 -632)"}
        >
          <g className="intro-skin" fill="var(--color-face)">
            <g id={id + "-skin"}>
              {intro && (
                <>
                  {" "}
                  <path d="M150 985 C110 1060 70 1120 0 1160 L0 1254 L440 1254 C440 1180 470 1120 520 1090 Z" />
                  <path
                    className="fill-shade"
                    d="M140 980 C190 1080 260 1160 330 1180 C400 1190 460 1150 520 1090 L470 1080 Z"
                  />
                </>
              )}{" "}
              <path d="M85 515 C-35 480 -15 735 65 775 Z" />
              <path d="M820 750 C860 740 895 760 890 810 C880 880 820 950 700 970 Z" />
              <path d="M480 160 C700 160 840 300 865 520 C885 680 845 800 790 880 C700 1000 560 1090 410 1105 C280 1112 175 1045 120 960 C70 880 55 760 65 640 C75 400 230 160 480 160 Z" />
            </g>
          </g>
          <g className="intro-glyphs" fill={`url(#${id}-chars)`}>
            <use href={"#" + id + "-skin"} />
          </g>
          <g className="fill-none stroke-shade" strokeWidth="22" strokeLinecap="round">
            <path d="M38 565 C60 590 62 640 55 705" />
            <path d="M845 812 C800 820 790 870 745 915" />
          </g>
          <g className="fill-blush">
            <ellipse cx="158" cy="762" rx="50" ry="38" />
            <ellipse cx="636" cy="900" rx="50" ry="37" />
          </g>
          {EYES.map((eye, index) => (
            <line
              key={eye.x1}
              ref={(element) => {
                eyeRefs.current[index] = element;
              }}
              {...eye}
              className="stroke-ink transition-transform duration-300 ease-out"
              strokeWidth="70"
              strokeLinecap="round"
            />
          ))}
        </g>
      </g>
      {intro && (
        <>
          {" "}
          <g transform="rotate(-26)">
            <path
              d="M-810 0 A810 405 0 0 0 810 0"
              fill="none"
              className="stroke-ink"
              strokeWidth="16"
            />
            <path
              d="M-810 0 A810 405 0 0 0 810 0"
              fill="none"
              className="stroke-blush"
              strokeWidth="4"
            />
            <circle cx="630" cy="255" r="25" className="fill-blush stroke-ink" strokeWidth="6" />
          </g>
          <g className="fill-blush">
            <use href={"#" + id + "-star"} x="-494" y="-433" />
            <use href={"#" + id + "-star"} x="540" y="424" />
            <use href={"#" + id + "-star"} x="356" y="-531" />
            <circle cx="-585" cy="-280" r="8" />
            <circle cx="460" cy="510" r="9" />
            <circle cx="-320" cy="590" r="12" />
          </g>
        </>
      )}
    </svg>
  );
}

export default function Avatar() {
  const [format, setFormat] = useState<Format>("ascii");
  return (
    <div className="print" data-mode={format}>
      <button
        type="button"
        aria-label={PERSONAL_INFO.name + " / " + format}
        onClick={() => setFormat(formats[(formats.indexOf(format) + 1) % formats.length])}
      >
        {format === "ascii" ? <TypePortrait /> : <Portrait format={format} />}
      </button>
      <div className="modes">
        {formats.map((f) => (
          <button type="button" key={f} aria-pressed={format === f} onClick={() => setFormat(f)}>
            {f}
          </button>
        ))}
      </div>
    </div>
  );
}
