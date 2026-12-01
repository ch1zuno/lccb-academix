import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Download, Plus } from 'lucide-react';
import { Button } from '../components/ui/button';
import { cn } from '../lib/utils';
import { localYmd } from '../lib/dates';
import GoogleClassroomSessions from '../components/classroom/GoogleClassroomSessions';
import Pagination from '../components/ui/Pagination';
import SubTabs from '../components/ui/SubTabs';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import StepUpDialog from '../components/ui/StepUpDialog';
import ErrorBanner from '../components/ui/ErrorBanner';
import LoadState from '../components/ui/LoadState';
import CampusVenuesManager from '../components/CampusVenuesManager';
import { SessionModeBadge } from '../components/SessionModeArtwork';
import { friendlyError } from '../lib/ux';
import api from '../api';

/**
 * Live referrals for the signed-in user.
 * The server scopes rows by role; the dashboard only shapes them.
 */
export function useReferrals(role) {
  const [referrals, setReferrals] = useState(null);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setError(null);
    api.get('/referrals')
      .then(({ referrals: rows }) => {
        if (!cancelled) {
          setError(null);
          setReferrals(rows);
        }
      })
      .catch((e) => { if (!cancelled) setError(e); });
    return () => { cancelled = true; };
  }, [role, refreshKey]);
  return {
    referrals,
    error: error ? friendlyError(error, "We couldn't load your referrals. Try again.", { forceGeneric: true }) : null,
    loading: referrals === null && !error,
    reload: () => {
      setError(null);
      setReferrals(null);
      setRefreshKey((k) => k + 1);
    },
  };
}

const fmtDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const fmtLongDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const fmtPoints = (value) => new Intl.NumberFormat('en-US').format(Number(value) || 0);

const initialsOf = (name = '') =>
  name.split(' ').filter(Boolean).map(part => part[0]).join('').slice(0, 2).toUpperCase();

const STATUS_DOT = {
  flagged: 'bg-crimson',
  assigned: 'bg-amber',
  'in-progress': 'bg-ink/45',
  resolved: 'bg-emerald',
  rejected: 'bg-ink/40',
  upcoming: 'bg-ink/35',
  completed: 'bg-ink',
  cancelled: 'bg-crimson',
  missed: 'bg-crimson',
  'auto-closed': 'bg-amber',
  expired: 'bg-ink/40',
};

const URGENCY_DOT = {
  high: 'bg-crimson',
  medium: 'bg-amber',
  low: 'bg-ink/30',
};

function StatusPill({ status, className }) {
  return (
    <span className={cn('status-pill', className)}>
      <span className={cn('status-dot', STATUS_DOT[status] || 'bg-ink/30')} />
      <span className="capitalize">{String(status || '—').replace('-', ' ')}</span>
    </span>
  );
}

