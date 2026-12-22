import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { checkForUpdate, detectPlatform, type Platform, type UpdateResult } from "../core/update";

const AUTO_KEY = "updateAutoCheck";

interface Update {
  platform: Platform;
  result: UpdateResult | null;
  checking: boolean;
  auto: boolean;
  setAuto: (on: boolean) => void;
  check: () => Promise<void>;
  openReleasePage: (url: string) => void;
}

const Ctx = createContext<Update | null>(null);

export function UpdateProvider({ children }: { children: ReactNode }) {
  const [platform] = useState<Platform>(() => detectPlatform(window));
  const [result, setResult] = useState<UpdateResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [auto, setAutoState] = useState(() => localStorage.getItem(AUTO_KEY) !== "off");

  const check = useCallback(async () => {
    setChecking(true);
    setResult(await checkForUpdate(__APP_VERSION__));
    setChecking(false);
  }, []);

  // Once per start, desktop only. Switching the option on later does not fire a request.
  useEffect(() => {
    if (platform === "desktop" && localStorage.getItem(AUTO_KEY) !== "off") void check();
  }, [platform, check]);

  const setAuto = (on: boolean) => {
    localStorage.setItem(AUTO_KEY, on ? "on" : "off");
    setAutoState(on);
  };

  const openReleasePage = (url: string) => void openUrl(url);

  return (
    <Ctx.Provider value={{ platform, result, checking, auto, setAuto, check, openReleasePage }}>
      {children}
    </Ctx.Provider>
  );
}

export function useUpdate(): Update {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useUpdate outside UpdateProvider");
  return ctx;
}
