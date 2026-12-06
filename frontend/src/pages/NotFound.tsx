import { Link } from "react-router";

import { useMarkNotFound } from "../frame/notFound.ts";
import { PageHeading } from "./PageHeading.tsx";

/** Any address the site does not have, shown inside the frame so the nav still works. */
export function NotFound() {
  useMarkNotFound();
  return (
    <>
      <PageHeading title="Page not found" line="There is no page at this address." />
      <Link to="/" className="text-accent underline underline-offset-4">
        Go to the home page
      </Link>
    </>
  );
}
