import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  Check,
  X,
  Trash2,
  Edit,
  Eye,
  AlertTriangle,
  Users,
  Search,
  CheckCircle2,
  RefreshCw,
  Database,
  Printer,
  Phone,
  MapPin,
  LogIn,
  Sparkles,
} from 'lucide-react';
import { Report, User, ReportStatus } from '../types/index.ts';
import { ReportPhoto } from '../components/ReportPhoto.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { BOOTSTRAPPED_ADMIN_EMAIL, firebaseConfig, firestoreDatabaseId } from '../lib/firebase.ts';
import { api } from '../services/api.ts';
import {
  getAllReportsAdminFromFirestore,
  getAllUsersFromFirestore,
  updateReportInFirestore,
  deleteReportInFirestore,
  seedSampleReportsAdmin,
} from '../services/firestoreService.ts';

interface AdminDashboardPageProps {
  onEditReport: (report: Report) => void;
  onViewDetails: (report: Report) => void;
  onPrintPoster: (report: Report) => void;
  onDataChanged?: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onEditReport,
  onViewDetails,
  onPrintPoster,
  onDataChanged,
}) => {
  const { user, isAdmin, signInWithGoogle, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState<'pending' | 'all' | 'users' | 'system'>('pending');
  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [statusChangeFeedback, setStatusChangeFeedback] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleGoogleAdminSignIn = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    try {
      const res = await signInWithGoogle();
      if (!res.success) {
        setAuthError(res.message || 'We couldn’t sign you in with Google. Please try again.');
      } else if (res.user && res.user.role !== 'admin') {
        setAuthError(
          `The account ${res.user.email} does not have administrator access. Sign in with ${BOOTSTRAPPED_ADMIN_EMAIL}.`
        );
      }
    } catch (err: any) {
      setAuthError(err?.message || 'We couldn’t sign you in. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const fetchAdminData = useCallback(async () => {
    setIsLoading(true);
    setErrorBanner(null);
    try {
      const [allReports, allUsers] = await Promise.all([
        getAllReportsAdminFromFirestore(),
        getAllUsersFromFirestore(),
      ]);
      setReports(allReports);
      setUsers(allUsers);
    } catch (err: any) {
      console.error('Failed to load admin data:', err);
      setErrorBanner('We couldn’t load the admin records. Check your connection and access permissions, then try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchAdminData();
    }
  }, [isAdmin, fetchAdminData]);

  const handleStatusChange = async (id: string, newStatus: ReportStatus, note?: string) => {
    setErrorBanner(null);
    try {
      const reportBeingUpdated = reports.find((report) => report.id === id);
      await updateReportInFirestore(
        id,
        {
          status: newStatus,
          ...(note !== undefined ? { admin_notes: note } : {}),
        },
        true
      );

      let feedback = `Report #${id.slice(0, 8)} status updated to "${newStatus}".`;
      let notificationErrorMessage: string | null = null;
      if (
        reportBeingUpdated?.status === 'Pending' &&
        newStatus === 'Missing' &&
        reportBeingUpdated.report_type === 'missing'
      ) {
        try {
          const dispatch = await api.notifications.dispatchNearby({ reportId: id });
          if (!dispatch.success) throw new Error(dispatch.message || 'Notification dispatch failed.');
          const pushStatus = dispatch.summary?.pushConfigured
            ? `Browser notifications were sent to ${dispatch.summary.notificationsSent ?? 0} devices${dispatch.summary.pushFailures ? `; ${dispatch.summary.pushFailures} deliveries failed` : ''}.`
            : 'Browser push is not configured.';
          feedback = `Report approved. Alerts were added to ${dispatch.summary?.matchedUsers ?? 0} nearby inboxes within ${dispatch.summary?.radiusKm ?? 10} km, ${dispatch.summary?.emailNotificationsQueued ?? 0} poster emails were queued, and ${pushStatus}`;
        } catch (notificationError: any) {
          notificationErrorMessage = notificationError?.message || 'Please try sending the alerts again.';
          feedback = `Report #${id.slice(0, 8)} was approved, but nearby alerts could not be sent.`;
        }
      }

      setStatusChangeFeedback(feedback);
      await fetchAdminData();
      if (onDataChanged) onDataChanged();
      if (notificationErrorMessage) {
        setErrorBanner(`The report was approved, but nearby alerts could not be sent: ${notificationErrorMessage}`);
      }
      setTimeout(() => setStatusChangeFeedback(null), 4000);
    } catch (err: any) {
      setErrorBanner(err?.message || 'We couldn’t update the report status. Please try again.');
    }
  };

  const handleDelete = async (id: string) => {
    setErrorBanner(null);
    try {
      await deleteReportInFirestore(id);
      setStatusChangeFeedback(`Report #${id.slice(0, 8)} deleted.`);
      setConfirmDeleteId(null);
      setReports((prev) => prev.filter((r) => r.id !== id));
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setErrorBanner(err?.message || 'We couldn’t delete the report. Please try again.');
    }
  };

  const handleLoadSampleCases = async () => {
    if (!user) return;
    setIsSeeding(true);
    setErrorBanner(null);
    try {
      const count = await seedSampleReportsAdmin(user.id, user.name);
      setStatusChangeFeedback(`Added ${count} sample reports.`);
      await fetchAdminData();
      if (onDataChanged) onDataChanged();
    } catch (err: any) {
      setErrorBanner(err?.message || 'We couldn’t add the sample reports. Please try again.');
    } finally {
      setIsSeeding(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="surface-card max-w-lg mx-auto my-12 p-6 sm:p-9 bg-white rounded-[28px] border border-slate-200 shadow-xl shadow-slate-900/10 space-y-7 animate-in">
        <div className="text-center space-y-4">
          <div className="w-[72px] h-[72px] rounded-3xl bg-blue-50 text-blue-700 flex items-center justify-center mx-auto ring-1 ring-blue-100">
            <ShieldCheck className="w-9 h-9" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-700 mb-2">Reunite • Secure access</p>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">Administrator sign-in</h2>
            <p className="text-sm leading-6 text-slate-500 mt-2">
              Sign in with an authorized administrator Google account to review reports and manage the platform.
            </p>
          </div>
        </div>

        {isAuthenticated && user && user.role !== 'admin' && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-sm text-amber-900 space-y-1.5">
            <p className="font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              Signed in as {user.name} ({user.email})
            </p>
            <p className="text-amber-800 text-xs leading-5">
              This account does not have administrator access. Sign in with an authorized administrator account below.
            </p>
          </div>
        )}

        {authError && (
          <div role="alert" className="form-feedback-error p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleAdminSignIn}
          disabled={isLoggingIn}
          className="w-full py-3.5 px-4 bg-blue-700 hover:bg-blue-800 text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-700/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
        >
          <LogIn className="w-4 h-4" />
          <span>{isLoggingIn ? 'Signing in…' : 'Sign in with Google'}</span>
        </button>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-center">
          <p className="text-xs text-slate-500 font-medium">
            Authorized administrator email:{' '}
            <span className="font-mono text-blue-700 font-bold">{BOOTSTRAPPED_ADMIN_EMAIL}</span>
          </p>
        </div>
      </div>
    );
  }

  const pendingReports = reports.filter((r) => r.status === 'Pending');

  const filteredAllReports = reports.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (searchFilter) {
      const q = searchFilter.toLowerCase();
      return (
        (r.name && r.name.toLowerCase().includes(q)) ||
        r.location.toLowerCase().includes(q) ||
        r.contact_phone.includes(q)
      );
    }
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Missing':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'Found':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Reunited':
        return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'Closed':
        return 'bg-slate-100 text-slate-800 border-slate-200';
      case 'Pending':
      default:
        return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  return (
    <div className="page-shell max-w-[1480px] mx-auto px-4 sm:px-6 xl:px-10 py-7 sm:py-10 animate-in">
      {/* Top Banner */}
      <div className="surface-card bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white rounded-[28px] p-6 sm:p-9 shadow-xl shadow-slate-900/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute -right-10 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-36 h-64 w-64 rounded-full bg-indigo-400/10 blur-3xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-blue-300" />
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/10 text-blue-100 border border-white/15">
              Administrator Portal
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-[34px] font-black tracking-tight leading-tight mt-3">
            Reunite Management & Verification Console
          </h1>
          <p className="text-sm text-slate-300 mt-2">
            Signed in as <strong className="text-white">{user?.name}</strong> ({user?.email}) <span className="mx-1 text-slate-500">•</span> Administrator
          </p>
        </div>

        <div className="relative flex flex-wrap items-center gap-2">
          {reports.length === 0 && !isLoading && (
            <button
              onClick={handleLoadSampleCases}
              disabled={isSeeding}
              className="px-4 py-3 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-lg shadow-emerald-950/20 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSeeding ? 'Loading…' : 'Load sample reports'}</span>
            </button>
          )}
          <button
            onClick={fetchAdminData}
            disabled={isLoading}
            className="px-4 py-3 bg-white/10 hover:bg-white/15 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-colors border border-white/15"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh data</span>
          </button>
        </div>
      </div>

      {/* Feedback & Error messages */}
      {statusChangeFeedback && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-sm font-semibold flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusChangeFeedback}</span>
        </div>
      )}

      {errorBanner && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-sm font-semibold flex items-center justify-between gap-3">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            {errorBanner}
          </span>
          <button onClick={() => setErrorBanner(null)} className="underline font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Metrics Row */}
      <div className="stagger-grid grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="surface-card bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">Total reports</span>
            <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <span className="mt-2 block text-2xl font-black tracking-tight text-slate-950">{reports.length}</span>
        </div>

        <div className="surface-card bg-white p-4 sm:p-5 rounded-2xl border border-amber-200/80 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-amber-800">Pending review</span>
            <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <span className="mt-2 block text-2xl font-black tracking-tight text-amber-700">{pendingReports.length}</span>
        </div>

        <div className="surface-card bg-white p-4 sm:p-5 rounded-2xl border border-rose-200/80 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-rose-700">Active missing</span>
            <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </span>
          </div>
          <span className="mt-2 block text-2xl font-black tracking-tight text-rose-600">
            {reports.filter((r) => r.status === 'Missing').length}
          </span>
        </div>

        <div className="surface-card bg-white p-4 sm:p-5 rounded-2xl border border-emerald-200/80 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-700">Found</span>
            <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Check className="w-4 h-4" />
            </span>
          </div>
          <span className="mt-2 block text-2xl font-black tracking-tight text-emerald-600">
            {reports.filter((r) => r.status === 'Found').length}
          </span>
        </div>

        <div className="surface-card bg-white p-4 sm:p-5 rounded-2xl border border-teal-200/80 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-teal-700">Reunited</span>
            <span className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <span className="mt-2 block text-2xl font-black tracking-tight text-teal-600">
            {reports.filter((r) => r.status === 'Reunited').length}
          </span>
        </div>

        <div className="surface-card bg-white p-4 sm:p-5 rounded-2xl border border-indigo-200/80 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-indigo-700">Registered users</span>
            <span className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <span className="mt-2 block text-2xl font-black tracking-tight text-indigo-600">{users.length}</span>
        </div>
      </div>

      {/* Admin Tab Navigation */}
      <div className="surface-panel bg-white rounded-2xl border border-slate-200/80 p-1.5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-1.5">
        <button
          onClick={() => setActiveTab('pending')}
          className={`min-w-0 py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'pending'
              ? 'bg-blue-700 text-white shadow-md shadow-blue-900/15'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>Pending review ({pendingReports.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('all')}
          className={`min-w-0 py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'all'
              ? 'bg-blue-700 text-white shadow-md shadow-blue-900/15'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>All reports ({reports.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`min-w-0 py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'users'
              ? 'bg-blue-700 text-white shadow-md shadow-blue-900/15'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Registered users ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('system')}
          className={`min-w-0 py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'system'
              ? 'bg-blue-700 text-white shadow-md shadow-blue-900/15'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>System status</span>
        </button>
      </div>

      {/* Tab 1: Pending Approvals */}
      {activeTab === 'pending' && (
        <div className="surface-panel bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 bg-slate-50/70">
            <h3 className="page-section-title font-black text-lg text-slate-950 flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </span>
              Reports awaiting review
            </h3>
            <p className="text-sm text-slate-500 mt-2 sm:ml-11">
              Review each missing-person or found-person report before it is shared publicly.
            </p>
          </div>

          {pendingReports.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <span className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              </span>
              <h4 className="font-bold text-slate-900">No reports are waiting for review</h4>
              <p className="text-sm text-slate-500 mt-1">
                All submitted reports have been reviewed.
              </p>
            </div>
          ) : (
            <div className="stagger-grid divide-y divide-slate-100">
              {pendingReports.map((report) => {
                const isMissing = report.report_type === 'missing';
                return (
                  <div
                    key={report.id}
                    className="surface-row p-5 sm:p-6 hover:bg-slate-50/70 transition-colors flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-[72px] h-[88px] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 shadow-sm">
                        <ReportPhoto
                          src={report.photo_url}
                          alt={report.name ? `Photo of ${report.name}` : 'Person in the report'}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                              isMissing ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200' : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            }`}
                          >
                            {isMissing ? 'Missing Report' : 'Found Report'}
                          </span>
                          <span className="text-[11px] bg-amber-50 text-amber-800 font-bold px-2.5 py-1 rounded-full border border-amber-200">
                            Pending review
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">ID: #{report.id.slice(0, 8)}</span>
                        </div>

                        <h4 className="font-bold text-base sm:text-lg text-slate-950">
                          {report.name || 'Unidentified person'} ({report.gender}, {report.age} years old)
                        </h4>

                        <div className="text-sm text-slate-600 space-y-1">
                          <p className="flex items-center gap-1.5">
                            <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                            <strong>Location:</strong> {report.location}
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Phone className="w-4 h-4 text-blue-500 shrink-0" />
                            <strong>Contact:</strong> {report.contact_phone}
                          </p>
                          <p className="text-slate-500 text-xs">
                            Submitted by {report.reporter_name}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center gap-2 self-start lg:self-center lg:pl-4">
                      <button
                        onClick={() => onViewDetails(report)}
                        className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl border border-slate-200"
                      >
                        View details
                      </button>

                      <button
                        onClick={() =>
                          handleStatusChange(
                            report.id,
                            isMissing ? 'Missing' : 'Found',
                            'Approved and verified by an administrator.'
                          )
                        }
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve report</span>
                      </button>

                      <button
                        onClick={() =>
                          handleStatusChange(
                            report.id,
                            'Closed',
                            'Rejected by an administrator because the details were incomplete or could not be verified.'
                          )
                        }
                        className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl flex items-center gap-1.5"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject report</span>
                      </button>

                      <button
                        onClick={() => onEditReport(report)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="Edit report"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      {confirmDeleteId === report.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(report.id)}
                            className="px-2 py-1 bg-rose-600 text-white text-[11px] font-bold rounded"
                          >
                            Confirm delete
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 bg-slate-100 text-slate-600 text-[11px] font-bold rounded"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(report.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                          title="Delete report"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: All Reports Management */}
      {activeTab === 'all' && (
        <div className="surface-panel bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, phone, or city..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-sm font-semibold text-slate-500 whitespace-nowrap">Filter by status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800"
              >
                <option value="all">All statuses</option>
                <option value="Pending">Pending review</option>
                <option value="Missing">Missing</option>
                <option value="Found">Found</option>
                <option value="Reunited">Reunited</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50/80 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4 pl-5 whitespace-nowrap">Report ID</th>
                  <th className="p-4 whitespace-nowrap">Person</th>
                  <th className="p-4 whitespace-nowrap">Report type</th>
                  <th className="p-4 whitespace-nowrap">Location and date</th>
                  <th className="p-4 whitespace-nowrap">Contact number</th>
                  <th className="p-4 whitespace-nowrap">Status</th>
                  <th className="p-4 text-right pr-5 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAllReports.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-sm text-slate-500">
                      No reports match your search or status filter.
                    </td>
                  </tr>
                ) : filteredAllReports.map((report) => (
                  <tr key={report.id} className="surface-row hover:bg-blue-50/30 transition-colors">
                    <td className="p-4 pl-5 font-mono text-xs font-bold text-slate-400">
                      #{report.id.slice(0, 8)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <ReportPhoto
                          src={report.photo_url}
                          alt=""
                          className="h-10 w-10 rounded-xl border border-slate-200"
                        />
                        <div>
                          <div className="font-semibold text-slate-900 whitespace-nowrap">{report.name || 'Unidentified person'}</div>
                          <div className="text-xs text-slate-400">
                            {report.gender}, {report.age} years old
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span
                        className={`font-bold uppercase tracking-wide px-2.5 py-1 rounded-full text-[10px] ${
                          report.report_type === 'missing'
                            ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                            : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        }`}
                      >
                        {report.report_type}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-slate-800 truncate max-w-[200px]">
                        {report.location}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">{report.report_date}</div>
                    </td>
                    <td className="p-4 font-mono text-xs whitespace-nowrap">{report.contact_phone}</td>
                    <td className="p-4">
                      <select
                        value={report.status}
                        onChange={(e) => handleStatusChange(report.id, e.target.value as ReportStatus)}
                        className={`text-xs font-bold p-2 rounded-xl border focus:outline-hidden ${getStatusBadge(
                          report.status
                        )}`}
                      >
                        <option value="Pending">Pending review</option>
                        <option value="Missing">Missing</option>
                        <option value="Found">Found</option>
                        <option value="Reunited">Reunited</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                    <td className="p-4 pr-5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onViewDetails(report)}
                          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onPrintPoster(report)}
                          className="p-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded"
                          title="Print poster"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onEditReport(report)}
                          className="p-1 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                          title="Edit report"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === report.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleDelete(report.id)}
                              className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded"
                            >
                              Delete
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold rounded"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(report.id)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Registered Users */}
      {activeTab === 'users' && (
        <div className="surface-panel bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="page-section-title font-black text-lg text-slate-950">Registered users</h3>
              <p className="text-sm text-slate-500 mt-1">
                People with accounts on the platform.
              </p>
            </div>
            <span className="text-xs bg-blue-50 text-blue-700 px-3 py-2 rounded-full font-bold ring-1 ring-blue-100">
              {users.length === 1 ? '1 registered user' : `${users.length} registered users`}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50/80 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                <tr>
                  <th className="p-4 pl-5 whitespace-nowrap">User ID</th>
                  <th className="p-4 whitespace-nowrap">Name</th>
                  <th className="p-4 whitespace-nowrap">Email Address</th>
                  <th className="p-4 whitespace-nowrap">Alert location</th>
                  <th className="p-4 whitespace-nowrap">Account type</th>
                  <th className="p-4 pr-5 whitespace-nowrap">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="surface-row hover:bg-blue-50/30 transition-colors">
                    <td className="p-4 pl-5 font-mono text-xs font-bold text-slate-400">
                      #{u.id.slice(0, 8)}
                    </td>
                    <td className="p-4 font-semibold text-slate-900 whitespace-nowrap">{u.name}</td>
                    <td className="p-4 text-slate-600">{u.email}</td>
                    <td className="p-4 text-slate-600 truncate max-w-[200px]">
                      {u.location_label || (u.latitude ? `${u.latitude.toFixed(3)}, ${u.longitude?.toFixed(3)}` : 'Not set')}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          u.role === 'admin'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {u.role === 'admin' ? 'Administrator' : 'User'}
                      </span>
                    </td>
                    <td className="p-4 pr-5 text-slate-500 whitespace-nowrap">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Database & System Status */}
      {activeTab === 'system' && (
        <div className="surface-panel bg-white rounded-3xl border border-slate-200 p-5 sm:p-7 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="page-section-title font-black text-lg text-slate-950">System status</h3>
              <p className="text-sm text-slate-500 mt-1">
                Current database, sign-in, map, and notification services.
              </p>
            </div>
          </div>

          <div className="stagger-grid grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="surface-panel p-5 bg-slate-50/80 rounded-2xl border border-slate-200 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Cloud database
              </span>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-slate-900 text-sm">
                  Connected to Cloud Firestore
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Project: <code>{firebaseConfig.projectId}</code> • Database: <code>{firestoreDatabaseId}</code>
              </p>
            </div>

            <div className="surface-panel p-5 bg-slate-50/80 rounded-2xl border border-slate-200 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Account and data security
              </span>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="font-bold text-slate-900 text-sm">
                  Sign-in and database access controls are enabled
                </span>
              </div>
              <p className="text-xs text-slate-600">
                User sessions use Google sign-in. Database rules and server-side checks help protect account and report data.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
