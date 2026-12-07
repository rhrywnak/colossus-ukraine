# Progress

Two lines per session, newest first: what was done, what is next.

## 2026-12-07
- Done: R7 About (branch r7-about): publisher, purpose, how facts are checked, corrections (empty list in corrections.json), report an error (address from meta.json, "coming soon" while empty), where the figures come from, privacy and site status, each with its own anchor; every "How we check facts", "Report an error" and About-linked counter now lands on its section; banner reworded and tied, with About's sample sentence, to the data set's sample flag; /story source pairs; the two R6 review leftovers fixed.
- Next: the architect checks /about, its anchors and /story's sources in both themes, then the primary user merges r7-about; Roman confirms the goal page text on About.
- Done: R6 The Changing Story (branch r6-story): ten sample claims on a timeline, oldest first, each with its sources, "What the record shows" and "Repeated by"; per-claim anchors; "Echoes the claim" on person pages; claim checks in check.ts; the person page's note widened and its category tag made a plain label.
- Next: the architect checks /story, /story#c-07 and two person pages in both themes, then the primary user merges r6-story; then R7 (About).

## 2026-12-06
- Done: R5 Public Voices and a person page (branch r5-voices): role, country and category pills kept in the URL; person cards in lined-up rows; person pages with right of reply, the no-motives note and every statement with source and archive links; statements now require an archived copy.
- Next: the architect checks /voices and two person pages in both themes, then the primary user merges r5-voices; then R6 (The Changing Story), which adds "Echoes the claim".
- Done: R4 Withheld and a hold page (branch r4-withheld): ongoing and released holds with day counts on one column; hold pages with facts, sources and a timeline of the Record's two-source strikes (dots and a list); The Record's year pills in Inter.
- Next: the architect checks /withheld and two hold pages in both themes, then the primary user merges r4-withheld; then R5 (Public Voices).
- Done: R3 The Record and a strike page (branch r3-record): filter and year pills from data, kept in the URL; strike pages with sources and the one-source note; Home counter footnotes on two lines.
- Next: the architect checks /record and a strike page in both themes, then the primary user merges r3-record; then R4 (Withheld).
- Done: R2 Home with the sample-data layer (branch r2-home): fixtures in src/fixtures/, checked data layer in src/data/, five Home sections, "Data as of" in the footer.
- Next: the primary user checks Home in both themes and merges r2-home; then R3 (The Record), which must honour `/record?filter=children`.
- Done: R1 look applied (graphite bar with the flag, Inter Tight headings, Graphite dark mode); Source Serif 4 removed.
- Next: the primary user checks R1 in both themes, pushes and merges r1-frame-theme-routes, deletes r1-design-preview; then R2.
- Done: R1 frame, theme and routes (branch r1-frame-theme-routes); dev-local.sh stop now stops both servers.
- Next: the primary user tries R1 and merges; then R2 (Home), with sample data in src/fixtures/.
- Done: F0 walking skeleton, CI, Claude Code setup from colossus-lantern (D-222 process), goal page draft.
- Next: the primary user corrects the goal page; then F1 (content files and their checks).
