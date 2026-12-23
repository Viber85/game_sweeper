import { callable } from "@decky/api";

export type Status = "installed" | "candidate" | "review";
export type GameType = "steam" | "non_steam" | "unknown";
export type Tab = "overview" | "libraries" | "results" | "review" | "backups" | "settings";
export type Filter = "all" | Status;

export type Entry = {
  id: string;
  name: string;
  name_source: string;
  game_type: GameType;
  type_source: string;
  status: Status;
  reason: string;
  library: string;
  prefix_path: string;
  shader_path: string;
  prefix_bytes: number;
  shader_bytes: number;
  bytes: number;
};

export type Disk = {
  library: string;
  device_id?: string;
  storage_kind?: "microsd"|"ssd"|"removable"|"internal"|"unknown";
  total: number;
  used: number;
  free: number;
};

export type ScanData = {
  scanned_at: string;
  libraries: string[];
  missing_libraries: string[];
  disks: Disk[];
  entries: Entry[];
  summary: {
    items: number;
    installed: number;
    candidate: number;
    review: number;
    bytes: number;
    candidate_bytes: number;
  };
};

export type UpdateInfo = {
  available: boolean;
  version: string;
  url: string;
  notes?: string;
  sha256?: string;
  error?: string;
};

export type NameInfo = { found: boolean; name: string; error?: string };

export const scanStorage = callable<[], ScanData>("scan_storage");
export const checkUpdate = callable<[], UpdateInfo>("check_update");
export const resolveName = callable<[appid: string], NameInfo>("resolve_name");

export type CleanupKind = "prefix" | "shader" | "all";
export type CleanupPreview = {
  ok: boolean;
  error?: string;
  token?: string;
  name?: string;
  appid?: string;
  library?: string;
  kind?: CleanupKind;
  status?: Status;
  game_type?: GameType;
  type_source?: string;
  bytes?: number;
  path?: string;
  targets?: { kind: "prefix" | "shader"; path: string; bytes: number }[];
};
export type CleanupResult = {
  ok: boolean;
  error?: string;
  success?: boolean;
  name?: string;
  kind?: CleanupKind;
  removed_kinds?: ("prefix" | "shader")[];
  bytes?: number;
};
export const prepareCleanup = callable<
  [library: string, appid: string, kind: CleanupKind, allow_installed: boolean], CleanupPreview
>("prepare_cleanup");
export const deleteStorage = callable<
  [token: string, confirmation: string], CleanupResult
>("delete_storage");


export type SavePreview = {
  ok: boolean;
  error?: string;
  supported?: boolean;
  name?: string;
  appid?: string;
  library?: string;
  count?: number;
  bytes?: number;
  sample?: string[];
  method?: string;
  manual?: boolean;
  message?: string;
};
export type SaveSnapshot = {
  schema: number;
  id: string;
  appid: string;
  library: string;
  name: string;
  created_at: string;
  bytes: number;
  count: number;
  backup_folder?: string;
};
export type SaveListResult = {
  ok: boolean;
  error?: string;
  backups: SaveSnapshot[];
};
export type RestorePreview = {
  ok: boolean;
  error?: string;
  id?: string;
  token?: string;
  name?: string;
  appid?: string;
  count?: number;
  bytes?: number;
  conflicts?: number;
  created_at?: string;
  message?: string;
};
export type SaveActionResult = {
  ok: boolean;
  error?: string;
  id?: string;
  count?: number;
  bytes?: number;
  name?: string;
  backup_folder?: string;
};
export const previewSaveBackup = callable<
  [library: string, appid: string], SavePreview
>("preview_save_backup");
export const createSaveBackup = callable<
  [library: string, appid: string], SaveActionResult
>("create_save_backup");
export const listSaveBackups = callable<
  [appid: string], SaveListResult
>("list_save_backups");
export const prepareSaveRestore = callable<
  [backup_id: string], RestorePreview
>("prepare_save_restore");
export const restoreSaveBackup = callable<
  [token: string, confirmation: string], SaveActionResult
>("restore_save_backup");

export type BackupLocation = {
  ok: boolean;
  error?: string;
  base?: string;
  folder?: string;
  free?: number;
  default?: boolean;
  known?: number;
};
export type DirectoryBrowser = {
  ok: boolean;
  error?: string;
  path?: string;
  parent?: string;
  selectable?: boolean;
  free?: number;
  folders?: { name: string; path: string }[];
};
export type ManualSaveBrowser = {
  ok: boolean;
  error?: string;
  relative?: string;
  parent?: string;
  selectable?: boolean;
  count?: number;
  bytes?: number;
  folders?: { name: string; relative: string }[];
};
export type ManualSaveResult = {
  ok: boolean;
  error?: string;
  relative?: string;
  count?: number;
  bytes?: number;
};
export const getBackupLocation = callable<[], BackupLocation>("get_backup_location");
export const browseBackupFolders = callable<[path: string], DirectoryBrowser>("browse_backup_folders");
export const chooseBackupLocation = callable<[path: string], BackupLocation>("choose_backup_location");
export const resetBackupLocation = callable<[], BackupLocation>("reset_backup_location");
export const browseSaveFolders = callable<
  [library: string, appid: string, relative: string], ManualSaveBrowser
>("browse_save_folders");
export const chooseSaveFolder = callable<
  [library: string, appid: string, relative: string], ManualSaveResult
>("choose_save_folder");
export const resetSaveFolder = callable<
  [library: string, appid: string], ManualSaveResult
>("reset_save_folder");

/** Decky Loader's global installer route (not @decky/api's plugin-scoped call). */
type InstallerBridge = {
  callable: (route: string) => (...args: unknown[]) => Promise<unknown>;
};

export async function requestDeckyUpdate(info: UpdateInfo): Promise<void> {
  if (!info.available || !info.url) throw new Error("No update available");
  const bridge = (window as Window & { DeckyBackend?: InstallerBridge }).DeckyBackend;
  if (typeof bridge?.callable !== "function") {
    throw new Error(
      "Decky's installer API is not available on this Loader version. " +
      "Use Decky's 'Install Plugin from URL' option with the release ZIP."
    );
  }

  // This queues Decky's confirmation prompt. Only the Loader can replace
  // the currently running plugin (and reload it after user confirmation).
  // Decky Loader: PluginInstallType.UPDATE = 2.
  await bridge.callable("utilities/install_plugin")(
    info.url,
    "GameSweep",
    info.version,
    info.sha256 || "",
    2
  );
}

export function bytes(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0 B";
  const unitIndex = Math.min(Math.floor(Math.log(value) / Math.log(1024)), 4);
  const units = ["B", "KB", "MB", "GB", "TB"];
  return (value / Math.pow(1024, unitIndex)).toFixed(unitIndex ? 1 : 0) + " " + units[unitIndex];
}

export type UninstallPlan = {
  ok: boolean; pending?: boolean; token?: string; appid?: string; name?: string; backup_id?: string; error?: string;
};
export type UninstallResult = {
  ok: boolean; done?: boolean; message?: string; error?: string; name?: string; bytes?: number;
  removed_kinds?: string[]; already_removed?: string[];
};
export const prepareSteamUninstall = callable<[library: string, appid: string, confirmation: string], UninstallPlan>("prepare_steam_uninstall");
export const pendingSteamUninstall = callable<[], UninstallPlan>("pending_steam_uninstall");
export const finishSteamUninstall = callable<[token: string], UninstallResult>("finish_steam_uninstall");
export const cancelSteamUninstall = callable<[token: string], {ok:boolean}>("cancel_steam_uninstall");
