import { useState } from "react";

import ArchiveHeading from "../../components/ArchiveHeading";
import BackgroundGlobe from "../../components/BackgroundGlobe";
import { useTranslation } from "../../i18n";
import { CERTIFICATIONS } from "../../mydata/certifications";

export { Page };

const englishMonthLabels = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const formatCertificationDate = (date: string, language: "ja" | "en") => {
  const match = date.match(/^(\d{4})-(\d{2})$/);
  if (!match) return date;

  const year = match[1];
  const month = Number(match[2]);
  if (month < 1 || month > 12) return date;

  if (language === "ja") {
    return `${year}年${month}月`;
  }

  return `${englishMonthLabels[month - 1]} ${year}`;
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush focus-visible:ring-offset-2 focus-visible:ring-offset-ink";

function Page() {
  const { language, t, text } = useTranslation();
  const [byYear, setByYear] = useState(true);
  const groupKey = (cert: (typeof CERTIFICATIONS)[number]) =>
    byYear ? cert.date.slice(0, 4) : cert.category;
  const categories = Array.from(new Set(CERTIFICATIONS.map(groupKey)));
  if (byYear) categories.sort().reverse();

  return (
    <>
      <BackgroundGlobe />
      <div className="mx-auto w-full max-w-6xl px-4 py-16 font-geist sm:px-8 lg:px-10 lg:py-24">
        <ArchiveHeading page="certifications" title={t.certifications.title} />
        <div className="project-filter font-mono">
          {[true, false].map((year) => (
            <button
              key={String(year)}
              type="button"
              className="project-filter__button"
              aria-pressed={year === byYear}
              onClick={() => setByYear(year)}
            >
              {year ? t.archive.year : t.archive.issuer}
            </button>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-16 lg:mt-14 lg:gap-20">
          {categories.map((category) => {
            const certs = CERTIFICATIONS.filter((cert) => groupKey(cert) === category).sort(
              (a, b) => b.date.localeCompare(a.date),
            );

            return (
              <section key={category} aria-labelledby={`certs-${category.split(" ").join("-")}`}>
                <h2
                  id={`certs-${category.split(" ").join("-")}`}
                  className="flex items-center gap-3 font-display text-2xl tracking-[-0.01em] text-face"
                >
                  <span aria-hidden="true" className="text-blush">
                    ✦
                  </span>
                  {category}
                </h2>

                <ul className="pop-list mt-6 border-t border-face/12">
                  {certs.map((cert) => {
                    const name = text(cert.name);
                    const row = (
                      <>
                        <span className="pop-row__title flex items-center gap-4 sm:gap-5">
                          {cert.imageUrl ? (
                            <img
                              src={cert.imageUrl}
                              alt=""
                              width={48}
                              height={48}
                              loading="lazy"
                              decoding="async"
                              className="h-12 w-12 shrink-0 object-contain"
                            />
                          ) : null}
                          <span className="min-w-0 text-base leading-snug sm:text-lg">
                            {name}
                            {byYear && (
                              <span className="mt-1 block font-mono text-xs text-face/60">
                                {cert.category}
                              </span>
                            )}
                          </span>
                        </span>
                        <time
                          dateTime={cert.date}
                          className="shrink-0 font-mono text-xs tabular-nums text-face/60"
                        >
                          {formatCertificationDate(cert.date, language)}
                        </time>
                      </>
                    );

                    return (
                      <li key={`${name}-${cert.date}`} className="pop-row border-b border-face/12">
                        {cert.credentialUrl ? (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center gap-4 py-4 sm:gap-5 ${focusRing}`}
                          >
                            {row}
                          </a>
                        ) : (
                          <div className="flex items-center gap-4 py-4 sm:gap-5">{row}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
