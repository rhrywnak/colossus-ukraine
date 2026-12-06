import type { RouteObject } from "react-router";

import { Home } from "./pages/Home.tsx";

/** Every page of the site, by address. */
export const routes: RouteObject[] = [{ path: "/", element: <Home /> }];
