import React, { useState } from 'react';
import {
  Search,
  AlertCircle,
  PlusCircle,
  Users,
  ShieldCheck,
  HeartHandshake,
  ArrowRight,
  Sparkles,
  PhoneCall,
  Clock,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { Report, DashboardStats } from '../types/index.ts';
import { ReportCard } from '../components/ReportCard.tsx';
import { useAuth } from '../context/AuthContext.tsx';

interface HomePageProps {
  reports: Report[];
  stats: DashboardStats;
  onNavigateToSearch: () => void;
  onOpenReportMissing: () => void;
  onOpenReportFound: () => void;
  onViewDetails: (report: Report) => void;
  onPrintPoster: (report: Report) => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onQuickSearch?: (location: string, category: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  reports,
  stats,
  onNavigateToSearch,
  onOpenReportMissing,
  onOpenReportFound,
  onViewDetails,
  onPrintPoster,
  onOpenAuth,
}) => {
  const { isAuthenticated } = useAuth();
  const [quickLocation, setQuickLocation] = useState('');
  const [quickCategory, setQuickCategory] = useState('all');

  // Active missing and recent alerts
  const urgentReports = reports.slice(0, 6);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigateToSearch();
  };

  return (
    <div className="page-shell max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-sans text-slate-900">
      {/* Geometric Balance Split Hero Section */}
      <section className="stagger-grid grid animate-in grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.8fr)] lg:gap-6">
        {/* Left / Main Hero Card */}
        <div className="surface-card relative flex min-h-[390px] flex-col justify-center overflow-hidden rounded-[30px] border border-blue-100/80 bg-gradient-to-br from-white via-white to-blue-50/80 p-7 shadow-[0_16px_44px_rgba(30,64,175,0.08)] sm:p-10 lg:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-100/60 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-36 left-1/4 h-64 w-64 rounded-full bg-indigo-100/40 blur-3xl" />
          <div className="relative mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-bold text-blue-700 shadow-sm shadow-blue-900/[0.03]">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            <span>Community-powered missing and found person network</span>
          </div>

          <div className="relative z-10 max-w-2xl xl:pr-36">
            <h1 className="mb-5 text-[2.55rem] font-extrabold leading-[1.04] tracking-[-0.055em] text-slate-950 sm:text-5xl lg:text-[56px]">
              Bringing loved ones <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-600 bg-clip-text text-transparent">
                back home.
              </span>
            </h1>

            <p className="mb-8 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              Reunite helps families and communities report missing people, share information about
              people who have been found, and support safe reunions.
            </p>

            {/* Large Action Buttons with Colored Glow Shadows */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={onOpenReportMissing}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-rose-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-600/15 transition-all hover:-translate-y-0.5 hover:bg-rose-700"
              >
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>Report missing</span>
              </button>

              <button
                onClick={onOpenReportFound}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/15 transition-all hover:-translate-y-0.5 hover:bg-emerald-700"
              >
                <PlusCircle className="h-5 w-5 shrink-0" />
                <span>Report found</span>
              </button>

              <button
                onClick={onNavigateToSearch}
                className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
              >
                <Search className="h-4 w-4 text-slate-600" />
                <span>Search</span>
              </button>
            </div>

            {!isAuthenticated && (
              <p className="mt-6 text-xs leading-5 text-slate-500">
                Are you a guardian or community volunteer?{' '}
                <button
                  onClick={() => onOpenAuth('register')}
                  className="font-bold text-blue-700 underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
                >
                  Create an account
                </button>{' '}
                to manage reports and receive nearby alerts.
              </p>
            )}
          </div>

          <div aria-hidden="true" className="pointer-events-none absolute -right-4 top-1/2 hidden h-[300px] w-[300px] -translate-y-1/2 items-center justify-center xl:flex">
            <div className="absolute inset-7 rounded-full border border-blue-200/60" />
            <div className="absolute inset-14 rounded-full border border-dashed border-indigo-200/70" />
            <div className="absolute right-5 top-6 h-3 w-3 rounded-full bg-blue-400 shadow-[0_0_16px_rgba(59,130,246,0.6)]" />
            <div className="absolute bottom-9 left-7 h-2.5 w-2.5 rounded-full bg-indigo-400" />
            <div className="relative flex h-36 w-36 items-center justify-center rounded-[34px] bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-2xl shadow-blue-900/20 ring-8 ring-white/80">
              <Users className="h-14 w-14 stroke-[1.5]" />
            </div>
            <div className="absolute left-3 top-16 flex h-12 w-12 items-center justify-center rounded-2xl border border-white bg-white text-emerald-600 shadow-lg shadow-slate-900/10">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="absolute bottom-11 right-1 flex h-12 w-12 items-center justify-center rounded-2xl border border-white bg-white text-rose-500 shadow-lg shadow-slate-900/10">
              <HeartHandshake className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Right / Quick Search Panel */}
        <div className="surface-card relative flex w-full flex-col justify-between overflow-hidden rounded-[30px] border border-blue-100/80 bg-gradient-to-br from-white via-white to-blue-50/70 p-6 text-slate-900 shadow-[0_16px_44px_rgba(30,64,175,0.07)] sm:p-7 lg:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-52 w-52 rounded-full bg-indigo-100/60 blur-3xl" />
          <div>
            <div className="relative mb-4 flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                <Search className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold tracking-tight text-slate-950">Quick Search</h3>
            </div>
            <p className="relative mb-6 text-sm leading-6 text-slate-500">
              Search for missing-person and found-person reports in your area.
            </p>

            <form onSubmit={handleQuickSearchSubmit} className="relative space-y-4">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  City, neighborhood, or landmark
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="e.g. your city, neighborhood, or a nearby landmark"
                    value={quickLocation}
                    onChange={(e) => setQuickLocation(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white/80 py-3 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-blue-400 focus:bg-white focus:outline-hidden focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Age group
                </label>
                <select
                  value={quickCategory}
                  onChange={(e) => setQuickCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-3 text-sm text-slate-900 transition-all focus:border-blue-400 focus:bg-white focus:outline-hidden focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="all">All age groups</option>
                  <option value="child">Children (ages 0–12)</option>
                  <option value="teen">Teens (ages 13–17)</option>
                  <option value="adult">Adults (ages 18–59)</option>
                  <option value="elderly">Older adults (ages 60+)</option>
                </select>
              </div>

              <button
                type="submit"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:from-blue-700 hover:to-indigo-700"
              >
                <Search className="h-4 w-4" />
                <span>Search cases</span>
              </button>
            </form>
          </div>

          <div className="relative mt-6 flex items-center justify-between border-t border-blue-100/80 pt-4 text-xs text-slate-500">
            <span>Public cases</span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-700">{stats.total} total</span>
          </div>
        </div>
      </section>

      {/* Balanced Metric Cards */}
      <section className="stagger-grid grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="surface-card rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total reports
            </span>
            <span className="w-2 h-2 rounded-full bg-slate-400" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">{stats.total}</div>
          <p className="text-xs text-slate-500 mt-1">Reports submitted to date</p>
        </div>

        <div className="surface-card rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
              Active missing-person reports
            </span>
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          </div>
          <div className="text-3xl font-extrabold text-rose-600">{stats.missing}</div>
          <p className="text-xs text-slate-500 mt-1">Currently being searched for</p>
        </div>

        <div className="surface-card rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              People reported found
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-600">{stats.found}</div>
          <p className="text-xs text-slate-500 mt-1">Reports of people who have been found</p>
        </div>

        <div className="surface-card rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
              Reunited
            </span>
            <span className="w-2 h-2 rounded-full bg-teal-500" />
          </div>
          <div className="text-3xl font-extrabold text-teal-600">{stats.reunited}</div>
          <p className="text-xs text-slate-500 mt-1">Reports marked as resolved</p>
        </div>
      </section>

      {/* Recent Reports Grid */}
      <section className="space-y-4">
        <div className="page-section-heading shrink-0 sm:flex-row sm:items-end">
          <div>
            <h2 className="page-section-title text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Recent cases
            </h2>
            <p className="page-section-description text-sm">
              Recent missing-person and found-person reports shared with the community
            </p>
          </div>

          <button
            onClick={onNavigateToSearch}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
          >
            <span>View all cases</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {urgentReports.length === 0 ? (
          <div className="surface-card rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
            No public cases are available yet.
          </div>
        ) : (
          <div className="stagger-grid grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {urgentReports.map((report) => (
              <ReportCard
                key={report.id}
                report={report}
                onViewDetails={onViewDetails}
                onPrintPoster={onPrintPoster}
              />
            ))}
          </div>
        )}
      </section>

      {/* How Reunite Works (4 Step Flow) */}
      <section className="surface-card rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="page-section-title text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mb-2">
            How Reunite Works
          </h2>
          <p className="page-section-description text-sm">
            Here’s how reports are reviewed and shared to help people reconnect safely.
          </p>
        </div>

        <div className="stagger-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Step 1 */}
          <div className="surface-card relative rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="w-9 h-9 rounded-lg bg-blue-600 text-white font-bold text-sm flex items-center justify-center mb-3">
              1
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1.5">Submit a report</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Share a clear photo, the last-seen or found location and time, clothing details, and a contact number.
            </p>
          </div>

          {/* Step 2 */}
          <div className="surface-card relative rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="w-9 h-9 rounded-lg bg-purple-600 text-white font-bold text-sm flex items-center justify-center mb-3">
              2
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1.5">Report review</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              An administrator reviews each report before it is shared publicly.
            </p>
          </div>

          {/* Step 3 */}
          <div className="surface-card relative rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="w-9 h-9 rounded-lg bg-rose-600 text-white font-bold text-sm flex items-center justify-center mb-3">
              3
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1.5">Share with the community</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Approved reports and printable flyers are available to nearby community members.
            </p>
          </div>

          {/* Step 4 */}
          <div className="surface-card relative rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white font-bold text-sm flex items-center justify-center mb-3">
              4
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1.5">Confirm a reunion</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Contact the person listed on the report and update the case once everyone is safely reunited.
            </p>
          </div>
        </div>
      </section>

      {/* Emergency Callout Banner */}
      <section className="surface-card flex flex-col items-center justify-between gap-6 rounded-2xl border border-slate-700/50 bg-slate-800 p-6 text-white shadow-xs sm:p-8 md:flex-row">
        <div className="space-y-1.5 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
            <h3 className="text-lg sm:text-xl font-bold tracking-tight">Need urgent help?</h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            If someone is in immediate danger or needs urgent assistance, contact your local emergency services.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:999"
            className="px-5 py-2.5 rounded-lg bg-rose-600 text-white font-bold text-xs hover:bg-rose-500 flex items-center gap-2 transition-colors shadow-xs"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Call emergency services (999 / 911)</span>
          </a>
          <a
            href="tel:109"
            className="px-5 py-2.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs border border-slate-600 flex items-center gap-2 transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Child helpline (109)</span>
          </a>
        </div>
      </section>
    </div>
  );
};
