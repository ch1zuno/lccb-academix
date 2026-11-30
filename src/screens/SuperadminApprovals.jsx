import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { ApplicationFileList } from '../components/ApplicationDocumentPicker';
import { Loader2, Check, X, ExternalLink, FileText, ShieldAlert, ShieldCheck, LogOut, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '../components/ui/input';
import { downloadApplicationDocument, openApplicationDocument, MAX_APPLICATION_FILES } from '../lib/applicationFiles';
import { cn } from '../lib/utils';
import { trapTabKey } from '../lib/focusTrap';
import Pagination from '../components/ui/Pagination';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ErrorBanner from '../components/ui/ErrorBanner';
import CampusVenuesManager from '../components/CampusVenuesManager';
import api from '../api';

const fmtDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const initials = (name = '') => name.split(' ').filter(Boolean).map(part => part[0]).join('').slice(0, 2).toUpperCase();
const subjectCode = (subject) => (typeof subject === 'string' ? subject : subject?.code) || '—';

export default function SuperadminApprovals({ showToast }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'tutors'
  const [pendingUsers, setPendingUsers] = useState(null);
  const [usersError, setUsersError] = useState(null);
  const [confirmRejectUser, setConfirmRejectUser] = useState(null);
  const [applications, setApplications] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [selectedDocs, setSelectedDocs] = useState(null);
  const [busy, setBusy] = useState(null);
  const [auditEntries, setAuditEntries] = useState(null);
  const [tutorsRoster, setTutorsRoster] = useState(null);
  const [suspendTarget, setSuspendTarget] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [stepUpPrompt, setStepUpPrompt] = useState(null); // { totpEnabled, retryFn }
  const [stepUpInput, setStepUpInput] = useState('');
  const [stepUpBusy, setStepUpBusy] = useState(false);
  const [stepUpError, setStepUpError] = useState('');
  const [page, setPage] = useState(1);
  const [appsError, setAppsError] = useState(null);
  const [confirmRejectApp, setConfirmRejectApp] = useState(null);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  const loadApplications = () => {
    setAppsError(null);
    api.get('/accreditation/applications')
      .then(({ applications: rows }) => setApplications(rows))
      .catch((e) => {
        const msg = e?.status >= 500 || e?.status === 0
          ? 'We could not load pending applications right now. Try again.'
          : (e?.message || 'We could not load pending applications right now.');
        setAppsError(msg);
      });
  };

  const loadPendingUsers = () => {
    setUsersError(null);
    api.get('/admin/pending-users')
      .then(({ users }) => setPendingUsers(users ?? []))
      .catch((e) => {
        setUsersError(e?.message || 'Could not load pending user registrations.');
      });
  };

  const loadTutorsRoster = () => {
    api.get('/admin/tutors')
      .then(({ tutors }) => setTutorsRoster(tutors ?? []))
      .catch(() => setTutorsRoster([]));
  };

  useEffect(() => {
    loadPendingUsers();
    loadApplications();
    loadTutorsRoster();
  }, []);

  useEffect(() => {
    api.get('/audit', { limit: 8 })
      .then(({ entries }) => setAuditEntries(entries ?? []))
      .catch(() => setAuditEntries([]));
  }, []);

  useEffect(() => {
    if (!selectedApp) { setSelectedDocs(null); return undefined; }
    let alive = true;
    setSelectedDocs(null);
    api.get(`/accreditation/${selectedApp.id}/documents`)
      .then(({ documents }) => { if (alive) setSelectedDocs(documents); })
      .catch((e) => {
        if (!alive) return;
        setSelectedDocs([]);
        showToast(e.message || 'Could not read the attached files', 'error');
      });
    return () => { alive = false; };
  }, [selectedApp?.id]);

  // Dialog focus: remember the trigger, move focus inside, trap Tab, restore on close.
  useEffect(() => {
    if (!selectedApp) return undefined;
    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = setTimeout(() => closeButtonRef.current?.focus(), 30);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [selectedApp?.id]);

  useEffect(() => {
    if (!selectedApp) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape' && !busy) { setSelectedApp(null); return; }
      trapTabKey(event, dialogRef.current);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedApp, busy]);

  const runWithStepUp = async (actionFn) => {
    try {
      await actionFn();
    } catch (e) {
      if (e?.status === 403 && e?.body?.code === 'STEP_UP_REQUIRED') {
        setStepUpError('');
        setStepUpInput('');
        setStepUpPrompt({ totpEnabled: Boolean(e.body.totpEnabled), retryFn: actionFn });
        return;
      }
      throw e;
    }
  };

  const submitStepUp = async (e) => {
    e.preventDefault();
    if (!stepUpPrompt) return;
    setStepUpError('');
    setStepUpBusy(true);
    try {
      const body = stepUpPrompt.totpEnabled ? { code: stepUpInput.trim() } : { password: stepUpInput };
      const res = await api.post('/auth/step-up', body);
      api.setStepUpToken(res.stepUpToken, res.expiresIn || 600);
      const retry = stepUpPrompt.retryFn;
      setStepUpPrompt(null);
      setStepUpInput('');
      await retry();
    } catch (err) {
      setStepUpError(err.message || 'Verification failed.');
    } finally {
      setStepUpBusy(false);
    }
  };

  const handleApprove = async (app) => {
    setBusy(app.id);
    try {
      await runWithStepUp(async () => {
        await api.post(`/accreditation/${app.id}/approve`);
        setApplications(rows => rows.filter(row => row.id !== app.id));
        setSelectedApp(null);
        loadTutorsRoster();
        showToast(`Approved ${app.name} as a verified tutor.`, 'success');
      });
    } catch (e) {
      showToast(e.message || 'Approval failed', 'error');
    } finally {
      setBusy(null);
    }
  };

  const executeReject = async (app) => {
    setBusy(app.id);
    setConfirmRejectApp(null);
    try {
      await runWithStepUp(async () => {
        await api.post(`/accreditation/${app.id}/reject`, {});
        setApplications(rows => rows.filter(row => row.id !== app.id));
        setSelectedApp(null);
        showToast(`Rejected ${app.name}'s application.`, 'info');
      });
    } catch (e) {
      showToast(e.message || 'Rejection failed', 'error');
    } finally {
      setBusy(null);
    }
  };

  const executeSuspendTutor = async (e) => {
    e.preventDefault();
    if (!suspendTarget) return;
    const reason = suspendReason.trim();
    if (reason.length < 5) {
      showToast('Enter a suspension reason (at least 5 characters).', 'error');
      return;
    }
    setBusy(suspendTarget.id);
    try {
      await runWithStepUp(async () => {
        await api.post(`/admin/tutors/${suspendTarget.id}/suspend`, { reason });
        setSuspendTarget(null);
        setSuspendReason('');
        loadTutorsRoster();
        showToast(`Suspended ${suspendTarget.name} and revoked all sessions.`, 'info');
      });
    } catch (err) {
      showToast(err.message || 'Suspension failed', 'error');
    } finally {
      setBusy(null);
    }
  };

  const handleReinstateTutor = async (tutor) => {
    setBusy(tutor.id);
    try {
      await runWithStepUp(async () => {
        await api.post(`/admin/tutors/${tutor.id}/reinstate`);
        loadTutorsRoster();
        showToast(`Reinstated ${tutor.name} as a verified tutor.`, 'success');
      });
    } catch (err) {
      showToast(err.message || 'Reinstate failed', 'error');
    } finally {
      setBusy(null);
    }
  };

  const handleRevokeSessions = async (tutor) => {
    setBusy(tutor.id);
    try {
      await runWithStepUp(async () => {
        await api.post(`/admin/users/${tutor.id}/revoke-sessions`, { reason: 'Superadmin emergency session kill-switch' });
        showToast(`Revoked all active sessions for ${tutor.name}.`, 'info');
      });
    } catch (err) {
      showToast(err.message || 'Could not revoke sessions', 'error');
    } finally {
      setBusy(null);
    }
  };

  const handleApproveUser = async (u) => {
    setBusy(u.id);
    try {
      await runWithStepUp(async () => {
        await api.post(`/admin/users/${u.id}/approve`);
        setPendingUsers((rows) => (rows ?? []).filter((row) => row.id !== u.id));
        if (u.role === 'tutor') {
          loadApplications();
          loadTutorsRoster();
        }
        showToast(`Approved ${u.name} (${u.role}).`, 'success');
      });
    } catch (err) {
      showToast(err.message || 'Could not approve user', 'error');
    } finally {
      setBusy(null);
    }
  };

  const executeRejectUser = async (u) => {
    setBusy(u.id);
    setConfirmRejectUser(null);
    try {
      await runWithStepUp(async () => {
        await api.post(`/admin/users/${u.id}/reject`, {});
        setPendingUsers((rows) => (rows ?? []).filter((row) => row.id !== u.id));
        showToast(`Rejected ${u.name}'s registration.`, 'info');
      });
    } catch (err) {
      showToast(err.message || 'Could not reject user', 'error');
    } finally {
      setBusy(null);
    }
  };

  const handleReject = (app) => {
    setConfirmRejectApp(app);
  };

  const openFile = (item) => openApplicationDocument(item.doc).catch(e => showToast(e.message, 'error'));
  const downloadFile = (item) => downloadApplicationDocument(item.doc).catch(e => showToast(e.message, 'error'));

  const selectedGrades = selectedApp?.grades && typeof selectedApp.grades === 'object' ? selectedApp.grades : {};
  const selectedAchievements = Array.isArray(selectedApp?.achievements) ? selectedApp.achievements : [];
  const hasSelectedGrades = Object.keys(selectedGrades).length > 0;

  return (
    <div className="mx-auto w-full max-w-[1180px]">
      <div className="tab-strip mb-6 border-b-2 border-ink pb-4" role="tablist" aria-label="Approval queues">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'users'}
          onClick={() => setActiveTab('users')}
          className={cn(
            'flex items-center gap-2 border-2 border-ink px-4 py-2 text-[13px] font-extrabold uppercase tracking-[0.04em] transition-transform',
            activeTab === 'users'
              ? 'bg-gold text-ink shadow-[3px_3px_0_var(--color-ink)]'
              : 'bg-paper text-ink hover:bg-surface-highlight',
          )}
        >
          <span>New user approvals</span>
          <span className="num border border-ink bg-paper px-1.5 py-0.5 text-[11px] leading-none">
            {pendingUsers?.length ?? '—'}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'tutors'}
          onClick={() => setActiveTab('tutors')}
          className={cn(
            'flex items-center gap-2 border-2 border-ink px-4 py-2 text-[13px] font-extrabold uppercase tracking-[0.04em] transition-transform',
            activeTab === 'tutors'
              ? 'bg-gold text-ink shadow-[3px_3px_0_var(--color-ink)]'
              : 'bg-paper text-ink hover:bg-surface-highlight',
          )}
        >
          <span>Tutor accreditation</span>
          <span className="num border border-ink bg-paper px-1.5 py-0.5 text-[11px] leading-none">
            {applications?.length ?? '—'}
          </span>
        </button>
      </div>

      {activeTab === 'users' && (
        <section className="mb-8">
          <div className="section-head">
            <div>
              <h1 className="section-title">New user approvals</h1>
              <p className="section-subtitle">Verify institutional IDs and details before granting access to new students, tutors, and faculty.</p>
            </div>
            <span className="border-2 border-ink bg-gold px-2 py-1 text-[13px] font-bold text-ink shadow-[2px_2px_0_var(--color-ink)]">
              {pendingUsers?.length ?? '—'} pending
            </span>
          </div>

          {usersError && (
            <ErrorBanner message={usersError} onRetry={loadPendingUsers} className="mb-4" />
          )}

          {pendingUsers === null && !usersError && (
            <div className="panel empty">Loading pending registrations…</div>
          )}

          {pendingUsers !== null && !usersError && pendingUsers.length === 0 && (
            <div className="panel flex flex-col items-start gap-2 border-t-8 border-t-gold px-6 py-10">
              <h2 className="font-display text-[20px] font-extrabold tracking-[-0.03em]">No new users waiting for approval.</h2>
              <p className="max-w-[52ch] text-[14px] text-muted-foreground">
                When a newly signed-in student, tutor, or faculty member submits their ID and profile details, they appear here for verification.
              </p>
            </div>
          )}

          {pendingUsers !== null && pendingUsers.length > 0 && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {pendingUsers.map((u) => (
                <article key={u.id} className="panel flex flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-display text-[17px] font-bold leading-tight text-ink">{u.name}</p>
                      <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{u.email}</p>
                    </div>
                    <span className="shrink-0 border-2 border-ink bg-surface-highlight px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.04em] text-ink">
                      {u.role}
                    </span>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-2 border-t-2 border-ink pt-3 text-[12px]">
                    <div>
                      <dt className="font-semibold text-muted-foreground">{u.role === 'faculty' ? 'Faculty ID' : 'School ID'}</dt>
                      <dd className="mt-0.5 font-mono font-bold text-ink">{u.custom_id || '—'}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-muted-foreground">{u.role === 'faculty' ? 'Department' : 'Program'}</dt>
                      <dd className="mt-0.5 font-bold text-ink">{u.role === 'faculty' ? (u.department || '—') : (u.program || '—')}</dd>
                    </div>
                    {u.role !== 'faculty' && (
                      <div>
                        <dt className="font-semibold text-muted-foreground">Birthdate</dt>
                        <dd className="mt-0.5 font-bold text-ink">{fmtDate(u.birthdate)}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="font-semibold text-muted-foreground">Registered</dt>
                      <dd className="mt-0.5 font-bold text-ink">{fmtDate(u.created_at)}</dd>
                    </div>
                  </dl>

                  {u.role === 'tutor' && (
                    <div className="mt-3 flex items-center justify-between border-2 border-ink bg-surface-quiet px-3 py-2 text-[12px]">
                      <span>Exam: <strong>{u.exam_score == null ? 'Not taken' : `${u.exam_score}%`}</strong></span>
                      <span>Docs: <strong>{u.document_count ?? 0}</strong></span>
                    </div>
                  )}

                  <div className="mt-auto flex items-center justify-end gap-2 pt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy === u.id}
                      onClick={() => setConfirmRejectUser(u)}
                    >
                      <X className="mr-1 h-3.5 w-3.5" /> Reject
                    </Button>
                    <Button
                      size="sm"
                      disabled={busy === u.id}
                      onClick={() => handleApproveUser(u)}
                    >
                      {busy === u.id ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Check className="mr-1 h-3.5 w-3.5" />}
                      Approve
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <ConfirmDialog
            open={Boolean(confirmRejectUser)}
            title="Reject user registration?"
            message={confirmRejectUser ? `Deny access for ${confirmRejectUser.name} (${confirmRejectUser.custom_id})? They will be blocked from entering the workspace.` : ''}
            confirmLabel="Reject user"
            variant="danger"
            onCancel={() => setConfirmRejectUser(null)}
            onConfirm={() => confirmRejectUser && executeRejectUser(confirmRejectUser)}
          />
        </section>
      )}

      {activeTab === 'tutors' && (
      <>
      <div className="section-head">
        <div>
          <h1 className="section-title">Tutor approvals</h1>
          <p className="section-subtitle">Read the exam score, academic record, and attached files before you sign off.</p>
        </div>
        <span className="border-2 border-ink bg-gold px-2 py-1 text-[13px] font-bold text-ink shadow-[2px_2px_0_var(--color-ink)]">{applications?.length ?? '—'} pending</span>
      </div>

      {appsError && (
        <ErrorBanner
          message={appsError}
          onRetry={loadApplications}
          className="mb-4"
        />
      )}

      {applications === null && !appsError && <div className="panel empty">Reading the applications…</div>}

      {applications !== null && !appsError && applications.length === 0 && (
        <div className="panel flex flex-col items-start gap-2 border-t-8 border-t-gold px-6 py-10">
          <h2 className="font-display text-[20px] font-extrabold tracking-[-0.03em]">No pending applications.</h2>
          <p className="max-w-[52ch] text-[14px] text-muted-foreground">
            When a student submits an accreditation application it lands here with their exam score and documents.
          </p>
        </div>
      )}

      {applications !== null && applications.length > 0 && (() => {
        const pageSize = 4;
        const total = applications.length;
        const maxPage = Math.max(1, Math.ceil(total / pageSize));
        const currentPage = Math.min(page, maxPage);
        const pagedApplications = applications.slice((currentPage - 1) * pageSize, currentPage * pageSize);

        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              <AnimatePresence initial={false}>
                {pagedApplications.map(app => {
                  const fileCount = app.document_count ?? 0;
                  const noFiles = fileCount === 0;
                  return (
                    <motion.article
                      layout
                      key={app.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.985 }}
                      transition={{ duration: 0.18 }}
                      className="panel flex flex-col p-5 transition-transform hover:-translate-y-1"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/profile/${app.custom_id || app.user_id || app.id}`);
                          }}
                          className="grid h-10 w-10 shrink-0 place-items-center border-2 border-ink bg-gold text-[13px] font-bold text-ink shadow-[2px_2px_0_var(--color-ink)] transition-transform hover:scale-105"
                          title={`View ${app.name}'s public profile`}
                        >
                          {initials(app.name)}
                        </button>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/profile/${app.custom_id || app.user_id || app.id}`);
                            }}
                            className="truncate text-left font-display text-[16px] font-bold leading-tight text-ink underline decoration-gold decoration-2 underline-offset-2 hover:decoration-ink"
                          >
                            {app.name}
                          </button>
                          <p className="mt-0.5 truncate text-[13px] text-muted-foreground">{app.program || app.department}</p>
                        </div>
                        <span className="status-pill shrink-0">
                          <span className="status-dot bg-amber" />
                          Pending
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2 border-t-2 border-ink pt-4">
                        <div className="border-2 border-ink bg-surface-quiet p-2">
                          <p className="text-[13px] font-semibold text-muted-foreground">Exam score</p>
                          <p className="num mt-1 text-[22px] leading-none text-ink">{app.exam_score == null ? '—' : `${app.exam_score}%`}</p>
                        </div>
                        <div className={cn('border-2 border-ink p-2 text-right', noFiles ? 'bg-surface-alert' : 'bg-surface-quiet')}>
                          <p className="text-[13px] font-semibold text-muted-foreground">Files</p>
                          <div className="mt-1 flex items-baseline justify-end gap-1.5">
                            <p className={cn('num text-[22px] leading-none', noFiles ? 'text-crimson' : 'text-ink')}>{fileCount}</p>
                            {noFiles && <span className="text-[10px] font-bold uppercase tracking-[0.04em] text-crimson">Needs file</span>}
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(app.subjects ?? []).map(subject => (
                          <span key={subjectCode(subject)} className="inline-flex h-6 items-center border-2 border-ink bg-surface-highlight px-2 text-[13px] font-semibold text-ink">
                            {subjectCode(subject)}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                        <p className="text-[13px] text-muted-foreground">Applied {fmtDate(app.date_applied)}</p>
                        <Button size="sm" variant="outline" onClick={() => setSelectedApp(app)}>
                          Review application
                        </Button>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
            <Pagination
              currentPage={currentPage}
              totalItems={total}
              pageSize={pageSize}
              onPageChange={setPage}
              itemName="applicants"
            />
          </div>
        );
      })()}

      {tutorsRoster && tutorsRoster.length > 0 && (
        <section className="mt-8">
          <div className="section-head">
            <div>
              <h2 className="section-title">Tutor governance</h2>
              <p className="section-subtitle">Suspend misbehaving accounts or force-revoke active sessions across all devices.</p>
            </div>
            <span className="border-2 border-ink bg-paper px-2 py-1 text-[12px] font-bold uppercase tracking-[0.04em] text-muted-foreground">
              {tutorsRoster.filter((t) => t.is_verified && !t.suspended_at).length} verified / {tutorsRoster.length} total
            </span>
          </div>
          <div className="panel divide-y-2 divide-ink/10">
            {tutorsRoster.map((tutor) => {
              const isSuspended = Boolean(tutor.suspended_at);
              return (
                <div key={tutor.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-ink">{tutor.name}</p>
                      <span className="font-mono text-[12px] text-muted-foreground">{tutor.custom_id}</span>
                      {isSuspended ? (
                        <span className="border-2 border-crimson bg-surface-alert px-1.5 py-0.5 text-[11px] font-bold uppercase text-crimson">
                          Suspended
                        </span>
                      ) : tutor.is_verified ? (
                        <span className="border-2 border-ink bg-emerald/15 px-1.5 py-0.5 text-[11px] font-bold uppercase text-ink">
                          Verified
                        </span>
                      ) : (
                        <span className="border-2 border-ink/40 bg-surface-quiet px-1.5 py-0.5 text-[11px] font-bold uppercase text-muted-foreground">
                          Unverified
                        </span>
                      )}
                      {tutor.totp_enabled && (
                        <span className="inline-flex items-center gap-1 border-2 border-ink bg-gold/40 px-1.5 py-0.5 text-[11px] font-bold uppercase text-ink">
                          <ShieldCheck className="h-3 w-3" /> 2FA
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">
                      {tutor.program || '—'} · {tutor.completed_sessions} completed · {tutor.active_sessions} active
                      {tutor.suspended_reason ? ` · Reason: ${tutor.suspended_reason}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy === tutor.id}
                      onClick={() => handleRevokeSessions(tutor)}
                      title="Force sign-out everywhere"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Revoke sessions
                    </Button>
                    {isSuspended || !tutor.is_verified ? (
                      <Button
                        size="sm"
                        disabled={busy === tutor.id}
                        onClick={() => handleReinstateTutor(tutor)}
                      >
                        <ShieldCheck className="h-3.5 w-3.5" /> {isSuspended ? 'Reinstate' : 'Verify'}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={busy === tutor.id}
                        onClick={() => { setSuspendTarget(tutor); setSuspendReason(''); }}
                      >
                        <ShieldAlert className="h-3.5 w-3.5" /> Suspend
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {auditEntries && auditEntries.length > 0 && (
        <section className="mt-8">
          <div className="section-head">
            <div>
              <h2 className="section-title">Recorded decisions</h2>
              <p className="section-subtitle">Append-only trail of approvals, exams, referrals, and redemptions.</p>
            </div>
            <span className="border-2 border-ink bg-paper px-2 py-1 text-[12px] font-bold uppercase tracking-[0.04em] text-muted-foreground">
              Last {auditEntries.length}
            </span>
          </div>
          <div className="panel divide-y-2 divide-ink/10">
            {auditEntries.map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2.5">
                <span className="font-mono text-[12px] font-bold uppercase tracking-[0.03em] text-ink">
                  {String(entry.action || '').replace(/\./g, ' ')}
                </span>
                <span className="text-[13px] font-semibold">{entry.actor_name || entry.actor_role || 'System'}</span>
                {entry.detail?.code && <span className="text-[12px] text-muted-foreground">{entry.detail.code}</span>}
                <span className="ml-auto text-[12px] text-muted-foreground">
                  {new Date(entry.created_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <AnimatePresence>
        {selectedApp && (
          <>
            <motion.button
              type="button"
              aria-label="Close application"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 cursor-default bg-ink/70"
              onClick={() => { if (!busy) setSelectedApp(null); }}
            />
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="application-title"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              className="fixed left-1/2 top-1/2 z-50 flex max-h-[90svh] w-[min(760px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden border-2 border-ink bg-paper shadow-[10px_10px_0_var(--color-gold)]"
            >
              <div className="flex items-start justify-between gap-4 border-b-2 border-ink bg-surface-quiet px-4 py-4 sm:px-6 sm:py-5">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center border-2 border-ink bg-gold text-[14px] font-bold shadow-[2px_2px_0_var(--color-ink)]">
                    {initials(selectedApp.name)}
                  </span>
                  <div className="min-w-0">
                    <h2 id="application-title" className="font-display text-[22px] font-extrabold tracking-[-0.035em]">{selectedApp.name}</h2>
                    <p className="mt-0.5 text-[13px] text-muted-foreground">
                      {selectedApp.program || selectedApp.department} · Applied {fmtDate(selectedApp.date_applied)}
                    </p>
                  </div>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setSelectedApp(null)}
                  disabled={Boolean(busy)}
                  className="grid h-9 w-9 place-items-center border-2 border-ink bg-paper text-ink shadow-[2px_2px_0_var(--color-ink)] transition-colors hover:bg-gold disabled:opacity-40"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { label: 'Exam score', value: selectedApp.exam_score == null ? '—' : `${selectedApp.exam_score}%` },
                    { label: 'Subjects', value: (selectedApp.subjects ?? []).length },
                    { label: 'Files', value: selectedDocs?.length ?? selectedApp.document_count ?? 0 },
                    { label: 'Notes', value: (selectedApp.achievements ?? []).length },
                  ].map(item => (
                    <div key={item.label} className="border-2 border-ink bg-surface-quiet p-3">
                      <p className="text-[13px] font-semibold text-muted-foreground">{item.label}</p>
                      <p className="num mt-1 text-[18px] leading-none text-ink">{item.value}</p>
                    </div>
                  ))}
                </div>

                <section className="mt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-[17px] font-bold text-ink">Supporting files</h3>
                      <span className="inline-flex items-center gap-1 border border-emerald-600 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                        <Lock className="h-3 w-3" /> Encrypted & Verified
                      </span>
                    </div>
                    <span className="border-2 border-ink bg-gold px-2 py-0.5 text-[11px] font-bold">
                      {selectedDocs?.length ?? selectedApp.document_count ?? 0} / {MAX_APPLICATION_FILES}
                    </span>
                  </div>
                  {selectedDocs === null ? (
                    <p className="mt-2 text-[13px] text-muted-foreground">Reading attached files…</p>
                  ) : selectedDocs.length === 0 ? (
                    <p className="mt-2 border-2 border-ink bg-surface-alert px-4 py-3 text-[13px] font-semibold text-crimson">
                      No files attached. Approval is blocked until the applicant uploads at least one supporting file.
                    </p>
                  ) : (
                    <div className="mt-2">
                      <ApplicationFileList
                        items={selectedDocs.map(doc => ({
                          id: doc.id,
                          name: doc.file_name,
                          size: doc.size_bytes,
                          mime: doc.mime_type,
                          doc,
                        }))}
                        onOpen={openFile}
                        onDownload={downloadFile}
                      />
                    </div>
                  )}
                </section>

                {hasSelectedGrades && (
                  <section className="mt-6">
                    <h3 className="font-display text-[17px] font-bold text-ink">Academic record</h3>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {Object.entries(selectedGrades).map(([term, grade]) => (
                        <div key={term} className="border-2 border-ink bg-surface-quiet p-3">
                          <p className="text-[13px] text-muted-foreground">{term.replace('preFinal', 'Pre-Final')}</p>
                          <p className="num mt-1 text-[20px] leading-none text-ink">{grade}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {selectedAchievements.length > 0 && (
                  <section className="mt-6">
                    <h3 className="font-display text-[17px] font-bold text-ink">Academic record notes</h3>
                    <ul className="mt-1">
                      {selectedAchievements.map((achievement, index) => {
                        const entry = typeof achievement === 'string' ? { title: achievement } : achievement;
                        return (
                          <li key={`${entry.title}-${index}`} className="flex items-start gap-2.5 border-b border-ink/15 py-3 last:border-0">
                            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-ink" strokeWidth={2} />
                            <div className="min-w-0">
                              <p className="text-[14px] font-semibold leading-snug text-ink">{entry.title}</p>
                              {entry.detail && <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{entry.detail}</p>}
                              {entry.link && (
                                <a
                                  href={entry.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-ink"
                                >
                                  Open link <ExternalLink className="h-3 w-3" strokeWidth={1.6} />
                                </a>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                )}

                {!hasSelectedGrades && selectedAchievements.length === 0 && (
                  <section className="mt-6">
                    <h3 className="font-display text-[17px] font-bold text-ink">Academic record</h3>
                    <p className="mt-2 text-[13px] text-muted-foreground">No academic record or notes were submitted.</p>
                  </section>
                )}

                <section className="mt-6">
                  <h3 className="font-display text-[17px] font-bold text-ink">Subjects applied for</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(selectedApp.subjects ?? []).map(subject => (
                      <span key={subjectCode(subject)} className="inline-flex h-6 items-center border-2 border-ink bg-surface-highlight px-2 text-[13px] font-semibold text-ink">
                        {subjectCode(subject)}
                      </span>
                    ))}
                  </div>
                </section>
              </div>

              <div className="flex flex-col gap-3 border-t-2 border-ink bg-surface-quiet px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6">
                <p className="text-[13px] text-muted-foreground sm:max-w-[42ch]">
                  {selectedDocs === null
                    ? 'Checking the attached files…'
                    : selectedDocs.length === 0
                      ? 'Approval is blocked until at least one supporting file is attached.'
                      : 'Approval verifies the tutor and makes their subjects bookable.'}
                </p>
                <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                  <Button variant="ghost" onClick={() => setSelectedApp(null)} disabled={Boolean(busy)}>Cancel</Button>
                  <Button
                    variant="destructive"
                    disabled={busy === selectedApp.id}
                    onClick={() => handleReject(selectedApp)}
                  >
                    {busy === selectedApp.id ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.8} /> : null}
                    Reject
                  </Button>
                  <Button
                    className="col-span-2 sm:col-auto"
                    disabled={busy === selectedApp.id || selectedDocs === null || selectedDocs.length === 0}
                    onClick={() => handleApprove(selectedApp)}
                  >
                    {busy === selectedApp.id ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.8} /> : <Check className="h-4 w-4" strokeWidth={2} />}
                    Approve tutor
                  </Button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <CampusVenuesManager showToast={showToast} />

      <ConfirmDialog
        open={Boolean(confirmRejectApp)}
        title="Reject tutor application?"
        description={`Reject ${confirmRejectApp?.name}'s tutor accreditation application?`}
        warning="The student will be notified and this rejection will be logged in the audit trail."
        confirmLabel="Reject application"
        variant="destructive"
        busy={Boolean(busy)}
        onCancel={() => setConfirmRejectApp(null)}
        onConfirm={() => executeReject(confirmRejectApp)}
      />

      {suspendTarget && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-ink/60 p-4" role="dialog" aria-modal="true">
          <form onSubmit={executeSuspendTutor} className="w-full max-w-[440px] border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_var(--color-ink)]">
            <h3 className="font-display text-[20px] font-extrabold text-ink">Suspend {suspendTarget.name}?</h3>
            <p className="mt-1 text-[13px] text-muted-foreground">
              This immediately revokes verification, hides them from bookings, and signs them out on all devices.
            </p>
            <label htmlFor="suspend-reason" className="field-label mt-4">Reason (logged to audit trail)</label>
            <Input
              id="suspend-reason"
              value={suspendReason}
              onChange={(e) => setSuspendReason(e.target.value)}
              placeholder="e.g. Policy violation or pending dean review"
              minLength={5}
              maxLength={300}
              required
              autoFocus
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSuspendTarget(null)}>Cancel</Button>
              <Button type="submit" variant="destructive" disabled={busy === suspendTarget.id}>Suspend tutor</Button>
            </div>
          </form>
        </div>
      )}

      </>
      )}

      {stepUpPrompt && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-ink/70 p-4" role="dialog" aria-modal="true">
          <form onSubmit={submitStepUp} className="w-full max-w-[420px] border-2 border-ink bg-paper p-5 shadow-[6px_6px_0_var(--color-gold)]">
            <h3 className="font-display text-[20px] font-extrabold text-ink">Step-up verification required</h3>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {stepUpPrompt.totpEnabled
                ? 'Enter your 6-digit authenticator code (or a recovery code) to confirm this administrative action.'
                : 'Re-enter your Superadmin password to confirm this administrative action.'}
            </p>
            <Input
              type={stepUpPrompt.totpEnabled ? 'text' : 'password'}
              value={stepUpInput}
              onChange={(e) => setStepUpInput(e.target.value)}
              placeholder={stepUpPrompt.totpEnabled ? '123456 or XXXX-XXXX' : 'Superadmin password'}
              className="mt-4 min-h-[44px]"
              required
              autoFocus
            />
            {stepUpError && (
              <p role="alert" className="mt-2 border-2 border-crimson bg-surface-alert px-3 py-1.5 text-[12px] font-semibold text-crimson">
                {stepUpError}
              </p>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setStepUpPrompt(null)} disabled={stepUpBusy}>Cancel</Button>
              <Button type="submit" disabled={stepUpBusy}>
                {stepUpBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify & continue'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
