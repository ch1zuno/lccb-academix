import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  ArrowUpDown,
  BookOpen,
  Search,
  Star,
  ChevronDown,
} from 'lucide-react';
import { Button } from '../ui/button';
import Avatar from '../ui/Avatar';
import Pagination from '../ui/Pagination';
import SessionDetailModal, { getSubjectBannerPalette } from './SessionDetailModal';
import { SessionModeBadge } from '../SessionModeArtwork';
import { cn } from '../../lib/utils';
import api from '../../api';

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'in-progress', label: 'In-progress' },
  { value: 'auto-closed', label: 'Auto-closed' },
  { value: 'missed', label: 'Missed' },
  { value: 'cancelled', label: 'Cancelled' },
];

function fmtShortDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDurationShort(totalSeconds = 0) {
  const s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec > 0 ? `${sec}s` : ''}`.trim();
  return `${sec}s`;
}

function StatusBadge({ status }) {
  const STATUS_STYLES = {
    completed: 'bg-emerald text-white border-emerald',
    upcoming: 'bg-gold text-ink border-ink',
    'in-progress': 'bg-amber text-white border-amber',
    'auto-closed': 'bg-ink text-gold border-ink',
    missed: 'bg-crimson/80 text-white border-crimson',
    cancelled: 'bg-crimson text-white border-crimson',
  };

  const style = STATUS_STYLES[status] || 'bg-stone text-ink border-ink';

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center whitespace-nowrap border px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider shadow-[1px_1px_0_rgba(0,0,0,0.2)]',
        style,
      )}
    >
      {status}
    </span>
  );
}

function SkeletonCard() {
  return (
    <div className="panel animate-pulse overflow-hidden border-2 border-ink bg-paper">
      <div className="h-[74px] bg-stone" />
      <div className="space-y-2.5 p-3.5">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 shrink-0 border-2 border-line bg-stone" />
          <div className="flex-1 space-y-1">
            <div className="h-3.5 w-2/3 bg-stone" />
            <div className="h-3 w-1/3 bg-stone" />
          </div>
        </div>
        <div className="space-y-1.5 border-t border-line pt-2">
          <div className="h-3 w-4/5 bg-stone" />
          <div className="h-3 w-2/3 bg-stone" />
        </div>
      </div>
    </div>
  );
}

export default function GoogleClassroomSessions({
  role = 'learner',
  refreshTrigger = 0,
  onReschedule,
  onCancelSession,
  pageSize = 6,
  compact = false,
}) {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [availableSubjects, setAvailableSubjects] = useState([]);

  // Filters and Sort State
  const [statusFilter, setStatusFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [sortDirection, setSortDirection] = useState('desc');

  // Modal State
  const [selectedSession, setSelectedSession] = useState(null);
  const reqIdRef = useRef(0);

  const isLearner = role === 'learner';

  // Reset to page 1 when filters or sort change
  const handleStatusChange = (next) => {
    setStatusFilter(next);
    setPage(1);
  };
  const handleSubjectChange = (next) => {
    setSubjectFilter(next);
    setPage(1);
  };
  const handleSortToggle = () => {
    setSortDirection((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    setPage(1);
  };

  const fetchSessions = useCallback(async () => {
    const reqId = ++reqIdRef.current;
    setLoading(true);

    try {
      const offset = (page - 1) * pageSize;
      const params = new URLSearchParams({
        limit: String(pageSize),
        offset: String(offset),
        sort: sortDirection,
      });

      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (subjectFilter !== 'all') params.append('subject', subjectFilter);

      const res = await api.get(`/sessions/mine?${params.toString()}`);
      if (reqId !== reqIdRef.current) return;

      const rows = res.sessions || [];
      const total = Number(res.total ?? rows.length);
      setSessions(rows);
      setTotalCount(total);

      if (page > 1 && rows.length === 0 && total > 0) {
        setPage(Math.max(1, Math.ceil(total / pageSize)));
      }

      if (res.subjects && res.subjects.length > 0) {
        setAvailableSubjects(res.subjects);
      }
    } catch (e) {
      if (reqId === reqIdRef.current) {
        console.error('Failed to fetch sessions:', e);
      }
    } finally {
      if (reqId === reqIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, pageSize, statusFilter, subjectFilter, sortDirection]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions, refreshTrigger]);

  const gridClass = compact
    ? 'grid grid-cols-1 gap-3 sm:grid-cols-2'
    : 'grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3';

  return (
    <div className="space-y-4">
      {/* Compact single-row filter strip + Subject & Sort controls */}
      <div className="panel flex flex-col gap-2.5 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="tab-strip min-w-0 flex-1 py-0.5"
          role="group"
          aria-label="Filter by status"
        >
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => handleStatusChange(f.value)}
              className={cn(
                'min-h-[38px] border-2 border-ink px-2.5 py-1 text-[12px] font-bold transition-[transform,box-shadow]',
                statusFilter === f.value
                  ? 'bg-gold text-ink shadow-[2px_2px_0_var(--color-ink)]'
                  : 'bg-paper text-ink hover:bg-surface-highlight',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:w-[175px] sm:flex-initial">
            <select
              value={subjectFilter}
              onChange={(e) => handleSubjectChange(e.target.value)}
              aria-label="Filter by subject"
              className="min-h-[38px] w-full appearance-none border-2 border-ink bg-paper px-2.5 py-1 pr-7 text-[12px] font-bold text-ink shadow-[2px_2px_0_var(--color-ink)] outline-none focus-visible:shadow-[3px_3px_0_var(--color-gold)]"
            >
              <option value="all">All Subjects</option>
              {availableSubjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.code} · {sub.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink" strokeWidth={2.4} />
          </div>

          <button
            type="button"
            onClick={handleSortToggle}
            className="flex min-h-[38px] shrink-0 items-center gap-1.5 border-2 border-ink bg-paper px-2.5 py-1 text-[12px] font-bold text-ink shadow-[2px_2px_0_var(--color-ink)] transition-transform hover:-translate-y-px active:translate-x-0.5 active:translate-y-0.5"
            title={`Sort order: ${sortDirection === 'desc' ? 'Newest first' : 'Oldest first'}`}
            aria-label={`Sort order: ${sortDirection === 'desc' ? 'Newest first' : 'Oldest first'}`}
          >
            <ArrowUpDown className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>{sortDirection === 'desc' ? 'Newest' : 'Oldest'}</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className={gridClass}>
          {Array.from({ length: Math.min(pageSize, compact ? 2 : 3) }).map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && sessions.length === 0 && (
        <div className="panel flex flex-col items-center justify-center px-6 py-12 text-center">
          <span className="grid h-14 w-14 place-items-center border-2 border-ink bg-gold text-ink shadow-[3px_3px_0_var(--color-ink)]">
            <BookOpen className="h-7 w-7" strokeWidth={2.2} />
          </span>
          <h3 className="mt-3.5 font-display text-[17px] font-bold tracking-[-0.02em] text-ink">
            No sessions match your filter
          </h3>
          <p className="mt-1 max-w-[40ch] text-[13px] text-muted-foreground">
            {statusFilter !== 'all' || subjectFilter !== 'all'
              ? 'Try changing or clearing your status and subject filters.'
              : isLearner
                ? 'Your completed and upcoming sessions will appear here.'
                : 'Tutoring sessions with your learners will be recorded here.'}
          </p>
          {(statusFilter !== 'all' || subjectFilter !== 'all') ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setStatusFilter('all');
                setSubjectFilter('all');
                setPage(1);
              }}
              className="mt-4 min-h-[40px]"
            >
              Clear filters
            </Button>
          ) : isLearner ? (
            <Button
              size="sm"
              onClick={() => navigate('/wizard')}
              className="mt-4 min-h-[40px]"
            >
              <Search className="mr-1.5 h-4 w-4" />
              Find a tutor
            </Button>
          ) : null}
        </div>
      )}

      {/* Compact Session Cards Grid + Numbered Pagination */}
      {!loading && sessions.length > 0 && (
        <>
          <div className={gridClass}>
            {sessions.map((session) => {
              const partnerName = isLearner ? session.tutor_name : session.learner_name;
              const partnerAvatar = isLearner ? session.tutor_avatar : session.learner_avatar;
              const palette = getSubjectBannerPalette(session.subject_code || session.subject);

              return (
                <div
                  key={session.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedSession(session)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedSession(session);
                    }
                  }}
                  className="group panel relative flex min-w-0 flex-col justify-between overflow-hidden text-left transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_var(--color-ink)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-gold"
                  aria-label={`${session.subject_code || session.subject} session with ${partnerName}. Status: ${session.status}. Date: ${fmtShortDate(session.date)}`}
                >
                  <div>
                    {/* Compact Classroom Banner */}
                    <div className={cn('px-3.5 py-2.5', palette.bg, palette.text)}>
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn('shrink-0 whitespace-nowrap px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider', palette.badge)}>
                          {session.subject_code || 'COURSE'}
                        </span>
                        <StatusBadge status={session.status} />
                      </div>
                      <h3 className="mt-1.5 line-clamp-1 font-display text-[15px] font-extrabold leading-snug tracking-[-0.02em] text-white">
                        {session.subject}
                      </h3>
                      <p className="line-clamp-1 text-[12px] leading-snug text-white/85">
                        {session.topic || 'General tutoring review'}
                      </p>
                    </div>

                    {/* Compact Body */}
                    <div className="px-3.5 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <Avatar
                            name={partnerName}
                            avatarUrl={partnerAvatar}
                            size="sm"
                            className="shrink-0 shadow-[1px_1px_0_var(--color-ink)]"
                          />
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                              {isLearner ? 'Tutor' : 'Learner'}
                            </p>
                            <p className="truncate text-[13px] font-bold leading-tight text-ink">
                              {partnerName}
                            </p>
                          </div>
                        </div>
                        <SessionModeBadge mode={session.mode} compact className="shrink-0" />
                      </div>

                      <div className="mt-2.5 space-y-1 border-t border-ink/10 pt-2 text-[12px] text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={2} />
                          <span className="whitespace-nowrap font-semibold text-ink">{fmtShortDate(session.date)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="whitespace-nowrap">{session.time}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={2} />
                          <span className="truncate">
                            {session.mode === 'face_to_face'
                              ? (session.venue_name || session.location || 'Campus venue')
                              : (session.location || 'Online · LCCB Live Classroom')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Compact Footer */}
                  <div className="flex items-center justify-between gap-2 border-t border-ink/10 bg-surface-quiet px-3.5 py-1.5 text-[11px]">
                    <span className="truncate font-mono text-muted-foreground">
                      {session.session_code || 'SES'}
                    </span>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="font-medium text-muted-foreground">
                        {session.actual_duration_seconds > 0
                          ? formatDurationShort(session.actual_duration_seconds)
                          : (session.duration || `${session.duration_hours || 1} hr`)}
                      </span>
                      {session.rating && (
                        <span className="inline-flex items-center gap-0.5 font-bold text-ink">
                          <Star className="h-3 w-3 fill-gold text-gold-ink" />
                          <span>{session.rating}/5</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <Pagination
            currentPage={page}
            totalItems={totalCount}
            pageSize={pageSize}
            onPageChange={setPage}
            itemName="sessions"
          />
        </>
      )}

      {/* Accessible Session Detail Dialog */}
      {selectedSession && (
        <SessionDetailModal
          session={selectedSession}
          role={role}
          onClose={() => setSelectedSession(null)}
          onReschedule={onReschedule}
          onCancelSession={onCancelSession}
        />
      )}
    </div>
  );
}
