import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Check, LogOut, Loader2, BookOpen, Plus, X, Pencil } from 'lucide-react';
import { Button } from '../components/ui/button';
import Logo2D from '../components/Logo2D';
import { cn } from '../lib/utils';
import api from '../api';
import {
  DEFAULT_ACADEMIC_CATALOG,
  sanitizeAcademicProfile,
  resolveAcademicSubjects,
} from '../academicData';

const DRAFT_PREFIX = 'academix_academic_draft_';
const SAVED_PREFIX = 'academix_academic_saved_';

function stepsForLevel(levelCode) {
  if (levelCode === 'SHS') return ['level', 'grade', 'track', 'cluster', 'confirm', 'subjects'];
  if (levelCode === 'COLLEGE') return ['level', 'department', 'program', 'year', 'confirm', 'subjects'];
  return ['level', 'grade', 'confirm', 'subjects'];
}

function ChoiceCard({ title, subtitle, selected, onClick }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        'flex min-h-[56px] w-full items-center justify-between gap-3 border-2 border-ink p-3.5 text-left transition-[background-color,box-shadow,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.98]',
        selected
          ? 'bg-gold text-ink shadow-[3px_3px_0_var(--color-ink)]'
          : 'bg-paper text-ink hover:bg-surface-highlight',
      )}
    >
      <span className="min-w-0">
        <span className="font-display block text-[15px] font-bold leading-tight">{title}</span>
        {subtitle && <span className="mt-1 block text-[12px] leading-snug text-ink/75">{subtitle}</span>}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'grid h-6 w-6 shrink-0 place-items-center border-2 border-ink',
          selected ? 'bg-ink text-paper' : 'bg-paper',
        )}
      >
        {selected && <Check className="h-3.5 w-3.5" strokeWidth={2.4} />}
      </span>
    </button>
  );
}

