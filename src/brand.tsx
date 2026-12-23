/** Visible branding is independent of Decky's persistent GameSweep plugin ID. */
export const APP_NAME = "UninstallKit";
export const APP_VERSION = "0.8.11";
export function UninstallKitIcon({className}:{className?:string}){
  return <svg className={className} viewBox="0 0 64 64" width="1em" height="1em" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M9 10h13v30c0 6 4 10 10 10 5 0 10-4 10-10V29l13-8v19C55 53 45 63 32 63S9 53 9 40z"/>
    <path d="M42 8h13v7l-13 8z"/>
  </svg>;
}
