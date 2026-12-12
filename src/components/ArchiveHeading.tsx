import { Award, GitBranch, NotebookPen } from "lucide-react";

const symbols = { articles: NotebookPen, projects: GitBranch, certifications: Award };

export default function ArchiveHeading({
  page,
  title,
}: {
  page: keyof typeof symbols;
  title: string;
}) {
  const Icon = symbols[page];
  return (
    <div className="relative mb-10 flex items-center justify-between gap-2 sm:mb-14">
      <div>
        <div
          aria-hidden="true"
          className="mb-4 flex items-center gap-2 font-mono text-xs text-face/70 sm:text-sm"
        >
          <span className="text-blush">~ $</span> ls ./{page}/
          <span className="h-4 w-2 bg-blush" />
        </div>
        <h1
          className={`font-display leading-tight tracking-[-0.025em] text-face ${page === "certifications" ? "text-[min(6.5vw,4.5rem)]" : "text-[min(10vw,4.5rem)]"}`}
        >
          {title}
        </h1>
      </div>
      <svg
        aria-hidden="true"
        viewBox="-150 -90 300 180"
        className="w-[23%] shrink-0 overflow-visible text-blush sm:w-[28%]"
      >
        <g fill="none" stroke="currentColor">
          <circle r="76" strokeDasharray="1 6" strokeWidth="3" opacity=".6" />
          <g transform={page === "projects" ? "rotate(24)" : "rotate(-24)"}>
            <ellipse rx="142" ry="32" opacity=".6" />
            {page === "certifications" && (
              <ellipse rx="142" ry="32" transform="rotate(48)" opacity=".6" />
            )}
            <circle cx="-113" cy="19" r="5" fill="currentColor" />
            <circle cx="99" cy="-23" r="3" fill="currentColor" />
          </g>
          <circle r="57" className="fill-ink" />
        </g>
        <Icon x="-27" y="-27" width="54" height="54" strokeWidth={1.3} />
        <path
          fill="currentColor"
          d="M-87 -69q1 14 12 15q-11 1 -12 15q-1 -14 -12 -15q11 -1 12 -15M96 37q1 10 9 11q-8 1 -9 11q-1 -10 -9 -11q8 -1 9 -11"
        />
      </svg>
    </div>
  );
}
