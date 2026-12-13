import AsciiEarth from "./AsciiEarth";
import AsciiWave from "./AsciiWave";

import "./background-globe.css";

export default function BackgroundGlobe({ subdued = false }: { subdued?: boolean }) {
  return (
    <div aria-hidden="true" className={subdued ? "sky-subdued" : undefined}>
      <AsciiWave />
      <div className="earth">
        <AsciiEarth />
      </div>
    </div>
  );
}
