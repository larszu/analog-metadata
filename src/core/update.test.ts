import { checkForUpdate, detectPlatform, isNewer, RELEASE_PAGE } from "./update";

const answer = (body: unknown, ok = true) =>
  (async () => ({ ok, json: async () => body })) as unknown as typeof fetch;

describe("update check", () => {
  it("compares versions numerically and ignores odd tags", () => {
    expect(isNewer("v0.10.0", "0.9.9")).toBe(true);
    expect(isNewer("0.1.0", "0.1.0")).toBe(false);
    expect(isNewer("v0.0.1", "0.1.0")).toBe(false);
    expect(isNewer("nightly", "0.1.0")).toBe(false);
    expect(isNewer("v1.0.0-beta.1", "0.1.0")).toBe(false);
  });

  it("describes an available release and keeps the link on our own page", async () => {
    const result = await checkForUpdate(
      "0.1.0",
      answer({ tag_name: "v0.2.0", published_at: "2027-01-05T08:00:00Z", body: "Notes", html_url: "https://elsewhere" }),
    );
    expect(result).toEqual({
      status: "available",
      release: { version: "0.2.0", date: "2027-01-05", notes: "Notes", url: RELEASE_PAGE },
    });
  });

  it("reports current, and errors without throwing", async () => {
    expect((await checkForUpdate("0.2.0", answer({ tag_name: "v0.2.0" }))).status).toBe("current");
    expect((await checkForUpdate("0.1.0", answer({}, false))).status).toBe("error");
    expect((await checkForUpdate("0.1.0", answer({ tag_name: "v9.0.0", prerelease: true }))).status).toBe("error");
    const offline = (() => Promise.reject(new Error("offline"))) as unknown as typeof fetch;
    expect((await checkForUpdate("0.1.0", offline)).status).toBe("error");
  });

  it("tells desktop, store app and browser apart", () => {
    expect(detectPlatform({ __TAURI_INTERNALS__: {} })).toBe("desktop");
    expect(detectPlatform({ Capacitor: { isNativePlatform: () => true } })).toBe("store");
    expect(detectPlatform({})).toBe("web");
  });
});
