/** What `GET /api/health` answers: the backend's release and commit. */
export interface Health {
  version: string;
  commit: string;
}

/**
 * Reads the backend's health. The answer is checked field by field at this edge, so a
 * changed or broken backend shows as an error here and never as `undefined` on screen.
 */
export async function fetchHealth(fetcher: typeof fetch = fetch): Promise<Health> {
  const response = await fetcher("/api/health");
  if (!response.ok) {
    throw new Error(`the backend answered ${String(response.status)}`);
  }
  const body: unknown = await response.json();
  if (
    typeof body === "object" &&
    body !== null &&
    "version" in body &&
    "commit" in body &&
    typeof body.version === "string" &&
    typeof body.commit === "string"
  ) {
    return { version: body.version, commit: body.commit };
  }
  throw new Error("the backend's answer is not a health report");
}
