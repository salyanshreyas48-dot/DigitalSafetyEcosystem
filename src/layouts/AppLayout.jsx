import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import FloatingAssistant from "../components/FloatingAssistant";
import { useLocation } from "react-router-dom";
export default function AppLayout() {
  const location = useLocation();
  return (
    <div className="flex min-h-screen flex-col bg-bg text-text-primary">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-brand-contrast"
      >
        Skip to main content
      </a>

      <Navbar />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10"
      >
        <Outlet />
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-sm text-text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>DigitalSafetyEcosystem</p>
          <p>Building safer digital habits for everyone.</p>
        </div>
      </footer>

      {location.pathname !== "/ai-assistant" && <FloatingAssistant />}
    </div>
  );
}
