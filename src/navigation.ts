// Shared native routing for both interfaces. Never unload the Decky plugin
// to leave its fullscreen page. No auto-open timer remains in the panel.
export const GAME_SWEEP_PATH = "/gamesweep";
export const STEAM_HOME_PATH = "/library/home";
type NativeRouter = { CloseSideMenus?: () => void; Navigate: (path:string) => void };
type NativeNavigation = { Navigate: (path:string) => void };
export function navigateGameSweep(path:string, navigation:NativeNavigation, router:NativeRouter):void {
  try {router.CloseSideMenus?.();} catch {/* Closing the QAM is best effort. */}
  try {navigation.Navigate(path);}
  catch {router.Navigate(path);}
}
