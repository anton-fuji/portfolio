import type { CSSProperties, FC } from "react";

import { useTranslation } from "../i18n";
import { CERTIFICATIONS } from "../mydata/certifications";

// 資格バッジを、傾いた楕円軌道を公転する衛星として並べる。動きはすべて CSS（style.css の .cert-orbit）。
const CertOrbit: FC = () => {
  const { t } = useTranslation();
  const count = CERTIFICATIONS.length;

  return (
    <a
      href="/certifications"
      aria-label={`${t.home.certsTitle} (${count})`}
      className="cert-orbit focus-visible:outline-none"
    >
      <div className="cert-orbit__stage" aria-hidden="true">
        <div className="cert-orbit__tilt">
          <div className="cert-orbit__ring">
            {CERTIFICATIONS.map((cert, i) => (
              <span
                key={`${cert.organization}-${cert.date}`}
                className="cert-orbit__sat"
                style={{ "--angle": `${(i / count) * 360}deg` } as CSSProperties}
              >
                <span className="cert-orbit__face">
                  {cert.imageUrl ? (
                    <img
                      src={cert.imageUrl}
                      alt=""
                      width={56}
                      height={56}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <span className="cert-orbit__initials">{cert.organization}</span>
                  )}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <span className="cert-orbit__core">
        <span className="cert-orbit__code">S-01 · {String(count).padStart(2, "0")} in orbit</span>
        <span className="cert-orbit__title">
          {t.home.certsTitle}
          <span className="cert-orbit__arrow" aria-hidden="true">
            →
          </span>
        </span>
      </span>
    </a>
  );
};

export default CertOrbit;
