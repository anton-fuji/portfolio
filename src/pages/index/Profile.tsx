import { useState, type FC } from "react";

import { useTranslation } from "../../i18n";
import { PERSONAL_INFO } from "../../mydata/data";
import Avatar, { type Format } from "./Avatar";
import Intro from "./Intro";
import Osaka from "./Osaka";
import Socials from "./Socials";

const Profile: FC = () => {
  const [format, setFormat] = useState<Format>("3d");
  const { text } = useTranslation();
  const [firstName, ...lastName] = PERSONAL_INFO.name.split(" ");

  return (
    <>
      <section className="grid items-center gap-4 px-5 pb-3 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,29rem)] lg:gap-8 lg:px-10 lg:pt-10 lg:pb-0">
        <Avatar format={format} setFormat={setFormat} />

        <div className="flex min-w-0 flex-col items-start gap-4 sm:gap-6">
          <Intro />
          <h1
            tabIndex={-1}
            className="outline-none font-display text-[clamp(2.5rem,14vw,6rem)] leading-[1.02] tracking-[-0.02em] text-face lg:text-[min(8vw,5.75rem)]"
          >
            {firstName}
            <br />
            {lastName.join(" ")}
          </h1>
          <p className="max-w-[30em] whitespace-pre-line text-base leading-[1.95] text-face/72 sm:text-lg">
            {text(PERSONAL_INFO.description)}
          </p>
          <Socials />
        </div>
      </section>
      <Osaka ascii={format === "ascii"} />
    </>
  );
};

export default Profile;
