import SkillSection from "../../components/SkillSection";
import Profile from "./Profile";
import Tools from "./Tools";

const HomeShowcase = () => {
  return (
    <div className="workstation mx-auto flex w-full max-w-6xl flex-col gap-16 pb-12 font-geist lg:gap-24">
      <div className="flex flex-col">
        <Profile />
      </div>
      <Tools />
      <SkillSection />
    </div>
  );
};

export default HomeShowcase;
