# R1 — the frame, the theme and the routes

## `frontend/src/routes.tsx` — a layout route and `<Outlet>`

The routes are a tree. The top route has no `path`, only `element: <Layout />`, and every page
is one of its `children`. React Router renders the layout for any address that matches a child,
and `<Outlet />` inside `Layout` (`src/frame/Layout.tsx`) is where that child's page goes. So the
header, banner and footer are written once, and a page knows nothing about them.

`path: "*"` is the last child and matches any address the others do not, so an unknown address
still gets the frame, with the not-found page inside it.

Each route can carry a `handle`, any value the route wants to say about itself. Here it is
`{ sample: true }` on pages that will show sample data. `useMatches()` in `Layout` returns the
matched routes with their handles, so the banner appears where a page asks for it.

## `frontend/src/frame/Nav.tsx` — `NavLink` and `aria-current`

`NavLink` is a link that knows whether it points at the current page. When it does, it adds
`aria-current="page"`, which screen readers announce as "current page". The underline in
`index.css` is drawn from that same attribute (`.nav-link[aria-current="page"]::after`), so
what sighted readers see and what screen readers hear can never disagree. `end` on Home makes it
match `/` exactly; without `end`, every address would start with `/` and Home would always be
current.

## `frontend/src/main.tsx` and `src/theme/theme.ts` — the theme before React

The theme is a class on `<html>`. `main.tsx` sets it before `createRoot(...).render(...)`. The
page is empty until React renders, so the reader never sees the wrong theme first. The usual
alternative is a small inline `<script>` in `index.html`. Here that would need the
Content-Security-Policy loosened, and the CSP stays at `script-src 'self'`.

The functions in `theme.ts` take their storage and the system setting as arguments instead of
reaching for `window` themselves. This is the same idea as `Config::from_lookup` in F0: tests
hand in a small map, or a storage that throws, and check the result.

## `frontend/src/index.css` — tokens instead of `dark:` pairs

Each colour is a CSS variable (`--page`, `--muted`, …) defined once for light and once for
dark. Tailwind's `@theme inline` turns them into classes (`bg-page`, `text-muted`). A component
writes `text-muted` and the right colour follows from the class on `<html>`. Nobody has to
remember a `dark:` partner for every colour, and `contrast.test.ts` can check every pair in
both themes from this one file.

## Why the look changed

R1 was first built to a design written in words: "a one-row header, capitals with wide letter
spacing, a near-black dark mode". Built exactly as written, it looked weak. Nothing was wrong
in the code; the description just did not match what Roman had in mind. So instead of arguing
over adjectives, a temporary page (`/design-preview`, on its own branch) put three real headers
and two dark greys side by side, with the real fonts, routes and theme switch. Roman chose by
looking: option C's graphite bar with the flag, Inter Tight headings, and the Graphite palette.
The preview cost an afternoon and was then thrown away. A cheap, disposable page you can look
at settles a visual choice faster than any description can. Because the colours are tokens
(`index.css`), applying the choice changed a few values and three components, not every page.
