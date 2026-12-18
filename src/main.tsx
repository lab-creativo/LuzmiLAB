import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
createRoot(document.getElementById("root")!).render(<App />);
if (
  import.meta.env.MODE === "production" &&
  "serviceWorker" in navigator &&
  location.protocol === "https:"
)
  navigator.serviceWorker.register("/sw.js");
