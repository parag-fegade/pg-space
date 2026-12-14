import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { CONFIG } from "./config.js";
import "./styles.css";

// Keep the browser tab title in sync with CONFIG.pgName
// (search engines and link previews read the static <title> in index.html).
document.title = `PG in Waghbil, Thane West for Boys & Girls | ${CONFIG.pgName}`;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
