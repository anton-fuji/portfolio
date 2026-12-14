import BackgroundGlobe from "../../components/BackgroundGlobe";
import { useTranslation } from "../../i18n";
import { PERSONAL_INFO } from "../../mydata/data";
import Activity from "./Activity";
import Avatar from "./Avatar";
import Intro from "./Intro";
import Socials from "./Socials";

import "./universe.css";

export default function Profile() {
  const { text } = useTranslation();
  const [role, bio] = text(PERSONAL_INFO.description).split("\n");
  return (
    <div className="scene">
      <BackgroundGlobe />
      <section className="session">
        <Avatar />
        <div className="identity">
          <Intro />
          <h1 tabIndex={-1} className="outline-none">
            {PERSONAL_INFO.name}
          </h1>
          <p className="font-mono text-sm text-face sm:text-base">{role}</p>
          <p className="max-w-[27rem] text-sm leading-7 text-face/85 sm:text-base">{bio}</p>
          <Socials />
        </div>
      </section>
      <Activity />
    </div>
  );
}
