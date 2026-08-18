/**
 * -------------------------------------------------------
 * File Name    : main.tsx
 * Description  : Application entry point. Mounts the React
 *                tree onto the root DOM node.
 * Author       : AlphaVision Team
 * -------------------------------------------------------
 */
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/global.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
