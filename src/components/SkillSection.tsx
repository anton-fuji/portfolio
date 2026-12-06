import type { FC } from "react";

import { useTranslation } from "../i18n";
import { CERTIFICATIONS } from "../mydata/certifications";
import StarChart from "./StarChart";

const googleCloudBadges = CERTIFICATIONS.filter(
  (cert) => cert.organization === "Google Cloud" && cert.imageUrl,
);

const SkillSection: FC = () => {
  const { t, text } = useTranslation();

  return (
    <section aria-labelledby="skills-title" className="px-4 sm:px-8 lg:px-10">
      <h2
        id="skills-title"
        className="font-display text-[clamp(2rem,4.5vw,3rem)] leading-none tracking-[-0.01em] text-face"
      >
        {t.home.stackTitle}
      </h2>

      <StarChart />

      <a
        href="/certifications"
        aria-label={t.home.certsTitle}
        className="group mt-10 flex w-fit rounded-[2rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush focus-visible:ring-offset-4 focus-visible:ring-offset-ink"
      >
        <span className="flex items-center gap-5">
          <span className="flex -space-x-3">
            {googleCloudBadges.map((cert) => (
              <img
                key={cert.date}
                src={cert.imageUrl}
                alt={text(cert.name)}
                width={56}
                height={56}
                loading="lazy"
                decoding="async"
                className="h-12 w-12 rounded-full bg-ink object-contain ring-4 ring-ink sm:h-14 sm:w-14"
              />
            ))}
          </span>
          <span className="text-base font-semibold tracking-[-0.01em] text-face transition-colors group-hover:text-blush">
            {t.home.certsTitle}
          </span>
        </span>
      </a>
    </section>
  );
};

export default SkillSection;
