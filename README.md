# UninstallKit v0.8.11 (formerly GameSweep)

## v0.8.11 — UninstallKit / Owl Pink

- New Split U mark and Owl Pink interface. Dark warm-neutral surfaces, rounded native controls, and a fixed sidebar/header.
- Only the game list scrolls during list navigation; the detail panel has an independent scroll area for smaller screens and long names. Scan, all filters, drive summary and exit remain visible.
- One disk card per filesystem with accurate scanned compatdata/shader totals across its known libraries; the outer ring represents physical disk usage and the inner ring the relative split of scanned data. Unmapped data is identified rather than guessed.
- All existing guarded cleanup, Steam-confirmed uninstall, save backups, and settings remain unchanged.
- The Decky manifest ID, release ZIP name, backend directories, and update route remain GameSweep for safe in-place upgrades. The visible application and launcher title now say UninstallKit; Decky's plugin list may retain the legacy ID until a separately planned migration.

## v0.8.10 — Focus interface and reliable exit

Graphite fullscreen layout with compact navigation, per-filesystem usage rings, split Games list and selected-game details, explicit Exit app and B Back / Exit. Open GameSweep from its Decky panel button; mounting the panel no longer automatically opens the fullscreen route. Both modern and classic exit return to Steam Home without unloading the plugin. An active operation is allowed to finish before exiting. Existing cleanup confirmations, backup/restore, manual save folders, batch selection, native uninstall and classic fallback remain. The layout and controls require physical SteamOS testing.

## v0.8.9 — Steam Uninstall & Cleanup

Modern UI, single installed Steam/Proton game only. Cleanup options now offer Uninstall & Cleanup separately. The backend requires a successful save-only backup before opening Steam's native uninstall URL. After confirming in Steam, return and choose Check uninstall & finish cleanup. The backend requires the original install directory and AppID manifest to be gone, libraries unchanged, backup hashes verified and all remaining directories pinned to the original selection. No direct deletion of game installations or manifests. Cancel stops GameSweep cleanup, not a Steam uninstall already confirmed. If save detection fails, use manual detection; Linux-native saves and games spanning multiple libraries are not supported by this workflow. The native Steam URL dialog and return flow require physical testing.

## v0.8.8 — Native Y shortcut

Games rows use Decky's native DialogButton with a direct onOptionsButton handler bound to the exact game. The route-level fallback remains for other controls; child events are consumed to prevent duplicate toggles. START also has a native row menu callback. Overview rows and cleanup backend remain unchanged. Physical controller verification is required.

## v0.8.7 — Simplified multi-select

Enter selection with Y on Games or a 500 ms touch hold on a game. The focused/held eligible game is selected on entry. A/tap toggles rows; Y/B or Cancel exits; START or Review opens cleanup options. Removed the large selection panel, bulk filter buttons and registered-game toggle; manually selected registered games still require separate confirmation. Normal browsing filters are hidden in selection mode; the current list is retained. Cleanup type and save backup are chosen in a dedicated dialog before the existing backend review. Touch scrolling cancels an unfinished hold. Physical controller and touchscreen verification required.

## v0.8.6 — Batch cleanup

Select up to 100 games in Games, including filtered leftovers. Registered games require explicit opt-in and separate confirmation; uncertain games are excluded. Review exact game-data sizes, select compatdata, shaders or both, and optionally require save backup (default on for prefix cleanup). Failed backups skip the whole game. One-use sequential backend steps recheck the original pinned previews, and stop after the current game. Report completed, skipped, failed and stopped entries; byte totals are estimates, not net disk-space measurements. Native controller shortcuts and device navigation need physical testing.

## v0.8.5 — Game Details controller navigation

The Game Details drawer uses dedicated directional rows, native Decky row/column focus groups, an inert background while open, native storage-path controls, and native focus retries on entry. The main list and cleanup/backup dialogs retain their existing navigation rules. Regression tests cover the normal drawer, missing optional actions and edges. Device testing is still required.

## v0.8.4 — Game artwork

Horizontal game images in Overview, Games and Save Backups, plus a hero in Game Details. Local Steam custom artwork and librarycache take priority, followed by Steam CDN for known Steam titles and optional SteamGridDB exact-title fallback. Settings include artwork on/off, API key verification/removal and clearing the bounded 64 MiB image cache. Requests run only for visible artwork, with at most three simultaneous lookups; the scanner and cleanup are independent. Steam artwork files are never modified. Game Mode image rendering and controller navigation require device testing.

## v0.8.3 — focused scanning and render efficiency

Fresh global library and game metadata checks remain mandatory; cleanup and save operations no longer measure unrelated game directories. Save selection skips game-data size walks entirely. The full storage scan still measures all game data. The default UI memoizes game lists and summary metrics and guards against duplicate requests. Active Proton prefix checks also apply to shader-only cleanup. Navigation, layout and classic fallback remain unchanged. Actual SteamOS performance is not yet benchmarked.

