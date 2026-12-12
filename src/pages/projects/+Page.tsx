import { useState } from "react";
import { useData } from "vike-react/useData";

import ArchiveHeading from "../../components/ArchiveHeading";
import ArchiveSearch, { matchesQuery } from "../../components/ArchiveSearch";
import BackgroundGlobe from "../../components/BackgroundGlobe";
import { useTranslation } from "../../i18n";
import type { Data } from "./+data";
import GitHubContributions from "./contributions/GitHubContributions";
import ProjectRow from "./ProjectRow";
import projectGroups from "./Projects";

export { Page };

function Page() {
  const initialContributions = useData<Data>();
  const [selectedGroupSlug, setSelectedGroupSlug] = useState<string>("all");
  const { t, text } = useTranslation();
  const [query, setQuery] = useState("");
  const groups =
    selectedGroupSlug === "all"
      ? projectGroups
      : projectGroups.filter((group) => group.slug === selectedGroupSlug);
  const visibleGroups = groups
    .map((group) => ({
      ...group,
      projects: group.projects.filter((project) =>
        matchesQuery(
          query,
          group.name,
          project.name,
          project.kind,
          ...project.tags,
          text(project.description),
        ),
      ),
    }))
    .filter((group) => group.projects.length);
  const count = visibleGroups.flatMap((group) => group.projects).length;
  const selectGroup = (slug: string) => {
    setSelectedGroupSlug((currentSlug) => (currentSlug === slug ? "all" : slug));
  };

  return (
    <>
      <BackgroundGlobe />
      <div className="mx-auto w-full max-w-6xl px-4 py-16 font-geist sm:px-8 lg:px-10 lg:py-24">
        <ArchiveHeading page="projects" title={t.nav.projects} />
        <div className="mx-auto max-w-6xl space-y-14">
          <GitHubContributions initialData={initialContributions} />

          <div>
            <ArchiveSearch
              label={t.archive.projects}
              query={query}
              onChange={setQuery}
              count={count}
              total={groups.flatMap((group) => group.projects).length}
            />
            <section className="mt-5 font-mono" aria-label={t.projects.categories}>
              <ul className="project-filter">
                <li>
                  <button
                    type="button"
                    onClick={() => setSelectedGroupSlug("all")}
                    aria-pressed={selectedGroupSlug === "all"}
                    className="project-filter__button"
                  >
                    {t.projects.all}
                  </button>
                </li>
                {projectGroups.map((group) => (
                  <li key={group.name}>
                    <button
                      type="button"
                      onClick={() => selectGroup(group.slug)}
                      aria-pressed={selectedGroupSlug === group.slug}
                      className="project-filter__button"
                    >
                      {group.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-12 flex flex-col gap-16 lg:gap-20">
              {!count && (
                <p role="status" className="text-face/70">
                  {t.archive.empty}
                </p>
              )}
              {visibleGroups.map((group) => (
                <section
                  key={group.name}
                  id={group.slug}
                  aria-labelledby={`projects-${group.slug}`}
                  className="scroll-mt-24"
                >
                  <h2
                    id={`projects-${group.slug}`}
                    className="inline-flex items-center gap-3 font-display text-2xl tracking-[-0.01em] text-face"
                  >
                    <span className="project-group-icon" aria-hidden="true">
                      {group.icon}
                    </span>
                    {group.name}
                  </h2>

                  <ul className="pop-list mt-6 border-t border-face/12">
                    {group.projects.map((proj) => (
                      <ProjectRow key={proj.githuburl} project={proj} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
