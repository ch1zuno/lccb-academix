# Graph Report - lccb-academix  (2026-11-29)

## Corpus Check
- 253 files · ~481,269 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 12 file(s) not represented in the graph (top: (none) 3, .bat 3, .css 3)

## Summary
- 1475 nodes · 3539 edges · 92 communities (75 shown, 17 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 108 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ff2b8de3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- 2. Full Status Table (16 Categories)
- next-app-archived/package.json
- cn
- httpError
- CentrifugoService
- dependencies
- Chapter 3
- WsRealtimeService
- next.config.mjs
- dependencies
- data.js
- cn
- Run The Demo — LCCB Academix
- 2. Detailed Audit Tables by Category
- tasks.js
- config.js
- devDependencies
- ai.js
- application-files.js
- vite.config.js
- Login.jsx
- e2e-cancel.js
- e2e-messages.js
- jitsi.d.ts
- CFD & DFD — Yourdon Notation (Mermaid Source)
- devDependencies
- scripts
- next-app-archived/README.md
- e2e-chat-ai.js
- stage-notifications.js
- compilerOptions
- repository
- AGENTS.md
- postcss.config.mjs
- bugs
- engines
- optionalDependencies
- routes/auth.js
- api.js
- TutorApplicant.jsx
- BookingQuestionsForm.jsx
- src/screens/Dashboard.jsx
- src/screens/FacultyReferral.jsx
- src/lib/publicProfile.js
- referrals.js
- query
- task-storage.js
- LearnerWizard.jsx
- app.js
- pg-embed.js
- security.test.js
- src/screens/SessionCheckIn.jsx
- ref_node_path
- DualPurposeChat.jsx
- pooler-probe.js
- db-migrate.js
- sessions.js
- e2e-tasks.js
- App.jsx
- e2e-lifecycle-booking.js
- e2e-ui-booking-room.js
- storage.js
- SuperadminApprovals.jsx
- qrSvg.js
- e2e-concurrency.js
- MockJitsiMeetExternalAPI
- e2e-accreditation.js
- pg
- ref_node_test
- e2e-session-modes.js
- test-video-room.js
- ui-overflow.js
- e2e-db.js
- Chapter 3: Methodology
- build_docx.py
- LCCB Academix
- Operations runbook
- scripts
- demo-stage.js
- demo-check.js
- e2e-matching.js
- Context Flow Diagram (CFD) — LCCB Academix
- eslint.config.mjs
- e2e-auth.js
- e2e-analytics.js
- e2e-checkin.js
- e2e-rewards.js

## God Nodes (most connected - your core abstractions)
1. `cn()` - 95 edges
2. `Button` - 67 edges
3. `query()` - 49 edges
4. `httpError()` - 44 edges
5. `App()` - 33 edges
6. `CentrifugoService` - 31 edges
7. `Avatar()` - 29 edges
8. `WsRealtimeService` - 28 edges
9. `express` - 24 edges
10. `audit()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `Batch 3 — Bigger Items (Pre-Pilot Production Readiness)` --references--> `audit()`  [INFERRED]
  docs/polish-audit.md → server/lib/audit.js
- `Process Descriptions` --references--> `rangesOverlap()`  [INFERRED]
  docs/Chapter-1-3.md → server/lib/booking.js
- `Process Descriptions` --references--> `rangesOverlap()`  [INFERRED]
  docs/LCCB_Academix_Chapters_1_3_Updated.md → server/lib/booking.js
- `Area 3: Database` --references--> `deleteFromR2()`  [INFERRED]
  docs/polish-audit.md → server/lib/storage.js
- `Category 5: Accounts and Auth` --references--> `RoleGate()`  [INFERRED]
  docs/ux-audit.md → src/App.jsx

## Import Cycles
- None detected.

## Communities (92 total, 17 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.06
Nodes (35): author, description, homepage, canvas-confetti, clsx, framer-motion, lucide-react, @radix-ui/react-avatar (+27 more)

### Community 1 - "2. Full Status Table (16 Categories)"
Cohesion: 0.08
Nodes (23): 1. Summary Counts, 2. Full Status Table (16 Categories), 3. Build Order & Batches, Batch 2: Safe Actions, Draft Recovery & Form Validation [COMPLETED], Batch 3: Booking Slot Picker, OTP Countdown & Edge-Case Recovery (Depends on: Batch 1), Batch 4: Points History, Active Vouchers, Calendar Export & Reminders (Depends on: Batch 1 & 2), Batch 5: Trust/Privacy Notice (Draft), Help/FAQ, Audit Viewer & Public Metadata (Depends on: Batch 1), Category 11: Performance (+15 more)

### Community 2 - "next-app-archived/package.json"
Cohesion: 0.09
Nodes (22): canvas-confetti, clsx, framer-motion, lucide-react, @radix-ui/react-avatar, @radix-ui/react-dialog, @radix-ui/react-dropdown-menu, @radix-ui/react-progress (+14 more)

### Community 3 - "cn"
Cohesion: 0.11
Nodes (35): Page(), Page(), Page(), geistMono, geistSans, metadata, RootLayout(), Page() (+27 more)

### Community 4 - "httpError"
Cohesion: 0.12
Nodes (36): ALLOWED_DURATIONS, ALLOWED_LANGUAGES, ALLOWED_MODES, assertNoSlotConflicts(), CAMPUS_CLOSE_MIN, CAMPUS_OPEN_MIN, checkTutorAvailabilityWindow(), checkTutorAvailableNow() (+28 more)

### Community 5 - "CentrifugoService"
Cohesion: 0.06
Nodes (17): centrifuge, runTests(), ErrorBoundary, CentrifugoService, ChatEnvelopeSchema, getCentrifugoService(), getDefaultTokenEndpoint(), getDefaultWsUrl() (+9 more)

### Community 6 - "dependencies"
Cohesion: 0.05
Nodes (37): dependencies, animejs, @aws-sdk/client-s3, bcryptjs, canvas-confetti, centrifuge, clsx, concurrently (+29 more)

### Community 7 - "Chapter 3"
Cohesion: 0.07
Nodes (27): Chapter 1, Chapter 2, Chapter 3, Context Free Diagram (CFD), Cost-Benefit Analysis, Data Flow Diagram (Level 0 DFD), Definition of Terms, Development Cost (+19 more)

### Community 8 - "WsRealtimeService"
Cohesion: 0.08
Nodes (14): 1. Executive Summary & Polish Scorecard, 2. Checks Executed (Verified Local Results), 4. Findings Table, 5. What Is Already Solid (Do Not Break), 6. Ranked Implementation Plan (3 Batches), Area 3: Database, Area 4: GitHub & Repo Hygiene, Area 6: Deployment & Operations (+6 more)

### Community 10 - "dependencies"
Cohesion: 0.11
Nodes (19): dependencies, canvas-confetti, clsx, framer-motion, lucide-react, next, @radix-ui/react-avatar, @radix-ui/react-dialog (+11 more)

### Community 11 - "data.js"
Cohesion: 0.12
Nodes (16): BADGES, CALENDAR_SLOTS, CHART_DATA_HOURS, CHART_DATA_SESSIONS, EXAM_QUESTIONS, NOTIFICATIONS, REFERRALS, REWARDS (+8 more)

### Community 13 - "cn"
Cohesion: 0.13
Nodes (28): JitsiMeetingRoom, LiveClassroom(), NativeVideoRoom(), RTC_CONFIG, SessionQuizModal(), Badge(), BadgeDisplay(), BadgeList() (+20 more)

### Community 14 - "Run The Demo — LCCB Academix"
Cohesion: 0.17
Nodes (11): 1. Reset the demo database (fresh demo data), 2. Start the API, 3. Stage the demo data (API must already be running), 4. Start the frontend, 5. Open it, 6. Log in, 7. Run the gates (optional but recommended), Prerequisites (+3 more)

### Community 15 - "2. Detailed Audit Tables by Category"
Cohesion: 0.06
Nodes (30): 1. Executive Summary & Scorecard, 2. Detailed Audit Tables by Category, 3. Quick Wins (Essential or Recommended · Effort: S), 4. Proposed Build Batches, 5. Unverified Items & Verification Methodology, Batch 1: Trust, Privacy & Action Safety (Essential Compliance), Batch 2: Ledger Transparency & Voucher Recovery, Batch 3: Student Mobile Resilience & Booking Scheduling (+22 more)

### Community 16 - "tasks.js"
Cohesion: 0.15
Nodes (15): IMAGE_EXTENSION_MIME, imageExtension(), imageMatchesMagicBytes(), MAX_TASK_IMAGES, sanitizeImageName(), TASK_IMAGE_ACCEPT, upload, uploadTaskImage() (+7 more)

### Community 17 - "config.js"
Cohesion: 0.14
Nodes (21): jsonwebtoken, allowedOrigins, config, DEFAULT_CENTRIFUGO_SECRETS, DEFAULT_DEVICE_KEYS, DEFAULT_JWT_SECRETS, validateProductionSecrets(), MIN_CENTRIFUGO_SECRET_LENGTH (+13 more)

### Community 18 - "devDependencies"
Cohesion: 0.20
Nodes (10): devDependencies, autoprefixer, embedded-postgres, playwright, postcss, tailwindcss, @tailwindcss/vite, typescript (+2 more)

### Community 19 - "ai.js"
Cohesion: 0.32
Nodes (6): express-rate-limit, @google/genai, generateTutoringHint(), generateWrapUpSynthesis(), aiLimiter, router

### Community 20 - "application-files.js"
Cohesion: 0.14
Nodes (16): multer, APPLICATION_FILE_ACCEPT, contentMatchesExtension(), EXTENSION_MIME, fileExtension(), MAX_APPLICATION_FILE_BYTES, MAX_APPLICATION_FILES, doc (+8 more)

### Community 21 - "vite.config.js"
Cohesion: 0.33
Nodes (5): @tailwindcss/vite, vite, @vitejs/plugin-basic-ssl, @vitejs/plugin-react, manualChunks()

### Community 22 - "Login.jsx"
Cohesion: 0.10
Nodes (25): @supabase/supabase-js, clearSession(), clearSupabaseStorage(), loadSession(), readStoredExpiry(), saveSession(), SESSION_TTL_MS, USER_KEY (+17 more)

### Community 23 - "e2e-cancel.js"
Cohesion: 0.40
Nodes (3): later, login(), request()

### Community 24 - "e2e-messages.js"
Cohesion: 0.40
Nodes (3): later, login(), request()

### Community 25 - "jitsi.d.ts"
Cohesion: 0.33
Nodes (5): JitsiErrorEvent, JitsiMeetingRoomHandle, JitsiMeetingRoomProps, JitsiParticipant, Window

### Community 26 - "CFD & DFD — Yourdon Notation (Mermaid Source)"
Cohesion: 0.40
Nodes (4): CFD & DFD — Yourdon Notation (Mermaid Source), Figure 1 — Context Flow Diagram (CFD), Figure 2 — Data Flow Diagram, Level 0 (DFD), Rendering notes

### Community 27 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss

### Community 28 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 29 - "next-app-archived/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 31 - "stage-notifications.js"
Cohesion: 0.67
Nodes (3): BASE, login(), request()

### Community 33 - "repository"
Cohesion: 0.67
Nodes (3): repository, type, url

### Community 41 - "routes/auth.js"
Cohesion: 0.07
Nodes (40): bcryptjs, clearSessionCookie(), readCookie(), requestToken(), ROLE_SESSION_TTL_SECONDS, SESSION_COOKIE, SESSION_TTL_MS, SESSION_TTL_SECONDS (+32 more)

### Community 42 - "api.js"
Cohesion: 0.18
Nodes (14): ApiError, request(), requestBlob(), SKIP_UNAUTH_PATHS, ActiveSessionContext, ActiveSessionProvider(), formatTimer(), isMobileOrPwa() (+6 more)

### Community 43 - "TutorApplicant.jsx"
Cohesion: 0.21
Nodes (20): ApplicationDocumentPicker(), ApplicationFileList(), DocumentThumb(), ALLOWED_EXTENSIONS, APPLICATION_FILE_ACCEPT, canPreviewFile(), downloadApplicationDocument(), fileExtension() (+12 more)

### Community 44 - "BookingQuestionsForm.jsx"
Cohesion: 0.12
Nodes (28): ALL_LANGUAGES, BOOKING_STEPS, BookingQuestionsForm(), DEFAULT_SLOTS, DURATIONS, formatPrettyDate(), mapWizardGoalToTopic(), NOTE_EXAMPLES (+20 more)

### Community 45 - "src/screens/Dashboard.jsx"
Cohesion: 0.18
Nodes (19): Category 10: Visual Consistency, Category 10: Consistency, CampusVenuesManager(), ErrorBanner(), LoadState(), Pagination(), friendlyError(), useSlowFlag() (+11 more)

### Community 46 - "src/screens/FacultyReferral.jsx"
Cohesion: 0.43
Nodes (5): FacultyReferral(), initials(), STEP_LABELS, StudentRow(), URGENCIES

### Community 48 - "referrals.js"
Cohesion: 0.21
Nodes (16): decryptFileBuffer(), decryptText(), deriveKey(), encryptFileBuffer(), encryptText(), getFallbackDecryptionKeys(), getRecordEncryptionKey(), insertNotification() (+8 more)

### Community 49 - "query"
Cohesion: 0.12
Nodes (38): Area 5: Security (Quick Pass — Top Issues), express, missingUrlError(), query(), audit(), requestIp(), hasValidStepUpHeader(), requireAuth() (+30 more)

### Community 50 - "task-storage.js"
Cohesion: 0.25
Nodes (12): defaultLocalRoot, deleteTaskImage(), ensureWritableDir(), here, localBaseDir(), readTaskImage(), resolveTaskStorageDriver(), safeLocalPath() (+4 more)

### Community 51 - "LearnerWizard.jsx"
Cohesion: 0.14
Nodes (24): MatchmakingAnimation(), STATUS_MESSAGES, Avatar(), getInitials(), SIZE_MAP, FACULTY_SPECIALISTS, filterSubjects(), filterTutors() (+16 more)

### Community 52 - "app.js"
Cohesion: 0.08
Nodes (25): 3.1 Live Bug: `"Your referral could not be read: Internal server error"` on `academix.onrender.com`, 3.2 Vercel vs. Render Reconciliation (`Verified`), 3.3 Security Audit Verdict, 3. Root-Cause Investigations, cors, dotenv, helmet, morgan (+17 more)

### Community 53 - "pg-embed.js"
Cohesion: 0.17
Nodes (14): embedded-postgres, DATA_DIR, ensurePostgres(), portIsOpen(), postgisReachable(), root, stopEmbeddedPostgres(), urlParts() (+6 more)

### Community 54 - "security.test.js"
Cohesion: 0.29
Nodes (6): pdf, VALID_PROD_CFG, isDemoPasswordBlocked(), SEED_DEMO_HASH, generateCheckInToken(), normalizeCheckInToken()

### Community 55 - "src/screens/SessionCheckIn.jsx"
Cohesion: 0.36
Nodes (9): useActiveSession(), fmtDate(), formatCheckInCodeInput(), formatDurationVerbose(), formatTime(), InPersonQrCode(), RATING_DESCRIPTIONS, SessionCheckIn() (+1 more)

### Community 56 - "ref_node_path"
Cohesion: 0.09
Nodes (17): s, dir, main, sizes, totalGzip, args, dir, local (+9 more)

### Community 57 - "DualPurposeChat.jsx"
Cohesion: 0.39
Nodes (9): DualPurposeChat(), ROLE_BADGES, downloadNotesPdf(), escapePdfText(), formatAutoSaveFilename(), generateNotesPdfBytes(), sanitizePdfFilename(), toWinAnsiSafe() (+1 more)

### Community 58 - "pooler-probe.js"
Cohesion: 0.25
Nodes (6): CLUSTERS, hits, PASSWORD, REF, REGIONS, src

### Community 59 - "db-migrate.js"
Cohesion: 0.15
Nodes (8): dbDir, here, local, parsed, pool, here, scripts, processes

### Community 60 - "sessions.js"
Cohesion: 0.20
Nodes (20): Area 2: Backend, withTransaction(), UUID_RE, clearRoomPresence(), getRoomPresenceStats(), presenceByRoom, publishRoomEvent(), computeSessionCutoff() (+12 more)

### Community 61 - "e2e-tasks.js"
Cohesion: 0.40
Nodes (3): login(), request(), TINY_PNG

### Community 62 - "App.jsx"
Cohesion: 0.08
Nodes (40): Batch 1: Cross-Cutting UX Foundations & Shell [COMPLETED — Commit e64da0f], AccountDialog, App(), Dashboard, DEMO_ROLES, DemoSessionModal, FacultyReferral, initialsOf() (+32 more)

### Community 63 - "e2e-lifecycle-booking.js"
Cohesion: 0.39
Nodes (7): assert(), createInProgressOnlineSession(), futureYmd(), login(), pad(), psql, request()

### Community 64 - "e2e-ui-booking-room.js"
Cohesion: 0.40
Nodes (4): playwright, assert(), BASE, createAuthedContext()

### Community 65 - "storage.js"
Cohesion: 0.20
Nodes (14): @aws-sdk/client-s3, deleteFromR2(), getFromR2(), getR2Client(), isR2Configured(), _resetClientForTesting(), uploadToR2(), runMigration() (+6 more)

### Community 66 - "SuperadminApprovals.jsx"
Cohesion: 0.17
Nodes (21): Area 1: Frontend, Batch 2 — A Day of Work (Milestone Hardening & Green CI), react-router-dom, AccountDialog(), DemoSessionModal(), notifySessionSync(), SecurityDialog(), Input (+13 more)

### Community 67 - "qrSvg.js"
Cohesion: 0.33
Nodes (9): buildQrMatrix(), encodeDataCodewords(), GF_EXP, GF_LOG, gfMul(), pickVersion(), rsComputeEc(), rsGeneratorPoly() (+1 more)

### Community 68 - "e2e-concurrency.js"
Cohesion: 0.50
Nodes (3): client, login(), request()

### Community 69 - "MockJitsiMeetExternalAPI"
Cohesion: 0.33
Nodes (4): MockJitsiMeetExternalAPI, runTests(), loadJitsiScript(), _resetScriptLoader()

### Community 70 - "e2e-accreditation.js"
Cohesion: 0.25
Nodes (5): CORRECT, DEMO_PNG, login(), psql, request()

### Community 71 - "pg"
Cohesion: 0.29
Nodes (6): pg, login(), psql, request(), c, t0

### Community 72 - "ref_node_test"
Cohesion: 0.27
Nodes (6): awardWithinCap(), SESSION_POINTS_EARNED_SQL, WEEKLY_LEARNER_SESSION_CAP, WEEKLY_TUTOR_SESSION_CAP, toPublicProfile(), router

### Community 73 - "e2e-session-modes.js"
Cohesion: 0.38
Nodes (5): futureYmd(), login(), pad(), psql, request()

### Community 74 - "test-video-room.js"
Cohesion: 0.83
Nodes (3): deriveJitsiRoomName(), loginUser(), runTests()

### Community 76 - "ui-overflow.js"
Cohesion: 0.20
Nodes (6): BASE, failures, KEY_ROUTES, ROLE_PLANS, SHOT_DIR, VIEWPORTS

### Community 111 - "e2e-db.js"
Cohesion: 0.18
Nodes (9): client, login(), request(), E2E_DATABASE_URL, host, LOCAL_HOSTS, client, login() (+1 more)

### Community 261 - "Chapter 3: Methodology"
Cohesion: 0.06
Nodes (32): Chapter 1: Introduction, Chapter 2: Review of Related Literature and Studies, Chapter 3: Methodology, Context Flow Diagram (CFD), Cost-Benefit Analysis, Data Flow Diagram (Level 0 DFD), Definition of Terms, Development Cost (+24 more)

### Community 359 - "build_docx.py"
Cohesion: 0.12
Nodes (6): add_fig(), add_runs(), caption(), flush_table(), flush_table_check(), para()

### Community 481 - "LCCB Academix"
Cohesion: 0.10
Nodes (18): 15 minutes before, Accounts (password `demo1234`), Do-not list, LCCB Academix — presentation runbook, Offline fallback (never touches the hosted DB), Rehearsal notes, The four acts (~8 minutes), API routes (mounted under `/api`) (+10 more)

### Community 624 - "Operations runbook"
Cohesion: 0.12
Nodes (14): Backups and restore, CI and checks, Deploy (Render Blueprint — `render.yaml`), Environment (Render Web Service — `https://academix.onrender.com`), Migrations, Operations runbook, Retention and subject requests, Rollback (+6 more)

### Community 672 - "scripts"
Cohesion: 0.10
Nodes (20): scripts, build, check:bundle, db:backup, db:export, db:migrate, db:purge, db:reset (+12 more)

### Community 847 - "demo-stage.js"
Cohesion: 0.21
Nodes (9): COHORT_APPLICANTS, completeDemoSession(), DEMO_PNG, ensureDemoDocument(), login(), ORIGIN, request(), subjectByCode (+1 more)

### Community 1217 - "demo-check.js"
Cohesion: 0.29
Nodes (6): args, login(), ORIGIN, request(), warm, WEB

### Community 1518 - "e2e-matching.js"
Cohesion: 0.50
Nodes (3): later, login(), request()

### Community 1600 - "Context Flow Diagram (CFD) — LCCB Academix"
Cohesion: 0.50
Nodes (3): Context Flow Diagram (CFD) — LCCB Academix, External Entities & Data Flows, Role-to-Screen Mapping (from codebase)

### Community 1601 - "eslint.config.mjs"
Cohesion: 0.50
Nodes (3): eslintConfig, eslint, eslint-config-next

## Knowledge Gaps
- **490 isolated node(s):** `eslintConfig`, `paths`, `nextConfig`, `name`, `version` (+485 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 585 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react-router-dom` connect `SuperadminApprovals.jsx` to `package.json`, `CentrifugoService`, `api.js`, `TutorApplicant.jsx`, `BookingQuestionsForm.jsx`, `src/screens/Dashboard.jsx`, `cn`, `LearnerWizard.jsx`, `src/screens/SessionCheckIn.jsx`, `App.jsx`?**
  _High betweenness centrality (0.192) - this node is a cross-community bridge._
- **What connects `eslintConfig`, `paths`, `nextConfig` to the rest of the system?**
  _490 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05555555555555555 - nodes in this community are weakly interconnected._
- **Why does `requireStepUp()` connect `query` to `referrals.js`, `SuperadminApprovals.jsx`, `Chapter 3: Methodology`, `Chapter 3`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `2. Full Status Table (16 Categories)` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Area 1: Frontend` connect `SuperadminApprovals.jsx` to `CentrifugoService`, `WsRealtimeService`, `TutorApplicant.jsx`, `src/screens/Dashboard.jsx`, `query`, `vite.config.js`, `App.jsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `next-app-archived/package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._