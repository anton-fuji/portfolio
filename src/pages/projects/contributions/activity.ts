import { getSocialUrl } from "../../../mydata/data";

export type Contribution = {
  date: string;
  count: number;
  level: number;
};

export type ContributionData = {
  contributions: Contribution[];
  years: number[];
};

const githubUsername = new URL(getSocialUrl("GitHub")).pathname.replace(/^\/+|\/+$/g, "");
export const contributionApiUrl = `https://github-contributions-api.jogruber.de/v4/${githubUsername}`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isContribution = (value: unknown): value is Contribution => {
  if (!isRecord(value)) return false;

  return (
    typeof value.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
    typeof value.count === "number" &&
    Number.isInteger(value.count) &&
    typeof value.level === "number" &&
    Number.isInteger(value.level) &&
    value.level >= 0 &&
    value.level <= 4
  );
};

export function parseContributionData(payload: unknown): ContributionData {
  if (!isRecord(payload) || !Array.isArray(payload.contributions)) {
    throw new Error("Contribution response was not valid");
  }

  const contributions = payload.contributions.filter(isContribution);
  if (contributions.length === 0) {
    throw new Error("Contribution response was empty");
  }

  const currentYear = new Date().getUTCFullYear();
  const availableYears = new Set<number>([currentYear]);

  if (isRecord(payload.total)) {
    for (const year of Object.keys(payload.total)) {
      if (/^\d{4}$/.test(year)) {
        availableYears.add(Number(year));
      }
    }
  }

  for (const contribution of contributions) {
    availableYears.add(Number(contribution.date.slice(0, 4)));
  }

  return {
    contributions,
    years: [...availableYears].filter((year) => year <= currentYear).sort((a, b) => b - a),
  };
}

export type CalendarDay = Contribution & {
  dateValue: Date;
  isInYear: boolean;
};

export type CalendarWeek = CalendarDay[];

export function createCalendarWeeks(contributions: Contribution[], year: number): CalendarWeek[] {
  const januaryFirst = new Date(Date.UTC(year, 0, 1));
  const sundayOffset = januaryFirst.getUTCDay();
  const firstDay = new Date(januaryFirst);
  firstDay.setUTCDate(januaryFirst.getUTCDate() - sundayOffset);

  const decemberLast = new Date(Date.UTC(year, 11, 31));
  const weekCount = Math.floor((decemberLast.getTime() - firstDay.getTime()) / 604_800_000) + 1;
  const contributionsByDate = new Map(contributions.map((day) => [day.date, day]));

  return Array.from({ length: weekCount }, (_, weekIndex) =>
    Array.from({ length: 7 }, (_, dayIndex) => {
      const dateValue = new Date(firstDay);
      dateValue.setUTCDate(firstDay.getUTCDate() + weekIndex * 7 + dayIndex);
      const date = dateValue.toISOString().slice(0, 10);
      const isInYear = dateValue.getUTCFullYear() === year;
      const contribution = isInYear ? contributionsByDate.get(date) : undefined;

      return {
        date,
        dateValue,
        count: contribution?.count ?? 0,
        level: contribution?.level ?? 0,
        isInYear,
      };
    }),
  );
}
