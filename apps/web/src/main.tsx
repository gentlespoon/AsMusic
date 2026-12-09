import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/roboto/400.css";
import "@fontsource/roboto/500.css";
import "@fontsource/roboto/700.css";
import { AppThemeProvider, HostProvider, App, getAppRouterBasename } from "@asmusic/ui";
import "./index.css";

const rootEl = document.getElementById("root");
if (!rootEl) {
  throw new Error("AsMusic: missing #root element");
}

createRoot(rootEl).render(
  // <StrictMode>
  <AppThemeProvider>
    <HostProvider>
      <BrowserRouter
        basename={getAppRouterBasename()}
        // No v7_startTransition: navigations wrapped in a transition are starved by
        // continuous playback updates and only commit once music is paused.
        future={{ v7_relativeSplatPath: true }}
      >
        <App />
      </BrowserRouter>
    </HostProvider>
  </AppThemeProvider>,
  // </StrictMode>
);
