import { useEffect } from "react";

import { SITE_NAME, tabTitle } from "../pages/PageHeading.tsx";

/** Home's opening: Roman's headline and text, word for word (R2 instructions, B.1). */
export function Opening() {
  useEffect(() => {
    document.title = tabTitle(SITE_NAME);
  }, []);

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl leading-[1.1] font-bold tracking-[-0.01em] text-balance sm:text-5xl">
        Peace achieved through the slaughter and erasure of a nation is not peace.
      </h1>
      <p className="mt-5 text-lg leading-relaxed">
        Every durable peace in world history has carried a concrete price. This primary-source archive brings
        evidence of Russia&apos;s war against Ukrainian civilians to the forefront of American and global
        consciousness, honoring centuries of distinct Ukrainian identity, documenting systematic erasure in
        occupied territories, and holding accountable those who block Ukraine&apos;s defense.
      </p>
      <p className="mt-3 text-muted">Every figure here has a source and a date.</p>
    </div>
  );
}
