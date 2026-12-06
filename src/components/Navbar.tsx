import React, { useState } from 'react';
import {
  Users,
  Search,
  PlusCircle,
  ShieldCheck,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  X,
  AlertCircle,
  PhoneCall,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenReportMissing: () => void;
  onOpenReportFound: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  pendingCount?: number;
}

const desktopNavItemClass = (isActive: boolean) =>
  `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm transition-all duration-200 ${
    isActive
      ? 'bg-blue-50 font-semibold text-blue-700 shadow-sm ring-1 ring-blue-100/80'
      : 'font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-950'
  }`;

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  onOpenReportMissing,
  onOpenReportFound,
  onOpenAuth,
  pendingCount = 0,
}) => {
  const { user, isAuthenticated, isUser, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tab: string) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/90 shadow-[0_4px_24px_rgba(15,23,42,0.05)] backdrop-blur-xl">
      {/* Top Emergency Hotline Banner */}
      <div className="border-b border-slate-800/80 bg-slate-950 px-4 py-2 text-[11px] text-white sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.65)] animate-pulse" />
            <span className="text-slate-300">Need urgent help? Call an emergency hotline:</span>
            <a href="tel:999" className="inline-flex items-center gap-1 rounded-full border border-rose-300/15 bg-rose-400/10 px-2.5 py-1 font-bold text-rose-200 transition-colors hover:bg-rose-400/20 hover:text-white">
              <PhoneCall className="w-3 h-3" /> 999 / 109 / (800) 555-0199
            </a>
          </div>
          <div className="hidden items-center gap-2.5 text-[10px] font-medium tracking-wide text-slate-400 md:flex">
            <span className="h-1 w-1 rounded-full bg-emerald-400" />
            <span>Community-led response</span>
            <span className="text-slate-600">•</span>
            <span>Verified guardian network</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-10">
        <div className="flex h-[70px] items-center justify-between">
          {/* Brand Logo */}
          <button
            onClick={() => handleNavClick('home')}
            className="group flex items-center gap-3 rounded-xl text-left"
            aria-label="Reunite home"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md shadow-blue-900/15 ring-1 ring-blue-700/10 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[22px] font-extrabold tracking-tight text-slate-950">Reunite</span>
                <span className="rounded-md border border-blue-100 bg-blue-50/80 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-blue-700">
                  Finder
                </span>
              </div>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
            <button
              onClick={() => handleNavClick('home')}
              aria-current={currentTab === 'home' ? 'page' : undefined}
              className={`${desktopNavItemClass(currentTab === 'home')} px-3.5`}
            >
              Home
            </button>

            <button
              onClick={() => handleNavClick('search')}
              aria-current={currentTab === 'search' ? 'page' : undefined}
              className={`${desktopNavItemClass(currentTab === 'search')} px-3.5`}
            >
              <Search className="w-4 h-4" />
              <span>Search reports</span>
            </button>

            <div aria-hidden="true" className="mx-1 h-6 w-px bg-slate-200/80" />

            {/* Quick Action: Report Missing */}
            <button
              onClick={onOpenReportMissing}
              className="flex items-center gap-1.5 rounded-xl border border-rose-200/80 bg-rose-50/80 px-3 py-2 text-xs font-bold text-rose-700 shadow-sm shadow-rose-900/[0.03] transition-all hover:border-rose-300 hover:bg-rose-100"
            >
              <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
              <span>Report missing</span>
            </button>

            {/* Quick Action: Report Found */}
            <button
              onClick={onOpenReportFound}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/80 px-3 py-2 text-xs font-bold text-emerald-700 shadow-sm shadow-emerald-900/[0.03] transition-all hover:border-emerald-300 hover:bg-emerald-100"
            >
              <PlusCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Report found</span>
            </button>

            {/* Dashboard Link if Logged In */}
            {isUser && (
              <button
                onClick={() => handleNavClick('dashboard')}
                aria-current={currentTab === 'dashboard' ? 'page' : undefined}
                className={desktopNavItemClass(currentTab === 'dashboard')}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>My reports</span>
              </button>
            )}

            {/* Admin Portal Link - Always accessible */}
            <button
              onClick={() => handleNavClick('admin')}
              aria-current={currentTab === 'admin' ? 'page' : undefined}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                currentTab === 'admin'
                  ? 'border-purple-700 bg-purple-700 text-white shadow-sm shadow-purple-900/15'
                  : 'border-purple-200 bg-purple-50/80 text-purple-700 hover:border-purple-300 hover:bg-purple-100'
              }`}
            >
              <ShieldCheck className={`w-4 h-4 ${currentTab === 'admin' ? 'text-purple-100' : 'text-purple-600'}`} />
              <span>Admin Portal</span>
              {pendingCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                  {pendingCount}
                </span>
              )}
            </button>
          </nav>

          {/* Desktop Right Auth Section */}
          <div className="hidden items-center gap-4 xl:flex">
            <div aria-hidden="true" className="h-6 w-px bg-slate-200/80" />
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <div className="flex flex-col text-right">
                  <span className="text-xs font-bold leading-tight text-slate-800">{user.name}</span>
                  <span className="flex items-center justify-end gap-1 text-[10px] font-medium text-slate-500">
                    <span
                      className={`inline-block w-1.5 h-1.5 rounded-full ${
                        user.role === 'admin' ? 'bg-purple-500' : 'bg-emerald-500'
                      }`}
                    />
                    {user.role === 'admin' ? 'Administrator' : 'Guardian'}
                  </span>
                </div>
                <button
                  onClick={() => void logout()}
                  title="Log out"
                  aria-label="Log out"
                  className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="rounded-lg px-2 py-2 text-sm font-semibold text-slate-700 transition-colors hover:text-blue-600"
                >
                  Sign in
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-lg"
                >
                  Create account
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 xl:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl border border-slate-200/80 bg-white p-2.5 text-slate-600 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation-menu"
          aria-label="Mobile navigation"
          className="space-y-2 border-t border-slate-200/80 bg-white/95 px-4 pb-6 pt-4 shadow-[0_18px_32px_rgba(15,23,42,0.08)] backdrop-blur-xl animate-in xl:hidden"
        >
          <button
            onClick={() => handleNavClick('home')}
            aria-current={currentTab === 'home' ? 'page' : undefined}
            className={`w-full rounded-xl px-3.5 py-3 text-left text-sm transition-colors ${
              currentTab === 'home'
                ? 'bg-blue-50 font-bold text-blue-700 ring-1 ring-blue-100'
                : 'font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => handleNavClick('search')}
            aria-current={currentTab === 'search' ? 'page' : undefined}
            className={`flex w-full items-center gap-2 rounded-xl px-3.5 py-3 text-left text-sm transition-colors ${
              currentTab === 'search'
                ? 'bg-blue-50 font-bold text-blue-700 ring-1 ring-blue-100'
                : 'font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Search reports</span>
          </button>
          <div className="grid grid-cols-2 gap-2 pt-2 pb-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenReportMissing();
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200/80 bg-rose-50 px-3 py-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100"
            >
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>Report missing</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenReportFound();
              }}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50 px-3 py-3 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100"
            >
              <PlusCircle className="w-4 h-4 text-emerald-600" />
              <span>Report found</span>
            </button>
          </div>

          {isUser && (
            <button
              onClick={() => handleNavClick('dashboard')}
              aria-current={currentTab === 'dashboard' ? 'page' : undefined}
              className={`flex w-full items-center gap-2 rounded-xl px-3.5 py-3 text-left text-sm transition-colors ${
                currentTab === 'dashboard'
                  ? 'bg-indigo-50 font-bold text-indigo-700 ring-1 ring-indigo-100'
                  : 'font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-950'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>My reports</span>
            </button>
          )}

          {/* Admin Portal Link */}
          <button
            onClick={() => handleNavClick('admin')}
            aria-current={currentTab === 'admin' ? 'page' : undefined}
            className={`flex w-full items-center justify-between rounded-xl px-3.5 py-3 text-left text-sm transition-colors ${
              currentTab === 'admin'
                ? 'bg-purple-100 font-bold text-purple-800 ring-1 ring-purple-200'
                : 'bg-purple-50 font-medium text-purple-700 hover:bg-purple-100'
            }`}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-purple-600" />
              <span>Admin Portal</span>
            </div>
            {pendingCount > 0 && (
              <span className="text-xs bg-amber-500 text-white font-bold px-2 py-0.5 rounded-full">
                {pendingCount} pending
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
              <div>
                <p className="text-sm font-bold text-slate-800">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.email}</p>
              </div>
              <button
                onClick={() => {
                  void logout();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-1 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100"
              >
                <LogOut className="w-3.5 h-3.5" />
                Log out
              </button>
            </div>
          ) : (
            <div className="flex gap-2 border-t border-slate-200 pt-3">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('login');
                }}
                className="flex-1 rounded-xl border border-slate-300 py-2.5 text-center text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
              >
                Sign in
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth('register');
                }}
                className="flex-1 rounded-xl bg-blue-600 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Create account
              </button>
            </div>
          )}
        </nav>
      )}
    </header>
  );
};
