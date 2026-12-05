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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 font-sans text-slate-900">
      {/* Geometric Balance Split Hero Section */}
      <section className="stagger-grid flex animate-in flex-col items-stretch gap-5 lg:flex-row lg:gap-6">
        {/* Left / Main Hero Card */}
        <div className="surface-card relative flex flex-1 flex-col justify-center overflow-hidden rounded-[28px] border border-slate-200/80 bg-gradient-to-br from-white via-white to-blue-50/80 p-7 shadow-sm sm:p-11 lg:p-12">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-100/50 blur-3xl pointer-events-none" />
          <div className="relative inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-xs font-bold w-fit mb-5">
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span>Community-powered missing and found person network</span>
          </div>

          <h1 className="relative text-4xl sm:text-5xl lg:text-[58px] font-extrabold text-slate-950 leading-[1.08] mb-5 tracking-[-0.045em]">
            Bringing loved ones <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">back home.</span>
          </h1>

          <p className="relative text-base sm:text-lg text-slate-600 mb-8 max-w-xl leading-8">
            Reunite helps families and communities report missing people, share information about
            people who have been found, and support safe reunions.
          </p>

          {/* Large Action Buttons with Colored Glow Shadows */}
          <div className="relative flex flex-col sm:flex-row gap-3">
            <button
              onClick={onOpenReportMissing}
              className="flex-1 bg-rose-600 text-white py-3.5 px-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-rose-700 transition-all hover:-translate-y-0.5 shadow-lg shadow-rose-600/15 text-sm"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>Report missing</span>
            </button>

            <button
              onClick={onOpenReportFound}
              className="flex-1 bg-emerald-600 text-white py-3.5 px-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-all hover:-translate-y-0.5 shadow-lg shadow-emerald-600/15 text-sm"
            >
              <PlusCircle className="w-5 h-5 shrink-0" />
              <span>Report found</span>
            </button>

            <button
              onClick={onNavigateToSearch}
              className="bg-white text-slate-700 py-3.5 px-5 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-colors text-sm border border-slate-200 shadow-sm"
            >
              <Search className="w-4 h-4 text-slate-600" />
              <span>Search</span>
            </button>
          </div>

          {!isAuthenticated && (
            <p className="text-xs text-slate-500 mt-6">
              Are you a guardian or community volunteer?{' '}
              <button
                onClick={() => onOpenAuth('register')}
                className="text-blue-700 font-bold underline decoration-blue-300 underline-offset-4 hover:text-blue-900"
              >
                Create an account
              </button>{' '}
              to manage reports and receive nearby alerts.
            </p>
          )}
        </div>

        {/* Right / Dark Slate Quick Search Panel */}
        <div className="surface-card flex w-full flex-col justify-between rounded-[28px] border border-slate-200/80 bg-white p-6 text-slate-900 shadow-sm sm:p-7 lg:w-[360px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold tracking-tight">Quick Search</h3>
              <Search className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-sm text-slate-500 mb-5 leading-relaxed">
              Search for missing-person and found-person reports in your area.
            </p>

            <form onSubmit={handleQuickSearchSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  City, neighborhood, or landmark
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="e.g. Dhaka, Brooklyn, or Central Park"
                    value={quickLocation}
                    onChange={(e) => setQuickLocation(e.target.value)}
                    className="w-full pl-9 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Age group
                </label>
                <select
                  value={quickCategory}
                  onChange={(e) => setQuickCategory(e.target.value)}
                  className="w-full py-3 px-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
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
                className="w-full bg-blue-600 hover:bg-blue-700 py-3.5 rounded-xl font-bold text-sm text-white mt-2 transition-all hover:-translate-y-0.5 shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" />
                <span>Search cases</span>
              </button>
            </form>
          </div>

          <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Public cases</span>
            <span className="font-bold text-emerald-400">{stats.total} total</span>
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
          <p className="text-[11px] text-slate-400 mt-1">Reports submitted to date</p>
        </div>

        <div className="surface-card rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
              Active missing-person reports
            </span>
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          </div>
          <div className="text-3xl font-extrabold text-rose-600">{stats.missing}</div>
          <p className="text-[11px] text-slate-400 mt-1">Currently being searched for</p>
        </div>

        <div className="surface-card rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
              People reported found
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-600">{stats.found}</div>
          <p className="text-[11px] text-slate-400 mt-1">Reports of people who have been found</p>
        </div>

        <div className="surface-card rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
              Reunited
            </span>
            <span className="w-2 h-2 rounded-full bg-teal-500" />
          </div>
          <div className="text-3xl font-extrabold text-teal-600">{stats.reunited}</div>
          <p className="text-[11px] text-slate-400 mt-1">Reports marked as resolved</p>
        </div>
      </section>

      {/* Recent Reports Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Recent cases
            </h2>
            <p className="text-xs text-slate-500">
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
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mb-2">
            How Reunite Works
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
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
            <p className="text-xs text-slate-600 leading-relaxed">
              Share a clear photo, the last-seen or found location and time, clothing details, and a contact number.
            </p>
          </div>

          {/* Step 2 */}
          <div className="surface-card relative rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="w-9 h-9 rounded-lg bg-purple-600 text-white font-bold text-sm flex items-center justify-center mb-3">
              2
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1.5">Report review</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              An administrator reviews each report before it is shared publicly.
            </p>
          </div>

          {/* Step 3 */}
          <div className="surface-card relative rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="w-9 h-9 rounded-lg bg-rose-600 text-white font-bold text-sm flex items-center justify-center mb-3">
              3
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1.5">Share with the community</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Approved reports and printable flyers are available to nearby community members.
            </p>
          </div>

          {/* Step 4 */}
          <div className="surface-card relative rounded-xl border border-slate-200 bg-slate-50 p-5">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white font-bold text-sm flex items-center justify-center mb-3">
              4
            </div>
            <h3 className="font-bold text-sm text-slate-900 mb-1.5">Confirm a reunion</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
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
