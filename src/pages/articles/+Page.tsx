import { useState } from "react";
import { useData } from "vike-react/useData";

import ArchiveHeading from "../../components/ArchiveHeading";
import ArchiveSearch, { matchesQuery } from "../../components/ArchiveSearch";
import BackgroundGlobe from "../../components/BackgroundGlobe";
import { useTranslation } from "../../i18n";
import type { Data } from "./+data";
import { PLATFORM_THEMES } from "./articleTheme";

export { Page };

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

function Page() {
  const articles = useData<Data>();
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const matches = articles.filter((article) =>
    matchesQuery(query, article.title, article.platform),
  );

  return (
    <>
      <BackgroundGlobe />
      <div className="mx-auto w-full max-w-6xl px-4 py-16 font-geist sm:px-8 lg:px-10 lg:py-24">
        <ArchiveHeading page="articles" title={t.nav.articles} />
        <ArchiveSearch
          label={t.archive.articles}
          query={query}
          onChange={setQuery}
          count={matches.length}
          total={articles.length}
        />
        {!matches.length && (
          <p role="status" className="mt-8 text-face/70">
            {t.archive.empty}
          </p>
        )}

        <div className="mt-10 flex flex-col gap-16 lg:mt-14 lg:gap-20">
          {PLATFORM_THEMES.map(({ key, Icon }) => {
            const items = matches.filter((article) => article.platform === key);
            if (!items.length) return null;

            return (
              <section key={key} aria-labelledby={`articles-${key}`}>
                <div>
                  <h2
                    id={`articles-${key}`}
                    className="inline-flex items-center gap-3 font-display text-2xl tracking-[-0.01em] text-face"
                  >
                    <Icon className="h-6 w-6 text-face/70 [&_path]:fill-current" />
                    {key}
                  </h2>
                </div>

                <ul className="pop-list mt-6 border-t border-face/12">
                  {items.map((article) => (
                    <li key={article.url} className="pop-row border-b border-face/12">
                      <a
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-6 py-5 ${focusRing}`}
                      >
                        <span className="pop-row__title text-base leading-relaxed sm:text-lg">
                          {article.title}
                        </span>
                        {article.publishedAt && (
                          <time
                            className="hidden shrink-0 font-mono text-xs text-face/60 sm:block"
                            dateTime={article.publishedAt}
                          >
                            {article.publishedAt.slice(0, 10)}
                          </time>
                        )}
                        <span className="pop-row__arrow" aria-hidden="true">
                          ↗
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
