import { ArrowUpRight, ChevronRight } from "lucide-react";
import { useState } from "react";

import dibo from "../../assets/demos/dibo.webp";
import enDemo from "../../assets/demos/ghatop-en.mp4";
import enPoster from "../../assets/demos/ghatop-en.webp";
import jaDemo from "../../assets/demos/ghatop-ja.mp4";
import jaPoster from "../../assets/demos/ghatop-ja.webp";
import { useTranslation } from "../../i18n";
import { projectGroups } from "../projects/Projects";

const demos = projectGroups.flatMap((group) => group.projects).filter((project) => project.demo);

export default function Tools() {
  const [active, setActive] = useState(demos[0]);
  const { language, t, text } = useTranslation();
  return (
    <section aria-labelledby="cli-title" id="tools" className="scroll-mt-28 px-5 sm:px-8 lg:px-10">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
        <h2
          id="cli-title"
          className="font-display text-[clamp(2rem,4.5vw,3rem)] leading-none tracking-[-0.01em] text-face"
        >
          CLI tools
        </h2>
        <a
          href="/projects"
          aria-label={`more — ${t.home.allProjects}`}
          className="inline-flex items-center gap-2 font-mono text-sm text-blush"
        >
          more
          <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="grid items-start gap-5 md:grid-cols-[1fr_1.8fr] lg:gap-12">
        <div className="flex flex-col gap-5">
          <div className="flex gap-5 border-y border-face/15 md:flex-col md:gap-0 md:divide-y md:divide-face/15">
            {demos.map((project) => (
              <button
                key={project.name}
                type="button"
                aria-pressed={active === project}
                onClick={() => setActive(project)}
                className="group flex cursor-pointer items-center gap-2 py-4 text-left font-mono text-lg text-face/60 hover:text-face focus-visible:outline-blush aria-pressed:text-face sm:text-xl"
              >
                <ChevronRight
                  size={18}
                  className="text-signal opacity-0 group-aria-pressed:opacity-100"
                />
                {project.name}
                <span className="ml-auto hidden pr-2 text-xs text-face/60 md:block">
                  {project.tags[0]}
                </span>
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <p className="text-sm leading-7 text-face/80 sm:text-base">
              {text(active.description)}
            </p>
            <a
              className="mt-4 inline-flex items-center gap-1 font-mono text-sm text-blush"
              href={active.githuburl}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub / {active.name} <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <div className="grid aspect-[1200/610] min-w-0 items-center overflow-hidden">
          {active.demo === "ghatop" ? (
            <video
              key={language}
              aria-label={text(active.description)}
              width="1200"
              height="610"
              controls
              muted
              playsInline
              preload="none"
              poster={language === "ja" ? jaPoster : enPoster}
              src={language === "ja" ? jaDemo : enDemo}
              className="block size-full border border-face/15 bg-[#0c1219]"
            />
          ) : (
            <img
              loading="lazy"
              src={dibo}
              alt={active.name}
              width="1280"
              height="698"
              className="mx-auto block w-[68%] md:w-[64%]"
            />
          )}
        </div>
      </div>
    </section>
  );
}