export default function AcademicSetup({
  user,
  initialProfile = null,
  isEditing = false,
  onCancelEdit = null,
  onSaved,
  onSignOut,
  showToast,
}) {
  const draftKey = `${DRAFT_PREFIX}${user?.id || 'anon'}`;
  const savedKey = `${SAVED_PREFIX}${user?.id || 'anon'}`;

  const [catalog, setCatalog] = useState(DEFAULT_ACADEMIC_CATALOG);
  const [showExtraClusters, setShowExtraClusters] = useState(
    Boolean(initialProfile?.extra_cluster_ids?.length),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [resolvedSubjects, setResolvedSubjects] = useState([]);
  const [savedProfile, setSavedProfile] = useState(initialProfile);

  const [state, setState] = useState(() => {
    if (!isEditing) {
      try {
        const raw = localStorage.getItem(draftKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.draft) return parsed;
        }
      } catch { /* ignore corrupted draft */ }
    }
    return {
      stepId: 'level',
      draft: initialProfile
        ? sanitizeAcademicProfile(initialProfile)
        : sanitizeAcademicProfile({}),
    };
  });

  const { stepId, draft } = state;
  const steps = useMemo(() => stepsForLevel(draft.level_code), [draft.level_code]);
  const stepIndex = Math.max(0, steps.indexOf(stepId));

  // Fetch live catalog from PostgreSQL; fall back silently to mirror in academicData.js.
  useEffect(() => {
    let alive = true;
    api.get('/academic/catalog')
      .then((res) => {
        if (!alive || !res?.education_levels?.length) return;
        setCatalog((prev) => ({
          ...prev,
          config: res.config || prev.config,
          education_levels: res.education_levels,
          departments: res.departments,
          programs: res.programs,
          shs_clusters: res.shs_clusters,
        }));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  // Persist resumable draft while user is mid-flow (before subjects screen).
  useEffect(() => {
    if (stepId === 'subjects') return;
    try {
      localStorage.setItem(draftKey, JSON.stringify({ stepId, draft }));
    } catch { /* storage quota */ }
  }, [draftKey, stepId, draft]);

  const setDraft = (updater) => {
    setError('');
    setState((prev) => ({
      ...prev,
      draft: typeof updater === 'function' ? updater(prev.draft) : updater,
    }));
  };

  const goTo = (nextStepId) => {
    setError('');
    setState((prev) => ({ ...prev, stepId: nextStepId }));
  };

  const goBack = () => {
    if (stepIndex > 0) goTo(steps[stepIndex - 1]);
  };

  const goNext = () => {
    if (stepIndex < steps.length - 1) goTo(steps[stepIndex + 1]);
  };

  const handleSelectLevel = (code) => {
    setShowExtraClusters(false);
    // Changing level always clears dependent fields so stale values never carry over.
    const cleaned = sanitizeAcademicProfile({ level_code: code });
    const nextSteps = stepsForLevel(code);
    setState({ stepId: nextSteps[1], draft: cleaned });
    setError('');
  };

  const filteredPrograms = useMemo(
    () => (catalog.programs || []).filter((p) => p.department_code === draft.department_code),
    [catalog.programs, draft.department_code],
  );

  const selectedProgram = useMemo(
    () => (catalog.programs || []).find((p) => Number(p.id) === Number(draft.program_id)) || null,
    [catalog.programs, draft.program_id],
  );

  const trackClusters = useMemo(
    () => (catalog.shs_clusters || []).filter((c) => c.track === draft.track),
    [catalog.shs_clusters, draft.track],
  );

  const otherClusters = useMemo(
    () => (catalog.shs_clusters || []).filter((c) => Number(c.id) !== Number(draft.primary_cluster_id)),
    [catalog.shs_clusters, draft.primary_cluster_id],
  );

  const toggleExtraCluster = (id) => {
    setDraft((prev) => {
      const list = prev.extra_cluster_ids || [];
      const exists = list.includes(id);
      return {
        ...prev,
        extra_cluster_ids: exists ? list.filter((x) => x !== id) : [...list, id],
      };
    });
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);
    const payload = sanitizeAcademicProfile(draft);
    try {
      const res = await api.put('/academic/profile', payload);
      const nextProfile = res.profile || payload;
      const nextSubjects = Array.isArray(res.subjects) && (res.subjects.length > 0 || (nextProfile.level_code === 'SHS' && Number(nextProfile.year_level) === 12 && !(res.config?.GRADE12_STRENGTHENED)))
        ? res.subjects
        : resolveAcademicSubjects(nextProfile, catalog);
      try {
        localStorage.removeItem(draftKey);
        localStorage.setItem(savedKey, JSON.stringify(nextProfile));
      } catch { /* ignore */ }
      setSavedProfile(nextProfile);
      setResolvedSubjects(nextSubjects);
      goTo('subjects');
      showToast?.('Academic profile saved.', 'success');
    } catch (err) {
      // If backend migration hasn't been applied yet (5xx/404), keep local fallback working cleanly.
      if (!err?.status || err.status >= 500 || err.status === 404) {
        const localSubjects = resolveAcademicSubjects(payload, catalog);
        try {
          localStorage.removeItem(draftKey);
          localStorage.setItem(savedKey, JSON.stringify(payload));
        } catch { /* ignore */ }
        setSavedProfile(payload);
        setResolvedSubjects(localSubjects);
        goTo('subjects');
        showToast?.('Academic profile saved locally.', 'info');
      } else {
        setError(err.message || 'Could not save your academic profile.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleFinish = () => {
    onSaved?.(savedProfile || sanitizeAcademicProfile(draft), resolvedSubjects);
  };

  const canContinue = (() => {
    if (stepId === 'level') return Boolean(draft.level_code);
    if (stepId === 'grade') return Boolean(draft.year_level);
    if (stepId === 'track') return Boolean(draft.track);
    if (stepId === 'cluster') return Boolean(draft.primary_cluster_id);
    if (stepId === 'department') return Boolean(draft.department_code);
    if (stepId === 'program') return Boolean(draft.program_id);
    if (stepId === 'year') return Boolean(draft.year_level);
    return true;
  })();

  const levelObj = (catalog.education_levels || []).find((l) => l.code === draft.level_code);
  const deptObj = (catalog.departments || []).find((d) => d.code === draft.department_code);
  const primaryClusterObj = (catalog.shs_clusters || []).find((c) => Number(c.id) === Number(draft.primary_cluster_id));
  const extraClusterObjs = (catalog.shs_clusters || []).filter((c) => (draft.extra_cluster_ids || []).includes(Number(c.id)));

  // Group resolved subjects strictly from data (never hardcoded subject names).
  const groupedSubjects = useMemo(() => {
    if (!resolvedSubjects.length) return [];
    const active = savedProfile || draft;
    if (active.level_code === 'SHS') {
      const core = resolvedSubjects.filter((s) => s.kind === 'core');
      const electives = resolvedSubjects.filter((s) => s.kind === 'elective');
      const groups = [];
      if (core.length) groups.push({ title: 'Core subjects', items: core });
      if (electives.length) groups.push({ title: 'Cluster electives', items: electives });
      return groups;
    }
    if (active.level_code === 'COLLEGE') {
      const sem1 = resolvedSubjects.filter((s) => Number(s.semester) === 1);
      const sem2 = resolvedSubjects.filter((s) => Number(s.semester) === 2);
      const other = resolvedSubjects.filter((s) => s.semester == null);
      const groups = [];
      if (sem1.length) groups.push({ title: '1st Semester', items: sem1 });
      if (sem2.length) groups.push({ title: '2nd Semester', items: sem2 });
      if (other.length) groups.push({ title: 'Additional subjects', items: other });
      return groups;
    }
    return [{ title: `Grade ${active.year_level} subjects`, items: resolvedSubjects }];
  }, [resolvedSubjects, savedProfile, draft]);

  const isGrade12SchoolOffering = (savedProfile || draft).level_code === 'SHS'
    && Number((savedProfile || draft).year_level) === 12
    && !catalog.config?.GRADE12_STRENGTHENED;

  return (
    <div className="min-h-dvh bg-stone text-ink">
      {/* Top bar: Sign out is always reachable on every step */}
      <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between gap-2 border-b-2 border-ink bg-surface-sidebar px-3.5 pt-[env(safe-area-inset-top)] sm:px-6">
        <Logo2D className="h-auto w-[132px] sm:w-[156px]" />
        <div className="flex items-center gap-2">
          {isEditing && onCancelEdit && (
            <Button variant="outline" size="sm" onClick={onCancelEdit}>
              Cancel
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              try { localStorage.removeItem(draftKey); } catch { /* ignore */ }
              onSignOut?.();
            }}
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[540px] px-3.5 py-5 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-8">
        {/* Progress dots */}
        <div className="mb-4 flex items-center justify-between gap-3">
          {stepIndex > 0 && stepId !== 'subjects' ? (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-bold text-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-ink"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <span className="text-[12px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
              SY {catalog.config?.ACTIVE_SY || '2026-2027'}
            </span>
          )}

          <div className="flex items-center gap-1.5" aria-label={`Step ${stepIndex + 1} of ${steps.length}`}>
            {steps.map((id, idx) => (
              <span
                key={id}
                className={cn(
                  'h-2.5 border border-ink transition-all duration-150',
                  idx === stepIndex ? 'w-6 bg-gold' : idx < stepIndex ? 'w-2.5 bg-ink' : 'w-2.5 bg-paper',
                )}
              />
            ))}
          </div>
        </div>

        <section className="panel border-t-8 border-t-gold p-4 sm:p-6">
          {error && (
            <div role="alert" className="mb-4 border-2 border-crimson bg-surface-alert px-3 py-2.5 text-[13px] font-semibold text-crimson">
              {error}
            </div>
          )}

          {stepId === 'level' && (
            <div>
              <p className="meta uppercase tracking-[0.08em]">Step 1</p>
              <h1 className="mt-1 font-display text-[22px] font-extrabold leading-tight sm:text-[26px]">
                What is your education level?
              </h1>
              <p className="mt-1.5 text-[13px] text-muted-foreground">
                We use this to load your subjects and tailor tutor matching.
              </p>
              <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Education level">
                {(catalog.education_levels || []).map((lvl) => (
                  <ChoiceCard
                    key={lvl.code}
                    title={lvl.name}
                    selected={draft.level_code === lvl.code}
                    onClick={() => handleSelectLevel(lvl.code)}
                  />
                ))}
              </div>
            </div>
          )}

          {stepId === 'grade' && (
            <div>
              <p className="meta uppercase tracking-[0.08em]">{levelObj?.name}</p>
              <h1 className="mt-1 font-display text-[22px] font-extrabold leading-tight sm:text-[26px]">
                Which grade are you in?
              </h1>
              <div className="mt-5 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Grade level">
                {(draft.level_code === 'ELEM'
                  ? [1, 2, 3, 4, 5, 6]
                  : draft.level_code === 'JHS'
                    ? [7, 8, 9, 10]
                    : [11, 12]
                ).map((g) => (
                  <ChoiceCard
                    key={g}
                    title={`Grade ${g}`}
                    selected={Number(draft.year_level) === g}
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, year_level: g }));
                      goNext();
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {stepId === 'track' && (
            <div>
              <p className="meta uppercase tracking-[0.08em]">Senior High · Grade {draft.year_level}</p>
              <h1 className="mt-1 font-display text-[22px] font-extrabold leading-tight sm:text-[26px]">
                Choose your SHS track
              </h1>
              <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="SHS track">
                {[
                  { id: 'ACADEMIC', title: 'Academic Track', subtitle: 'ASSH, STEM, Business, Sports & Health, Field Experience' },
                  { id: 'TECHPRO', title: 'TechPro Track', subtitle: 'Technical-Professional career & skills clusters' },
                ].map((t) => (
                  <ChoiceCard
                    key={t.id}
                    title={t.title}
                    subtitle={t.subtitle}
                    selected={draft.track === t.id}
                    onClick={() => {
                      setShowExtraClusters(false);
                      setDraft((prev) => ({
                        ...prev,
                        track: t.id,
                        primary_cluster_id: null,
                        extra_cluster_ids: [],
                      }));
                      goNext();
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {stepId === 'cluster' && (
            <div>
              <p className="meta uppercase tracking-[0.08em]">
                Grade {draft.year_level} · {draft.track === 'TECHPRO' ? 'TechPro' : 'Academic'}
              </p>
              <h1 className="mt-1 font-display text-[22px] font-extrabold leading-tight sm:text-[26px]">
                Choose your primary cluster
              </h1>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {Number(draft.year_level) === 11
                  ? 'Grade 11 includes 5 core subjects plus electives from your cluster.'
                  : 'Select your cluster; you can also add extra clusters below.'}
              </p>

              <div className="mt-4 max-h-[42dvh] space-y-2 overflow-y-auto overscroll-contain pr-0.5" role="radiogroup" aria-label="Primary SHS cluster">
                {trackClusters.map((c) => (
                  <ChoiceCard
                    key={c.id}
                    title={c.name}
                    selected={Number(draft.primary_cluster_id) === Number(c.id)}
                    onClick={() => setDraft((prev) => ({
                      ...prev,
                      primary_cluster_id: c.id,
                      extra_cluster_ids: (prev.extra_cluster_ids || []).filter((x) => x !== c.id),
                    }))}
                  />
                ))}
              </div>

              {draft.primary_cluster_id && (
                <div className="mt-4 border-t-2 border-ink/15 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowExtraClusters((v) => !v)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] font-bold text-ink underline decoration-gold decoration-2 underline-offset-4"
                  >
                    {showExtraClusters ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    {showExtraClusters ? 'Hide extra clusters' : 'Add another cluster (optional)'}
                  </button>

                  {showExtraClusters && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {otherClusters.map((c) => {
                        const active = (draft.extra_cluster_ids || []).includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleExtraCluster(c.id)}
                            className={cn(
                              'inline-flex min-h-[38px] items-center gap-1.5 border-2 border-ink px-2.5 py-1 text-left text-[12px] font-bold transition-colors',
                              active ? 'bg-ink text-paper' : 'bg-surface-quiet text-ink hover:bg-surface-highlight',
                            )}
                          >
                            {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                            <span>{c.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-5 flex justify-end">
                <Button disabled={!canContinue} onClick={goNext}>
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {stepId === 'department' && (
            <div>
              <p className="meta uppercase tracking-[0.08em]">College</p>
              <h1 className="mt-1 font-display text-[22px] font-extrabold leading-tight sm:text-[26px]">
                Select your school / department
              </h1>
              <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="College department">
                {(catalog.departments || []).map((dept) => (
                  <ChoiceCard
                    key={dept.code}
                    title={dept.code}
                    subtitle={dept.name}
                    selected={draft.department_code === dept.code}
                    onClick={() => {
                      setDraft((prev) => ({
                        ...prev,
                        department_code: dept.code,
                        program_id: null,
                        year_level: null,
                      }));
                      goNext();
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {stepId === 'program' && (
            <div>
              <p className="meta uppercase tracking-[0.08em]">{deptObj?.code} · {deptObj?.name}</p>
              <h1 className="mt-1 font-display text-[22px] font-extrabold leading-tight sm:text-[26px]">
                Select your degree program
              </h1>
              <div className="mt-5 max-h-[50dvh] space-y-2 overflow-y-auto overscroll-contain pr-0.5" role="radiogroup" aria-label="College program">
                {filteredPrograms.map((prog) => (
                  <ChoiceCard
                    key={prog.id}
                    title={prog.name}
                    subtitle={`${prog.years}-year program`}
                    selected={Number(draft.program_id) === Number(prog.id)}
                    onClick={() => {
                      setDraft((prev) => ({
                        ...prev,
                        program_id: prog.id,
                        year_level: prev.year_level && prev.year_level <= prog.years ? prev.year_level : null,
                      }));
                      goNext();
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {stepId === 'year' && (
            <div>
              <p className="meta uppercase tracking-[0.08em]">{selectedProgram?.name}</p>
              <h1 className="mt-1 font-display text-[22px] font-extrabold leading-tight sm:text-[26px]">
                What year level are you in?
              </h1>
              <div className="mt-5 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="College year level">
                {Array.from({ length: selectedProgram?.years || 4 }, (_, i) => i + 1).map((yr) => (
                  <ChoiceCard
                    key={yr}
                    title={`Year ${yr}`}
                    selected={Number(draft.year_level) === yr}
                    onClick={() => {
                      setDraft((prev) => ({ ...prev, year_level: yr }));
                      goNext();
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {stepId === 'confirm' && (
            <div>
              <p className="meta uppercase tracking-[0.08em]">Confirm details</p>
              <h1 className="mt-1 font-display text-[22px] font-extrabold leading-tight sm:text-[26px]">
                Check your academic profile
              </h1>
              <dl className="mt-4 divide-y divide-ink/15 border-2 border-ink bg-surface-quiet text-[13px]">
                <div className="flex justify-between gap-3 px-3.5 py-2.5">
                  <dt className="font-semibold text-muted-foreground">Level</dt>
                  <dd className="text-right font-bold text-ink">{levelObj?.name || draft.level_code}</dd>
                </div>
                {draft.level_code === 'COLLEGE' ? (
                  <>
                    <div className="flex justify-between gap-3 px-3.5 py-2.5">
                      <dt className="font-semibold text-muted-foreground">School</dt>
                      <dd className="text-right font-bold text-ink">{deptObj?.code}</dd>
                    </div>
                    <div className="flex justify-between gap-3 px-3.5 py-2.5">
                      <dt className="font-semibold text-muted-foreground">Program</dt>
                      <dd className="text-right font-bold text-ink">{selectedProgram?.name}</dd>
                    </div>
                    <div className="flex justify-between gap-3 px-3.5 py-2.5">
                      <dt className="font-semibold text-muted-foreground">Year</dt>
                      <dd className="text-right font-bold text-ink">Year {draft.year_level}</dd>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between gap-3 px-3.5 py-2.5">
                    <dt className="font-semibold text-muted-foreground">Grade</dt>
                    <dd className="text-right font-bold text-ink">Grade {draft.year_level}</dd>
                  </div>
                )}
                {draft.level_code === 'SHS' && (
                  <>
                    <div className="flex justify-between gap-3 px-3.5 py-2.5">
                      <dt className="font-semibold text-muted-foreground">Track</dt>
                      <dd className="text-right font-bold text-ink">{draft.track === 'TECHPRO' ? 'TechPro' : 'Academic'}</dd>
                    </div>
                    <div className="flex justify-between gap-3 px-3.5 py-2.5">
                      <dt className="font-semibold text-muted-foreground">Primary cluster</dt>
                      <dd className="text-right font-bold text-ink">{primaryClusterObj?.name}</dd>
                    </div>
                    {extraClusterObjs.length > 0 && (
                      <div className="flex justify-between gap-3 px-3.5 py-2.5">
                        <dt className="font-semibold text-muted-foreground">Additional clusters</dt>
                        <dd className="text-right font-bold text-ink">{extraClusterObjs.map((c) => c.name).join(', ')}</dd>
                      </div>
                    )}
                  </>
                )}
              </dl>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
                <Button variant="outline" onClick={() => goTo('level')} disabled={saving}>
                  <Pencil className="h-4 w-4" /> Edit
                </Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {saving ? 'Saving…' : 'Continue'}
                </Button>
              </div>
            </div>
          )}

          {stepId === 'subjects' && (
            <div>
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center border-2 border-ink bg-gold">
                  <BookOpen className="h-4 w-4 text-ink" strokeWidth={2.2} />
                </span>
                <div>
                  <p className="meta uppercase tracking-[0.08em]">My Subjects</p>
                  <h1 className="font-display text-[22px] font-extrabold leading-tight">
                    Your curriculum for SY {catalog.config?.ACTIVE_SY || '2026-2027'}
                  </h1>
                </div>
              </div>

              {isGrade12SchoolOffering ? (
                <div className="callout callout-highlight mt-4 text-[13px] text-ink">
                  <p className="font-bold">Grade 12 subjects: per school offering</p>
                  <p className="mt-1 text-muted-foreground">
                    For SY {catalog.config?.ACTIVE_SY || '2026-2027'}, Grade 12 subjects are assigned per school offering by the Superadmin. You can still browse all accredited tutors in Find a Tutor.
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-5">
                  {groupedSubjects.map((group) => (
                    <div key={group.title}>
                      <h2 className="text-[12px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
                        {group.title} ({group.items.length})
                      </h2>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {group.items.map((sub) => {
                          const isTodo = String(sub.name).startsWith('TODO:');
                          return (
                            <span
                              key={sub.id || `${group.title}-${sub.name}`}
                              className={cn(
                                'inline-flex items-center border-2 border-ink px-2.5 py-1.5 text-[12px] font-bold leading-snug',
                                isTodo
                                  ? 'border-dashed bg-surface-banner text-ink'
                                  : sub.kind === 'elective'
                                    ? 'bg-surface-highlight text-ink'
                                    : 'bg-paper text-ink',
                              )}
                            >
                              {sub.name}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="mt-5 text-[12px] text-muted-foreground">
                These subjects will appear as default options in Find a Tutor and session booking. You can update your academic profile anytime from Account.
              </p>

              <div className="mt-5 flex justify-end">
                <Button onClick={handleFinish}>
                  {isEditing ? 'Done' : 'Go to dashboard'} <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
