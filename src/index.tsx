import { ButtonItem, Navigation, Router, staticClasses } from "@decky/ui";
import { definePlugin, routerHook } from "@decky/api";
import { useState } from "react";
import { FaBroom } from "react-icons/fa";
import { GameSweepFullScreen } from "./fullscreen";
import { ModernGameSweep } from "./modern";
import { GAME_SWEEP_PATH, navigateGameSweep } from "./navigation";

function Launcher() {
  const [error,setError]=useState("");
  // Decky may remount its last selected panel when closing the QAM.
  // Never navigate from mount alone; open only when the user presses the button.
  function open(){
    setError("");
    try {navigateGameSweep(GAME_SWEEP_PATH,Navigation,Router);}
    catch(e){setError("Could not open GameSweep: "+String(e));}
  }
  return <div style={{padding:12}}>
    <ButtonItem layout="below" onClick={open}>Open GameSweep</ButtonItem>
    {error?<div role="alert" style={{marginTop:8}}>{error}</div>:null}
  </div>;
}

export default definePlugin(() => {
  routerHook.addRoute(GAME_SWEEP_PATH, ModernGameSweep);
  routerHook.addRoute("/gamesweep-classic", GameSweepFullScreen);
  return {
    name: "GameSweep",
    titleView: <div className={staticClasses.Title}>GameSweep</div>,
    icon: <FaBroom />,
    content: <Launcher />,
    onDismount() {
      routerHook.removeRoute(GAME_SWEEP_PATH);
      routerHook.removeRoute("/gamesweep-classic");
    }
  };
});
