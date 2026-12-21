import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { EvidenceDrawer } from "@/components/shared/EvidenceDrawer";
import { AuthModal } from "@/components/auth/AuthModal";
import { useAppStore } from "@/stores/appStore";
import { cn } from "@/lib/utils";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function AppShell() {
  const { sidebarCollapsed, dashboardTheme } = useAppStore();

  return (
    <div
      data-dashboard-theme={dashboardTheme}
      className="dashboard-glass relative flex min-h-screen text-text-primary antialiased overflow-x-hidden transition-colors duration-300 font-ranade inner-app"
    >
      <ScrollToTop />

      {/* ══════════════════════════════════════════════════════════
          ── FROSTED GLASS AMBIENT BACKDROP ──
          Scoped strictly to Website Dashboard (AppShell).
          ══════════════════════════════════════════════════════════ */}
      <div className="dg-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden select-none">
        {/* Soft Refractive Color Orbs behind Frosted Panels */}
        <div className="dg-orb-a absolute -top-[12%] right-[12%] h-[620px] w-[620px] rounded-full blur-[120px] animate-orb-1" />
        <div className="dg-orb-b absolute top-[18%] -left-[8%] h-[660px] w-[660px] rounded-full blur-[130px] animate-orb-2" />
        <div className="dg-orb-c absolute bottom-[4%] right-[4%] h-[580px] w-[580px] rounded-full blur-[125px] animate-orb-3" />
        <div className="dg-orb-d absolute bottom-[26%] left-[24%] h-[480px] w-[480px] rounded-full blur-[130px]" />
      </div>

      {/* Detached Floating Glass Sidebar */}
      <Sidebar />

      {/* Main Floating Glass Viewport */}
      <main
        className={cn(
          "relative flex-1 flex flex-col min-w-0 p-3 sm:p-4 lg:p-5 gap-3 sm:gap-4 lg:gap-5 transition-all duration-250 ease-out z-10",
          sidebarCollapsed
            ? "ml-[72px] sm:ml-[76px] lg:ml-[80px]"
            : "ml-[228px] sm:ml-[232px] lg:ml-[236px]"
        )}
      >
        <Header />
        <div className="dg-frame flex-1 rounded-[28px] p-4 sm:p-6 lg:p-7">
          <Outlet />
        </div>
      </main>

      {/* Global Evidence Provenance Drawer */}
      <EvidenceDrawer />

      {/* Global Authentication Modal with Crypto Trends Newsreel */}
      <AuthModal />
    </div>
  );
}
