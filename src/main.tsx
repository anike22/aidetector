import { useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { AppWrapper } from "./components/common/PageMeta.tsx";

const root = document.getElementById("root")!;
// The saved homepage is a browser snapshot, not React SSR markup. Mount
// alongside it so createRoot cannot clear the only copy during startup.
const prerendered = location.pathname === "/" && root.querySelector("h1");
const mount = prerendered ? document.createElement("div") : root;
if (prerendered) root.after(mount);

function Application() {
  useLayoutEffect(() => {
    if (!prerendered) return;
    // Swap in the same frame as the first React commit, before paint.
    root.remove();
    mount.id = "root";
  }, []);
  return <App />;
}

createRoot(mount).render(
  <AppWrapper>
    <Application />
  </AppWrapper>
);
