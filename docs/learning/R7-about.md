# R7 — About: anchors that land, and one flag for sample data

## `frontend/src/frame/useScrollToAnchor.ts` — landing on an anchor after the data arrives

A browser scrolls to `#report` by itself only if the element is there when the page loads. In a
React page the content often arrives a moment later (a list read from the data set), so the
browser looks, finds nothing, and gives up. The hook does the browser's job once the targets
exist: `scrollIntoView` brings the element to the top, and `focus({ preventScroll: true })` moves
the keyboard there too, so the next Tab continues from the section the reader asked for.

It is one hook for two pages. `/story` passes the claim ids once the claims load; `/about`
passes its section ids, plus one `figure-{key}` per counter once the counters load. The page
decides *which* ids exist; the hook decides *how* to land. That split is why R7 moved the file
from `story/` to `frame/` instead of writing a second copy.

Three details:
- A target needs `tabIndex={-1}`: only links, buttons and form fields take focus on their own;
  `-1` lets the page focus it without adding it to the Tab order.
- The effect depends on `known` (the ids joined into one string), not on the array. A new array
  is made on every render; a string with the same text compares equal, so the effect runs only
  when the ids really change.
- It also depends on `location.key`, which changes on every navigation. Clicking a link to the
  anchor already in the address still lands.

The gap below the sticky header comes from CSS, not from the hook: `scroll-padding-top` on
`<html>` (`index.css`) tells the browser to stop that far short of the top.

## `frontend/src/frame/useSampleData.ts` — one flag, several places

The sample banner and the sentence about sample data under "How we check facts" must appear and
go together. Both read the data set's own `sample` flag (`meta.json`) through this one hook, so
when real data replaces the sample, both disappear without touching code. While the flag is
still loading, the hook answers "yes": the reader is never shown invented records without being
told, even for a moment.

## `frontend/src/about/About.tsx` — passing a `load` down

Each data function (`listCounters(load)`, `reportAddress(load)`) takes the place the data comes
from. The page takes one `load` and hands it on, wrapped in `useMemo` so the functions keep
their identity between renders (`useLoad` runs again whenever its function changes). Tests pass
a changed data set (an address filled in, one correction) and see the page exactly as a reader
would.
