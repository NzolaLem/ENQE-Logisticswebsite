import { createRoot } from "react-dom/client";
import App from "./App";

// NOTE: StrictMode is intentionally disabled here. The App component performs
// imperative DOM injection (running Framer's hydration scripts), which is not
// safe to run twice — StrictMode's double-invocation in dev would re-execute
// scripts and break hydration.
createRoot(document.getElementById("root")!).render(<App />);
