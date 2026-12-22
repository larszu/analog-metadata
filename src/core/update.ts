/**
 * Update check for the desktop downloads. It only looks: nothing is downloaded or
 * installed by the app, the user opens the release page and runs the installer.
 * iOS and Android update through their stores.
 */
export const RELEASE_API = "https://api.github.com/repos/larszu/analog-metadata/releases/latest";
export const RELEASE_PAGE = "https://github.com/larszu/analog-metadata/releases/latest";

export interface Release {
  version: string;
  date: string;
  notes: string;
  url: string;
}

export type UpdateResult =
  | { status: "current" }
  | { status: "available"; release: Release }
  | { status: "error" };

function parse(version: string): number[] | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(version.trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** True only when both are plain x.y.z versions and `candidate` is higher. */
export function isNewer(candidate: string, installed: string): boolean {
  const a = parse(candidate);
  const b = parse(installed);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

export async function checkForUpdate(installed: string, fetchFn: typeof fetch = fetch): Promise<UpdateResult> {
  try {
    const res = await fetchFn(RELEASE_API, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) return { status: "error" };
    const data = await res.json();
    if (data?.draft || data?.prerelease || typeof data?.tag_name !== "string") return { status: "error" };
    if (!isNewer(data.tag_name, installed)) return { status: "current" };
    return {
      status: "available",
      release: {
        version: data.tag_name.replace(/^v/, ""),
        date: typeof data.published_at === "string" ? data.published_at.slice(0, 10) : "",
        notes: typeof data.body === "string" ? data.body.slice(0, 2000) : "",
        // Never follow a URL from the response: always our own release page.
        url: RELEASE_PAGE,
      },
    };
  } catch {
    return { status: "error" };
  }
}

export type Platform = "desktop" | "store" | "web";

export function detectPlatform(win: object): Platform {
  const w = win as { Capacitor?: { isNativePlatform?: () => boolean }; __TAURI_INTERNALS__?: unknown };
  if (w.Capacitor?.isNativePlatform?.()) return "store";
  return w.__TAURI_INTERNALS__ ? "desktop" : "web";
}
