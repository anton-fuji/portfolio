import { useEffect, useRef, useState } from "react";

import { useTranslation } from "../../i18n";
import { PERSONAL_INFO } from "../../mydata/data";

import "./intro.css";

const seenKey = "portfolio-intro-seen";

export default function Intro() {
  const prompt = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"pending" | "playing" | "done">("pending");
  const { t } = useTranslation();

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const replay = new URLSearchParams(window.location.search).get("intro") === "1";
    const finish = () => setPhase("done");
    if (phase === "pending") {
      if (
        motion.matches ||
        !window.matchMedia("(scripting: enabled)").matches ||
        window.scrollY ||
        window.location.hash
      )
        return finish();
      try {
        if (!replay && window.localStorage.getItem(seenKey)) return finish();
      } catch {
        return finish();
      }
      setPhase("playing");
      return;
    }
    const line = prompt.current;
    if (phase !== "playing" || !line) return;

    try {
      window.localStorage.setItem(seenKey, "1");
    } catch {
      // ストレージに書き込めない場合も演出は完了させる。
    }

    const rect = line.getBoundingClientRect();
    const login = line.querySelector(".intro-login");
    const x = (window.innerWidth - (login?.clientWidth ?? line.clientWidth) * 1.2) / 2 - rect.left;
    const y = window.innerHeight / 2 + 22 - rect.top;
    const move = line.animate(
      [{ transform: `translate(${x}px, ${y}px) scale(1.2)` }, { transform: "none" }],
      { delay: 1050, duration: 680, easing: "cubic-bezier(.65,0,.18,1)", fill: "backwards" },
    );
    const timer = window.setTimeout(finish, 2200);
    window.addEventListener("keydown", finish);
    window.addEventListener("scroll", finish);
    window.addEventListener("resize", finish);
    motion.addEventListener("change", finish);
    return () => {
      move.cancel();
      window.clearTimeout(timer);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("scroll", finish);
      window.removeEventListener("resize", finish);
      motion.removeEventListener("change", finish);
    };
  }, [phase]);

  return (
    <>
      {phase !== "done" && (
        <button
          type="button"
          className="intro-cover"
          data-phase={phase}
          onClick={() => setPhase("done")}
          aria-label={t.home.skip}
        >
          <span className="absolute inset-x-0 bottom-8 font-mono text-xs text-face/60">
            [ {t.home.skip} ]
          </span>
        </button>
      )}
      <div
        ref={prompt}
        aria-hidden="true"
        className="intro-prompt flex origin-left items-center gap-3 font-mono text-sm text-face/75"
      >
        {phase === "playing" && (
          <div className="intro-login absolute bottom-full left-0 mb-2 whitespace-nowrap leading-7">
            <div>
              <span className="text-blush">~ $</span> ssh {PERSONAL_INFO.url}
            </div>
            <div className="intro-connected text-face/60">Connected.</div>
          </div>
        )}
        <span className="text-blush">~ $</span>
        <span className="intro-command">whoami</span>
        <span className="h-4 w-2 bg-blush" />
      </div>
    </>
  );
}