## v0.8.2 — controller navigation

Native Decky text and dropdown controls, controller-selectable cleanup choices and acknowledgements, scoped directional focus for the sidebar, list, drawer and modal, and focus return to the selected game. Game Mode behavior requires device verification.

## v0.8.1 — focused interface

A restrained graphite interface, readable numeric hierarchy, flat lists, and a real storage ring. Existing cleanup and save workflows are unchanged. The classic interface remains available as a fallback. See [UI design review](docs/ui-design-review.md).

GameSweep is a fullscreen Decky Loader storage manager for SteamOS Game Mode.

## What's new in v0.8.0

- **Full four-way controller navigation** uses Steam's native `vgp_ondirection` / `BTakeFocus` focus system: D-pad or left analog moves up/down/left/right. A selects; B exits fullscreen or dismisses the confirmation dialog. The sidebar, results and confirmation modal are navigable without touch or mouse.
- New **Delete entire game data (prefix + shaders)** action appears when both compatdata and shader cache folders are present. Both paths and their combined estimated size are displayed in **one** irreversible-deletion confirmation. It does NOT uninstall the main game.
- Before combined deletion, both targets are checked: owner/status, Steam libraries, running processes and stable inodes. Any mismatch rejects the operation before deleting either. A filesystem error in the second removal can leave the first deleted; GameSweep explicitly reports partial deletion and requires a rescan.

### Safety of combined deletion

The action permanently removes all **GameSweep-managed game data** within that Steam library for the AppID: `steamapps/compatdata/<AppID>` and `steamapps/shadercache/<AppID>`. It does not delete Steam's game installation, downloads, external Wine prefixes, Steam Cloud data or other locations. Locally saved progress in compatdata may be lost. There is no undo or backup. Close the game first.

### Controller controls

| Control | Action |
|---|---|
| D-pad or left analog ↑ ↓ ← → | Move between sidebar, filters, game rows and action buttons |
| A | Select/activate the highlighted control |
| B | Exit fullscreen; close confirmation dialog if open |
| Right analog | Steam-native scrolling of long content when supported |

For unsupported versions of Steam's native focus tree, the handler leaves the event to Steam's default navigation rather than swallowing inputs.

## Previously available features

- The Decky panel provides an explicit Open GameSweep button; exit returns to Steam Home without disabling the plugin.
- Every scan result is labelled **Steam**, **Non-Steam**, or **Unknown source**, with source filters alongside status filters.
- Active Steam game manifests and Non-Steam `shortcuts.vdf` entries determine type. The last verified type is cached for use after uninstall/removal; unknown numbers are **never** guessed to be Non-Steam merely because they are large.
- **Installed-game data can be deleted too**, but only with an explicit installed-game override and two separate on-screen acknowledgements. The Python backend requires a different, stronger confirmation token for installed entries.
- Existing protections remain: re-scan before deleting, no arbitrary paths, blocked offline libraries, stable device+inode, symbolic-link protection, checks for running games and short-lived single-use confirmation tokens.

**Important:** GameSweep removes only the selected game's **compatdata (Proton prefix)** or **shader cache** directory. **It does NOT uninstall the actual game or remove its main installation files.** Deleting an installed game's compatdata can permanently erase local saves, configuration, or launcher data. Games may recreate the data the next time they run.

## Installation

