import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  BookOpen, Bell, ChevronDown, Check, LayoutDashboard, Search, Clock,
  ShieldCheck, Users, Award, LogOut, Menu, X, Inbox, KeyRound, MessageSquare,
  User, WifiOff, ClipboardList,
} from 'lucide-react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { cn } from './lib/utils';
import { usePageTitle, fmtManilaDateTime } from './lib/ux';
import { Button } from './components/ui/button';

import api from './api';
import { loadSession, saveSession, clearSession } from './authToken';
import { supabase } from './lib/supabase';

import Avatar from './components/ui/Avatar';
import Logo2D from './components/Logo2D';
import SplashScreen from './components/SplashScreen';
import { BookingDraftProvider } from './context/BookingDraftContext';
import { ActiveSessionProvider } from './context/ActiveSessionContext';
import { resolveAcademicSubjects } from './academicData';

/* Route- and modal-level code splitting keeps the main entry chunk lean; each
 * role only downloads the workspace and dialogs it actually opens. */
const Login = React.lazy(() => import('./screens/Login'));
const Onboarding = React.lazy(() => import('./screens/Onboarding'));
const AcademicSetup = React.lazy(() => import('./screens/AcademicSetup'));
const AccountDialog = React.lazy(() => import('./components/AccountDialog'));
const SuperadminApprovals = React.lazy(() => import('./screens/SuperadminApprovals'));
const LearnerWizard = React.lazy(() => import('./screens/LearnerWizard'));
const Dashboard = React.lazy(() => import('./screens/Dashboard'));
const TutorExam = React.lazy(() => import('./screens/TutorExam'));
const TutorApplicant = React.lazy(() => import('./screens/TutorApplicant'));
const FacultyReferral = React.lazy(() => import('./screens/FacultyReferral'));
const SessionCheckIn = React.lazy(() => import('./screens/SessionCheckIn'));
const SessionRoom = React.lazy(() => import('./screens/SessionRoom'));
const RewardCatalog = React.lazy(() => import('./screens/RewardCatalog'));
const Messages = React.lazy(() => import('./screens/Messages'));
const TutorProfile = React.lazy(() => import('./screens/TutorProfile'));
const MyTutors = React.lazy(() => import('./screens/MyTutors'));
const Tasks = React.lazy(() => import('./screens/Tasks'));
const TaskDetail = React.lazy(() => import('./screens/TaskDetail'));

export const ROLE_LABELS = {
  superadmin: 'Superadmin (Dean)',
  faculty: 'Faculty / Advisor',
  tutor: 'Accredited Tutor',
  learner: 'Student (Learner)',
};

/* Which workspace actually owns each page. A direct URL (or a role switch made
 * while standing on a page) must never render another role's screen. */
const ROLE_ROUTES = {
  '/wizard': ['learner'],
  '/my-tutors': ['learner'],
  '/dashboard': ['learner', 'tutor', 'faculty', 'superadmin'],
  '/exam': ['learner', 'tutor'],
  '/tutor-pending': ['learner', 'tutor'],
  '/referral': ['faculty', 'superadmin'],
  '/checkin': ['learner', 'tutor', 'faculty'],
  '/rewards': ['learner', 'tutor'],
  '/messages': ['learner', 'tutor'],
  '/tasks': ['learner', 'tutor'],
  '/approvals': ['superadmin'],
};

