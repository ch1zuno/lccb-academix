import React, { useState } from 'react';
import { GraduationCap, BookOpen, Briefcase, Clock, ShieldAlert, RefreshCw, LogOut, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import Logo2D from '../components/Logo2D';
import { cn } from '../lib/utils';
import api from '../api';
import { saveSession } from '../authToken';

const ROLE_OPTIONS = [
  {
    id: 'learner',
    label: 'Student (Learner)',
    desc: 'Find accredited peer tutors, book sessions, and track your academic progress.',
    icon: GraduationCap,
  },
  {
    id: 'tutor',
    label: 'Tutor',
    desc: 'Complete the qualification exam and upload documents to become an accredited tutor.',
    icon: BookOpen,
  },
  {
    id: 'faculty',
    label: 'Faculty',
    desc: 'Refer at-risk students for peer tutoring and monitor their remediation hours.',
    icon: Briefcase,
  },
];

export default function Onboarding({ user, onComplete, onSignOut, showToast }) {
  const [selectedRole, setSelectedRole] = useState('learner');
  const [name, setName] = useState(user?.name || '');
  const [customId, setCustomId] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [program, setProgram] = useState('');
  const [department, setDepartment] = useState('');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  const status = user?.account_status || 'onboarding';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = {
        role: selectedRole,
        name: name.trim(),
        customId: customId.trim(),
        ...(selectedRole === 'faculty'
          ? { department: department.trim(), title: title.trim() }
          : { birthdate, program: program.trim() }),
      };
      const res = await api.post('/auth/onboarding', payload);
      saveSession(res.user, res.sessionExpiresAt);
      onComplete(res.user, res.sessionExpiresAt);
    } catch (err) {
      setError(err.message || 'Could not save your details.');
    } finally {
      setBusy(false);
    }
  };

  const checkApprovalStatus = async () => {
    setChecking(true);
    try {
      const { user: fresh, sessionExpiresAt } = await api.get('/auth/me');
      saveSession(fresh, sessionExpiresAt);
      onComplete(fresh, sessionExpiresAt);
      if (fresh.account_status === 'pending_approval') {
        showToast('Still awaiting superadmin verification.', 'info');
      }
    } catch (err) {
      showToast(err.message || 'Could not check status right now.', 'error');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-dvh bg-stone px-4 py-8 text-ink sm:px-6 lg:py-12">
      <div className="mx-auto w-full max-w-[680px]">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Logo2D className="h-auto w-[168px]" />
          <Button variant="outline" size="sm" onClick={onSignOut}>
            <LogOut className="mr-1.5 h-4 w-4" /> Sign out
          </Button>
        </div>

        {status === 'onboarding' && (
          <div className="panel border-t-8 border-t-gold p-6 sm:p-8">
            <p className="meta uppercase tracking-[0.1em] text-muted-foreground">Account setup</p>
            <h1 className="mt-1.5 font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em]">
              Choose your LCCB role
            </h1>
            <p className="mt-1.5 text-[14px] text-muted-foreground">
              Signed in as <strong className="text-ink">{user.email}</strong>. Select how you will use LCCB Academix and provide your institutional details for verification.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Account role">
                {ROLE_OPTIONS.map((opt) => {
                  const active = selectedRole === opt.id;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => { setSelectedRole(opt.id); setError(''); }}
                      className={cn(
                        'flex flex-col items-start border-2 border-ink p-4 text-left transition-[transform,box-shadow,background-color]',
                        active
                          ? 'bg-gold shadow-[4px_4px_0_var(--color-ink)] -translate-y-0.5'
                          : 'bg-paper hover:bg-surface-highlight',
                      )}
                    >
                      <Icon className="h-5 w-5 text-ink" strokeWidth={2.2} />
                      <p className="mt-2.5 font-display text-[15px] font-extrabold leading-tight text-ink">{opt.label}</p>
                      <p className="mt-1 text-[12px] leading-snug text-ink/80">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              {error && (
                <div role="alert" className="border-2 border-crimson bg-surface-alert px-3.5 py-2.5 text-[13px] font-semibold text-crimson">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="ob-name" className="mb-1.5 block text-[13px] font-bold">Full name</label>
                  <Input
                    id="ob-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Juan Dela Cruz"
                  />
                </div>

                <div>
                  <label htmlFor="ob-id" className="mb-1.5 block text-[13px] font-bold">
                    {selectedRole === 'faculty' ? 'Faculty ID number' : 'School ID number'}
                  </label>
                  <Input
                    id="ob-id"
                    required
                    value={customId}
                    onChange={(e) => setCustomId(e.target.value)}
                    placeholder={selectedRole === 'faculty' ? 'e.g. FA-025' : 'e.g. 24-0870-103'}
                  />
                </div>

                {selectedRole === 'faculty' ? (
                  <>
                    <div>
                      <label htmlFor="ob-dept" className="mb-1.5 block text-[13px] font-bold">Department</label>
                      <Input
                        id="ob-dept"
                        required
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        placeholder="e.g. Information Technology"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="ob-title" className="mb-1.5 block text-[13px] font-bold">Position / Title (optional)</label>
                      <Input
                        id="ob-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Instructor, Academic Adviser"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label htmlFor="ob-dob" className="mb-1.5 block text-[13px] font-bold">Birthdate</label>
                      <Input
                        id="ob-dob"
                        type="date"
                        required
                        value={birthdate}
                        onChange={(e) => setBirthdate(e.target.value)}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label htmlFor="ob-program" className="mb-1.5 block text-[13px] font-bold">Program / Year &amp; Section</label>
                      <Input
                        id="ob-program"
                        required
                        value={program}
                        onChange={(e) => setProgram(e.target.value)}
                        placeholder="e.g. BSIT 2-A"
                      />
                    </div>
                  </>
                )}
              </div>

              {selectedRole === 'tutor' && (
                <div className="border-2 border-ink bg-surface-highlight px-4 py-3 text-[13px] text-ink">
                  <strong>Next step for tutors:</strong> After submitting, you will be directed to the <strong>Qualification Exam</strong> where you will upload your supporting documents and complete the exam before superadmin approval.
                </div>
              )}

              <div className="flex justify-end">
                <Button type="submit" disabled={busy}>
                  {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {selectedRole === 'tutor' ? 'Continue to qualification exam' : 'Submit for verification'}
                </Button>
              </div>
            </form>
          </div>
        )}

        {status === 'pending_approval' && (
          <div className="panel border-t-8 border-t-gold p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center border-2 border-ink bg-gold shadow-[3px_3px_0_var(--color-ink)]">
                <Clock className="h-5 w-5 text-ink" strokeWidth={2.2} />
              </span>
              <div>
                <p className="meta uppercase tracking-[0.1em] text-muted-foreground">Verification pending</p>
                <h1 className="font-display text-[24px] font-extrabold leading-tight tracking-[-0.03em]">
                  Waiting for superadmin approval
                </h1>
              </div>
            </div>

            <p className="mt-4 text-[14px] leading-relaxed text-muted-foreground">
              Your registration details have been submitted. A superadmin will verify your institutional ID before unlocking your workspace.
            </p>

            <dl className="mt-5 grid grid-cols-1 gap-3 border-2 border-ink bg-surface-quiet p-4 text-[13px] sm:grid-cols-2">
              <div>
                <dt className="font-semibold text-muted-foreground">Name</dt>
                <dd className="mt-0.5 font-bold text-ink">{user.name}</dd>
              </div>
              <div>
                <dt className="font-semibold text-muted-foreground">Requested role</dt>
                <dd className="mt-0.5 font-bold capitalize text-ink">{user.role}</dd>
              </div>
              <div>
                <dt className="font-semibold text-muted-foreground">{user.role === 'faculty' ? 'Faculty ID' : 'School ID'}</dt>
                <dd className="mt-0.5 font-mono font-bold text-ink">{user.custom_id}</dd>
              </div>
              <div>
                <dt className="font-semibold text-muted-foreground">{user.role === 'faculty' ? 'Department' : 'Program'}</dt>
                <dd className="mt-0.5 font-bold text-ink">{user.role === 'faculty' ? user.department : user.program}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button onClick={checkApprovalStatus} disabled={checking}>
                <RefreshCw className={cn('mr-2 h-4 w-4', checking && 'animate-spin')} />
                {checking ? 'Checking…' : 'Check approval status'}
              </Button>
              <Button variant="outline" onClick={onSignOut}>Sign out</Button>
            </div>
          </div>
        )}

        {status === 'rejected' && (
          <div className="panel border-t-8 border-t-crimson p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center border-2 border-ink bg-surface-alert text-crimson shadow-[3px_3px_0_var(--color-ink)]">
                <ShieldAlert className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div>
                <p className="meta uppercase tracking-[0.1em] text-crimson">Access denied</p>
                <h1 className="font-display text-[24px] font-extrabold leading-tight tracking-[-0.03em]">
                  Registration not approved
                </h1>
              </div>
            </div>
            <p className="mt-4 text-[14px] leading-relaxed text-ink">
              {user.rejection_reason || 'Your registration could not be verified as an active LCCB account. Contact the college administrator for assistance.'}
            </p>
            <div className="mt-6">
              <Button variant="outline" onClick={onSignOut}>Sign out</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
