import type { ReactNode } from "react";
import { useState } from "react";
import { Sidebar, type PageKey } from "./Sidebar";
import { TopBar } from "./TopBar";

interface AppShellProps {
  activePage: PageKey;
  onNavigate: (page: PageKey) => void;
  allowedPages?: Set<PageKey>;
  children: ReactNode;
}

export function AppShell({ activePage, onNavigate, allowedPages, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-dvh bg-clinic-canvas text-clinic-ink">
      <Sidebar activePage={activePage} onNavigate={onNavigate} allowedPages={allowedPages} />

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/30"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative h-full w-72 bg-white shadow-panel">
            <Sidebar
              mobile
              activePage={activePage}
              allowedPages={allowedPages}
              onNavigate={(page) => {
                onNavigate(page);
                setMobileOpen(false);
              }}
            />
          </div>
        </div>
      ) : null}

      <div className="min-w-0 flex-1">
        <TopBar onMenuClick={() => setMobileOpen(true)} />
        <main id="main-content" className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
