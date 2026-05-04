import { useEffect, useRef } from "react";
import pageHtml from "../../index.html?raw";

// Script types the browser will execute. Anything else (e.g. Framer's
// "framer/appear" config blocks) stays in the DOM as inert data — Framer's
// runtime reads them via getElementById, they're not meant to run.
const EXECUTABLE_TYPES = new Set([
  "",
  "text/javascript",
  "application/javascript",
  "module",
]);

function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const doc = new DOMParser().parseFromString(pageHtml, "text/html");

    // 1. Merge the original <head> into our document. Skip charset/viewport
    // (already set in our index.html) so we don't duplicate them.
    Array.from(doc.head.children).forEach((node) => {
      if (node.tagName === "TITLE") {
        document.title = node.textContent ?? document.title;
        return;
      }
      if (node.tagName === "META") {
        if (node.hasAttribute("charset")) return;
        if (node.getAttribute("name") === "viewport") return;
      }
      document.head.appendChild(node.cloneNode(true));
    });

    // 2. Drop the original body markup into our container. Scripts injected
    // this way are inert (innerHTML never executes <script>), so we replace
    // them in step 3.
    container.innerHTML = doc.body.innerHTML;

    // Strip Framer's free-tier "New Template / More templates" promo overlay
    // entirely. If a runtime script later queries these IDs and gets null, it
    // should no-op rather than throw.
    container.querySelector("#__framer-badge-container")?.remove();
    container.querySelector("#template-overlay")?.remove();

    // 3. For every <script> with an executable type, swap it for a freshly
    // created element so the browser parses and runs it. Order is preserved.
    const scripts = Array.from(container.querySelectorAll("script"));
    scripts.forEach((oldScript) => {
      const type = (oldScript.getAttribute("type") ?? "").toLowerCase();
      if (!EXECUTABLE_TYPES.has(type)) return;

      const newScript = document.createElement("script");
      for (const attr of Array.from(oldScript.attributes)) {
        newScript.setAttribute(attr.name, attr.value);
      }
      newScript.text = oldScript.textContent ?? "";
      oldScript.parentNode?.replaceChild(newScript, oldScript);
    });
  }, []);

  return <div ref={containerRef} />;
}

export default App;
