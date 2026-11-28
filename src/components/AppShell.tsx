"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FlaskConical,
  HardHat,
  Info,
  LayoutDashboard,
  LogIn,
  Menu,
  Navigation,
  ParkingSquare,
  ScrollText,
  ShieldCheck,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { StatusBadge } from "./StatusBadge";
import { BottomStatusBar, type StatusBarPill } from "./BottomStatusBar";

interface NavItem {
  label: string;
  href: string;
  Icon: typeof ParkingSquare;
}

const PUBLIC_NAV: NavItem[] = [
  { label: "Peta & Parkir", href: "/", Icon: ParkingSquare },
  { label: "Perencanaan Rute", href: "/rute", Icon: Navigation },
  { label: "Jadwal & Halte", href: "/jadwal", Icon: Clock },
  { label: "Profil & Privasi", href: "/tentang", Icon: Info },
];

const FIELD_NAV: NavItem[] = [
  { label: "Input Lapangan", href: "/petugas", Icon: HardHat },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Monitoring", href: "/admin", Icon: LayoutDashboard },
  { label: "Rekap & Ekspor", href: "/admin/rekap", Icon: BarChart2 },
  { label: "Log Audit", href: "/admin/audit", Icon: ScrollText },
];

interface AppShellProps {
  children: ReactNode;
  pageTitle: string;
  breadcrumb: string;
  freshnessText?: string;
  roleLabel?: string;
  bottomPills?: StatusBarPill[];
  bottomSyncLabel?: string;
  /** Default false untuk halaman map full-height agar panel & peta mengisi tepat h-screen */
  scrollableContent?: boolean;
}

function JogjaTransitLogo({ compact }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-3 overflow-hidden focus-visible:rounded-lg"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-primary ring-1 ring-brand-accent/60">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-brand-accent"
        >
          <path
            d="M4 17V7C4 5.34315 5.34315 4 7 4H14C16.7614 4 19 6.23858 19 9C19 11.7614 16.7614 14 14 14H8.5V19"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="18" r="2.2" fill="#FFFFFF" />
        </svg>
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="block truncate font-display text-base font-bold tracking-tight text-white">
            Jogja Transit
          </span>
          <span className="block truncate text-[11px] font-medium tracking-wide text-sidebar-text-muted">
            Kota Yogyakarta · K31
          </span>
        </span>
      )}
    </Link>
  );
}

