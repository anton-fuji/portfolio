import { useEffect, useRef, useState } from "react";

import { useTranslation } from "../../i18n";
import { CONSTELLATIONS, type Constellation } from "../../mydata/constellations";
import { getSocialUrl, PERSONAL_INFO } from "../../mydata/data";
import { Portrait } from "./Avatar";

import "./intro.css";

const command = `ssh ${PERSONAL_INFO.url}`;
const seenKey = "portfolio-intro-seen";

function Stars({ group }: { group: Constellation }) {
  const points = group.stars.map(({ ra, dec }) => ({ x: -ra * 12, y: -dec }));
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const left = Math.min(...xs),
    top = Math.min(...ys);
  return (
    <svg
      viewBox={`${left - 1} ${top - 1} ${Math.max(...xs) - left + 2} ${Math.max(...ys) - top + 2}`}
    >
      {group.lines.map(([a, b]) => (
        <line
          key={a + "-" + b}
          x1={points[a].x}
          y1={points[a].y}
          x2={points[b].x}
          y2={points[b].y}
          stroke="currentColor"
          strokeOpacity=".35"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {points.map(({ x, y }, i) => (
        <circle key={i} cx={x} cy={y} r={i < 2 ? 0.26 : 0.14} fill="currentColor" />
      ))}
    </svg>
  );
}

export default function Intro() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<"pending" | "ready" | "entering" | "done">("pending");
  const { t } = useTranslation();

  useEffect(() => {
    const gate = dialog.current;
    if (!gate) return;
    if (phase === "pending") {
      const replay = new URLSearchParams(window.location.search).get("intro") === "1";
      try {
        if (
          window.scrollY ||
          window.location.hash ||
          (!replay && window.localStorage.getItem(seenKey))
        )
          return setPhase("done");
      } catch {
        if (!replay) return setPhase("done");
      }
      setPhase("ready");
    } else if (phase === "ready") {
      gate.showModal();
    } else if (phase === "entering") {
      try {
        window.localStorage.setItem(seenKey, "1");
      } catch {
        /* 閲覧制限があってもホームに進める */
      }
      const finish = () => {
        gate.close();
        setPhase("done");
        gate.closest("section")?.querySelector("h1")?.focus({ preventScroll: true });
      };
      const from = gate.querySelector(".intro-portrait");
      const to = gate.closest("section")?.querySelector(".intro-portrait");
      if (!from || !to || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
        return finish();
      const a = from.getBoundingClientRect(),
        b = to.getBoundingClientRect();
      const dx = b.left + b.width / 2 - a.left - a.width / 2;
      const dy = b.top + b.height / 2 - a.top - a.height / 2;
      // 始点と終点で曲線の接線が途切れないよう、放物線上の点を補間する。
      const lift = Math.min(52, Math.abs(dx) * 0.16);
      const drift = Math.min(14, Math.abs(dy) * 0.08);
      const frames = Array.from({ length: 17 }, (_, i) => {
        const t = i / 16;
        const arc = 4 * t * (1 - t);
        const x = dx * t + drift * arc;
        const y = dy * t - lift * arc;
        const scale = 1 + (b.width / a.width - 1) * t;
        return {
          transform: `translate3d(${x}px, ${y}px, 0) rotate(${-3 * arc}deg) scale(${scale})`,
        };
      });
      const move = from.animate(frames, {
        duration: 1120,
        easing: "cubic-bezier(.38,0,.16,1)",
        fill: "forwards",
      });
      move.onfinish = finish;
      return () => move.cancel();
    }
  }, [phase]);

  return (
    <>
      {phase !== "done" && (
        <dialog
          ref={dialog}
          className="intro-gate"
          data-phase={phase}
          aria-label={t.home.enter}
          onCancel={(event) => {
            event.preventDefault();
            setPhase("entering");
          }}
        >
          {phase !== "pending" && (
            <button
              type="button"
              aria-label={t.home.enter}
              className="intro-enter"
              onClick={() => setPhase("entering")}
            >
              <span className="intro-sky" aria-hidden="true">
                <Stars group={CONSTELLATIONS.gemini} />
                <Stars group={CONSTELLATIONS.carina} />
              </span>
              <Portrait />
              <span className="intro-caption font-mono" aria-hidden="true">
                <span className="flex items-center gap-3 text-lg sm:text-xl">
                  <span className="text-blush">~ $</span>
                  <span
                    className="inline-flex items-center"
                    style={{ width: `calc(${command.length}ch + .8em)` }}
                  >
                    <span
                      className="intro-command shrink-0"
                      style={{
                        width: `${command.length}ch`,
                        animationTimingFunction: `steps(${command.length})`,
                      }}
                    >
                      {command}
                    </span>
                    <span className="intro-cursor ml-1 h-[1.1em] w-[.55em] bg-blush" />
                  </span>
                </span>
                <span className="intro-response text-xs sm:text-sm">
                  {phase === "entering" ? (
                    <span className="text-blush">Connected.</span>
                  ) : (
                    <>
                      <span className="intro-click"># click or press enter</span>
                      <span className="intro-tap"># tap to connect</span>
                    </>
                  )}
                </span>
              </span>
            </button>
          )}
        </dialog>
      )}
      <div
        aria-hidden="true"
        className="flex items-center gap-2 font-mono text-xs text-face/75 sm:gap-3 sm:text-sm"
      >
        <span className="text-[#ffbc91]">
          {new URL(getSocialUrl("GitHub")).pathname.slice(1)}@{PERSONAL_INFO.url}
        </span>
        <span>~ $</span> whoami <span className="h-4 w-2 bg-blush" />
      </div>
    </>
  );
}
