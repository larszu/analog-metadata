import { usePrefs } from "../app/prefs";
import { useUpdate } from "../app/update";

export function UpdateCard() {
  const { t } = usePrefs();
  const { platform, result, checking, auto, setAuto, check, openReleasePage } = useUpdate();

  return (
    <div className="card" style={{ maxWidth: 560, marginTop: 16 }}>
      <h3>{t("Version & updates")}</h3>
      <p className="hint" style={{ marginTop: 0 }}>
        {t("Installed version {version}", { version: __APP_VERSION__ })}
      </p>

      {platform === "store" && <p className="hint">{t("Updates come from your app store.")}</p>}
      {platform === "web" && <p className="hint">{t("The web version updates when you reload the page.")}</p>}

      {platform === "desktop" && (
        <>
          <div className="chips" style={{ marginBottom: 10 }}>
            <button className={`chip${auto ? " on" : ""}`} aria-pressed={auto} onClick={() => setAuto(!auto)}>
              {t("Check at start")}
            </button>
          </div>
          <button className="btn" onClick={() => void check()} disabled={checking}>
            {checking ? t("Checking…") : t("Check for updates")}
          </button>

          <div role="status">
            {!checking && result?.status === "current" && <p className="hint">{t("You have the latest version.")}</p>}
            {!checking && result?.status === "error" && (
              <p className="hint">{t("Could not check. Your installed version keeps working.")}</p>
            )}
            {result?.status === "available" && (
              <>
                <p>
                  <b>{t("Version {version} is available", { version: result.release.version })}</b>
                  {result.release.date && ` (${result.release.date})`}
                </p>
                {result.release.notes && <p className="hint" style={{ whiteSpace: "pre-wrap" }}>{result.release.notes}</p>}
                <p className="hint">
                  {t("Download the installer for your system and run it when no export is in progress. Your library stays on this device.")}
                </p>
                <button className="btn primary" onClick={() => openReleasePage(result.release.url)}>
                  {t("Open download page")}
                </button>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
