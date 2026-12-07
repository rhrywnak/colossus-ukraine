# Features

Each feature: what it does, the check that says it is done, and its state
(planned → built → passing). Built means Claude Code checked it; passing means the primary user
tried it and agreed. Order follows the goal page (`~/Documents/colossus-ukraine/UKRAINE_GOAL_v1`).

| # | Feature | Done when | State |
|---|---|---|---|
| F0 | Walking skeleton | `dev-local.sh start` opens a page with the site's name and the backend's release; all checks pass | built |
| F1 | Content files and their checks | A strike in `content/` with fewer than two sources from different outlets fails `cargo test` with a sentence naming the file | planned |
| F2 | The Record | The list shows each strike (date, place, what was hit, toll), newest first; each opens its own page with its sources and archive links | planned |
| F3 | Human Cost counters | Home shows the eight counters, each with figure, source link and as-of date, all from `content/` | planned |
| F4 | Withheld | Each hold shows what, who approved, who paid, who holds it, since when, with sources; a clock counts its days | planned |
| F5 | Public Voices | People listed by country, role and category; a person page shows each statement verbatim, dated, linked and archived | planned |
| F6 | The Changing Story | Russian justifications in date order, each sourced; a statement that echoes one links to it and back | planned |
| F7 | About | Publisher, how facts are checked, how to report an error | planned |
| F8 | First DEV deploy | After the court date: the site runs on colossus-dev-app1 by the Semaphore template | planned |

The first set of real strikes and people for F2 and F5: the primary user chooses (open).

## Reference UI

The clickable sample-data version of the site (`~/Documents/colossus-ukraine/CC_INSTRUCTIONS/
UKRAINE_UI_REFERENCE_v1.md`, section 7). Each group keeps its page when the real feature lands.

| # | Page group | Done when | State |
|---|---|---|---|
| R1 | Frame, theme and routes | Every nav link opens its own URL; reload keeps the page; the theme follows the system, switches and is remembered; dark mode right on every element; keyboard reaches every link and the switch with a visible focus ring; an unknown URL shows the not-found page | built |
| R2 | Home, with the sample-data layer | All eight counters show figure, source and date, or the "no official figure" note; each card opens the right place; hold day counts right on a fixed today; the same-period figure matches the two-source strikes; the latest strikes and statements are the three newest and link right; banner and SAMPLE tags; axe clean in both themes; reads well on desktop and phone | built |
| R3 | The Record and a strike page | Each pill and the year narrow the list and show in the URL, so a filtered list reloads and shares the same; `/record?filter=children` shows only strikes with children hurt; an empty result shows the message and a clear link; a strike page opens from its URL and an unknown id shows not-found; a one-source strike is marked in the list and on its page and not counted on Home; keyboard reaches every pill, card and link; axe clean in both themes; reads well at three widths | built |
| R4 | Withheld and a hold page | Ongoing holds count up from their start on a fixed today and released holds show their fixed total; counts start at one x on wide screens and sit under the text on phones; a hold page opens from its URL and an unknown id shows not-found without the banner; the timeline shows only two-source strikes in the hold's span, as dots and a list, each opening the right strike page; no text links a hold to a death beyond the fixed label; keyboard and axe clean in both themes | built |
| R5 | Public Voices and a person page | Role, country and category pills narrow the list and show in the URL, so a filtered list reloads and shares the same; the cards in each grid row line up; a person page opens from its URL and an unknown slug shows not-found without the banner; every statement shows its date, verbatim quote, where said, category, source and archive links; the no-motives note is on both pages and the right-of-reply box on every person page; the site's own words carry no label of motive or character; keyboard and axe clean in both themes | built |
| R6 | The Changing Story, with links from Public Voices | Claims show oldest first on one timeline; `/story#c-07` opens with c-07 at the top, below the header; "Repeated by" and "Echoes the claim" match in both directions; a claim with no source or no "record shows" source, a duplicate claim id and a statement linking to no claim are refused as data errors; no label and no word of cause in the site's own words; keyboard and axe clean in both themes at three widths; works at 200% zoom; the person page's note as wide as its reply box | built |
| R7 | About | Every reader-facing rule of the goal page's "What always holds" is on `/about` in plain words; every Home counter has a line under "Where the figures come from", and each Home counter that links to About lands on its own line; "How we check facts" and "Report an error" links land on their sections, below the header; the report address comes from one data value, with "coming soon" while it is empty; the corrections list says "No corrections yet." when empty and shows a correction properly; banned-word and causation-word tests pass on `/about`; keyboard and axe clean in both themes at three widths; works at 200% zoom; on `/story`, each outlet sits with its own archived copy | built |
