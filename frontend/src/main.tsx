import "@fontsource-variable/inter";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/jetbrains-mono";
// Newsreader with its optical-size axis, as the v6 demo loads it: large figures take the
// display cut, small text the text cut.
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";

import { routes } from "./routes.tsx";
import { applyTheme, browserStorage, initialTheme } from "./theme/theme.ts";

const root = document.getElementById("root");
if (root === null) {
  throw new Error("index.html has no #root element");
}

// The theme is set before React renders anything, so the page never shows in the wrong mode.
// No inline script is needed, which keeps the Content-Security-Policy at `script-src 'self'`.
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(initialTheme(browserStorage(), prefersDark), document.documentElement);

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={createBrowserRouter(routes)} />
  </StrictMode>,
);
