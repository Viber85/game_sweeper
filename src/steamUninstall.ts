// SteamClient's URL surface varies by Steam/Decky revision. Feature-detect
// the documented ExecuteSteamURL method and never fall back to shell deletion.
type SteamURL = { ExecuteSteamURL?: (url: string) => void };
type SteamRuntime = { URL?: SteamURL };
export function getSteamURL(host: unknown = globalThis): SteamURL | undefined {
  const api = (host as { SteamClient?: SteamRuntime })?.SteamClient?.URL;
  return typeof api?.ExecuteSteamURL === "function" ? api : undefined;
}
export function openSteamUninstall(appid: string, host: unknown = globalThis): void {
  if (!/^[1-9][0-9]{0,9}$/.test(appid) || Number(appid) >= 2**31)
    throw new Error("Invalid Steam AppID");
  const api = getSteamURL(host);
  if (!api?.ExecuteSteamURL) throw new Error("Steam uninstall unavailable on this client");
  api.ExecuteSteamURL("steam://uninstall/" + appid);
}
