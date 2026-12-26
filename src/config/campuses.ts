/**
 * Campus communities. Outlier launches at Boston College; adding a school is a
 * matter of adding an entry here plus a prompt pack in src/lib/prompts/campus/.
 *
 * Outlier is independent. Campus names are used only so players can find their
 * community; nothing here implies a partnership with or endorsement by any school.
 */
export interface Campus {
  id: string;
  /** Must match the name players pick in their profile. */
  name: string;
  short: string;
  /** School colors, used for campus cosmetics. Plain color values, no logos or marks. */
  colors: { primary: string; secondary: string };
  /** Shown wherever campus content appears. */
  disclaimer: string;
  /**
   * Breaks, when the main prompt falls back to general prompts anyone can do
   * from home. Fill these in from the school's published academic calendar
   * (dates are inclusive, YYYY-MM-DD in UTC hunt days).
   */
  breaks: Array<{ start: string; end: string; label: string }>;
}

export const CAMPUSES: Campus[] = [
  {
    id: "boston-college",
    name: "Boston College",
    short: "BC",
    colors: { primary: "#8A100B", secondary: "#C9A55C" },
    disclaimer: "Independent student game. Not affiliated with or endorsed by Boston College.",
    breaks: [],
  },
];

export const LAUNCH_CAMPUS = CAMPUSES[0];

export function campusFor(university: string | null | undefined): Campus | null {
  if (!university) return null;
  return CAMPUSES.find((c) => c.name === university) ?? null;
}

export function campusById(id: string | null | undefined): Campus | null {
  return CAMPUSES.find((c) => c.id === id) ?? null;
}

export function onBreak(campus: Campus, huntId: string): boolean {
  return campus.breaks.some((b) => huntId >= b.start && huntId <= b.end);
}
