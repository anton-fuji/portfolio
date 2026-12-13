import { ArrowUpRight, MapPin, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useData } from "vike-react/useData";

import { useTranslation } from "../../i18n";
import { PERSONAL_INFO } from "../../mydata/data";
import { createCalendarWeeks } from "../projects/contributions/activity";
import { data as getActivity, type Data } from "../projects/contributions/data";
import { drawOsaka } from "./skyline";

import "./osaka.css";

function Clock() {
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Tokyo",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(formatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 10000);
    return () => window.clearInterval(id);
  }, []);
  return <span>{time} JST</span>;
}

export default function Osaka({ ascii }: { ascii: boolean }) {
  const { t } = useTranslation();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [activity, setActivity] = useState(useData<Data>());
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const year = activity?.years[0];
  const weeks = useMemo(
    () => (activity && year ? createCalendarWeeks(activity.contributions, year) : []),
    [activity, year],
  );
  const week = selected === null ? undefined : weeks[selected]?.filter((d) => d.isInYear);
  const annualTotal = useMemo(() => weeks.flat().reduce((sum, d) => sum + d.count, 0), [weeks]);
  const total = week ? week.reduce((sum, d) => sum + d.count, 0) : annualTotal;
  const dates = week ? week[0].date.slice(5) + " → " + week[week.length - 1].date.slice(5) : year;
  const summary = dates + " · " + total.toLocaleString("en-US") + " contributions";

  useEffect(() => {
    let active = true;
    void getActivity().then((result) => {
      if (active && result) setActivity(result);
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    const paint = () => drawOsaka(node, weeks, ascii);
    const observer = new ResizeObserver(paint);
    observer.observe(node);
    return () => observer.disconnect();
  }, [weeks, ascii]);
  return (
    <figure className="osaka" data-paused={paused}>
      <div className="relative">
        <canvas
          aria-hidden="true"
          ref={canvas}
          className="block h-[clamp(9rem,15vw,16rem)] w-full [image-rendering:pixelated]"
        />
        {ascii ? (
          <span
            className="osaka-train font-mono text-xs whitespace-nowrap text-blush"
            aria-hidden="true"
          >
            [::]-[::]-[::]-[::]&gt;
          </span>
        ) : (
          <svg
            className="osaka-train"
            viewBox="0 0 103 8"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            {[0, 26, 52, 78].map((x) => (
              <g key={x} transform={`translate(${x})`}>
                <path fill="#b7a39a" d="M0 1h25v6H0zM4 0h14v1H4z" />
                <path fill="#401f2b" d="M0 2h25v3H0z" />
                <path
                  fill="#ffdfa4"
                  d="M1 2h2v2H1zM5 2h4v2H5zM11 2h3v2h-3zM16 2h4v2h-4zM22 2h2v2h-2z"
                />
                <path fill="#b95948" d="M0 5h25v1H0z" />
              </g>
            ))}
          </svg>
        )}
        {weeks.length > 0 && (
          <>
            {week && selected !== null && (
              <>
                <span
                  className="osaka-highlight"
                  style={{
                    left: `${(100 * selected) / weeks.length}%`,
                    width: `${100 / weeks.length}%`,
                  }}
                />
                <span
                  aria-hidden="true"
                  className="absolute top-0 -translate-x-1/2 whitespace-nowrap rounded bg-ink/95 px-2 py-1 font-mono text-xs text-blush"
                  style={{
                    left: `clamp(8rem, ${(100 * (selected + 0.5)) / weeks.length}%, 100% - 8rem)`,
                  }}
                >
                  {summary}
                </span>
              </>
            )}
            <input
              type="range"
              aria-label={t.home.skyline}
              aria-valuetext={summary}
              min={0}
              max={weeks.length - 1}
              value={selected ?? 0}
              onFocus={() => setSelected((v) => v ?? 0)}
              onBlur={() => setSelected(null)}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse" && !e.currentTarget.matches(":focus-visible"))
                  setSelected(null);
              }}
              onPointerMove={(event) => {
                if (event.pointerType !== "mouse") return;
                const rect = event.currentTarget.getBoundingClientRect();
                setSelected(
                  Math.max(
                    0,
                    Math.min(
                      weeks.length - 1,
                      Math.floor(((event.clientX - rect.left) / rect.width) * weeks.length),
                    ),
                  ),
                );
              }}
              onChange={(event) => setSelected(event.target.valueAsNumber)}
              className="absolute inset-0 h-full w-full cursor-crosshair touch-pan-y opacity-0"
            />
          </>
        )}
      </div>
      <figcaption className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 pt-3 font-mono text-[11px] text-face/65 sm:px-8 sm:text-xs lg:px-10">
        <span className="inline-flex items-center gap-2">
          <MapPin size={13} className="text-blush" />
          {PERSONAL_INFO.location} <Clock />
          <button
            type="button"
            aria-label={paused ? t.home.play : t.home.pause}
            onClick={() => setPaused(!paused)}
            className="grid size-9 cursor-pointer place-items-center text-blush hover:text-face motion-reduce:hidden"
          >
            {paused ? <Play size={13} /> : <Pause size={13} />}
          </button>
        </span>
        <a className="inline-flex items-center gap-1 hover:text-face" href="/projects">
          {year ? `${year} · ${annualTotal.toLocaleString("en-US")} contributions` : t.nav.projects}
          <ArrowUpRight size={14} />
        </a>
        {year && <span className="w-full text-face/55 sm:text-right">{t.home.skyline}</span>}
      </figcaption>
    </figure>
  );
}
