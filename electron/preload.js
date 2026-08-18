/**
 * -------------------------------------------------------
 * File Name    : preload.js
 * Description  : Electron preload script. Reserved bridge
 *                between the main process and the renderer.
 *                No IPC handlers are wired up yet since this
 *                build is frontend UI only.
 * Author       : AlphaVision Team
 * -------------------------------------------------------
 */
import { contextBridge } from "electron";

contextBridge.exposeInMainWorld("alphaVision", {
  version: "0.1.0",
});
