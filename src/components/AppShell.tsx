import React, { useState } from 'react';
import {
  BatteryFull,
  ChevronLeft,
  Laptop,
  LayoutGrid,
  LogOut,
  Monitor,
  RotateCcw,
  Signal,
  Smartphone,
  Square,
  User,
  Wifi,
  X,
} from 'lucide-react';
import { useSchool } from '../context/SchoolContext';
import { MonitorFrame } from './MonitorFrame';
import { ThemeColorPicker } from './ThemeColorPicker';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface AppShellProps {
  title: string;
  subtitle: string;
  roleLabel: string;
  navItems: NavItem[];
  appBottomNavItems?: NavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  allowAppModeToggle?: boolean;
  onProfileClick?: () => void;
  children: React.ReactNode;
}

function getInitials(name: string): string {
  const parts = name
    .replace(/^(Dr\.|Mrs\.|Mr\.|Ms\.)\s+/i, '')
    .trim()
    .split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export function AppShell({
  title,
  subtitle,
  roleLabel,
  navItems,
  appBottomNavItems,
  activeTab,
  onSelectTab,
  allowAppModeToggle = false,
  onProfileClick,
  children,
}: AppShellProps) {
  const { session, setPortalMode, logout, resetDemoData, t } = useSchool();
  const [allAppsOpen, setAllAppsOpen] = useState(false);
  const isAppMode = allowAppModeToggle && session?.portalMode === 'app';
  const initials = getInitials(title);

  const currentTabItem = navItems.find((item) => item.id === activeTab);
  const isSubScreen = activeTab !== 'overview';

  // Tall, Narrow Android Smartphone Frame (Full-screen on actual phones, Android frame on desktop)
  if (isAppMode) {
    const bottomTabs = (appBottomNavItems || navItems).slice(0, 4);
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col items-center justify-center sm:py-4 sm:px-4 overflow-y-auto">
        {/* Desktop Preview Controls */}
        <div className="hidden sm:flex items-center justify-between gap-4 w-full max-w-[560px] mb-3 px-2">
          <div className="flex items-center gap-2 shrink-0">
            <Smartphone className="w-4 h-4 theme-text-accent shrink-0" />
            <span className="text-xs font-bold text-slate-700 whitespace-nowrap">
              {roleLabel} · Android App
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeColorPicker compact />
            <button
              type="button"
              onClick={() => setPortalMode('web')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>{t('webView')}</span>
            </button>
          </div>
        </div>

        {/* Tall & Narrow Android Phone Chassis (9:19 aspect ratio: 348x736) */}
        <div className="w-full min-h-screen sm:min-h-0 sm:w-[348px] sm:h-[736px] sm:rounded-[34px] sm:bg-slate-900 sm:p-[8px] sm:shadow-2xl sm:ring-1 sm:ring-slate-950/25 flex flex-col relative shrink-0">
          {/* Android Side Volume & Power Buttons */}
          <span
            aria-hidden="true"
            className="hidden sm:block absolute -right-[3px] top-32 w-[3px] h-14 bg-slate-700 rounded-r-sm"
          />
          <span
            aria-hidden="true"
            className="hidden sm:block absolute -right-[3px] top-52 w-[3px] h-10 bg-slate-700 rounded-r-sm"
          />

          {/* Inner Android AMOLED Display */}
          <div className="flex-1 min-h-0 bg-slate-50 sm:rounded-[26px] overflow-hidden flex flex-col relative">
            {/* Android Status Bar with Centered Punch-Hole Front Camera */}
            <div className="hidden sm:flex h-7 px-4 bg-white items-center justify-between text-[11px] font-semibold text-slate-900 shrink-0 select-none">
              <span className="tabular-nums w-14">12:30</span>
              <div className="w-3 h-3 rounded-full bg-slate-900 ring-1 ring-slate-700 flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-slate-600" />
              </div>
              <div className="flex items-center gap-1 text-slate-800 w-14 justify-end">
                <span className="text-[9px] font-bold tracking-tight">5G</span>
                <Signal className="w-3 h-3" />
                <Wifi className="w-3 h-3" />
                <BatteryFull className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Android Material-Style Top App Bar */}
            <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-2.5 h-13 flex items-center justify-between gap-2 shrink-0 z-20">
              <div className="flex items-center gap-2 min-w-0">
                {isSubScreen ? (
                  <button
                    type="button"
                    onClick={() => onSelectTab('overview')}
                    aria-label="Back to overview"
                    className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onProfileClick ?? (() => onSelectTab('profile'))}
                    aria-label="Open profile"
                    className="w-9 h-9 rounded-full theme-gradient-bg text-xs font-bold flex items-center justify-center shrink-0 shadow-sm cursor-pointer"
                  >
                    {initials}
                  </button>
                )}

                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-slate-900 truncate leading-tight">
                    {isSubScreen ? currentTabItem?.label || title : title}
                  </p>
                  <p className="text-[10px] font-medium text-slate-500 truncate">
                    {isSubScreen ? title : subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setAllAppsOpen(true)}
                  aria-label="All school features"
                  title="All features"
                  className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onProfileClick ?? (() => onSelectTab('profile'))}
                  aria-label={t('profile')}
                  className={`px-2 py-1.5 text-[10px] font-bold rounded-lg cursor-pointer flex items-center gap-1 transition-colors ${
                    activeTab === 'profile'
                      ? 'theme-btn-primary'
                      : 'theme-soft-surface border hover:opacity-90'
                  }`}
                >
                  <User className="w-3 h-3 shrink-0" />
                  <span>{t('profile')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPortalMode('web')}
                  aria-label={t('webView')}
                  title={t('webView')}
                  className="sm:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  <Laptop className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={logout}
                  aria-label={t('signOut')}
                  title={t('signOut')}
                  className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </header>

            {/* Scrollable Android App Content */}
            <main className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3 py-3 space-y-3">
              {children}
            </main>

            {/* Docked Bottom 4-Tab Navigation Bar */}
            <nav
              aria-label="Mobile app navigation"
              className="bg-white/95 backdrop-blur-md border-t border-slate-200 px-1.5 py-1 grid grid-cols-4 items-stretch gap-1 shrink-0 z-20"
            >
              {bottomTabs.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`min-h-[52px] py-1 flex flex-col items-center justify-center rounded-xl transition-colors cursor-pointer px-1 ${
                      active
                        ? 'theme-soft-surface font-semibold'
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="text-[10px] font-medium leading-[1.15] text-center mt-1 whitespace-normal break-words">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* Android System Navigation Bar */}
            <div className="hidden sm:flex h-6 bg-white border-t border-slate-100 items-center justify-center gap-12 shrink-0 select-none text-slate-400">
              <button
                type="button"
                onClick={() => {
                  if (allAppsOpen) setAllAppsOpen(false);
                  else onSelectTab('overview');
                }}
                aria-label="Android Back"
                className="p-1 hover:text-slate-700 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAllAppsOpen(false);
                  onSelectTab('overview');
                }}
                aria-label="Android Home"
                className="w-7 h-1 rounded-full bg-slate-400 hover:bg-slate-600 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setAllAppsOpen((prev) => !prev)}
                aria-label="All App Features"
                className="p-1 hover:text-slate-700 cursor-pointer"
              >
                <Square className="w-2.5 h-2.5" />
              </button>
            </div>

            {/* Android All-Features Bottom Sheet Drawer */}
            {allAppsOpen && (
              <div
                className="absolute inset-0 z-40 bg-slate-950/45 backdrop-blur-[2px] flex flex-col justify-end"
                onClick={() => setAllAppsOpen(false)}
              >
                <div
                  className="bg-white rounded-t-3xl px-4 pt-2.5 pb-5 shadow-2xl space-y-4 max-h-[82%] overflow-y-auto no-scrollbar"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto" />
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">All Portal Features</p>
                      <p className="text-[11px] text-slate-500">
                        Jump directly to any module
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAllAppsOpen(false)}
                      aria-label="Close features drawer"
                      className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {navItems.map((item) => {
                      const active = item.id === activeTab;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onSelectTab(item.id);
                            setAllAppsOpen(false);
                          }}
                          className={`min-h-[76px] p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer ${
                            active
                              ? 'theme-btn-primary border-transparent shadow-sm'
                              : 'bg-slate-50 border-slate-200/80 text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          <span className="shrink-0">{item.icon}</span>
                          <span className="text-[11px] font-semibold leading-tight whitespace-normal break-words">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAllAppsOpen(false);
                        setPortalMode('web');
                      }}
                      className="flex-1 min-h-[40px] px-3 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Laptop className="w-3.5 h-3.5" />
                      <span>{t('webView')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={logout}
                      className="min-h-[40px] px-4 py-2 text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t('signOut')}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Website Portal Layout inside a Realistic Computer Monitor Frame
  return (
    <MonitorFrame
      titleLabel={`${roleLabel} · ${t('webView')}`}
      urlPath={`/${session?.role ?? 'portal'}`}
      rightAction={
        allowAppModeToggle ? (
          <button
            type="button"
            onClick={() => setPortalMode('app')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:text-slate-900 hover:bg-slate-50 rounded-xl shadow-xs cursor-pointer whitespace-nowrap"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Switch to Android View</span>
          </button>
        ) : undefined
      }
    >
      {/* Website Portal Body: Fixed Sidebar (md+) + Fixed Top Header + Independent Scrollable Content */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden bg-slate-50">
        {/* Desktop Sidebar (visible at md: 768px+ so it always shows inside the monitor frame) */}
        <aside className="hidden md:flex md:flex-col md:w-56 lg:w-64 md:shrink-0 bg-white border-r border-slate-200 justify-between overflow-y-auto no-scrollbar">
          <div>
            <div className="px-4 py-4 border-b border-slate-200 flex items-center gap-3">
              <button
                type="button"
                onClick={onProfileClick ?? (() => onSelectTab('profile'))}
                className="w-10 h-10 rounded-xl theme-gradient-bg text-xs font-bold flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
              >
                {initials}
              </button>
              <div className="min-w-0">
                <p className="text-base font-bold tracking-tight text-slate-900 font-display whitespace-nowrap">
                  {t('brand')}
                </p>
                <p className="text-xs text-slate-500 truncate">{roleLabel}</p>
              </div>
            </div>

            <nav aria-label="Portal navigation" className="p-3 space-y-1">
              {navItems.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'theme-btn-primary font-semibold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-3 border-t border-slate-200 space-y-1">
            <button
              type="button"
              onClick={resetDemoData}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>Reset Sample Data</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>{t('signOut')}</span>
            </button>
          </div>
        </aside>

        {/* Right Workspace Column */}
        <div className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden">
          {/* Fixed Non-Clipping Top Bar */}
          <header className="shrink-0 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 truncate">
                {roleLabel} · {subtitle}
              </p>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate leading-snug">
                {title}
              </h1>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <ThemeColorPicker compact />

              {allowAppModeToggle && (
                <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPortalMode('web')}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white theme-text-accent shadow-xs cursor-pointer whitespace-nowrap"
                  >
                    <Monitor className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden lg:inline">{t('webView')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPortalMode('app')}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    <Smartphone className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden lg:inline">{t('appView')}</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={logout}
                className="md:hidden px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl cursor-pointer whitespace-nowrap"
              >
                {t('signOut')}
              </button>
            </div>
          </header>

          {/* Small-Screen Only Horizontal Tab Strip (shrink-0 & hidden scrollbar — no vertical arrows) */}
          <nav
            aria-label="Mobile web navigation"
            className="md:hidden shrink-0 bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
          >
            {navItems.map((item) => {
              const active = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'theme-btn-primary shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Independent Scrollable Workspace Content */}
          <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
            <div className="max-w-5xl mx-auto space-y-6">{children}</div>
          </main>
        </div>
      </div>
    </MonitorFrame>
  );
}
