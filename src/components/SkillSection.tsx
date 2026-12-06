import type { FC } from "react";

import { useTranslation } from "../i18n";
import CertOrbit from "./CertOrbit";
import StarChart from "./StarChart";

const SkillSection: FC = () => {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="skills-title" className="px-4 sm:px-8 lg:px-10">
      <h2
        id="skills-title"
        className="font-display text-[clamp(2rem,4.5vw,3rem)] leading-none tracking-[-0.01em] text-face"
      >
        {t.home.stackTitle}
      </h2>

      <StarChart />

      <CertOrbit />
    </section>
  );
};

export default SkillSection;