function SidebarNavGroups({
  pathname,
  collapsed,
  onNavigate,
}: {
  pathname: string;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const renderGroup = (title: string, items: NavItem[]) => (
    <div className="space-y-1">
      {!collapsed && (
        <p className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wider text-sidebar-text-muted/80 uppercase">
          {title}
        </p>
      )}
      {collapsed && <div className="my-2 border-t border-sidebar-border" />}
      <ul className="space-y-1">
        {items.map(({ label, href, Icon }) => {
          const isActive =
            href === "/"
              ? pathname === "/"
              : href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                title={collapsed ? label : undefined}
                className={cn(
                  "flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150",
                  collapsed && "justify-center px-2",
                  isActive
                    ? "border-l-2 border-brand-accent bg-sidebar-active font-semibold text-sidebar-text-active"
                    : "text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-text-active"
                )}
              >
                <Icon
                  className="h-5 w-5 shrink-0"
                  strokeWidth={isActive ? 2 : 1.5}
                  aria-hidden="true"
                />
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <nav aria-label="Navigasi utama aplikasi" className="flex-1 overflow-y-auto px-3 py-2">
      {renderGroup("Publik (Komuter)", PUBLIC_NAV)}
      {renderGroup("Petugas Lapangan", FIELD_NAV)}
      {renderGroup("Dishub / Operator", ADMIN_NAV)}
    </nav>
  );
}

export function AppShell({
  children,
  pageTitle,
  breadcrumb,
  freshnessText = "Diperbarui 09:45 WIB",
  roleLabel = "Publik · Zero PII",
  bottomPills,
  bottomSyncLabel,
  scrollableContent = false,
}: AppShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDialogElement>(null);

  const openDrawer = useCallback(() => {
    setDrawerOpen(true);
    drawerRef.current?.showModal();
  }, []);

  const closeDrawer = useCallback(() => {
    drawerRef.current?.close();
    setDrawerOpen(false);
  }, []);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    const handleClose = () => setDrawerOpen(false);
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-bg-base">
      {/* Desktop Left Sidebar (ASCEND dark forest authority) */}
      <aside
        className={cn(
          "hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar-bg transition-[width] duration-200 ease-out lg:flex",
          collapsed ? "w-[68px]" : "w-60"
        )}
        aria-label="Panel navigasi samping"
      >
        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-sidebar-border px-3",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          <JogjaTransitLogo compact={collapsed} />
        </div>

        <SidebarNavGroups pathname={pathname} collapsed={collapsed} />

        {/* Bottom Auth & Collapse Controls */}
        <div className="shrink-0 border-t border-sidebar-border p-3 space-y-2">
          <Link
            href="/masuk"
            className={cn(
              "flex min-h-10 items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-sidebar-text transition-colors hover:bg-sidebar-hover hover:text-white",
              collapsed && "justify-center px-2"
            )}
            title={collapsed ? "Masuk Petugas / Admin" : undefined}
          >
            <LogIn className="h-4 w-4 shrink-0 text-brand-accent" aria-hidden="true" />
            {!collapsed && (
              <span className="truncate">Masuk Petugas / Dishub</span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Perluas sidebar" : "Ciutkan sidebar"}
            aria-expanded={!collapsed}
            className={cn(
              "flex min-h-9 w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-sidebar-text-muted transition-colors hover:bg-sidebar-hover hover:text-white",
              collapsed && "justify-center px-2"
            )}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Ciutkan Menu</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Modal Drawer (<dialog> sesuai navigation-drawer guidance) */}
      <dialog
        ref={drawerRef}
        id="mobile-nav-drawer"
        aria-label="Menu navigasi Jogja Transit"
        onClick={(e) => {
          if (e.target === drawerRef.current) closeDrawer();
        }}
        className="m-0 h-dvh max-h-dvh w-72 max-w-[85vw] border-r border-sidebar-border bg-sidebar-bg p-0 text-sidebar-text backdrop:bg-black/50"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-sidebar-border px-4">
            <JogjaTransitLogo />
            <button
              type="button"
              onClick={closeDrawer}
              autoFocus
              aria-label="Tutup menu navigasi"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-sidebar-text hover:bg-sidebar-hover hover:text-white"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <SidebarNavGroups
            pathname={pathname}
            collapsed={false}
            onNavigate={closeDrawer}
          />
          <div className="border-t border-sidebar-border p-3">
            <Link
              href="/masuk"
              onClick={closeDrawer}
              className="flex min-h-11 items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-sidebar-text hover:bg-sidebar-hover hover:text-white"
            >
              <LogIn className="h-4 w-4 text-brand-accent" aria-hidden="true" />
              <span>Masuk Petugas / Dishub</span>
            </Link>
          </div>
        </div>
      </dialog>

      {/* Right Column: Top Header + Workspace + Optional Bottom Status Bar */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border-muted bg-surface px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Buka menu navigasi"
              aria-controls="mobile-nav-drawer"
              aria-expanded={drawerOpen}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-muted bg-surface text-text-primary hover:bg-surface-raised lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <p className="hidden text-[11px] font-medium text-text-secondary sm:block">
                Jogja Transit / <span className="text-brand-primary">{breadcrumb}</span>
              </p>
              <p className="truncate font-display text-base font-bold text-text-primary sm:text-lg">
                {pageTitle}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <StatusBadge variant="simulasi" className="hidden sm:inline-flex" />

            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-raised px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-brand-primary">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">{freshnessText}</span>
              <span className="md:hidden">09:45 WIB</span>
            </span>

            <Link
              href="/masuk"
              className="hidden items-center gap-1.5 rounded-lg border border-border-muted bg-surface-inset px-2.5 py-1.5 text-xs font-medium text-text-primary transition-colors hover:border-brand-primary hover:bg-surface-raised md:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
              <span>{roleLabel}</span>
            </Link>
          </div>
        </header>

        {/* Mobile quick PoC indicator */}
        <div className="flex items-center justify-between border-b border-sky-200 bg-alert-info-bg px-4 py-1 text-[11px] font-medium text-alert-info sm:hidden">
          <span className="inline-flex items-center gap-1">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            Data Simulasi PoC (Zero PII)
          </span>
          <span>{roleLabel}</span>
        </div>

        <main
          id="main-content"
          tabIndex={-1}
          className={cn(
            "min-h-0 flex-1 focus:outline-none",
            scrollableContent ? "scroll-panel" : "flex overflow-hidden"
          )}
        >
          {children}
        </main>

        {bottomPills && bottomPills.length > 0 && (
          <BottomStatusBar
            pills={bottomPills}
            lastSyncLabel={bottomSyncLabel ?? freshnessText}
          />
        )}
      </div>
    </div>
  );
}
