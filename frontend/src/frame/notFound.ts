import { createContext, useContext, useEffect } from "react";
import { useLocation } from "react-router";

/**
 * How a page tells the frame that its address has nothing to show, so the frame leaves out the
 * sample banner there. A strike page under the sample route can turn out to be "Page not
 * found"; it should look the same as not-found anywhere else (review D6). The frame keeps the
 * address it was told about; once the reader moves on, the banner follows the route again.
 */
export const NotFoundContext = createContext<(path: string) => void>(() => undefined);

/** Tells the frame that the current address is a not-found page. */
export function useMarkNotFound(): void {
  const mark = useContext(NotFoundContext);
  const { pathname } = useLocation();
  useEffect(() => {
    mark(pathname);
  }, [mark, pathname]);
}
