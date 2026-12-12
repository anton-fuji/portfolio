import type { FC } from "react";

import { useTranslation } from "../../i18n";
import { PERSONAL_INFO } from "../../mydata/data";
import Avatar from "./Avatar";
import Socials from "./Socials";

const Profile: FC = () => {
  const { text } = useTranslation();
  const [firstName, ...lastName] = PERSONAL_INFO.name.split(" ");

  return (
    <section className="grid items-center gap-6 px-5 pt-4 pb-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-8 lg:px-10 lg:pt-16 lg:pb-12">
      <Avatar />

      <div className="flex min-w-0 flex-col items-start gap-6">
        <div aria-hidden="true" className="flex items-center gap-3 font-mono text-sm text-face/75">
          <span className="text-blush">~ $</span> whoami
          <span className="h-4 w-2 bg-blush" />
        </div>
        <h1 className="font-display text-[clamp(2.5rem,14vw,6rem)] leading-[1.02] tracking-[-0.02em] text-face lg:text-[min(8vw,5.75rem)]">
          {firstName}
          <br />
          {lastName.join(" ")}
        </h1>
        <p className="max-w-[34em] whitespace-pre-line text-base leading-[1.95] text-face/72 sm:text-lg">
          {text(PERSONAL_INFO.description)}
        </p>
        <Socials />
      </div>
    </section>
  );
};

export default Profile;
