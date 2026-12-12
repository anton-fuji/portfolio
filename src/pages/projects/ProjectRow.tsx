import type { FC } from "react";

import { useTranslation } from "../../i18n";
import type { Project } from "./Projects";

export type ProjectRowProps = {
  project: Project;
};

// 状態は文字にせず、名前の横の星の明るさだけで表す（style.css の .project-star）
const ProjectRow: FC<ProjectRowProps> = ({ project }) => {
  const state = project.status ?? "active";
  const { text } = useTranslation();

  return (
    <li className="pop-row border-b border-face/12">
      <a
        href={project.githuburl}
        rel="noopener noreferrer"
        target="_blank"
        className="flex items-baseline gap-6 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
      >
        <span className="pop-row__title grid gap-1 sm:grid-cols-[13rem_minmax(0,1fr)] sm:items-baseline sm:gap-8">
          <span className="inline-flex items-center gap-3 text-lg leading-snug sm:text-xl">
            <span className="project-star" data-state={state} />
            <span className="sr-only">{state}</span>
            {project.name}
          </span>
          <span className="text-sm leading-relaxed text-face/55 sm:text-base">
            {text(project.description)}
            <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-blush/80">
              {project.tags.map((tag) => (
                <span key={tag}>#{tag}</span>
              ))}
            </span>
          </span>
        </span>
        <span className="pop-row__arrow" aria-hidden="true">
          ↗
        </span>
      </a>
    </li>
  );
};

export default ProjectRow;
