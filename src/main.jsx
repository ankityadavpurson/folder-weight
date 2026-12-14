import { createRoot } from "react-dom/client";
import { ThemeProvider } from "xedonium/theme";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <ThemeProvider storageKey="folder-weight-theme" defaultTheme="dark">
    <App />
  </ThemeProvider>
);
