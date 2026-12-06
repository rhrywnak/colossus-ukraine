---
paths:
  - "frontend/**"
---

# Frontend code (standard §3)

- `strict` and `noUncheckedIndexedAccess`. No `any`, no non-null `!`, and no `as` casts except at
  a validated boundary.
- API responses are validated at the edge into typed objects.
- A component is at most 150 lines and does one thing. Logic lives in hooks or plain functions,
  never in JSX.
- Kinds, sources and schemes are strings from the API. Filter chips and labels are built from API
  data, never from a literal list.
- Sample data lives only in `src/fixtures/`, uses invented places and people, and every screen still
  on sample data says "sample" on it. Real facts come only from the API, which loads them from
  `content/` with their sources.
- Accessibility: real `<button>`, `<a href>` and `<label>`; keyboard reachable; focus visible;
  WCAG 2.2 AA; axe 0 in e2e.
- Tests use Testing Library and check what the user sees and does. Never `data-testid`, class
  names or internal state.
  - The one exception: theme tests may check the `dark`/`light` class on `<html>`, because that class is the theme's output and jsdom cannot compute colours.
