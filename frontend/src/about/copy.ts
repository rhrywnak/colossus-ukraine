/**
 * Every fixed sentence on About, in one place, so the page and its tests use the same words.
 * "What it is for" is the goal page's paragraph word for word (UKRAINE_GOAL_v1); Roman has not yet
 * confirmed it (R7 review D2), so this file is the one place it changes.
 */

export const ABOUT_LINE = "Who publishes this site, how its facts are checked, and how to report an error.";

export const PUBLISHER = "The Living Ledger is published by Roman Hrywnak.";
export const INDEPENDENT =
  "It is an independent project. It is not part of any government, political party or news organisation.";

export const PURPOSE =
  "The Living Ledger is a public record of what Russia's war is doing to Ukrainian civilians, set beside the record of those in the US, Europe and elsewhere who deny Ukraine the means to defend itself. Its message: peace with the current Russian leadership is impossible, “peace” bought by disarming Ukraine is capitulation, and those who withhold support are not being held to account. History is repeating itself.";
export const NOT_THIS =
  "It is not a news site, not a battlefield tracker (it shows no troop positions), not a forum, and not anonymous: its publisher is named above.";

/**
 * The one phrase on About that holds a word the site's own voice avoids ("bought"): it is the
 * goal page's text word for word, and it describes a "peace", not a person. The words test
 * allows exactly this phrase (R7 result, open for Roman).
 */
export const PEACE_BOUGHT = "\u201cpeace\u201d bought by disarming Ukraine";

/** The one sentence on the site that may say "caused": the one that says the site does not claim it. */
export const NO_CAUSATION = "We do not say that one caused the other.";

/** Shown under "Every fact has a source" only while the data set is sample data (R7 review). */
export const SAMPLE_EXCEPTION =
  "The sample data shown for now is the one exception: its names, places, outlets and numbers are invented, and the banner at the top of each page that shows them says so.";

/** How facts are checked: a lead in bold, then the rule in plain words. */
export const CHECKS: { lead: string; text: string }[] = [
  { lead: "Every fact has a source.", text: "No source, no entry, and nothing made up." },
  {
    lead: "Two sources for every attack.",
    text: "An attack on civilians is counted in the totals only once two sources from different outlets confirm it. Until then it is shown with a note saying it has one source so far.",
  },
  {
    lead: "Statements word for word.",
    text: "A public statement is shown exactly as it was said, with its date, a link to where it was said and an archived copy, in case the original is changed or removed.",
  },
  {
    lead: "Statements, not motives.",
    text: "We show what a person said or did. We do not claim to know why.",
  },
  {
    lead: "Timelines, not causation.",
    text: `A hold on support and the deaths in the same period stand side by side. ${NO_CAUSATION}`,
  },
  {
    lead: "The Kremlin's claims, beside the record.",
    text: "Each claim is shown with its source, and beside it what the record shows.",
  },
  { lead: "Corrections in public.", text: "See below." },
];

export const CORRECTIONS =
  "When we find an error, we fix it, date the fix and list it here. The correction stays visible.";
export const NO_CORRECTIONS = "No corrections yet.";

export const REPORT_LEAD = "If you see an error, please tell us. Send:";
export const REPORT_WHAT = ["the address of the page;", "what is wrong;", "a source that shows it, if you have one."];
export const REPORT_SOON = "An address for reporting errors is coming soon.";

export const FIGURES_LINE =
  "Each counter on the home page, with the source of its figure and the date the figure is as of.";
export const NO_OFFICIAL_FIGURE = "No official figure yet.";

export const PRIVACY = [
  "This site uses no trackers, no analytics and no cookies, and loads no scripts or fonts from other sites.",
  "It keeps one thing in your browser: whether you chose the light or dark theme.",
];