1. Install Decky Loader on SteamOS.
2. Download **GameSweep-v0.8.11.zip** from [GitHub Releases](https://github.com/Viber85/game_sweeper/releases).
3. In Decky developer settings, select **Install Plugin from ZIP File** and choose the downloaded release ZIP.
4. Select GameSweep in the Decky menu and press Open GameSweep.
5. Open **Settings → Check for updates** to check GitHub Releases for future versions.

Use the **Release asset ZIP**, not GitHub's automatically generated source ZIP.

## Storage scan

- Detects installed Steam libraries on SSD, microSD and registered drives.
- Compares `steamapps/appmanifest_*.acf` with `compatdata` and `shadercache`.
- Parses binary `userdata/<id>/config/shortcuts.vdf` across Steam profiles for active Non-Steam entries and optional backup files for historical names.
- Caches known names and proven source types; a missing shortcut or manifest alone never proves a prefix is unused.
- Presents totals, disk usage rings, prefix/cache sizes, known game names and AppIDs.
- Entries with missing evidence are shown as **Unknown source**, not mislabelled.
- Reports inaccessible Steam libraries and refuses deletion while a registered library is offline.

## Deletion safety

1. Open a game row and choose **Delete compatdata** or **Delete shader cache**. Both are separate operations.
2. Review the folder path, selected data type, source, size and status.
3. Acknowledge permanent data loss.
4. If the game is installed, explicitly acknowledge **the game is still installed** in a second control.
5. Confirm permanent deletion. The backend re-checks current Steam metadata and directory identity before removing exactly the selected directory.

Save-only backup and restore are supported for recognized Proton games; no full-prefix backup, recycle bin, or restoration of deleted game installations exists. Close games and launchers before cleaning. The running-process check is best effort, so do not depend on it alone. The UI has **no bulk or unattended cleanup**.

## Updating

GameSweep checks `Viber85/game_sweeper` GitHub Release assets and asks Decky Loader to install the update through Decky's own installer. Releases include Mozilla's trusted CA certificate bundle (certifi) to verify HTTPS without disabling certificate checks.

## Developing

Requires Node.js 22+, npm and Python 3.10+.

```bash
npm install
npm run typecheck
npm run build
python -m unittest discover -s tests -v
```

GitHub Actions builds the plugin ZIP, runs frontend and backend tests and creates a versioned prerelease. It includes the bundled CA root certificates and license.

**Limitations:** Identification and cleanup depend on Steam metadata that may be incomplete, especially for deleted Non-Steam shortcuts. Automatic tests do not prove that the Game Mode navigation works on every Decky Loader version. Fullscreen auto-navigation, controller focus and installed-game removal should be tested on a real SteamOS device using disposable non-essential data first.

## Save Backup Manager (v0.8.0)

Only SAVE files are included: GameSweep does not back up whole Proton prefixes, game installs or shader caches.

- Open a game row and choose **Backup Saves** to preview discovered save files, sizes and source paths.
- Save detection uses an offline, save-tagged subset of Ludusavi Manifest by Steam AppID or exact known title.
- Steam and Non-Steam games in Proton Windows prefixes are supported when the rules match.
- Backups live outside the plugin at ~/.local/share/GameSweep/save-backups and survive plugin updates.
- Save Backups sidebar shows snapshots and lets you restore them after confirming possible overwrites.
- Saved files are SHA-256 verified before restoring; games must be closed.
- The prefix and combined-delete confirmation offer **Back up saves before deleting**.
- No match does NOT mean that the game has no saves. Empty backups are never created.
- Native Linux, registry-only, external Wine prefix, and Steam Cloud-only save locations are not supported yet.
- Restore is file-by-file, not transactional; an interrupted restore can be partial, but the backup remains untouched.
- Only explicitly save-tagged Ludusavi paths are bundled; the full Ludusavi detection engine is not implemented.
- Ludusavi Manifest is distributed under MIT license; see SAVE-RULES-LICENSE inside the release ZIP.

## v0.8.0 — Backup destination chooser and manual save detection

- In **Save Backups**, select **Choose backup folder**. The fullscreen folder
  browser supports Home, /run/media, /media and /mnt (internal, microSD and mounted drives).
- Each selection stores snapshots in a `GameSweep/save-backups` directory
  under the chosen folder. Default is `~/.local/share/GameSweep/save-backups`.
- The selected folder is remembered in Decky's plugin settings across updates.
  Existing snapshots remain visible after changing destination while their
  original drive is attached. A disconnected selected disk produces a clear error.
- The Backup Saves preview also includes **Change backup destination**.
- When a game's save location has no matching rules or existing files, GameSweep
  explains the detection failure and offers **Find save folder manually**.
- Manually browse only *inside the selected game's Proton C: drive*. You can
  select a specific game folder; the entire prefix and broad OS directories
  cannot be selected. Manual folders persist for the chosen AppID + library.
- **Important:** a user-selected folder backs up ALL regular files it
  contains, including configs if placed there. Inspect its contents carefully.
- There is also a reset to automatic detection.
- Games storing saves outside their Steam Proton prefix, such as some native
  Linux, Heroic/GOG or externally managed Wine prefixes, are not automatically
  supported by this picker. Their unrecognized save locations require later
  dedicated integrations; GameSweep never claims they are safely backed up.
- Backup/restore uses file hashes, temporary directories, and explicit
  overwriting confirmation. It never deletes originals during backup.


## v0.8.0 test UI

The Decky route `/gamesweep` now opens the new UI inspired by the GameSweep HTML prototype. It consolidates the navigation into Overview, Games, Save Backups and Settings; moves per-game actions into a details drawer; uses a single cleanup chooser and confirmation flow; and exposes the existing real backend for scan, rename lookup, save-only backup and restore, registered storage locations, manual save folder selection, and update checks. **No fake game data** is used in the Decky UI.

For regression testing, the old v0.7 interface remains available in Settings > Classic interface, mounted at `/gamesweep-classic`. The new interface is a TEST prerelease; Game Mode controller focus and layout must be verified on device before production adoption. Destructive cleanup still runs through the unchanged backend protections and explicit confirmations. The storage list and artwork placeholders use local metadata only.
