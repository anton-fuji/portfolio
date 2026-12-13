import { ArrowUpRight, Github, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useData } from "vike-react/useData";

import { PERSONAL_INFO } from "../../mydata/data";
import { data as getActivity, type Data } from "../projects/contributions/data";

function Clock() {
  const [time, setTime] = useState("--:--");
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Tokyo",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(formatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 10000);
    return () => window.clearInterval(id);
  }, []);
  const hour = Number(time.slice(0, 2));
  const Icon = hour >= 6 && hour < 18 ? Sun : Moon;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap text-face/70">
      <Icon size={14} className="text-signal" aria-hidden="true" />
      {PERSONAL_INFO.location}
      <span className="text-face">{time} JST</span>
    </span>
  );
}

export default function Activity() {
  const [activity, setActivity] = useState(useData<Data>());

  const year = activity?.years[0];
  const annualTotal = activity?.contributions.reduce(
    (sum, day) => (day.date.startsWith(year + "-") ? sum + day.count : sum),
    0,
  );

  useEffect(() => {
    let active = true;
    void getActivity().then((result) => {
      if (active && result) setActivity(result);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="activity-line flex flex-wrap items-center justify-between gap-x-5 gap-y-2 font-mono text-xs text-face/75">
      <Clock />
      {year && annualTotal !== undefined && (
        <a href="/projects" className="inline-flex items-center gap-2 py-2">
          <Github className="text-signal" size={14} aria-hidden="true" />
          <span>
            {year} · <span className="text-face">{annualTotal.toLocaleString("en-US")}</span>{" "}
            contributions
          </span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