function RoleGate({ role, path, showToast, navigate, children }) {
  const allowed = (ROLE_ROUTES[path] ?? []).includes(role);
  useEffect(() => {
    if (!allowed) showToast('That page belongs to another workspace.', 'error');
    // showToast is intentionally not a dependency — it only calls setToast.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed]);
  if (allowed) return children;
  const ownerLabels = (ROLE_ROUTES[path] ?? []).map(r => ROLE_LABELS[r] || r).join(' or ');
  return (
    <div role="alert" className="panel mx-auto mt-10 max-w-[560px] p-8 text-center">
      <p className="meta uppercase tracking-[0.14em] text-destructive">403 · Restricted workspace</p>
      <h1 className="mt-3 font-display text-[28px] font-extrabold leading-tight tracking-[-0.03em]">
        That page belongs to another role.
      </h1>
      <p className="mt-2 text-[14px] text-muted-foreground">
        {ownerLabels ? `Only ${ownerLabels} accounts can open ${path}.` : 'Your current workspace does not have access to this page.'}
      </p>
      <Button className="mt-6" onClick={() => navigate('/dashboard')}>Back to my dashboard</Button>
    </div>
  );
}

const initialsOf = (name = '') => name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

export default function App() {
  const initialSession = useRef(loadSession());
  const [user, setUser] = useState(() => initialSession.current?.user ?? null);
  const [sessionExpiresAt, setSessionExpiresAt] = useState(() => initialSession.current?.expiresAt ?? null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileCloseRef = useRef(null);
  const mobileTabStripRef = useRef(null);
  const [toast, setToast] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountTab, setAccountTab] = useState('profile');
  const [role, setRole] = useState(user?.role ?? 'learner');
  const [academicProfile, setAcademicProfile] = useState(null);
  const [academicSubjects, setAcademicSubjects] = useState([]);
  const [academicLoaded, setAcademicLoaded] = useState(false);
  const [editingAcademic, setEditingAcademic] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const toastTimerRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = location.pathname.split('/')[1] || 'dashboard';

  const routeTitle = (() => {
    if (!user) {
      if (/^\/(profile|users|tutors)\//.test(location.pathname)) return 'Public Profile';
      if (location.pathname !== '/' && location.pathname !== '/login' && location.pathname !== '/dashboard' && !ROLE_ROUTES[location.pathname] && !/^\/tasks\/[^/]+$/.test(location.pathname)) {
        return '404 Not Found';
      }
      return '';
    }
    const map = {
      '/dashboard': {
        superadmin: 'Institution Overview',
        faculty: 'Referral Board',
        tutor: 'Tutor Overview',
        learner: 'My Progress',
      }[role] || 'Dashboard',
      '/wizard': 'Find a Tutor',
      '/my-tutors': 'My Tutors',
      '/exam': role === 'tutor' ? 'Qualification Exam' : 'Become a Tutor',
      '/tutor-pending': 'Tutor Application & Exam',
      '/referral': 'New Faculty Referral',
      '/checkin': 'Session Check-In',
      '/rewards': 'Rewards Catalog',
      '/messages': 'Messages',
      '/tasks': 'Tasks',
      '/approvals': 'Tutor Approvals',
    };
    if (/^\/tasks\/[^/]+$/.test(location.pathname)) return 'Task Details';
    if (/^\/session\/[^/]+$/.test(location.pathname)) return 'Live Session Room';
    if (/^\/(profile|users|tutors)\//.test(location.pathname)) return 'Public Profile';
    return map[location.pathname] ?? '404 Not Found';
  })();
  usePageTitle(routeTitle);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const showToast = (message, type = 'success', action = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type, action });
    toastTimerRef.current = setTimeout(() => setToast(null), action ? 5200 : 3200);
  };

  // Revalidate the persisted session against the API on boot.
  // Only drop the session on explicit 401/403; transient cold-start timeouts
  // or 5xx errors must not kick a signed-in user back to Login.
  useEffect(() => {
    const stored = loadSession();
    if (!stored?.user) return;
    api.get('/auth/me')
      .then(({ user: fresh, sessionExpiresAt: exp }) => {
        setUser(fresh);
        setRole(fresh.role);
        setSessionExpiresAt(exp ?? stored.expiresAt ?? null);
        saveSession(fresh, exp);
      })
      .catch((err) => {
        if (err?.status === 401 || err?.status === 403) {
          clearSession();
          setUser(null);
          setSessionExpiresAt(null);
        } else {
          showToast('Reconnecting to server — some data may take a moment to load.', 'error');
        }
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setShowNotifications(false);
      setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // The mobile workspace menu is a full-screen dialog: lock the page behind it
  // and put keyboard focus on its close control.
  useEffect(() => {
    if (!mobileOpen) return undefined;
    // overflow:hidden alone locks the page; touch-action:none on body also blocked the menu's own scroll.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    mobileCloseRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const currentProfile = user
    ? {
      name: user.name,
      initials: initialsOf(user.name),
      subtitle: user.program
        ? `${user.program} · ${ROLE_LABELS[user.role] || user.role}`
        : (user.department || user.title || ROLE_LABELS[user.role] || user.role),
    }
    : null;

  const [notifications, setNotifications] = useState([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const refreshNotifications = () => {
    api.get('/notifications')
      .then(({ notifications: rows, unread }) => { setNotifications(rows ?? []); setUnreadNotifications(unread ?? 0); })
      .catch(() => {});
  };
  useEffect(() => { if (user) refreshNotifications(); }, [user?.id]);

  // Load saved academic profile for approved Learners only; skip entirely for Superadmin, Faculty, Tutor.
  useEffect(() => {
    if (!user || role !== 'learner' || (user.account_status && user.account_status !== 'approved')) {
      setAcademicProfile(null);
      setAcademicSubjects([]);
      setAcademicLoaded(true);
      setEditingAcademic(false);
      return undefined;
    }
    let alive = true;
    setAcademicLoaded(false);
    const savedKey = `academix_academic_saved_${user.id}`;
    api.get('/academic/profile')
      .then((res) => {
        if (!alive) return;
        const p = res?.profile ?? null;
        setAcademicProfile(p);
        setAcademicSubjects(
          Array.isArray(res?.subjects) && res.subjects.length > 0
            ? res.subjects
            : (p ? resolveAcademicSubjects(p) : []),
        );
        setAcademicLoaded(true);
      })
      .catch(() => {
        if (!alive) return;
        try {
          const raw = localStorage.getItem(savedKey);
          const localProfile = raw ? JSON.parse(raw) : null;
          setAcademicProfile(localProfile);
          setAcademicSubjects(localProfile ? resolveAcademicSubjects(localProfile) : []);
        } catch {
          setAcademicProfile(null);
          setAcademicSubjects([]);
        }
        setAcademicLoaded(true);
      });
    return () => { alive = false; };
  }, [user?.id, role, user?.account_status]);

  const finishSignOut = (expiredMessage = null) => {
    // Clearing the HttpOnly cookie requires a round trip; drop all local and
    // OAuth tokens immediately so no session persists on this device.
    api.clearStepUpToken();
    api.post('/auth/logout').catch(() => {});
    supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    window.google?.accounts?.id?.disableAutoSelect?.();
    clearSession();
    setUser(null);
    setSessionExpiresAt(null);
    setAccountOpen(false);
    setShowNotifications(false);
    setMobileOpen(false);
    setAcademicProfile(null);
    setAcademicSubjects([]);
    setEditingAcademic(false);
    navigate('/', { replace: true });
    if (expiredMessage) showToast(expiredMessage, 'error');
  };

  // Token expiry / revoke: api.js emits this on any 401 outside the login call.
  useEffect(() => {
    const onExpired = () => {
      finishSignOut('Session expired — please sign in again to verify your account.');
    };
    window.addEventListener('academix:unauthorized', onExpired);
    return () => window.removeEventListener('academix:unauthorized', onExpired);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // Enforce the role-scoped session ceiling even if a tab sits idle or wakes from sleep.
  useEffect(() => {
    if (!user || !sessionExpiresAt) return undefined;
    const checkExpiry = () => {
      if (Date.now() >= sessionExpiresAt) {
        finishSignOut('Session expired — please sign in again to verify your account.');
      }
    };
    checkExpiry();
    const timer = setInterval(checkExpiry, 60_000);
    const onVisible = () => { if (!document.hidden) checkExpiry(); };
    window.addEventListener('focus', checkExpiry);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', checkExpiry);
      document.removeEventListener('visibilitychange', onVisible);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, sessionExpiresAt]);

  // Keep the notification badge honest without a socket: focus + 30s poll.
  useEffect(() => {
    if (!user) return undefined;
    const timer = setInterval(refreshNotifications, 30_000);
    const onFocus = () => refreshNotifications();
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(timer); window.removeEventListener('focus', onFocus); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const markAllRead = () => {
    api.patch('/notifications', {}).then(refreshNotifications).catch(() => {});
  };

  // Chat badge: same idea as notifications — no socket, focus + 15s poll.
  const [unreadMessages, setUnreadMessages] = useState(0);

  const refreshUnreadMessages = () => {
    if (role !== 'learner' && role !== 'tutor') { setUnreadMessages(0); return; }
    api.get('/messages/unread')
      .then(({ unread }) => setUnreadMessages(unread ?? 0))
      .catch(() => {});
  };

  useEffect(() => { if (user) refreshUnreadMessages(); }, [user?.id, role]);

  useEffect(() => {
    if (!user || (role !== 'learner' && role !== 'tutor')) return undefined;
    const timer = setInterval(refreshUnreadMessages, 15_000);
    const onFocus = () => refreshUnreadMessages();
    window.addEventListener('focus', onFocus);
    return () => { clearInterval(timer); window.removeEventListener('focus', onFocus); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, role]);

  const signOut = () => finishSignOut();

  const accountStatus = user?.account_status || 'approved';
  const isPendingTutor = accountStatus === 'pending_approval' && role === 'tutor';

  const getNavItems = () => {
    if (isPendingTutor) {
      return [
        { id: 'exam', label: 'Qualification exam', icon: BookOpen },
      ];
    }
    switch (role) {
      case 'superadmin':
        return [
          { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
          { id: 'approvals', label: 'Approvals', icon: ShieldCheck },
        ];
      case 'faculty':
        return [
          { id: 'dashboard', label: 'Referral board', icon: LayoutDashboard },
          { id: 'referral', label: 'New referral', icon: Users },
        ];
      case 'tutor':
        return [
          { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
          { id: 'tasks', label: 'Tasks', icon: ClipboardList },
          { id: 'messages', label: 'Messages', icon: MessageSquare },
          { id: 'checkin', label: 'Session check-in', icon: Clock },
          { id: 'rewards', label: 'Rewards catalog', icon: Award },
          { id: 'exam', label: 'Qualification exam', icon: BookOpen },
        ];
      case 'learner':
        return [
          { id: 'wizard', label: 'Find a tutor', icon: Search },
          { id: 'my-tutors', label: 'My tutors', icon: Users },
          { id: 'dashboard', label: 'My progress', icon: LayoutDashboard },
          { id: 'tasks', label: 'Tasks', icon: ClipboardList },
          { id: 'messages', label: 'Messages', icon: MessageSquare },
          { id: 'checkin', label: 'Session check-in', icon: Clock },
          { id: 'rewards', label: 'Rewards catalog', icon: Award },
          { id: 'exam', label: 'Become a tutor', icon: BookOpen },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  // Keep the active mobile tab scrolled into view when navigating between screens.
  useEffect(() => {
    const activeEl = mobileTabStripRef.current?.querySelector('[aria-current="page"]');
    activeEl?.scrollIntoView?.({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [activeTab, role]);

  const Wordmark = ({ compact = false }) => (
    <div className="flex flex-col items-start">
      <Logo2D
        className={cn(
          'block h-auto shrink-0',
          compact ? 'w-[136px]' : 'w-[188px]'
        )}
      />
      {!compact && (
        <p className="mt-1 pl-0.5 text-[11px] font-semibold uppercase leading-tight tracking-[0.06em] text-muted-foreground">
          Incentive ledger
        </p>
      )}
    </div>
  );

  if (!user) {
    const isPublicProfileRoute = /^\/(profile|users|tutors)\/[^/]+$/.test(location.pathname);
    const isKnownRoute = location.pathname === '/' || location.pathname === '/login' || location.pathname === '/dashboard' || Boolean(ROLE_ROUTES[location.pathname]) || /^\/tasks\/[^/]+$/.test(location.pathname);

    if (isPublicProfileRoute || !isKnownRoute) {
      return (
        <div className="min-h-dvh bg-stone text-ink">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:border-2 focus:border-ink focus:bg-gold focus:px-4 focus:py-2.5 focus:text-[13px] focus:font-bold focus:text-ink focus:shadow-[4px_4px_0_var(--color-ink)]"
          >
            Skip to main content
          </a>
          <header className="sticky top-0 z-30 flex min-h-14 [@media(max-height:500px)]:min-h-12 items-center justify-between border-b-2 border-ink bg-surface-sidebar px-[max(var(--page-pad),env(safe-area-inset-left))] pt-[env(safe-area-inset-top)]">
            <button type="button" onClick={() => navigate('/')} className="text-left">
              <Wordmark compact />
            </button>
            <Button size="sm" onClick={() => navigate('/')}>Sign in</Button>
          </header>
          <main id="main-content" className="mx-auto w-full max-w-[1040px] px-[max(var(--page-pad),env(safe-area-inset-left))] py-6 pb-[calc(2rem+env(safe-area-inset-bottom))]">
            <React.Suspense fallback={<div className="panel panel-pad space-y-3"><div className="skeleton h-6 w-40" /><div className="skeleton h-4 w-64" /><div className="skeleton h-28 w-full" /></div>}>
              {isPublicProfileRoute ? (
                <Routes location={location}>
                  <Route path="/profile/:id" element={<TutorProfile currentUser={null} showToast={showToast} />} />
                  <Route path="/users/:id" element={<TutorProfile currentUser={null} showToast={showToast} />} />
                  <Route path="/tutors/:id" element={<TutorProfile currentUser={null} showToast={showToast} />} />
                </Routes>
              ) : (
                <div className="panel mx-auto mt-10 max-w-[560px] p-8 text-center">
                  <p className="meta uppercase tracking-[0.14em]">404 · Off the ledger</p>
                  <h1 className="mt-3 font-display text-[30px] font-extrabold leading-tight tracking-[-0.03em]">
                    This page is not in the ledger.
                  </h1>
                  <p className="mt-2 text-[14px] text-muted-foreground">
                    Check the address or return to the LCCB Academix home page.
                  </p>
                  <Button className="mt-6" onClick={() => navigate('/')}>Back to home</Button>
                </div>
              )}
            </React.Suspense>
          </main>
        </div>
      );
    }

    return (
      <React.Suspense fallback={<div className="grid min-h-dvh place-items-center bg-stone text-[14px] font-semibold text-ink">Loading LCCB Academix…</div>}>
        <Login onLogin={(freshUser, exp) => {
          setUser(freshUser);
          setRole(freshUser.role);
          setSessionExpiresAt(exp ?? null);
          if (freshUser.account_status === 'pending_approval' && freshUser.role === 'tutor') {
            navigate('/exam', { replace: true });
          }
          showToast(`Welcome, ${freshUser.name}.`);
        }} />
      </React.Suspense>
    );
  }

  // Gate newly signed-in users into role selection / pending verification screens.
  // Pending tutors enter the dashboard shell restricted solely to the Qualification Exam tab.
  if (
    accountStatus === 'onboarding'
    || accountStatus === 'rejected'
    || (accountStatus === 'pending_approval' && role !== 'tutor')
  ) {
    return (
      <React.Suspense fallback={<div className="grid min-h-dvh place-items-center bg-stone text-[14px] font-semibold text-ink">Loading account setup…</div>}>
        <Onboarding
          user={user}
          onSignOut={signOut}
          showToast={showToast}
          onComplete={(freshUser, exp) => {
            setUser(freshUser);
            setRole(freshUser.role);
            setSessionExpiresAt(exp ?? null);
            if (freshUser.account_status === 'pending_approval' && freshUser.role === 'tutor') {
              navigate('/exam', { replace: true });
              showToast('Complete the qualification exam and upload your documents for approval.');
            } else if (freshUser.account_status === 'approved') {
              navigate('/dashboard', { replace: true });
              showToast('Your account is approved. Welcome to LCCB Academix!');
            } else {
              showToast('Details submitted. Awaiting superadmin verification.');
            }
          }}
        />
      </React.Suspense>
    );
  }

  // Learner first sign-in academic setup (or when reopened from Account tab).
  if (role === 'learner' && (!academicLoaded || !academicProfile || editingAcademic)) {
    if (!academicLoaded) {
      return (
        <div className="grid min-h-dvh place-items-center bg-stone text-[14px] font-semibold text-ink">
          Loading academic profile…
        </div>
      );
    }
    return (
      <React.Suspense fallback={<div className="grid min-h-dvh place-items-center bg-stone text-[14px] font-semibold text-ink">Loading academic setup…</div>}>
        <AcademicSetup
          user={user}
          initialProfile={academicProfile}
          isEditing={editingAcademic}
          onCancelEdit={() => setEditingAcademic(false)}
          onSignOut={signOut}
          showToast={showToast}
          onSaved={(saved, subjects) => {
            setAcademicProfile(saved);
            setAcademicSubjects(subjects || []);
            setEditingAcademic(false);
            navigate('/dashboard', { replace: true });
          }}
        />
      </React.Suspense>
    );
  }

  const NavList = ({ onNavigate }) => (
    <nav className="flex flex-col">
      <p className="group-label mb-2 px-2.5 uppercase tracking-[0.04em]">Workspace</p>
      <div className="space-y-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => { navigate(`/${item.id}`); onNavigate?.(); }}
            className={cn('nav-item w-full', activeTab === item.id && 'active')}
            aria-current={activeTab === item.id ? 'page' : undefined}
          >
            <item.icon />
            <span>{item.label}</span>
            {item.id === 'messages' && unreadMessages > 0 && (
              <span className="num ml-auto grid h-5 min-w-5 place-items-center border-2 border-ink bg-gold px-1 text-[13px] leading-none text-ink">
                {unreadMessages}
              </span>
            )}
          </button>
        ))}
      </div>
      <div className="mx-2.5 my-3.5 h-0.5 bg-ink/15" />
      <p className="group-label mb-1.5 px-2.5 uppercase tracking-[0.04em]">Account</p>
      <button
        onClick={() => { setShowNotifications(v => !v); refreshNotifications(); onNavigate?.(); }}
        className="nav-item w-full justify-between"
      >
        <span className="flex items-center gap-2.5"><Bell /> Notifications</span>
        {unreadNotifications > 0 && (
          <span className="num grid h-5 min-w-5 place-items-center border-2 border-ink bg-gold px-1 text-[13px] leading-none text-ink">{unreadNotifications}</span>
        )}
      </button>
    </nav>
  );

  const gate = (path, element) => (
    <RoleGate role={role} path={path} showToast={showToast} navigate={navigate}>{element}</RoleGate>
  );

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:border-2 focus:border-ink focus:bg-gold focus:px-4 focus:py-2.5 focus:text-[13px] focus:font-bold focus:text-ink focus:shadow-[4px_4px_0_var(--color-ink)]"
      >
        Skip to main content
      </a>
      <AnimatePresence>
        {showSplash && (
          <SplashScreen onComplete={() => setShowSplash(false)} duration={2000} />
        )}
      </AnimatePresence>
      <BookingDraftProvider>
      <ActiveSessionProvider user={user} role={role} showToast={showToast}>
      {location.pathname.startsWith('/session/') ? (
        <div className={cn('min-h-dvh bg-stone text-ink', showSplash && 'hidden')}>
          <React.Suspense fallback={<div className="flex min-h-dvh items-center justify-center"><span className="text-sm font-bold">Opening session room…</span></div>}>
            <Routes>
              <Route path="/session/:id" element={<SessionRoom user={user} role={role} showToast={showToast} />} />
            </Routes>
          </React.Suspense>
        </div>
      ) : (
      <div className={cn("min-h-dvh bg-stone text-ink", showSplash && 'hidden')}>
        {!isOnline && (
          <div role="status" aria-live="polite" className="flex items-center justify-center gap-2 border-b-2 border-ink bg-surface-alert px-4 py-2 text-center text-[13px] font-bold text-destructive">
            <WifiOff className="h-4 w-4 shrink-0" strokeWidth={2} />
            <span>You are offline — changes cannot be saved to the ledger until your connection returns.</span>
          </div>
        )}
        {/* Mobile bar */}
      <header className="sticky top-0 z-30 flex min-h-14 [@media(max-height:500px)]:min-h-12 items-center justify-between border-b-2 border-ink bg-surface-sidebar px-[max(var(--page-pad),env(safe-area-inset-left))] pt-[env(safe-area-inset-top)] lg:hidden">
        <Wordmark compact />
        <div className="flex items-center gap-2">
          <button
            className="relative grid h-11 w-11 min-h-[44px] min-w-[44px] place-items-center border-2 border-transparent text-ink transition-colors hover:border-ink hover:bg-gold"
            aria-label="Notifications"
            onClick={() => { setShowNotifications(v => !v); refreshNotifications(); }}
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={2} />
            {unreadNotifications > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 border-2 border-ink bg-crimson" />}
          </button>
          <button
            className="grid h-11 w-11 min-h-[44px] min-w-[44px] place-items-center border-2 border-ink bg-paper text-ink shadow-[2px_2px_0_var(--color-ink)] transition-transform active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            aria-label="Open menu"
            aria-haspopup="dialog"
            aria-controls="mobile-workspace-menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" strokeWidth={2.2} />
          </button>
        </div>
      </header>

      {/* Horizontally scrollable mobile workspace tabs */}
      {navItems.length > 1 && (
        <nav
          ref={mobileTabStripRef}
          aria-label="Workspace navigation"
          className="tab-strip sticky top-[var(--app-header-h)] z-20 border-b-2 border-ink bg-paper px-[max(var(--page-pad),env(safe-area-inset-left))] py-2 lg:hidden"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`/${item.id}`)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-[40px] items-center gap-1.5 border-2 px-3 py-1.5 text-[13px] font-bold transition-[background-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97]',
                  active
                    ? 'border-ink bg-gold text-ink shadow-[2px_2px_0_var(--color-ink)]'
                    : 'border-ink/25 bg-surface-quiet text-ink/85',
                )}
              >
                <item.icon className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                <span>{item.label}</span>
                {item.id === 'messages' && unreadMessages > 0 && (
                  <span className="num ml-0.5 grid h-4 min-w-4 place-items-center border border-ink bg-paper px-1 text-[11px] leading-none text-ink">
                    {unreadMessages}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      )}

      <div className="min-w-0">
        {/* Desktop sidebar — viewport-locked with independent tab scroll and pinned footer */}
        <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-[264px] lg:flex-col overflow-hidden border-r-2 border-ink bg-surface-sidebar">
          <div className="shrink-0 border-b border-ink/15 px-5 pb-3.5 pt-4">
            <Wordmark />
            <div className="mt-3.5">
              <p className="group-label uppercase tracking-[0.04em]">Role</p>
              <p className="mt-0.5 text-[14px] font-bold leading-tight">
                {isPendingTutor ? 'Tutor Applicant' : ROLE_LABELS[role]}
              </p>
            </div>
          </div>

          <div className="sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
            <NavList />
          </div>

          <div className="shrink-0 border-t-2 border-ink bg-surface-sidebar px-3.5 py-3 shadow-[0_-2px_0_rgba(15,41,66,0.08)]">
            <div className="flex items-center justify-between gap-2">
              <div
                role="button"
                tabIndex={0}
                onClick={() => { setAccountTab('profile'); setAccountOpen(true); }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAccountTab('profile'); setAccountOpen(true); } }}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                title="Edit profile"
                aria-label="Edit profile"
              >
                <Avatar name={user?.name || ''} avatarUrl={user?.avatar_url} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold leading-tight">{currentProfile.name}</p>
                  <p className="truncate text-[12px] leading-tight text-muted-foreground">{currentProfile.subtitle}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => { setAccountTab('security'); setAccountOpen(true); }}
                  className="grid h-9 w-9 place-items-center border-2 border-transparent text-muted-foreground transition-colors hover:border-ink hover:bg-gold hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  title="Security settings"
                  aria-label="Security settings"
                >
                  <KeyRound className="h-[17px] w-[17px]" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  onClick={signOut}
                  className="grid h-9 w-9 place-items-center border-2 border-transparent text-muted-foreground transition-colors hover:border-ink hover:bg-gold hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="h-[17px] w-[17px]" strokeWidth={2} />
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/profile/${user?.custom_id || user?.id}`)}
              className="mt-2.5 block w-full text-center text-[12px] font-bold text-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-ink"
            >
              View my public profile →
            </button>
          </div>
        </aside>

        {/* Canvas */}
        <main
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 focus:outline-none lg:pl-[264px]"
        >
          <div className="mx-auto w-full min-w-0 max-w-[1360px] px-[max(var(--page-pad),env(safe-area-inset-left))] pb-[calc(3rem+env(safe-area-inset-bottom))] pt-4 sm:px-8 sm:pt-6 lg:px-10 lg:pt-8">
            {isPendingTutor && (
              <div className="mb-5 border-2 border-ink bg-gold/30 px-4 py-3 text-[13px] font-semibold text-ink shadow-[3px_3px_0_var(--color-ink)]">
                Account pending superadmin approval — complete your qualification exam and upload your supporting documents to unlock all tutor dashboard tabs.
              </div>
            )}
            {/* Tab switches are high-frequency: no exit phase, quick ease-out enter only. */}
            <AnimatePresence initial={false}>
              <motion.div
                key={activeTab + role}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="min-h-[calc(100dvh-7rem)]"
              >
                <React.Suspense fallback={<div className="panel panel-pad space-y-3"><div className="skeleton h-6 w-40" /><div className="skeleton h-4 w-56" /><div className="skeleton h-32 w-full" /></div>}>
                  <Routes location={location} key={location.pathname}>
                  {isPendingTutor ? (
                    <>
                      <Route path="/exam" element={<TutorExam showToast={showToast} user={user} />} />
                      <Route path="/tutor-pending" element={<TutorApplicant showToast={showToast} user={user} />} />
                      <Route path="*" element={<Navigate to="/exam" replace />} />
                    </>
                  ) : (
                    <>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="/wizard" element={gate('/wizard', <LearnerWizard user={user} showToast={showToast} academicSubjects={academicSubjects} />)} />
                  <Route path="/my-tutors" element={gate('/my-tutors', <MyTutors showToast={showToast} />)} />
                  <Route path="/dashboard" element={gate('/dashboard', <Dashboard role={role} user={user} showToast={showToast} />)} />
                  <Route path="/exam" element={gate('/exam', <TutorExam showToast={showToast} user={user} />)} />
                  <Route path="/tutor-pending" element={gate('/tutor-pending', <TutorApplicant showToast={showToast} user={user} />)} />
                  <Route path="/referral" element={gate('/referral', <FacultyReferral showToast={showToast} user={user} />)} />
                  <Route path="/checkin" element={gate('/checkin', <SessionCheckIn role={role} user={user} showToast={showToast} />)} />
                  <Route path="/rewards" element={gate('/rewards', <RewardCatalog showToast={showToast} />)} />
                  <Route path="/messages" element={gate('/messages', <Messages user={user} showToast={showToast} onRead={refreshUnreadMessages} />)} />
                  <Route path="/tasks" element={gate('/tasks', <Tasks role={role} showToast={showToast} />)} />
                  <Route path="/tasks/:id" element={gate('/tasks', <TaskDetail role={role} showToast={showToast} />)} />
                  <Route path="/approvals" element={gate('/approvals', <SuperadminApprovals showToast={showToast} />)} />
                  <Route
                    path="/profile/:id"
                    element={(
                      <TutorProfile
                        currentUser={user}
                        showToast={showToast}
                        onEditProfile={() => {
                          setAccountTab('profile');
                          setAccountOpen(true);
                        }}
                      />
                    )}
                  />
                  <Route
                    path="/users/:id"
                    element={(
                      <TutorProfile
                        currentUser={user}
                        showToast={showToast}
                        onEditProfile={() => {
                          setAccountTab('profile');
                          setAccountOpen(true);
                        }}
                      />
                    )}
                  />
                  <Route
                    path="/tutors/:id"
                    element={(
                      <TutorProfile
                        currentUser={user}
                        showToast={showToast}
                        onEditProfile={() => {
                          setAccountTab('profile');
                          setAccountOpen(true);
                        }}
                      />
                    )}
                  />
                  <Route
                    path="*"
                    element={(
                      <div className="panel mx-auto mt-10 max-w-[560px] p-8 text-center">
                        <p className="meta uppercase tracking-[0.14em]">404 · Off the ledger</p>
                        <h1 className="mt-3 font-display text-[30px] font-extrabold leading-tight tracking-[-0.03em]">
                          This page is not in the ledger.
                        </h1>
                        <p className="mt-2 text-[14px] text-muted-foreground">
                          The address may have moved with a workspace switch.
                        </p>
                        <Button className="mt-6" onClick={() => navigate('/dashboard')}>Back to dashboard</Button>
                      </div>
                    )}
                  />
                    </>
                  )}
                  </Routes>
                </React.Suspense>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Mobile slide-over sidebar — mirrors desktop anatomy with independent tab scroll and pinned footer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close workspace menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 cursor-default bg-ink/45 lg:hidden"
            />
            <motion.div
              id="mobile-workspace-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Workspace menu"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              className="fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(320px,88vw)] max-w-full flex-col overflow-hidden border-r-2 border-ink bg-surface-sidebar shadow-[6px_0_0_var(--color-ink)] lg:hidden"
            >
              {/* Pinned header + role */}
              <div className="shrink-0 border-b-2 border-ink bg-surface-sidebar px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
                <div className="flex items-center justify-between gap-2">
                  <Wordmark compact />
                  <button
                    ref={mobileCloseRef}
                    type="button"
                    className="grid h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center border-2 border-ink bg-paper shadow-[2px_2px_0_var(--color-ink)]"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" strokeWidth={2.2} />
                  </button>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t border-ink/15 pt-2">
                  <span className="group-label text-[11px] uppercase tracking-[0.06em]">Role</span>
                  <span className="truncate text-[13px] font-bold text-ink">
                    {isPendingTutor ? 'Tutor Applicant' : ROLE_LABELS[role]}
                  </span>
                </div>
              </div>

              {/* Independently scrollable nav tabs */}
              <div className="sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
                <NavList onNavigate={() => setMobileOpen(false)} />
              </div>

              {/* Pinned bottom footer: Profile, Security, Sign out */}
              <div className="shrink-0 border-t-2 border-ink bg-surface-sidebar px-3.5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-2px_0_var(--color-ink)]">
                <button
                  type="button"
                  onClick={() => { setMobileOpen(false); setAccountTab('profile'); setAccountOpen(true); }}
                  className="flex min-h-[48px] w-full min-w-0 items-center justify-between gap-2.5 border-2 border-ink/25 bg-paper px-2.5 py-2 text-left transition-colors hover:border-ink hover:bg-surface-highlight"
                  title="Edit profile"
                  aria-label="Edit profile"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={user?.name || ''} avatarUrl={user?.avatar_url} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold leading-tight text-ink">{currentProfile.name}</p>
                      <p className="truncate text-[12px] leading-tight text-muted-foreground">{currentProfile.subtitle}</p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-ink underline decoration-gold decoration-2 underline-offset-2">
                    <User className="h-3.5 w-3.5" strokeWidth={2} /> Profile
                  </span>
                </button>

                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { setMobileOpen(false); setAccountTab('security'); setAccountOpen(true); }}
                    className="flex h-11 min-h-[44px] items-center justify-center gap-1.5 border-2 border-ink bg-paper px-2 text-[13px] font-bold text-ink shadow-[2px_2px_0_var(--color-ink)] hover:bg-gold active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                    aria-label="Account security"
                  >
                    <KeyRound className="h-4 w-4 shrink-0" strokeWidth={2} /> Security
                  </button>
                  <button
                    type="button"
                    onClick={signOut}
                    className="flex h-11 min-h-[44px] items-center justify-center gap-1.5 border-2 border-ink bg-gold px-2 text-[13px] font-bold text-ink shadow-[2px_2px_0_var(--color-ink)] hover:bg-[#e3bb19] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                    aria-label="Sign out"
                  >
                    <LogOut className="h-4 w-4 shrink-0" strokeWidth={2} /> Sign out
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => { setMobileOpen(false); navigate(`/profile/${user?.custom_id || user?.id}`); }}
                  className="mt-2 block w-full py-1 text-center text-[12px] font-bold text-ink underline decoration-gold decoration-2 underline-offset-4 hover:decoration-ink"
                >
                  View my public profile →
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Notifications */}
      <AnimatePresence>
        {showNotifications && (
          <>
            <motion.button
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              aria-label="Close notifications"
              className="fixed inset-0 z-40 cursor-default bg-ink/20"
              onClick={() => setShowNotifications(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.96 }}
              transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
              className="fixed right-4 top-20 z-50 w-[min(390px,calc(100vw-2rem))] origin-top-right border-2 border-ink bg-paper shadow-[6px_6px_0_var(--color-ink)] lg:right-8 lg:top-8"
            >
              <div className="flex items-center justify-between border-b-2 border-ink bg-gold px-4 py-3 text-ink">
                <div>
                  <p className="font-display text-[16px] font-extrabold uppercase leading-none tracking-[-0.02em]">Notifications</p>
                  <p className="mt-1.5 text-[13px] font-semibold">{unreadNotifications} unread</p>
                </div>
                <button onClick={markAllRead} className="text-[13px] font-semibold underline decoration-ink/40 decoration-2 underline-offset-4 hover:decoration-ink">
                  Mark all read
                </button>
              </div>
              <div className="max-h-[min(420px,60vh)] overflow-auto">
                {notifications.length === 0 && (
                  <div className="flex flex-col items-center px-6 py-10 text-center">
                    <Inbox className="mb-3 h-6 w-6 text-muted-foreground" strokeWidth={1.8} />
                    <p className="text-[14px] text-muted-foreground">Nothing on the wire yet.</p>
                  </div>
                )}
                {[...notifications]
                  .sort((a, b) => Number(b.priority === 'high') - Number(a.priority === 'high'))
                  .slice(0, 12)
                  .map(n => {
                    const isHigh = n.priority === 'high';
                    const isTaskLink = n.entity_type === 'task' && n.entity_id;
                    return (
                      <div
                        key={n.id}
                        role={isTaskLink ? 'button' : undefined}
                        tabIndex={isTaskLink ? 0 : undefined}
                        onClick={isTaskLink ? () => { setShowNotifications(false); navigate(`/tasks/${n.entity_id}`); } : undefined}
                        onKeyDown={isTaskLink ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setShowNotifications(false); navigate(`/tasks/${n.entity_id}`); } } : undefined}
                        className={cn(
                          'border-b border-ink/15 px-4 py-3 last:border-0',
                          isHigh && 'border-l-4 border-l-crimson bg-gold/25',
                          !isHigh && !n.is_read && 'bg-surface-highlight',
                          isTaskLink && 'cursor-pointer hover:bg-gold/40',
                        )}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className={cn('mt-1.5 h-2 w-2 shrink-0 border border-ink', isHigh || n.type === 'warning' ? 'bg-crimson' : n.type === 'success' ? 'bg-emerald' : 'bg-ink/30')} />
                          <div className="min-w-0 flex-1">
                            {isHigh && (
                              <span className="mb-1 inline-block border border-ink bg-crimson px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.06em] text-paper">
                                High priority
                              </span>
                            )}
                            <p className={cn('text-[13px] leading-snug text-ink', (!n.is_read || isHigh) && 'font-semibold')}>
                              {n.title && n.title !== n.message ? `${n.title} — ` : ''}{n.message}
                            </p>
                            <div className="mt-1 flex items-center justify-between gap-2 text-[12px] text-muted-foreground">
                              <span>{fmtManilaDateTime(n.created_at)}</span>
                              {isTaskLink && <span className="font-bold text-ink underline decoration-gold decoration-2">Open task →</span>}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {accountOpen && (
        <React.Suspense fallback={null}>
          <AccountDialog
            user={user}
            initialTab={accountTab}
            academicProfile={academicProfile}
            onEditAcademic={() => {
              setAccountOpen(false);
              setEditingAcademic(true);
            }}
            onClose={() => setAccountOpen(false)}
            onSignOut={signOut}
            showToast={showToast}
            onUserUpdated={(fresh) => {
              setUser(fresh);
              setRole(fresh.role);
            }}
          />
        </React.Suspense>
      )}

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            role="status"
            className={cn(
              'fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-[60] flex max-w-[min(430px,calc(100vw-2rem))] items-center gap-2.5 border-2 border-ink px-3.5 py-3 text-ink shadow-[5px_5px_0_var(--color-ink)] sm:right-5',
              toast.type === 'error' ? 'bg-surface-alert text-destructive' : 'bg-gold text-ink'
            )}
          >
            <span className={cn('h-2.5 w-2.5 shrink-0 border-2 border-ink', toast.type === 'error' ? 'bg-crimson' : toast.type === 'info' ? 'bg-paper' : 'bg-emerald')} />
            <span className="text-[13px] font-semibold leading-snug">{toast.message}</span>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  const fn = toast.action.onClick;
                  setToast(null);
                  fn?.();
                }}
                className="ml-2 shrink-0 border-2 border-ink bg-paper px-2 py-0.5 text-[12px] font-bold text-ink shadow-[2px_2px_0_var(--color-ink)] hover:bg-surface-highlight"
              >
                {toast.action.label}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
      )}
      </ActiveSessionProvider>
      </BookingDraftProvider>
    </MotionConfig>
  );
}