function Metrics({ items }) {
  const isFive = items.length === 5;
  return (
    <div className="panel overflow-hidden">
      <div className={cn('grid grid-cols-2 gap-0.5 bg-ink', isFive ? 'lg:grid-cols-5' : 'lg:grid-cols-4')}>
        {items.map((item, idx) => (
          <div
            key={item.label}
            className={cn(
              'bg-card p-3.5 sm:p-5',
              items.length % 2 === 1 && idx === items.length - 1 && 'col-span-2 lg:col-span-1',
            )}
          >
            <div className="flex items-center gap-2 text-[12px] font-semibold text-muted-foreground sm:text-[13px]">
              {item.dot && <span className={cn('h-2 w-2 shrink-0 border border-ink', item.dot)} />}
              <span className="truncate">{item.label}</span>
            </div>
            <p className="num mt-2 text-[26px] leading-none text-ink sm:mt-3 sm:text-[34px]">{item.value}</p>
            <p className="mt-1.5 text-[12px] leading-snug text-muted-foreground sm:mt-2 sm:text-[13px]">{item.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SectionHeading({ title, detail, action }) {
  return (
    <div className="section-head">
      <div>
        <h1 className="section-title">{title}</h1>
        {detail && <p className="section-subtitle">{detail}</p>}
      </div>
      {action}
    </div>
  );
}

export default function Dashboard({ role, user, showToast }) {
  const navigate = useNavigate();
  const { referrals: liveReferrals, error: referralsError, loading: referralsLoading, reload: reloadReferrals } = useReferrals(role);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsError, setAnalyticsError] = useState(null);
  const [analyticTutors, setAnalyticTutors] = useState(null);
  const [sessionsMine, setSessionsMine] = useState(null);
  const [walletBalance, setWalletBalance] = useState(null);
  const [sessionRequests, setSessionRequests] = useState(null);
  const [actingRequestId, setActingRequestId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [cancellingRequestId, setCancellingRequestId] = useState(null);
  const [tutorAvailable, setTutorAvailable] = useState(user?.is_available !== false);
  const [savingAvailability, setSavingAvailability] = useState(false);
  const [requestsPage, setRequestsPage] = useState(1);
  const [tutorRequestsPage, setTutorRequestsPage] = useState(1);
  const [upcomingPage, setUpcomingPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState(null);
  const [stepUpPrompt, setStepUpPrompt] = useState(null);
  const [sessionsRefreshKey, setSessionsRefreshKey] = useState(0);
  const [subTab, setSubTab] = useState('primary');
  const [facultyBoardFilter, setFacultyBoardFilter] = useState('all');

  useEffect(() => {
    setSubTab('primary');
    setFacultyBoardFilter('all');
  }, [role]);

  const runWithStepUp = async (actionFn) => {
    try {
      await actionFn();
    } catch (e) {
      if (e?.status === 403 && e?.body?.code === 'STEP_UP_REQUIRED') {
        setStepUpPrompt({ totpEnabled: Boolean(e.body.totpEnabled), retryFn: actionFn });
        return;
      }
      throw e;
    }
  };
  const [venuesList, setVenuesList] = useState([]);
  const [proposeTarget, setProposeTarget] = useState(null);
  const [proposeForm, setProposeForm] = useState({ date: '', time: '', venueId: '', note: '' });
  const [proposeSaving, setProposeSaving] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ date: '', time: '', venueId: '', reason: '' });
  const [rescheduleSaving, setRescheduleSaving] = useState(false);

  const reloadAnalytics = () => {
    setAnalyticsError(null);
    api.get('/analytics')
      .then(data => setAnalytics(data))
      .catch(e => setAnalyticsError(friendlyError(e, 'We could not load analytics right now. Try again.', { forceGeneric: true })));
  };

  const reloadSessions = () => {
    api.get('/sessions/mine')
      .then(({ sessions }) => setSessionsMine(sessions))
      .catch(() => setSessionsMine([]));
    setSessionsRefreshKey((k) => k + 1);
  };

  const reloadRequests = () => {
    if (role === 'tutor' || role === 'learner') {
      api.get('/session-requests')
        .then(({ requests }) => setSessionRequests(requests.filter(r => r.status === 'pending' || r.status === 'counter_proposed')))
        .catch(() => setSessionRequests([]));
    }
  };

  const ensureVenuesLoaded = () => {
    api.get('/venues')
      .then(({ venues }) => setVenuesList(venues ?? []))
      .catch(() => setVenuesList([]));
  };

  useEffect(() => {
    let cancelled = false;
    if (role === 'superadmin') {
      api.get('/analytics').then(data => { if (!cancelled) setAnalytics(data); }).catch(e => { if (!cancelled) setAnalyticsError(e.message); });
      api.get('/tutors')
        .then(({ tutors: rows }) => { if (!cancelled) setAnalyticTutors([...rows].sort((a, b) => (b.points ?? 0) - (a.points ?? 0))); })
        .catch(() => { if (!cancelled) setAnalyticTutors([]); });
    }
    if (role === 'tutor' || role === 'learner') {
      api.get('/sessions/mine')
        .then(({ sessions }) => { if (!cancelled) setSessionsMine(sessions); })
        .catch(() => { if (!cancelled) setSessionsMine([]); });
    }
    if (role === 'tutor') {
      api.get('/wallet').then(({ balance }) => { if (!cancelled) setWalletBalance(balance); }).catch(() => {});
    }
    if (role === 'tutor' || role === 'learner') {
      api.get('/session-requests')
        .then(({ requests }) => { if (!cancelled) setSessionRequests(requests.filter(r => r.status === 'pending' || r.status === 'counter_proposed')); })
        .catch(() => { if (!cancelled) setSessionRequests([]); });
    }
    return () => { cancelled = true; };
  }, [role]);

  const handleAcceptRequest = async (requestId, learnerName) => {
    setActingRequestId(requestId);
    try {
      await api.post(`/session-requests/${requestId}/accept`);
      showToast(`Session accepted with ${learnerName}.`, 'success');
      reloadRequests();
      reloadSessions();
    } catch (e) {
      showToast(e.message || 'Could not accept session request', 'error');
    } finally {
      setActingRequestId(null);
    }
  };

  const handleDeclineRequest = (requestId) => {
    setConfirmAction({
      title: 'Decline session request?',
      description: 'Are you sure you want to decline this session request? The learner will be notified.',
      confirmLabel: 'Decline request',
      variant: 'destructive',
      onConfirm: async () => {
        setActingRequestId(requestId);
        setConfirmAction(null);
        try {
          await api.post(`/session-requests/${requestId}/decline`);
          showToast('Session request declined.', 'info');
          reloadRequests();
        } catch (e) {
          showToast(e.message || 'Could not decline session request', 'error');
        } finally {
          setActingRequestId(null);
        }
      },
    });
  };

  const handleCancelRequest = (requestId) => {
    setConfirmAction({
      title: 'Withdraw session request?',
      description: 'Withdraw this session request? The tutor will be notified.',
      confirmLabel: 'Withdraw request',
      variant: 'destructive',
      onConfirm: async () => {
        setCancellingRequestId(requestId);
        setConfirmAction(null);
        try {
          await api.post(`/session-requests/${requestId}/cancel`);
          showToast('Session request withdrawn. The tutor has been notified.', 'info');
          reloadRequests();
        } catch (e) {
          showToast(e.message || 'Could not withdraw session request', 'error');
        } finally {
          setCancellingRequestId(null);
        }
      },
    });
  };

  const handleToggleAvailability = async () => {
    const next = !tutorAvailable;
    setSavingAvailability(true);
    try {
      await api.patch('/tutors/me/availability', { available: next });
      setTutorAvailable(next);
      showToast(next ? 'You are accepting new session requests.' : 'New session requests are paused.', 'success');
    } catch (e) {
      showToast(e.message || 'Could not update availability', 'error');
    } finally {
      setSavingAvailability(false);
    }
  };

  const handleCancelSession = (sessionId) => {
    setConfirmAction({
      title: 'Cancel tutoring session?',
      description: 'Are you sure you want to cancel this session? The other participant will receive a cancellation notice.',
      warning: 'Cancellations are logged on the session record.',
      confirmLabel: 'Cancel session',
      variant: 'destructive',
      onConfirm: async () => {
        setCancellingId(sessionId);
        setConfirmAction(null);
        try {
          await api.post(`/sessions/${sessionId}/cancel`, { reason: 'User requested cancellation' });
          showToast('Session cancelled. The other participant has been notified.', 'info');
          reloadSessions();
        } catch (e) {
          showToast(e.message || 'Could not cancel session', 'error');
        } finally {
          setCancellingId(null);
        }
      },
    });
  };

  const openProposeModal = (req) => {
    ensureVenuesLoaded();
    const d = req.proposed_date || req.preferred_date || localYmd();
    const dateVal = typeof d === 'string' ? d.slice(0, 10) : localYmd(d);
    setProposeForm({
      date: dateVal,
      time: req.proposed_time || req.preferred_time || '3:00 PM',
      venueId: req.proposed_venue_id || req.venue_id || '',
      note: req.proposal_note || '',
    });
    setProposeTarget(req);
  };

  const submitProposal = async (e) => {
    e.preventDefault();
    if (!proposeTarget) return;
    setProposeSaving(true);
    try {
      await api.post(`/session-requests/${proposeTarget.id}/propose`, {
        proposedDate: proposeForm.date,
        proposedTime: proposeForm.time,
        ...(proposeTarget.mode === 'face_to_face' ? { proposedVenueId: proposeForm.venueId } : {}),
        note: proposeForm.note.trim() || undefined,
      });
      showToast('Proposed new details sent to the student.', 'success');
      setProposeTarget(null);
      reloadRequests();
    } catch (err) {
      showToast(err.message || 'Could not send proposal', 'error');
    } finally {
      setProposeSaving(false);
    }
  };

  const handleAcceptProposal = async (requestId, tutorName) => {
    setActingRequestId(requestId);
    try {
      await api.post(`/session-requests/${requestId}/accept-proposal`);
      showToast(`Confirmed session with ${tutorName}.`, 'success');
      reloadRequests();
      reloadSessions();
    } catch (err) {
      showToast(err.message || 'Could not confirm proposal', 'error');
    } finally {
      setActingRequestId(null);
    }
  };

  const openRescheduleModal = (session) => {
    if (session.mode === 'face_to_face') ensureVenuesLoaded();
    const d = session.date || localYmd();
    const dateVal = typeof d === 'string' ? d.slice(0, 10) : localYmd(d);
    setRescheduleForm({
      date: dateVal,
      time: session.time || '3:00 PM',
      venueId: session.venue_id || '',
      reason: '',
    });
    setRescheduleTarget(session);
  };

  const submitReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    setRescheduleSaving(true);
    try {
      await api.patch(`/sessions/${rescheduleTarget.id}/reschedule`, {
        date: rescheduleForm.date,
        time: rescheduleForm.time,
        ...(rescheduleTarget.mode === 'face_to_face' ? { venueId: rescheduleForm.venueId } : {}),
        reason: rescheduleForm.reason.trim() || undefined,
      });
      showToast('Session rescheduled. The other participant has been notified.', 'success');
      setRescheduleTarget(null);
      reloadSessions();
    } catch (err) {
      showToast(err.message || 'Could not reschedule session', 'error');
    } finally {
      setRescheduleSaving(false);
    }
  };

  const RESCHEDULE_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM'];

  const renderConfirmDialog = () => (
    <>
      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.title}
        description={confirmAction?.description}
        warning={confirmAction?.warning}
        confirmLabel={confirmAction?.confirmLabel}
        variant={confirmAction?.variant}
        busy={confirmAction?.busy}
        onCancel={() => setConfirmAction(null)}
        onConfirm={confirmAction?.onConfirm}
      />
      <StepUpDialog
        prompt={stepUpPrompt}
        onClose={() => setStepUpPrompt(null)}
      />

      {proposeTarget && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/70 p-4" role="dialog" aria-modal="true" aria-label="Propose new venue or time">
          <form onSubmit={submitProposal} className="w-full max-w-[460px] border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_var(--color-ink)] space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-[20px] font-extrabold text-ink">
                  Propose {proposeTarget.mode === 'face_to_face' ? 'another venue or time' : 'another time'}
                </h3>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  For {proposeTarget.learner_name} · {proposeTarget.subject_code}
                </p>
              </div>
              <SessionModeBadge mode={proposeTarget.mode} compact />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="propose-date" className="field-label">Proposed date</label>
                <input
                  id="propose-date"
                  type="date"
                  min={localYmd()}
                  required
                  value={proposeForm.date}
                  onChange={(e) => setProposeForm((p) => ({ ...p, date: e.target.value }))}
                  className="input-field mt-1 min-h-[42px]"
                />
              </div>
              <div>
                <label htmlFor="propose-time" className="field-label">Proposed time</label>
                <select
                  id="propose-time"
                  value={proposeForm.time}
                  onChange={(e) => setProposeForm((p) => ({ ...p, time: e.target.value }))}
                  className="select-field mt-1 min-h-[42px]"
                >
                  {Array.from(new Set([proposeForm.time, ...RESCHEDULE_SLOTS].filter(Boolean))).map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            {proposeTarget.mode === 'face_to_face' && (
              <div>
                <label htmlFor="propose-venue" className="field-label">Approved campus venue</label>
                <select
                  id="propose-venue"
                  required
                  value={proposeForm.venueId}
                  onChange={(e) => setProposeForm((p) => ({ ...p, venueId: e.target.value }))}
                  className="select-field mt-1 min-h-[42px]"
                >
                  <option value="">Choose an approved venue…</option>
                  {venuesList.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}{v.building ? ` (${v.building}${v.room ? `, ${v.room}` : ''})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="propose-note" className="field-label">Short note (optional)</label>
              <input
                id="propose-note"
                type="text"
                maxLength={240}
                value={proposeForm.note}
                onChange={(e) => setProposeForm((p) => ({ ...p, note: e.target.value }))}
                placeholder="e.g., Library Room A is full; let’s meet in Learning Commons."
                className="input-field mt-1 min-h-[42px]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setProposeTarget(null)} disabled={proposeSaving}>
                Cancel
              </Button>
              <Button type="submit" disabled={proposeSaving}>
                {proposeSaving ? 'Sending…' : 'Send proposal'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {rescheduleTarget && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/70 p-4" role="dialog" aria-modal="true" aria-label="Reschedule session">
          <form onSubmit={submitReschedule} className="w-full max-w-[460px] border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_var(--color-ink)] space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-[20px] font-extrabold text-ink">Reschedule session</h3>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  {rescheduleTarget.session_code} · {rescheduleTarget.subject}
                </p>
              </div>
              <SessionModeBadge mode={rescheduleTarget.mode} compact />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="resched-date" className="field-label">New date</label>
                <input
                  id="resched-date"
                  type="date"
                  min={localYmd()}
                  required
                  value={rescheduleForm.date}
                  onChange={(e) => setRescheduleForm((p) => ({ ...p, date: e.target.value }))}
                  className="input-field mt-1 min-h-[42px]"
                />
              </div>
              <div>
                <label htmlFor="resched-time" className="field-label">New time</label>
                <select
                  id="resched-time"
                  value={rescheduleForm.time}
                  onChange={(e) => setRescheduleForm((p) => ({ ...p, time: e.target.value }))}
                  className="select-field mt-1 min-h-[42px]"
                >
                  {Array.from(new Set([rescheduleForm.time, ...RESCHEDULE_SLOTS].filter(Boolean))).map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            {rescheduleTarget.mode === 'face_to_face' && (
              <div>
                <label htmlFor="resched-venue" className="field-label">Approved campus venue</label>
                <select
                  id="resched-venue"
                  required
                  value={rescheduleForm.venueId}
                  onChange={(e) => setRescheduleForm((p) => ({ ...p, venueId: e.target.value }))}
                  className="select-field mt-1 min-h-[42px]"
                >
                  <option value="">Choose an approved venue…</option>
                  {venuesList.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}{v.building ? ` (${v.building}${v.room ? `, ${v.room}` : ''})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="resched-reason" className="field-label">Reason (optional)</label>
              <input
                id="resched-reason"
                type="text"
                maxLength={200}
                value={rescheduleForm.reason}
                onChange={(e) => setRescheduleForm((p) => ({ ...p, reason: e.target.value }))}
                placeholder="e.g., Lab schedule moved by an hour"
                className="input-field mt-1 min-h-[42px]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setRescheduleTarget(null)} disabled={rescheduleSaving}>
                Cancel
              </Button>
              <Button type="submit" disabled={rescheduleSaving}>
                {rescheduleSaving ? 'Saving…' : 'Confirm reschedule'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );

  // ── Superadmin ───────────────────────────────────────────────────────────
  if (role === 'superadmin') {
    const weeklyTrend = (analytics?.trends ?? Array.from({ length: 6 }, () => ({ week: null, sessions: 0 }))).map((t, index, all) => ({
      label: index === all.length - 1
        ? 'This wk'
        : t.week ? fmtDate(t.week) : '—',
      sessions: t.sessions ?? 0,
    }));
    const chartMax = Math.max(4, Math.ceil(Math.max(1, ...weeklyTrend.map(t => t.sessions)) / 4) * 4);
    const chartMid = Math.round(chartMax / 2);
    const deptRows = analytics?.byDept ?? [];
    const topTutors = analyticTutors?.slice(0, 5) ?? [];
    const feed = (liveReferrals ?? []).slice(0, 5);
    const rejectedRows = (liveReferrals ?? []).filter(r => r.status === 'rejected');
    const pipeline = ['flagged', 'assigned', 'in-progress', 'resolved', 'rejected'].map(key => ({
      key,
      count: (liveReferrals ?? []).filter(r => r.status === key).length,
    }));
    const pipelineTotal = Math.max(1, ...pipeline.map(p => p.count));

    const kpis = [
      { label: 'Active tutors', value: analytics ? fmtPoints(analytics.activeTutors) : '—', sub: analytics ? `${fmtPoints(analytics.totalLearners)} learners enrolled` : 'Reading the ledger…' },
      { label: 'Sessions · 30 days', value: analytics ? fmtPoints(analytics.monthlySessions) : '—', sub: analytics ? `${fmtPoints(analytics.monthlyPrev)} in the prior 30 days` : ' ' },
      { label: 'Referral recovery', value: analytics ? `${analytics.recoveryRate ?? 0}%` : '—', sub: analytics ? `${analytics.resolvedReferrals} of ${analytics.totalReferrals} resolved` : ' ' },
      { label: 'Points issued', value: analytics ? fmtPoints(analytics.pointsIssued) : '—', sub: analytics ? `${analytics.avgRating ?? '—'} average session rating` : ' ' },
    ];

    const removeReferral = (referral) => {
      setConfirmAction({
        title: 'Remove referral from ledger?',
        description: `Permanently remove ${referral.referral_code} for ${referral.learner}? This cannot be undone.`,
        warning: 'This action cannot be undone and deletes the ledger record permanently.',
        confirmLabel: 'Remove permanently',
        variant: 'destructive',
        onConfirm: async () => {
          setConfirmAction(null);
          try {
            await runWithStepUp(async () => {
              await api.delete(`/referrals/${referral.id}`);
              showToast(`${referral.referral_code} was removed from the ledger.`, 'success');
              reloadReferrals();
            });
          } catch (e) {
            showToast(friendlyError(e, 'Could not remove the referral.'), 'error');
          }
        },
      });
    };

    return (
      <div className="space-y-5">
        <SectionHeading
          title="Institution overview"
          detail="Session, referral, and point activity across the ledger."
          action={(
            <span className="flex items-center gap-2 border-2 border-ink bg-paper px-2.5 py-1.5 text-[13px] font-semibold">
              <span className="h-2 w-2 border border-ink bg-emerald" />
              Live from the ledger
            </span>
          )}
        />

        <SubTabs
          ariaLabel="Institution overview sections"
          value={subTab}
          onChange={setSubTab}
          tabs={[
            { id: 'primary', label: 'Analytics' },
            { id: 'pipeline', label: 'Tutors & pipeline' },
            {
              id: 'referrals',
              label: 'Referrals',
              badge: rejectedRows.length > 0 ? rejectedRows.length : (liveReferrals?.length ?? undefined),
              highlight: rejectedRows.length > 0,
            },
          ]}
        />

        {analyticsError && (
          <ErrorBanner
            message={analyticsError}
            onRetry={reloadAnalytics}
          />
        )}

        {subTab === 'primary' && (
          <>
            <Metrics items={kpis} />

            <div className="grid gap-4 lg:grid-cols-2">
              {/* Weekly sessions — the one chart on this screen */}
              <div className="panel p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em]">Sessions per week</h2>
                    <p className="meta mt-0.5">Completed sessions, last six weeks</p>
                  </div>
                  <span className="flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground">
                    <span className="h-2.5 w-2.5 border-2 border-ink bg-gold" /> This week
                  </span>
                </div>

                <div className="mt-6 flex gap-3">
                  <div className="num flex h-[150px] w-6 flex-col justify-between text-right text-[13px] leading-none text-muted-foreground">
                    <span>{chartMax}</span>
                    <span>{chartMid}</span>
                    <span>0</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="relative h-[150px]">
                      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden="true">
                        {[0, 1, 2].map(i => <span key={i} className="h-0.5 w-full bg-ink/10" />)}
                      </div>
                      <div className="relative z-10 flex h-full items-end gap-2" role="img" aria-label={weeklyTrend.map(t => `${t.label}: ${t.sessions} sessions`).join(', ')}>
                        {weeklyTrend.map((point, index) => (
                          <div key={`${point.label}-${index}`} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                            <span className="num text-[13px] leading-none text-ink">{point.sessions}</span>
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: `${Math.max(2, (point.sessions / chartMax) * 118)}px` }}
                              transition={{ duration: 0.45, delay: index * 0.05, ease: 'easeOut' }}
                              className={cn('w-full max-w-[38px] border-2 border-ink', index === weeklyTrend.length - 1 ? 'bg-gold' : 'bg-surface-quiet')}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-2 flex gap-2">
                      {weeklyTrend.map((point, index) => (
                        <span key={`${point.label}-label-${index}`} className={cn('flex-1 text-center text-[13px]', index === weeklyTrend.length - 1 ? 'text-ink' : 'text-muted-foreground')}>
                          {point.label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                {analytics === null && !analyticsError && <p className="meta mt-4">Reading the ledger…</p>}
              </div>

              {/* Departments — a table, not a second chart */}
              <div className="panel p-5">
                <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em]">Activity by department</h2>
                <p className="meta mt-0.5">Completed sessions and the people behind them</p>
                {deptRows.length === 0 ? (
                  <div className="empty">{analyticsError ? 'Department data is temporarily unavailable.' : analytics ? 'No department data yet.' : 'Reading the ledger…'}</div>
                ) : (
                  <div className="mt-4 -mx-1 overflow-x-auto overscroll-x-contain px-1">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Department</th>
                          <th className="text-right">Sessions</th>
                          <th className="text-right">Learners</th>
                          <th className="text-right">Tutors</th>
                        </tr>
                      </thead>
                      <tbody>
                        {deptRows.map(row => (
                          <tr key={row.department}>
                            <td className="font-medium">{row.department}</td>
                            <td className="num text-right">{row.completed}</td>
                            <td className="num text-right text-muted-foreground">{row.learners}</td>
                            <td className="num text-right text-muted-foreground">{row.tutors}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {subTab === 'pipeline' && (
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="panel min-w-0 p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em]">Top tutors</h2>
                <span className="meta">By balance</span>
              </div>
              <div className="mt-3">
                {topTutors.length === 0 && <div className="empty">{analyticTutors === null ? 'Reading the ledger…' : 'No tutors on file yet.'}</div>}
                {topTutors.map((tutor, index) => (
                  <div key={tutor.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                    <span className="num w-4 text-[13px] text-muted-foreground">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => navigate(`/profile/${tutor.custom_id || tutor.id}`)}
                        className="truncate text-left text-[14px] font-bold text-ink underline decoration-gold decoration-2 underline-offset-2 hover:decoration-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
                      >
                        {tutor.name}
                      </button>
                      <p className="text-[13px] leading-tight text-muted-foreground">{tutor.program}</p>
                    </div>
                    <p className="num text-[14px] text-ink">
                      {fmtPoints(tutor.points)} <span className="text-[13px] font-normal text-muted-foreground">pts</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel min-w-0 p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em]">Referral pipeline</h2>
                <span className="num text-[13px] text-muted-foreground">{liveReferrals?.length ?? 0}</span>
              </div>
              <div className="mt-4 space-y-3.5">
                {pipeline.map(row => (
                  <div key={row.key}>
                    <div className="flex items-baseline justify-between gap-3 text-[13px]">
                      <span className="capitalize text-ink">{row.key.replace('-', ' ')}</span>
                      <span className="num text-ink">{row.count}</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full border-2 border-ink bg-paper">
                      <div className="h-full bg-gold" style={{ width: `${Math.max(row.count ? 4 : 0, (row.count / pipelineTotal) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              {referralsError && <p className="meta mt-4 text-crimson">{referralsError}</p>}
            </div>
          </div>
        )}

        {subTab === 'referrals' && (
          <div className="space-y-4">
            <div className="panel min-w-0 p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em]">Recent referrals</h2>
                <button type="button" onClick={() => navigate('/referral')} className="text-[13px] font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-ink">
                  Board
                </button>
              </div>
              <div className="mt-3">
                {referralsLoading && <div className="empty">Reading referrals…</div>}
                {!referralsLoading && !referralsError && feed.length === 0 && <div className="empty">No referrals yet.</div>}
                {feed.map(referral => (
                  <div key={referral.id} className="flex items-start gap-2.5 border-b border-line py-2.5 last:border-0">
                    <span className={cn('mt-1.5 h-2 w-2 shrink-0 border border-ink', URGENCY_DOT[referral.urgency] || 'bg-ink/30')} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] leading-tight text-ink">
                        <button
                          type="button"
                          onClick={() => navigate(`/profile/${referral.learner_custom_id || referral.learner_id || referral.learner}`)}
                          className="font-bold text-ink underline decoration-gold decoration-2 underline-offset-2 hover:decoration-ink"
                        >
                          {referral.learner}
                        </button>
                        <span className="text-muted-foreground"> · {referral.topic}</span>
                      </p>
                      <p className="mt-1 text-[13px] leading-tight text-muted-foreground">
                        {referral.subject_code} · {referral.status.replace('-', ' ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {rejectedRows.length > 0 && (
              <div className="panel p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em]">Rejected referrals</h2>
                  <span className="num text-[13px] text-muted-foreground">{rejectedRows.length}</span>
                </div>
                <p className="meta mt-0.5">Flagged as rejected by the board. Removal is permanent.</p>
                <div className="mt-3">
                  {rejectedRows.map(referral => (
                    <div key={referral.id} className="flex items-start gap-3 border-b border-line py-2.5 last:border-0">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] leading-tight text-ink">
                          <span className="num font-semibold">{referral.referral_code}</span> · {referral.learner}
                        </p>
                        <p className="mt-0.5 truncate text-[13px] leading-tight text-muted-foreground">
                          {referral.subject_code} · {referral.topic} · {referral.faculty}
                        </p>
                      </div>
                      <Button variant="destructive" size="sm" className="shrink-0" onClick={() => removeReferral(referral)}>
                        Remove
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {renderConfirmDialog()}
      </div>
    );
  }

  // ── Faculty ──────────────────────────────────────────────────────────────
  if (role === 'faculty') {
    const board = liveReferrals ?? [];
    const columns = [
      { key: 'flagged', label: 'Flagged', dot: 'bg-crimson', items: board.filter(r => r.status === 'flagged') },
      { key: 'assigned', label: 'Assigned', dot: 'bg-amber', items: board.filter(r => r.status === 'assigned') },
      { key: 'in-progress', label: 'In progress', dot: 'bg-ink/45', items: board.filter(r => r.status === 'in-progress') },
      { key: 'resolved', label: 'Resolved', dot: 'bg-emerald', items: board.filter(r => r.status === 'resolved') },
      { key: 'rejected', label: 'Rejected', dot: 'bg-ink/40', items: board.filter(r => r.status === 'rejected') },
    ];
    const stats = columns.map(col => ({ label: col.label, value: col.items.length, sub: col.items.length === 1 ? 'referral' : 'referrals', dot: col.dot }));

    const rejectReferral = (referral) => {
      setConfirmAction({
        title: 'Reject referral?',
        description: `Flag ${referral.referral_code} for ${referral.learner} as rejected?`,
        confirmLabel: 'Reject referral',
        variant: 'destructive',
        onConfirm: async () => {
          setConfirmAction(null);
          try {
            await api.patch(`/referrals/${referral.id}/status`, { status: 'rejected' });
            showToast(`${referral.referral_code} was rejected.`, 'success');
            reloadReferrals();
          } catch (e) {
            showToast(e.message || 'Could not reject the referral', 'error');
          }
        },
      });
    };

    const downloadCsv = async () => {
      try {
        await runWithStepUp(async () => {
          const blob = await api.blob('/referrals/export.csv');
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `academix-referrals-${localYmd()}.csv`;
          link.click();
          URL.revokeObjectURL(url);
          showToast('Referral board exported.', 'success');
        });
      } catch (e) {
        showToast(friendlyError(e, 'Export failed.'), 'error');
      }
    };

    return (
      <div className="space-y-5">
        <SectionHeading
          title="Referral board"
          detail={`Early-warning interventions for ${user?.name ?? 'your students'}.`}
          action={(
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={downloadCsv}><Download className="h-4 w-4" strokeWidth={1.8} /> Export CSV</Button>
              <Button onClick={() => navigate('/referral')}><Plus className="h-4 w-4" strokeWidth={1.8} /> New referral</Button>
            </div>
          )}
        />

        <SubTabs
          ariaLabel="Faculty board sections"
          value={subTab}
          onChange={setSubTab}
          tabs={[
            { id: 'primary', label: 'Referral board', badge: board.length },
            { id: 'venues', label: 'Campus venues' },
          ]}
        />

        {subTab === 'primary' && (
          <>
            <Metrics items={stats} />

            {referralsError && (
              <ErrorBanner
                message={referralsError}
                onRetry={reloadReferrals}
              />
            )}
            {referralsLoading && <div className="panel empty">Reading the board…</div>}

            {!referralsLoading && !referralsError && (
              <>
                {/* Mobile / tablet column filter so users don't scroll through 5 stacked columns */}
                <div className="tab-strip py-0.5 xl:hidden" role="group" aria-label="Filter board columns">
                  {[{ key: 'all', label: 'All columns', count: board.length }, ...columns.map(c => ({ key: c.key, label: c.label, count: c.items.length }))].map(opt => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setFacultyBoardFilter(opt.key)}
                      className={cn(
                        'inline-flex min-h-[38px] items-center gap-1.5 border-2 border-ink px-2.5 py-1 text-[12px] font-bold',
                        facultyBoardFilter === opt.key
                          ? 'bg-gold text-ink shadow-[2px_2px_0_var(--color-ink)]'
                          : 'bg-paper text-ink',
                      )}
                    >
                      <span>{opt.label}</span>
                      <span className="num text-[11px] opacity-80">({opt.count})</span>
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                  {columns.map(column => {
                    const hiddenOnMobile = facultyBoardFilter !== 'all' && facultyBoardFilter !== column.key;
                    return (
                    <div key={column.key} className={cn('border-2 border-ink bg-surface-quiet p-2.5', hiddenOnMobile && 'hidden xl:block')}>
                      <div className="flex items-center justify-between gap-2 border-b-2 border-ink px-1 pb-2.5">
                        <div className="flex items-center gap-2 text-[13px] font-bold text-ink">
                          <span className={cn('h-2 w-2 border border-ink', column.dot)} />
                          {column.label}
                        </div>
                        <span className="num border-2 border-ink bg-paper px-1.5 text-[13px]">{column.items.length}</span>
                      </div>

                      <div className="mt-2.5 space-y-2.5">
                        {column.items.map(referral => {
                          const completed = Number(referral.hours_completed) || 0;
                          const required = Number(referral.hours_required) || 1;
                          const pct = Math.min(100, (completed / required) * 100);
                          return (
                            <article key={referral.id} className="border-2 border-ink bg-paper p-3.5 shadow-[3px_3px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5">
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => navigate(`/profile/${referral.learner_custom_id || referral.learner_id || referral.learner}`)}
                                  className="font-display text-left text-[14px] font-bold leading-snug text-ink underline decoration-gold decoration-2 underline-offset-2 hover:decoration-ink"
                                >
                                  {referral.learner}
                                </button>
                                <span className={cn('mt-1.5 h-2 w-2 shrink-0 border border-ink', URGENCY_DOT[referral.urgency] || 'bg-ink/30')} title={`${referral.urgency} urgency`} />
                              </div>
                              <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">
                                {referral.subject} · {referral.topic}
                              </p>

                              <div className="mt-3 flex items-baseline justify-between gap-2 text-[13px]">
                                <span className="capitalize text-muted-foreground">{referral.urgency} urgency</span>
                                <span className="num text-ink">{completed}/{required}h</span>
                              </div>
                              <div className="mt-1.5 h-2 w-full border border-ink bg-paper">
                                <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
                              </div>

                              {referral.assigned_tutor && (
                                <p className="mt-2 truncate text-[13px] text-muted-foreground">
                                  Tutor ·{' '}
                                  <button
                                    type="button"
                                    onClick={() => navigate(`/profile/${referral.tutor_custom_id || referral.tutor_id || referral.assigned_tutor}`)}
                                    className="font-bold text-ink underline decoration-gold decoration-2 underline-offset-2 hover:decoration-ink"
                                  >
                                    {referral.assigned_tutor}
                                  </button>
                                </p>
                              )}
                              {referral.notes && <p className="mt-2 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{referral.notes}</p>}
                              <p className="mt-2 text-[13px] text-muted-foreground">{fmtDate(referral.date)} · {referral.faculty}</p>
                              {(referral.status === 'flagged' || referral.status === 'rejected') && (
                                <div className="mt-3 border-t border-line pt-2.5">
                                  {referral.status === 'flagged'
                                    ? (
                                      <Button variant="outline" size="sm" className="w-full" onClick={() => rejectReferral(referral)}>
                                        Reject referral
                                      </Button>
                                    )
                                    : (
                                      <p className="text-center text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                                        Removal is a superadmin action
                                      </p>
                                    )}
                                </div>
                              )}
                            </article>
                          );
                        })}
                        {column.items.length === 0 && (
                          <div className="border-2 border-dashed border-ink/30 px-2 py-8 text-center text-[13px] text-muted-foreground">Nothing here.</div>
                        )}
                      </div>
                    </div>
                  );})}
                </div>
              </>
            )}

            {!referralsLoading && !referralsError && board.length === 0 && (
              <div className="panel flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <p className="text-[14px] text-muted-foreground">The board is empty. Start with a student who needs a hand.</p>
                <Button variant="outline" size="sm" onClick={() => navigate('/referral')}>Write the first referral</Button>
              </div>
            )}
          </>
        )}

        {subTab === 'venues' && <CampusVenuesManager showToast={showToast} />}
        {renderConfirmDialog()}
      </div>
    );
  }

  // ── Tutor ────────────────────────────────────────────────────────────────
  if (role === 'tutor') {
    const mine = sessionsMine ?? [];
    const upcoming = mine.filter(s => s.status === 'upcoming');
    const completed = mine.filter(s => s.status === 'completed');
    const rated = completed.filter(s => s.rating != null);
    const avgRating = rated.length
      ? (rated.reduce((sum, s) => sum + Number(s.rating), 0) / rated.length).toFixed(1)
      : '—';
    const hoursTutored = completed.reduce((sum, s) => sum + (Number(s.duration_hours) || 0), 0);
    const next = [...upcoming].sort((a, b) => String(a.date).localeCompare(String(b.date)))[0];

    return (
      <div className="space-y-5">
        <SectionHeading
          title="Tutor overview"
          detail="Your sessions, ratings, and points on record."
          action={(
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => navigate('/rewards')}>Rewards</Button>
              <Button onClick={() => navigate('/checkin')}>Session check-in</Button>
            </div>
          )}
        />

        <SubTabs
          ariaLabel="Tutor overview sections"
          value={subTab}
          onChange={setSubTab}
          tabs={[
            { id: 'primary', label: 'Summary' },
            {
              id: 'requests',
              label: 'Requests',
              badge: sessionRequests?.length ?? 0,
              highlight: (sessionRequests?.length ?? 0) > 0,
            },
            { id: 'upcoming', label: 'Upcoming', badge: upcoming.length },
            { id: 'records', label: 'Session records', badge: mine.length },
          ]}
        />

        {subTab === 'primary' && (
          <>
            <div className="panel flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[13px] font-semibold text-muted-foreground">Tutor availability</p>
                <p className="mt-0.5 text-[14px] text-ink">
                  {tutorAvailable
                    ? 'Accepting new session requests from learners.'
                    : 'Paused — learners cannot send you new session requests.'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="status-pill">
                  <span className={cn('status-dot', tutorAvailable ? 'bg-emerald' : 'bg-crimson')} />
                  {tutorAvailable ? 'Available' : 'Paused'}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={savingAvailability}
                  onClick={handleToggleAvailability}
                >
                  {savingAvailability ? 'Saving…' : tutorAvailable ? 'Pause requests' : 'Resume requests'}
                </Button>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              <div className="panel p-5 lg:col-span-2">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[13px] font-semibold text-muted-foreground">Community points</p>
                    <p className="num mt-2 text-[36px] leading-none text-ink sm:text-[48px]">
                      {walletBalance === null ? '—' : fmtPoints(walletBalance)}
                      <span className="ml-2 text-[15px] font-normal tracking-normal text-muted-foreground sm:text-[16px]">pts</span>
                    </p>
                  </div>
                  <span className="status-pill shrink-0">
                    <span className={cn('status-dot', 'bg-emerald')} /> Ledger current
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2.5 sm:mt-6 sm:gap-4">
                  {[
                    { label: 'Sessions completed', value: completed.length },
                    { label: 'Average rating', value: avgRating },
                    { label: 'Hours tutored', value: hoursTutored ? Number(hoursTutored.toFixed(1)) : '0' },
                  ].map((stat, index) => (
                    <div key={stat.label} className={cn('min-w-0', index > 0 && 'border-l border-line pl-2.5 sm:pl-4')}>
                      <p className="num text-[18px] leading-none text-ink sm:text-[20px]">{stat.value}</p>
                      <p className="mt-1.5 text-[12px] leading-snug text-muted-foreground sm:text-[13px]">{stat.label}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-5 text-[13px] text-muted-foreground">50 points post after each completed and double-confirmed session.</p>
              </div>

              <div className="panel p-5">
                <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em]">At a glance</h2>
                <div className="mt-4 space-y-3">
                  {[
                    { label: 'Upcoming sessions', value: upcoming.length },
                    { label: 'Tutored this term', value: `${Number(hoursTutored.toFixed(1))} hrs` },
                    { label: 'Sessions rated 5', value: completed.filter(s => Number(s.rating) === 5).length },
                  ].map(row => (
                    <div key={row.label} className="flex items-baseline justify-between gap-3 border-b border-line pb-2.5 last:border-0 last:pb-0">
                      <span className="text-[13px] text-muted-foreground">{row.label}</span>
                      <span className="num text-[14px] text-ink">{row.value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-5">
                  <p className="text-[13px] text-muted-foreground">Next session</p>
                  {next ? (
                    <>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <p className="text-[14px] font-medium text-ink">{fmtLongDate(next.date)} · {next.time}</p>
                        <SessionModeBadge mode={next.mode} compact />
                      </div>
                      <p className="mt-0.5 text-[13px] text-muted-foreground">
                        <button
                          type="button"
                          onClick={() => navigate(`/profile/${next.learner_custom_id || next.learner_id}`)}
                          className="font-bold text-ink underline decoration-gold decoration-2 underline-offset-2 hover:decoration-ink"
                        >
                          {next.learner_name}
                        </button>{' '}
                        · {next.subject}
                      </p>
                      <p className="mt-0.5 text-[13px] text-muted-foreground">{next.venue_name || next.location}</p>
                    </>
                  ) : (
                    <p className="mt-1 text-[14px] text-muted-foreground">No session booked.</p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {subTab === 'requests' && (() => {
          const list = sessionRequests ?? [];
          if (sessionRequests === null) return <div className="panel empty">Reading session requests…</div>;
          if (list.length === 0) {
            return (
              <div className="panel empty">
                No pending session requests right now. New requests from learners will appear here.
              </div>
            );
          }
          const pageSize = 3;
          const total = list.length;
          const maxPage = Math.max(1, Math.ceil(total / pageSize));
          const currentPage = Math.min(tutorRequestsPage, maxPage);
          const pagedRequests = list.slice((currentPage - 1) * pageSize, currentPage * pageSize);

          return (
            <div className="panel border-2 border-gold bg-card p-5">
              <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                <div>
                  <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em] text-ink">
                    Pending session requests
                  </h2>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">
                    Learners matched with you and requested a session.
                  </p>
                </div>
                <span className="num border-2 border-ink bg-gold px-2 py-0.5 text-[13px] font-bold text-ink">
                  {total} new
                </span>
              </div>
              <div className="mt-3 space-y-3">
                {pagedRequests.map((req) => (
                  <div key={req.id} className="flex flex-col gap-3 border-b border-line/60 pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/profile/${req.learner_custom_id || req.learner_id}`)}
                          className="font-display text-left text-[14px] font-bold text-ink underline decoration-gold decoration-2 underline-offset-2 hover:decoration-ink"
                        >
                          {req.learner_name}
                        </button>
                        <SessionModeBadge mode={req.mode} compact />
                        {req.is_now && (
                          <span className="border border-ink bg-crimson px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-paper">
                            NOW · Instant
                          </span>
                        )}
                        {req.status === 'counter_proposed' && (
                          <span className="border border-ink bg-surface-highlight px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-ink">
                            Proposal sent
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[13px] text-muted-foreground">
                        {req.subject} ({req.subject_code}) · {req.topic}
                      </p>
                      <p className="mt-0.5 text-[12px] text-muted-foreground">
                        {fmtLongDate(req.preferred_date)} at {req.preferred_time} · {req.venue_name || req.location}
                      </p>
                      {req.status === 'counter_proposed' && (
                        <p className="mt-1 border-l-2 border-gold pl-2 text-[12px] font-semibold text-ink">
                          Proposed: {fmtLongDate(req.proposed_date || req.preferred_date)} at {req.proposed_time || req.preferred_time} · {req.proposed_venue_name || req.proposed_location || req.location}
                          {req.proposal_note ? ` (“${req.proposal_note}”)` : ''}
                        </p>
                      )}
                      {req.note && <p className="mt-1 text-[12px] italic text-ink/70">"{req.note}"</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {req.status === 'pending' && (
                        <Button
                          size="sm"
                          disabled={actingRequestId === req.id}
                          onClick={() => handleAcceptRequest(req.id, req.learner_name)}
                        >
                          {actingRequestId === req.id ? 'Accepting…' : 'Accept session'}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={actingRequestId === req.id}
                        onClick={() => openProposeModal(req)}
                      >
                        {req.mode === 'face_to_face' ? 'Propose venue/time' : 'Propose time'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/messages?with=${req.learner_id}`)}
                      >
                        Message
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={actingRequestId === req.id}
                        onClick={() => handleDeclineRequest(req.id)}
                      >
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <Pagination
                currentPage={currentPage}
                totalItems={total}
                pageSize={pageSize}
                onPageChange={setTutorRequestsPage}
                itemName="requests"
                className="mt-3"
              />
            </div>
          );
        })()}

        {subTab === 'upcoming' && (
          <div className="panel min-w-0">
            <div className="flex items-center justify-between gap-3 border-b-2 border-ink bg-surface-quiet px-5 py-4">
              <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em]">Upcoming sessions</h2>
              <span className="num border-2 border-ink bg-paper px-1.5 text-[13px]">{upcoming.length}</span>
            </div>
            {sessionsMine === null && <div className="empty">Reading your sessions…</div>}
            {sessionsMine !== null && upcoming.length === 0 && <div className="empty">No upcoming sessions booked.</div>}
            {(() => {
              const sorted = [...upcoming].sort((a, b) => String(a.date).localeCompare(String(b.date)));
              const pageSize = 4;
              const total = sorted.length;
              const maxPage = Math.max(1, Math.ceil(total / pageSize));
              const currentPage = Math.min(upcomingPage, maxPage);
              const pagedUpcoming = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

              return (
                <>
                  {pagedUpcoming.map(session => (
                    <div key={session.id} className="flex flex-col gap-3 border-b border-line px-5 py-3.5 last:border-0 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <button
                          type="button"
                          onClick={() => navigate(`/profile/${session.learner_custom_id || session.learner_id}`)}
                          className="grid h-9 w-9 shrink-0 place-items-center border-2 border-ink bg-surface-highlight text-[13px] font-bold text-ink transition-transform hover:scale-105"
                          title={`View ${session.learner_name}'s profile`}
                        >
                          {initialsOf(session.learner_name)}
                        </button>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => navigate(`/profile/${session.learner_custom_id || session.learner_id}`)}
                            className="truncate text-left text-[14px] font-medium leading-tight text-ink underline decoration-gold decoration-2 underline-offset-2 hover:decoration-ink"
                          >
                            {session.learner_name}
                          </button>
                          <p className="mt-0.5 truncate text-[13px] leading-tight text-muted-foreground">{session.subject} · {session.topic}</p>
                        </div>
                      </div>
                      <div className="shrink-0 sm:text-right">
                        <div className="flex items-center gap-1.5 sm:justify-end">
                          <SessionModeBadge mode={session.mode} compact />
                        </div>
                        <p className="num mt-1 text-[13px] text-ink">{fmtLongDate(session.date)}</p>
                        <p className="mt-0.5 text-[13px] text-muted-foreground">{session.time} · {session.duration}</p>
                        <p className="mt-0.5 text-[13px] text-muted-foreground">{session.venue_name || session.location}</p>
                        <div className="mt-2 flex items-center gap-1.5 sm:justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openRescheduleModal(session)}
                          >
                            Reschedule
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={cancellingId === session.id}
                            onClick={() => handleCancelSession(session.id)}
                          >
                            {cancellingId === session.id ? 'Cancelling…' : 'Cancel'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {total > pageSize && (
                    <div className="p-4">
                      <Pagination
                        currentPage={currentPage}
                        totalItems={total}
                        pageSize={pageSize}
                        onPageChange={setUpcomingPage}
                        itemName="sessions"
                      />
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        )}

        {subTab === 'records' && (
          <GoogleClassroomSessions
            role="tutor"
            pageSize={6}
            refreshTrigger={sessionsRefreshKey}
            onReschedule={openRescheduleModal}
            onCancelSession={handleCancelSession}
          />
        )}
        {renderConfirmDialog()}
      </div>
    );
  }

  // ── Learner ──────────────────────────────────────────────────────────────
  const mine = sessionsMine ?? [];
  const myReferral = (liveReferrals ?? []).find(referral => referral.status !== 'resolved') ?? null;
  const myUpcoming = mine.filter(session => session.status === 'upcoming');
  const myCompleted = mine.filter(session => session.status === 'completed');
  const hoursLogged = myCompleted.reduce((sum, session) => sum + (Number(session.duration_hours) || 0), 0);
  const distinctTutors = new Set(mine.map(session => session.tutor_name).filter(Boolean)).size;
  const required = Number(myReferral?.hours_required) || 0;
  const completedHours = Number(myReferral?.hours_completed) || 0;
  const remaining = Math.max(0, required - completedHours);
  const progress = required ? Math.min(100, (completedHours / required) * 100) : 0;
  const mySessions = [...mine].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 8);

  return (
    <div className="space-y-4 sm:space-y-5">
      <SectionHeading
        title="My progress"
        detail="Referral hours, sessions, and the record you are building."
        action={<Button onClick={() => navigate('/wizard')}>Find a tutor</Button>}
      />

      <SubTabs
        ariaLabel="Learner progress sections"
        value={subTab}
        onChange={setSubTab}
        tabs={[
          { id: 'primary', label: 'Progress' },
          {
            id: 'requests',
            label: 'Requests',
            badge: sessionRequests?.length ?? 0,
            highlight: (sessionRequests?.length ?? 0) > 0,
          },
          { id: 'records', label: 'Session records', badge: mine.length },
        ]}
      />

      {subTab === 'requests' && (() => {
        const list = sessionRequests ?? [];
        if (sessionRequests === null) return <div className="panel empty">Reading your session requests…</div>;
        if (list.length === 0) {
          return (
            <div className="panel flex flex-col items-center gap-3 px-6 py-10 text-center">
              <p className="text-[14px] text-muted-foreground">No pending session requests right now.</p>
              <Button variant="outline" size="sm" onClick={() => navigate('/wizard')}>Find a tutor</Button>
            </div>
          );
        }
        const pageSize = 3;
        const total = list.length;
        const maxPage = Math.max(1, Math.ceil(total / pageSize));
        const currentPage = Math.min(requestsPage, maxPage);
        const pagedRequests = list.slice((currentPage - 1) * pageSize, currentPage * pageSize);

        return (
          <div className="panel panel-pad border-2 border-gold bg-card">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <div className="min-w-0">
                <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em] text-ink">
                  Pending session requests
                </h2>
                <p className="mt-0.5 text-[13px] text-muted-foreground">
                  Waiting on a tutor. You can withdraw a request while it is still pending.
                </p>
              </div>
              <span className="num border-2 border-ink bg-gold px-2 py-0.5 text-[13px] font-bold text-ink">
                {total} open
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {pagedRequests.map((req) => (
                <div key={req.id} className="flex flex-col gap-3 border-b border-line/60 pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/profile/${req.tutor_custom_id || req.tutor_id}`)}
                        className="font-display text-left text-[14px] font-bold text-ink underline decoration-gold decoration-2 underline-offset-2 hover:decoration-ink"
                      >
                        {req.tutor_name}
                      </button>
                      <SessionModeBadge mode={req.mode} compact />
                      {req.status === 'counter_proposed' && (
                        <span className="border-2 border-ink bg-gold px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-ink">
                          Tutor proposed change
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">
                      {req.subject} ({req.subject_code}) · {req.topic}
                    </p>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">
                      {fmtLongDate(req.preferred_date)} at {req.preferred_time} · {req.venue_name || req.location}
                    </p>
                    {req.status === 'counter_proposed' && (
                      <p className="callout callout-highlight mt-2 text-[12px] font-bold text-ink">
                        Proposed by tutor: {fmtLongDate(req.proposed_date || req.preferred_date)} at {req.proposed_time || req.preferred_time} · {req.proposed_venue_name || req.proposed_location || req.location}
                        {req.proposal_note ? ` — “${req.proposal_note}”` : ''}
                      </p>
                    )}
                    {req.note && <p className="mt-1 text-[12px] italic text-ink/75">"{req.note}"</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {req.status === 'counter_proposed' && (
                      <Button
                        size="sm"
                        disabled={actingRequestId === req.id}
                        onClick={() => handleAcceptProposal(req.id, req.tutor_name)}
                      >
                        {actingRequestId === req.id ? 'Confirming…' : 'Accept proposal'}
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={cancellingRequestId === req.id}
                      onClick={() => handleCancelRequest(req.id)}
                    >
                      {cancellingRequestId === req.id ? 'Withdrawing…' : 'Withdraw request'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/messages?with=${req.tutor_id}`)}
                    >
                      Message
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalItems={total}
              pageSize={pageSize}
              onPageChange={setRequestsPage}
              itemName="requests"
              className="mt-3"
            />
          </div>
        );
      })()}

      {subTab === 'primary' && (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="panel panel-pad lg:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em]">Mandatory hours</h2>
                {myReferral && !referralsError && !referralsLoading && (
                  <span className="inline-flex items-center gap-1.5 border-2 border-ink bg-surface-highlight px-2 py-0.5 text-[11px] font-bold text-ink">
                    <span className="h-2 w-2 bg-amber" aria-hidden="true" />
                    Active referral
                  </span>
                )}
              </div>

              <div className="mt-3">
                <LoadState
                  inline
                  loading={referralsLoading}
                  error={referralsError}
                  empty={!myReferral}
                  onRetry={reloadReferrals}
                  errorText="We couldn't load your referral. Try again."
                  emptyText="No required hours right now. If your adviser refers you, they'll show up here."
                  skeleton={(
                    <div className="space-y-3">
                      <div className="flex items-baseline justify-between">
                        <div className="skeleton h-10 w-28" />
                        <div className="skeleton h-5 w-10" />
                      </div>
                      <div className="skeleton h-3 w-full" />
                      <div className="skeleton h-4 w-3/4" />
                      <div className="skeleton h-4 w-1/2" />
                    </div>
                  )}
                >
                  {myReferral && (
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-end gap-2">
                          <p className="num text-[44px] leading-none text-ink sm:text-[48px]">{completedHours}</p>
                          <p className="mb-1 text-[15px] text-muted-foreground">/ {required} hrs</p>
                        </div>
                        <span className="num text-[14px] text-ink">{Math.round(progress)}%</span>
                      </div>

                      <div className="mt-3 h-3 w-full border-2 border-ink bg-paper">
                        <div className="h-full bg-gold transition-[width] duration-500" style={{ width: `${progress}%` }} />
                      </div>

                      <div className="mt-3 space-y-1 text-[13px]">
                        <p className="font-bold text-ink">
                          {myReferral.subject} — {myReferral.topic}
                        </p>
                        <p className="text-muted-foreground">
                          Referred by {myReferral.faculty}
                        </p>
                        {myReferral.notes && (
                          <p className="callout mt-2 text-[13px] leading-snug text-muted-foreground">
                            “{myReferral.notes}”
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex flex-col gap-1 border-t border-line pt-2.5 text-[13px] text-muted-foreground">
                        <span>
                          {remaining > 0 ? `${remaining} hours remaining` : 'All required hours logged — awaiting resolution'}
                        </span>
                        <span>Hours post after each verified session wrap-up.</span>
                      </div>

                      <div className="mt-3.5">
                        <Button variant="outline" className="w-full sm:w-auto" onClick={() => navigate('/wizard')}>
                          Book a session
                        </Button>
                      </div>
                    </div>
                  )}
                </LoadState>
              </div>
            </div>

            <div className="panel panel-pad">
              <h2 className="font-display text-[17px] font-bold leading-tight tracking-[-0.02em]">This term</h2>
              <div className="mt-3.5 space-y-2.5">
                {[
                  { label: 'Sessions logged', value: mine.length },
                  { label: 'Upcoming', value: myUpcoming.length },
                  { label: 'Hours logged', value: Number(hoursLogged.toFixed(1)) },
                  { label: 'Tutors worked with', value: distinctTutors },
                ].map(row => (
                  <div key={row.label} className="flex items-baseline justify-between gap-3 border-b border-line pb-2.5 last:border-0 last:pb-0">
                    <span className="text-[13px] text-muted-foreground">{row.label}</span>
                    <span className="num text-[14px] text-ink">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {showToast && (
            <p className="text-[13px] text-muted-foreground">
              Need a hand? Ask your faculty adviser or book a peer tutor from the catalog.
            </p>
          )}
          <div className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            Your record is append-only. Changes appear after each verified session.
          </div>
        </>
      )}

      {subTab === 'records' && (
        <GoogleClassroomSessions
          role="learner"
          pageSize={6}
          refreshTrigger={sessionsRefreshKey}
          onReschedule={openRescheduleModal}
          onCancelSession={handleCancelSession}
        />
      )}
      {renderConfirmDialog()}
    </div>
  );
}
