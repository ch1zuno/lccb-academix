# LCCB ACADEMIX: FACULTY-GUIDED PEER TUTORING AND INCENTIVE LEDGER SYSTEM

## FOR LA CONSOLACION COLLEGE BACOLOD

Submitted In Partial Fulfillment of the Requirements for
**ITS 222: System Analysis and Design**
1st Semester, S.Y. 2026–2027

**Submitted by:**

| | |
|---|---|
| *[Researcher Name]* | *[Researcher Name]* |
| *Project Manager* | *Project Assistant* |
| *[Researcher Name]* | *[Researcher Name]* |
| *Project Documenter* | *Project Developer* |

**Submitted to:**

*[External Advisor]*

Mrs. Bethel B. Tisuela, MSCS
Subject Teacher

**November 2026**

---

# Chapter 1

## Introduction

In every academic institution, the learners who fall behind are rarely the ones who cannot be helped — they are usually the ones who are simply not noticed early enough, or noticed but never given a structured way to recover. Peer tutoring remains one of the most cost-effective and consistently validated responses to this problem: empirical syntheses confirm that when students are tutored by fellow students, the tutee gains measurable academic improvement while the tutor deepens and reinforces his or her own mastery of the subject. For a college such as La Consolacion College Bacolod, peer tutoring is not merely an accommodation service; it is a formal obligation under student-welfare programs, and the service hours completed by student-tutors are meant to be recognized with community-service incentives.

However, despite the maturity of the practice, most tutorial programs in local colleges — including La Consolacion College Bacolod — continue to run through traditional, manual means. Faculty members flag at-risk learners through verbal reminders, paper referral slips, or personal chat messages. Students find tutors through word-of-mouth. Session attendance is "confirmed" by the memory and honesty of the participants themselves. The community-service hours of tutors are tallied on scattered spreadsheets or handwritten certificates, and the points a learner or tutor has supposedly earned cannot be verified, audited, or redeemed against any official catalog. This fragmentation creates what is effectively an invisible program: real hours are rendered and real help is given, but no official institutional record ever proves it.

La Consolacion College Bacolod, an Augustinian institution in Bacolod City, exemplifies this operational reality. The college serves learners from basic education through its four collegiate schools — the School of Business and Information Technology (SBIT), the School of Architecture, Fine Arts and Interior Design (SARFAID), the School of Hospitality and Tourism Management (SHTM), and the School of Sciences, Liberal Arts and Teacher Education (SSLATE) — with accredited student-tutors and faculty members who actively refer students for remediation, yet the entire cycle from referral to incentive lives on disconnected forms and informal accounts. The absence of a unified digital platform not only exposes the program to disputes, duplicated claims, and audit failure, but also denies the college the one thing a service program needs to justify its budget and scale: reliable data on who is being helped, by whom, and how effectively.

By implementing LCCB ACADEMIX — a faculty-guided peer tutoring and incentive ledger system — the college will not only resolve its immediate record-keeping bottlenecks but also transform peer tutoring from an unrecorded favor into an official, quotable program. Newly signed-in accounts pass through role onboarding, curriculum-aligned subject profiling, and superadmin legitimacy verification; faculty referrals are tracked to resolution; tutor matching is performed through a verifiable directory of accredited, available tutors per subject across Online and Face-to-Face campus modes; session attendance is double-confirmed through short-lived identification tokens or through a fingerprint-capable check-in device; and every completed session meeting the duration floor closes with a tutor's note, a learner rating, an automatic hour deduction from the referral, and an automatic posting of community points to a permanent, append-only ledger that both learners and accredited tutors can redeem against an official campus rewards catalog. The college gains a single dashboard of live analytics — active tutors, monthly session volume, points issued, and referral recovery rate — that turns the tutoring program into a defensible, data-driven institutional service.

---

## Statement of the Problem

The study aims to design and develop a **Faculty-Guided Peer Tutoring and Incentive Ledger System for La Consolacion College Bacolod**.

Specifically, it seeks to answer the following questions:

1. What is the current status of the peer tutoring operations of La Consolacion College Bacolod in terms of:
   1. Referral handling for at-risk learners and tutor matching per subject;
   2. Session scheduling, attendance, and check-in verification;
   3. Service-hour recording, community-points accounting, and reward redemption?
2. What are the challenges encountered by the faculty, learners, accredited tutors, and administrators using the current manual procedures?
3. What is the level of acceptability of the developed system in terms of:
   1. Functional Suitability
   2. Performance Efficiency
   3. Usability
   4. Security

---

## Objectives of the Study

### General Objective

To design, develop, and evaluate a centralized, auditable, Faculty-Guided Peer Tutoring and Incentive Ledger System for La Consolacion College Bacolod that integrates institutional onboarding, curriculum-aware tutor matching, referral tracking, verified session attendance, automatic service-hour and community-points accounting, anti-farming integrity caps, reward redemption, encrypted tutor accreditation, and immutable audit logging into a single digital platform.

### Specific Objectives

1. To assess the current status of peer tutoring operations at La Consolacion College Bacolod regarding referral handling, session attendance, and service-hour and reward recording.
2. To identify manual operational challenges and develop a web-based system featuring:
   1. Institutional Google OAuth authentication, post-sign-in role onboarding, Superadmin legitimacy verification, and a DepEd/CHED curriculum-backed learner academic profile flow;
   2. A faculty referral management board with AES-256-GCM encrypted remediation notes, tutor assignment, rejection handling, and formula-safe CSV export;
   3. An accredited tutor matching wizard supporting dual session modes (Online Jitsi Live Classroom and whitelisted Face-to-Face Campus Venues) with server-level slot collision prevention, Classroom Tasks, and 1:1 booking-gated messaging;
   4. A dual-confirmation attendance verification module using short-lived (10-minute) OTP/QR tokens and physical biometric fingerprint device integration;
   5. An atomic session wrap-up transaction enforcing a 5-minute server-measured duration floor (`MIN_SESSION_POINTS_SECONDS = 300`) and rolling 7-day weekly points caps (500 pts for tutors, 250 pts for learners) while deducting mandatory referral hours and awarding milestone badges;
   6. A server-side row-locked rewards redemption catalog issuing unique cryptographic voucher codes to learners and accredited tutors;
   7. A tutor accreditation module featuring AES-256-GCM encrypted supporting document storage in private Cloudflare R2 buckets, a 30-minute server-timed qualification examination with concealed answer keys, and a Step-Up 2FA protected superadmin approval board; and
   8. Dual trigger-enforced append-only database ledgers (`points_ledger` and `audit_log`) paired with a CTE-powered institutional analytics dashboard.
3. To evaluate the level of acceptability of the developed system among learners, tutors, faculty, and administrators based on ISO/IEC 25010:2023 software quality standards in terms of Functional Suitability, Performance Efficiency, Usability, and Security.

---

## Significance of the Study

The development of the Faculty-Guided Peer Tutoring and Incentive Ledger System is expected to provide significant improvements to the tutoring program of La Consolacion College Bacolod. Specifically, the following groups will benefit from this study:

**Faculty / Academic Advisers**

Teachers no longer have to chase paper referral slips or wonder whether a referred student is actually attending sessions. The referral board gives them live status visibility for every flagged learner — flagged, assigned, in-progress, resolved, or rejected — together with remaining mandatory hours, early-termination review flags, and encrypted pedagogical notes. Early intervention becomes measurable: a professor can see at a glance which referrals are recovering and which have stalled.

**Students (Learners)**

The system gives learners a transparent path from being "flagged" to being "resolved." Upon first sign-in, learners capture their academic level and program to automatically surface their current DepEd MATATAG, Strengthened SHS, or CHED collegiate subjects, search an official directory of accredited tutors by subject and mode, confirm attendance with a one-time code, complete assigned practice tasks, and watch attendance credits (+25 per qualifying session) post directly to a personal ledger for campus reward redemption.

**Accredited Student-Tutors**

Tutors earn verifiable community service points (+50 per completed session up to weekly anti-farming caps), achievement badges, and a permanent service record that survives beyond the semester. Their accreditation status is official and searchable, and their accumulated points can be redeemed from an official campus rewards catalog with automatically issued vouchers — ending the informal IOU-style recognition that previously depended on incomplete handwritten records.

**College Administration (Superadmin / Dean)**

The administrator gains a single "bird's-eye view" of the entire tutoring program through a dashboard of CTE-powered analytics: active accredited tutors, monthly session volume, points issued, referral recovery rates, per-department breakdowns, and six-week trends, alongside new-user legitimacy verification and Step-Up 2FA governance. Every approval and every point movement sits on trigger-enforced append-only tables, giving the college a trustworthy audit trail it has never had.

**Future Researchers**

This research provides IT students developing institutional record systems with a complete, reproducible technical reference — a full-stack architecture (React + Express + Supabase PostgreSQL + Cloudflare R2 on Render) uniting role-based access control, TOTP Step-Up 2FA, one-time-token attendance verification, AES-256-GCM encrypted record storage, atomic ledger transactions, and trigger-enforced append-only audit logging.

---

## Scope and Limitations of the Study

This section establishes the specific boundaries of the research by defining the exact features, target users, and deployment environment of the system, as well as the technical constraints necessary to maintain a focused operational scope.

### Scope
The study focuses on the development and implementation of a web-based peer tutoring and incentive ledger system tailored specifically for La Consolacion College Bacolod:

1. **Institutional Onboarding, Verification & Academic Profiling:** Authentication restricts Google OAuth sign-ins to official `@lccbonline.edu.ph` and `@lccbacolod.edu.ph` accounts. Newly registered users select their role (Student, Tutor, or Faculty), submit their institutional School/Faculty ID and verification details, and enter `pending_approval` until verified by the Superadmin (isolating unverified Tutor applicants strictly to the Qualification Exam and Document Upload view). Approved first-sign-in Learners complete a resumable Academic Profile wizard (Elementary MATATAG Grades 1–6, JHS Grades 7–9 MATATAG and Grade 10 K–12 BEC, Strengthened SHS Grade 11/12 Track and Cluster, or LCCB College SBIT/SARFAID/SHTM/SSLATE Program and Year) that resolves official subjects from curriculum data tables to pre-populate tutor search and booking options.
2. **Referral Management:** A faculty-and-superadmin module for flagging at-risk learners. Each referral records the learner, subject, urgency, topic, and required hours, tracked through a strict lifecycle (**flagged → assigned → in-progress → resolved / rejected**) that auto-resolves when remaining hours reach zero. Sensitive remediation notes (`enc:v1:<base64>`) and supporting referral attachments are encrypted at rest using AES-256-GCM, and boards export to formula-safe CSV reports.
3. **Tutor Matching, Dual-Mode Booking, Classroom Tasks & Messaging:** A tutor directory filterable by subject accreditation, availability, and session mode (Online vs. Face-to-Face), paired with a learner booking wizard. Face-to-Face sessions bind strictly to an approved campus venue whitelist (`campus_venues`) with time-slot overlap checks (`rangesOverlap`) and server-level slot locks (`uq_sessions_active_slot`). Accredited tutors and booked learners also access 1:1 booking-gated text messaging and a Classroom Tasks module supporting Google Forms links and Cloudflare R2 image attachments.
4. **Dual Session Execution (Online Live Classroom & Campus Venues):** Online sessions launch an integrated WebRTC Live Classroom powered by Jitsi Meet using HMAC-SHA256 unguessable room names (`tutoring-<32hex>`), native WebSocket (`/realtime-ws`) and Centrifugo chat/presence signaling, Socratic AI hints and wrap-up quiz synthesis, and client-side vector PDF study notes. Face-to-Face sessions take place at whitelisted campus study venues.
5. **Dual Cryptographic Check-In & Anti-Ghost Verification:** The tutor stages a 10-minute single-use identification token (scannable QR matrix and 6-digit OTP pair). Both tutor and learner must confirm the token from separate authenticated sessions ($confirmations \ge 2$) under row locks (`SELECT ... FOR UPDATE`), with IP and User-Agent correlation (`sameClientHint`) flagging proxy attempts. A secondary hardware channel (`/device/import-roster`, `/device/verify` guarded by `X-Device-Key`) supports batch fingerprint verification in physical laboratories.
6. **Session Wrap-Up, Duration Floor & Anti-Farming Ledger:** A single atomic transaction closing the session with tutor notes and learner 1–5 ratings. Server-side settlement enforces a 5-minute minimum duration floor (`MIN_SESSION_POINTS_SECONDS = 300`, plus $\ge$50% presence overlap when online telemetry is recorded); premature endings post zero points, deduct zero referral hours, and set `needs_faculty_review = true`. Qualifying sessions deduct referral hours, enforce rolling 7-day caps (500 pts tutor, 250 pts learner), credit `points_ledger` (+50 tutor, +25 learner), and award milestone badges.
7. **Rewards Catalog and Redemption:** An official campus rewards catalog redeemable by both learners and accredited tutors, enforcing row-locked (`FOR UPDATE`) stock decrements, balance validation, append-only ledger debits, and unique cryptographic voucher generation (`LCCB-XXXXXXXX`).
8. **Tutor Accreditation & Encrypted Document Storage:** Applicants submit target subjects and up to 5 supporting academic records (PDF, DOC/DOCX, PNG, JPEG, WebP up to 4 MB each, magic-byte verified), encrypted at rest with **AES-256-GCM** (`[12-byte IV][16-byte Tag][Ciphertext]`) and SHA-256 integrity hashes in private Cloudflare R2 storage, and take a 30-minute server-graded qualification exam with concealed answer keys. Superadmin approval requires passing exam thresholds and attached documentation.
9. **Superadmin Governance, Step-Up 2FA & Immutable Auditing:** Elevated accounts support RFC 6238 TOTP 2FA with recovery codes; destructive superadmin actions require a 10-minute Step-Up token (`requireStepUp`). Superadmin sessions enforce a 2-hour hard TTL and a 30-minute idle timeout, while `token_version` counters enable instant global session revocation. Both `points_ledger` and `audit_log` enforce PostgreSQL `BEFORE UPDATE OR DELETE OR TRUNCATE` triggers, and all public tables enforce Supabase Row Level Security (RLS).
10. **Institutional Analytics, Public Ledger & Data Privacy:** A superadmin dashboard of CTE-powered KPIs, six-week trends, and departmental breakdowns; an anonymous landing page displaying live community totals; and automated data-subject export (`npm run db:export`) and retention purge (`npm run db:purge`) scripts.

### Limitations of the Study
1. **Notification Delivery:** Notifications are delivered in-app only; external SMS or SMTP email gateways are not integrated.
2. **Payment Processing:** Rewards redemption issues verifiable claim vouchers, while physical item release is fulfilled manually by the campus office without cash or e-wallet (GCash/Maya) payment processing.
3. **Real-Time Biometric Sync:** The biometric attendance terminal operates via authenticated HTTPS batch roster import and verification posts rather than vendor-locked cloud streaming.
4. **Native Mobile Packaging:** The platform is delivered as a mobile-first Progressive Web Application (PWA) in standard browsers rather than a native Android/iOS store binary, and live check-in requires network connectivity.
5. **External Registrar / LMS Sync:** Curriculum subjects are resolved from the internal DepEd/CHED catalog tables; the system does not pull live registrar grades or external LMS rosters automatically.

---

## Definition of Terms

For clarity and precision, the following terms are defined conceptually and operationally:

- **Academic Profile:**  
  *Conceptual:* A structured record of a learner's educational stage, program of study, and enrolled subjects.  
  *Operational:* The first-sign-in learner configuration stored in `student_academic_profiles` (capturing Elementary, JHS, SHS track/cluster, or LCCB College school/program/year) that resolves official DepEd/CHED subjects to pre-populate tutor discovery and session booking.

- **Accreditation:**  
  *Conceptual:* The formal process by which an institution certifies that an individual possesses the competence to perform a specific service or role.  
  *Operational:* The workflow where a tutor applicant uploads AES-256-GCM encrypted supporting credentials (up to 5 files, 4 MB each), completes a 30-minute server-graded qualification exam, and receives Superadmin approval (`is_verified = true`, `certified_by_id`).

- **AES-256-GCM (Authenticated Encryption):**  
  *Conceptual:* A symmetric-key cipher that simultaneously guarantees data confidentiality and cryptographic integrity verification.  
  *Operational:* The encryption standard in `record-crypto.js` protecting uploaded academic records in Cloudflare R2 (`[12-byte IV][16-byte Tag][Ciphertext]` plus SHA-256 hash) and faculty referral notes (`enc:v1:<base64>`) at rest.

- **Attendance Credit:**  
  *Conceptual:* Official recognition of verified participation in a scheduled academic activity.  
  *Operational:* The +25 community points posted to a learner's ledger (within the 250-point rolling weekly cap) when a dual-confirmed session meeting the 5-minute duration floor wraps up.

- **Audit Log / Audit Trail:**  
  *Conceptual:* A chronological, tamper-evident record of system events enabling security and administrative reconstruction.  
  *Operational:* The PostgreSQL trigger-locked, append-only `audit_log` table recording actor IDs, roles, IP addresses, action codes, and JSON details for logins, onboarding approvals, exam submissions, redemptions, and step-up actions.

- **Badge:**  
  *Conceptual:* A visual micro-credential awarded to recognize a notable milestone.  
  *Operational:* The milestone markers (e.g., "First Session", "Rising Star") automatically unlocked in `user_badges` upon completing verified tutoring wrap-ups.

- **Campus Venues:**  
  *Conceptual:* Authorized physical institutional spaces designated for supervised academic activities.  
  *Operational:* The active room whitelist in `campus_venues` (e.g., Library Study Rooms, Learning Resource Center) enforced with time-slot overlap checks (`rangesOverlap`) for all Face-to-Face bookings.

- **Check-In (Dual Verification):**  
  *Conceptual:* The act of registering verified presence at a scheduled session.  
  *Operational:* The two-party verification step where both tutor and learner confirm the same 10-minute QR/OTP token under database row locks (`SELECT ... FOR UPDATE`), or via authenticated biometric device verification, transitioning the session to `in-progress`.

- **Community Points:**  
  *Conceptual:* A unit-based incentive currency earned through verified service or participation and redeemable for institutional perks.  
  *Operational:* The append-only `points_ledger` credits (+50 to tutors, +25 to learners) awarded upon qualifying session wrap-up, governed by 7-day rolling caps (500 pts tutor, 250 pts learner) and redeemable by both learners and tutors in the Rewards Catalog.

- **Dual Session Modes (Online & Face-to-Face):**  
  *Conceptual:* Complementary delivery modalities supporting remote virtual instruction and in-person campus tutoring.  
  *Operational:* Online mode provisions Jitsi Meet WebRTC rooms (`tutoring-<32hex>`) with WebSocket chat, Socratic AI hints, and client-side PDF notes; Face-to-Face mode binds bookings to whitelisted campus venues.

- **Duration Floor & Faculty Oversight:**  
  *Conceptual:* A minimum active engagement threshold required before service or attendance credit is granted.  
  *Operational:* The server-measured minimum duration (`MIN_SESSION_POINTS_SECONDS = 300`, 5 minutes in production) below which a closed session awards zero points, deducts zero referral hours, and flags `needs_faculty_review = true`.

- **JWT (JSON Web Token):**  
  *Conceptual:* An open-standard, digitally signed token used to assert authenticated identity across requests.  
  *Operational:* The HS256 session token stored in `HttpOnly; SameSite=Strict` cookies with role-scoped lifetimes (Superadmin 2h, Tutor 12h, Learner/Faculty 48h) and `token_version` validation for instant global revocation.

- **Ledger (Points Ledger):**  
  *Conceptual:* A permanent, append-only accounting record of all credit and debit movements.  
  *Operational:* The `points_ledger` table guarded by PostgreSQL triggers (`forbid_ledger_change()`) blocking `UPDATE`, `DELETE`, and `TRUNCATE` operations.

- **Learner / Tutee:**  
  *Conceptual:* A student seeking or referred for academic support in a specific subject.  
  *Operational:* The approved student role that configures an Academic Profile, receives faculty referrals, books accredited tutors, confirms check-ins, submits classroom tasks, and redeems earned points.

- **OTP (One-Time Password) Token:**  
  *Conceptual:* A short-lived, single-session code used to verify presence within a bounded time window.  
  *Operational:* The six-digit code pair (e.g., `836701-793354`) and QR payload staged by the tutor with a 10-minute validity, requiring independent confirmation by both participants before expiry.

- **Referral:**  
  *Conceptual:* A formal faculty recommendation directing an at-risk learner toward structured remediation.  
  *Operational:* The faculty-created record storing learner, subject, urgency, topic, encrypted notes, and mandatory hours, tracked across `flagged`, `assigned`, `in-progress`, `resolved`, and `rejected`.

- **Rewards Catalog:**  
  *Conceptual:* An official inventory of institutional privileges redeemable with earned incentive points.  
  *Operational:* The campus perks catalog (library passes, printing/photocopy credits, meal vouchers) using `FOR UPDATE` row-locked stock control and atomic point debits.

- **Session:**  
  *Conceptual:* A scheduled, bounded instructional meeting between a tutor and a learner.  
  *Operational:* The booked tutoring engagement carrying subject, topic, date, time, duration, mode (online Jitsi room or campus venue), and lifecycle status (`upcoming`, `in-progress`, `completed`, `cancelled`, `missed`, `auto-closed`).

- **Step-Up Authentication (2FA):**  
  *Conceptual:* Secondary re-authentication required immediately prior to high-privilege administrative actions.  
  *Operational:* The RFC 6238 TOTP or password verification challenge (`requireStepUp`) issuing a 10-minute `X-Step-Up-Token` required for user approvals, tutor suspensions, session revocations, referral deletions, and CSV exports.

- **Superadmin:**  
  *Conceptual:* The highest-level institutional administrator overseeing governance, approvals, and auditability.  
  *Operational:* The dean-level role managing new-user legitimacy approvals, tutor accreditation certifications, rewards inventory, audit logs, and CTE analytics under a 2-hour session cap and 30-minute idle timeout.

- **Token Versioning:**  
  *Conceptual:* A server-side counter mechanism that invalidates stateless cryptographic tokens immediately upon security events.  
  *Operational:* The `users.token_version` integer incremented on password changes, global logouts, and tutor suspensions to reject all previously issued JWTs.

- **Voucher:**  
  *Conceptual:* An official claim instrument entitling the holder to a redeemed institutional benefit.  
  *Operational:* The cryptographically generated claim code (e.g., `LCCB-A6CC65C0`) issued to a learner's or accredited tutor's wallet upon atomic reward redemption.

- **Wrap-Up:**  
  *Conceptual:* The formal closing stage of a tutoring session in which outcomes and credits are settled.  
  *Operational:* The single atomic database transaction (`settleSessionRow`) that closes a session, records tutor notes and learner 1–5 ratings, verifies the 5-minute duration floor and rolling weekly caps, deducts referral hours (auto-resolving at zero), and posts points and badges.

---

# Chapter 2

## Review of Related Literature and Studies

This chapter presents a concise review of contemporary academic literature and implemented systems (2022–2025) that establish the theoretical and technical foundation for the Faculty-Guided Peer Tutoring and Incentive Ledger System for La Consolacion College Bacolod. The reviewed works highlight persistent gaps in mentoring program administration and establish the necessity of verified attendance, anti-fraud controls, and transparent incentive accounting in institutional academic support programs.

### Review of Related Literature

This section evaluates recent empirical evidence regarding structured peer-assisted learning as an academic intervention and the gamified incentive and credentialing structures that sustain student participation.

**Foreign Related Literature**

*Peer Tutoring Effectiveness, Structured Accountability, and Learner Autonomy.* Recent meta-analytic evidence in higher education confirms that formal peer-assisted learning programs — such as supplemental instruction and structured peer tutoring — produce significant improvements in course performance and retention, particularly for academically vulnerable learners (Bengesai, Amusa, & Dhunpath, 2023). Crucially, Bengesai et al. (2023) demonstrate that informal or ad-hoc study groups yield inconsistent results compared with institutionally structured programs where tutor preparation, session expectations, and voluntary learner-initiated participation are explicitly defined. When both tutees and student-tutors experience clear role accountability and mutually visible academic and service benefits while retaining scheduling autonomy, engagement persists beyond one-off exam cramming. This directly explains why a college cannot merely "encourage" at-risk students to seek help informally: the intervention must pair faculty-guided identification with an accessible, learner-driven matching workflow and automatic mutual recognition.

*Gamified Incentives and Verifiable Credentials in Digital Learning Environments.* Contemporary syntheses on educational gamification resolve long-standing debates over extrinsic rewards. In a comprehensive meta-analysis and systematic review, Li, Hew, and Du (2024) found that points, badges, and progress indicators positively enhance students' intrinsic motivation, perceived autonomy, and social relatedness — *provided* that game mechanics are anchored to authentic, verifiable learning tasks rather than superficial "participation theater," which breeds compliance fatigue. Complementing this finding, Ahsan, Akbar, Kam, and Abdulrahman (2023) systematically reviewed digital badges and micro-credentials in higher education, concluding that institutional badges carry lasting value only when backed by rigorous, auditable assessment criteria and tamper-evident institutional records. Together, these findings establish the core ledger rules of LCCB Academix: community points (+50 for tutors, +25 for learners) are never granted for account creation, logins, or unverified claims; they post exclusively after a dual-confirmed session meets the server-enforced duration floor, subject to rolling weekly anti-farming caps, while badges and accreditation records stand on an immutable institutional audit trail.

**Local Related Literature**

*Peer Tutoring in the Philippine Setting.* Recent Philippine empirical research across elementary, secondary, and collegiate levels strongly parallels global findings. At the tertiary level, Aggarao et al. (2023) examined peer-assisted learning activities among undergraduate accounting students at a Philippine university and documented substantial gains in quantitative problem-solving, critical thinking, and study management skills. Similar quasi-experimental studies in Philippine secondary and senior high school classrooms found that structured peer instruction and dedicated peer tutoring sessions produced statistically significant post-test gains ($p < .001$) alongside heightened learner confidence and classroom engagement (Bayona, 2024; Potutan & Macagba, 2025). Likewise, Danga (2022) demonstrated large-effect mathematics improvements among Grade 5 learners in Cagayan following structured peer tutoring, emphasizing that a tutorial program's impact depends critically on how systematically its sessions are engineered and monitored. Across these Philippine studies, a recurring operational theme emerges: peer tutoring reliably improves student outcomes, yet institutional record-keeping around referrals, attendance verification, and tutor service hours frequently remains manual and fragmented.

**Synthesis of Related Foreign and Local Literature**

Both recent international meta-analyses (Ahsan et al., 2023; Bengesai et al., 2023; Li et al., 2024) and local Philippine empirical studies (Aggarao et al., 2023; Bayona, 2024; Danga, 2022; Potutan & Macagba, 2025) converge on a single design principle: peer tutoring is a high-impact intervention, but its sustainability depends on deliberate structural engineering — combining learner autonomy in tutor selection, strict verification of rendered sessions, and transparent, competency-backed incentives. This directly justifies LCCB Academix's integration of a curriculum-aware tutor directory, dual-confirmation attendance verification, anti-farming duration and weekly caps, and an append-only points ledger.

### Review of Related Studies

This section reviews recent studies on higher-education tutoring administration, fraud-resistant QR/OTP attendance systems, and Philippine institutional implementations.

**Foreign Related Studies**

*Peer Tutoring Program Administration in Higher Education.* A meta-analysis of 27 experimental and quasi-experimental higher-education studies by Zhang, Sun, Jiang, Liu, and Huang (2025) confirmed a significant moderate positive effect ($g = 0.480$) of peer tutoring on college students' academic performance, with particularly strong effects in individualized formats and Asian university contexts. Importantly for software architecture, Zhang et al. (2025) isolated key administrative moderators of program success: structured session workflows, explicit tutor qualification and role boundaries, and systematic session reporting. In LCCB Academix, these moderators map directly to database invariants: tutors must pass a server-timed qualification exam and encrypted document review before accreditation, sessions enforce distinct tutor and learner roles with slot-collision locks, and hours/points settle only upon transactional wrap-up.

*Verified Digital Attendance and Anti-Proxy Check-In Systems.* Digital attendance studies confirm that dynamic, short-lived QR codes substantially reduce manual encoding errors and deter proxy attendance compared with paper sign-in sheets (Amin, Lusiana, Hartono, & Wahyu, 2024). Addressing collusion risks such as screenshot sharing and "buddy punching," Nwabuwe, Sanghera, Alade, and Olajide (2023) demonstrated that combining time-bound dynamic codes with venue constraints and client device correlation effectively neutralizes attendance fraud in university settings. LCCB Academix operationalizes these exact defenses by staging single-use, 10-minute OTP/QR tokens requiring independent confirmation from both tutor and learner under database row locks (`SELECT ... FOR UPDATE`), restricting Face-to-Face bookings to whitelisted campus venues, correlating client IP and User-Agent signatures (`sameClientHint`), and enforcing a server-measured minimum duration floor before credits post.

**Local Related Studies**

*Community-Service Peer Tutoring and Tutor Recognition in Philippine Higher Education.* Investigating college student-tutors deployed under a Philippine community-service literacy initiative, Sapid et al. (2024) documented strong pedagogical growth and civic commitment among student-tutors, but highlighted persistent administrative bottlenecks: scheduling conflicts, inconsistent attendance monitoring, and delayed release of service recognition and allowances when records are managed manually. This finding directly validates LCCB Academix's automated settlement engine, where every qualifying wrap-up atomically deducts referral hours, posts community-service points (+50 tutor, +25 learner), unlocks milestone badges, and enables immediate self-service voucher redemption without waiting on manual spreadsheet tallies.

*Web-Based QR Attendance Systems in Philippine Universities.* At Sorsogon State University, Agripa and Astillero (2022) developed and evaluated a web-based Quick Response (QR) attendance and management system, demonstrating that digital scanning drastically shortened verification queues and produced defensible, timestamped institutional records. This supports LCCB Academix's dual-channel attendance architecture: an in-app dual OTP/QR confirmation workflow for online WebRTC and smartphone-equipped campus sessions, paired with a key-authenticated biometric device channel (`/device/import-roster`, `/device/verify`) for physical laboratory venues where students lack personal devices or connectivity.

**Synthesis of Related Foreign and Local Studies**

Contemporary studies demonstrate that structured, monitored, and tangibly recognized tutoring programs consistently outperform informal arrangements (Sapid et al., 2024; Zhang et al., 2025), while time-bound digital tokens and venue/device checks provide defensible proof of physical or virtual presence (Agripa & Astillero, 2022; Amin et al., 2024; Nwabuwe et al., 2023). Because existing literature and systems typically address tutoring pedagogy, QR attendance, or gamified badges in isolation, a clear institutional gap remains for a unified platform governing the complete collegiate remediation and service lifecycle: role onboarding and curriculum profiling → faculty referral → accredited tutor matching → dual-verified attendance → duration-guarded wrap-up → append-only points and voucher redemption → encrypted accreditation and immutable audit logging. Filling this end-to-end gap is the exact contribution of LCCB ACADEMIX.

---

# Chapter 3

## Methodology

The system was developed through iterative sprints (an Agile-style workflow) so that each module — authentication and onboarding, referral management, tutor accreditation, curriculum-backed matching, dual check-in and live classroom, wrap-up settlement, rewards redemption, and institutional analytics — was demonstrated and verified incrementally. This chapter presents the system analysis through its Context Flow Diagram (CFD) and Level 0 Data Flow Diagram (DFD), the project schedule through a Gantt chart, and financial viability through development cost, operating cost, and five-year cost–benefit analysis.

## Context Flow Diagram (CFD)

The Context Flow Diagram below illustrates the highest-level boundary of the Faculty-Guided Peer Tutoring and Incentive Ledger System for La Consolacion College Bacolod. Following standard Yourdon structured notation, it depicts the platform as a single central circular process bubble (`0.0 LCCB Academix`) surrounded by the five primary external entities shown in Figure 1 (plus an optional batch Biometric Check-In Terminal interface for physical laboratory verification):

- **Superadmin (Dean / Department Head):** Approves new-user legitimacy registrations and tutor accreditation applications, resets stranded exams, and oversees referrals and rewards stock; in return, receives the CTE analytics dashboard, append-only audit logs, encrypted application files, and CSV reports.
- **Faculty / Academic Adviser:** Searches students, flags at-risk learners with encrypted notes, and assigns tutors or updates referral statuses; in return, receives real-time referral tracking boards, remaining mandatory hours, review alerts, and CSV exports.
- **Learner (Tutee / Tutor Applicant):** Completes academic curriculum profiling, searches accredited tutors, books Online or Face-to-Face sessions, confirms 10-minute OTP/QR check-ins, participates in live classrooms, submits 1–5 ratings, applies for tutor accreditation, and redeems points; in return, receives matched tutors, referral progress, +25 attendance credits, wallet balances, and claim vouchers.
- **Accredited Tutor (Verified Student-Tutor):** Sets availability, accepts or counter-proposes bookings, stages OTP/QR check-in tokens, hosts live classroom sessions, assigns practice tasks, records wrap-up notes, and redeems earned points; in return, receives session requests, verified service records, +50 session credits, milestone badges, and claim vouchers.
- **General Public (Landing Page Visitor):** Accesses the unauthenticated landing page and receives live community ledger totals, verified tutor honor rolls, subject statistics, and rewards previews. *(In laboratory deployments without personal devices, an auxiliary Biometric Device also posts roster imports and fingerprint verifications over HTTPS via `X-Device-Key`.)*

![Figure 1. Context Flow Diagram (CFD) of the LCCB Academix Peer Tutoring and Incentive Ledger System](figures/figure1_cfd.png)

**Figure 1. Context Flow Diagram (CFD) of the LCCB Academix Peer Tutoring and Incentive Ledger System**

## Data Flow Diagram (Level 0 DFD)

The Level 0 Data Flow Diagram decomposes `0.0 LCCB Academix` into its **eight (8) numbered processes (`1.0` through `8.0`)** and **eight (8) data stores (`DS1` through `DS8`)**, matching Figure 2 one-to-one:

- **DS1: `users` (`users`, `user_avatars`, `student_academic_profiles`):** Stores institutional credentials, roles, onboarding approval status, DepEd/CHED academic profiles, TOTP secrets, and `token_version` counters.
- **DS2: `referrals` (`referrals`, `referral_documents`):** Stores faculty-initiated remedial referrals, urgency levels, mandatory and remaining hours, lifecycle statuses, and AES-256-GCM encrypted notes and attachments.
- **DS3: `sessions & check_ins` (`sessions`, `session_requests`, `session_check_ins`, `session_messages`, `campus_venues`):** Stores scheduled Online and Face-to-Face bookings, venue locks, 10-minute OTP/QR tokens, dual check-in rows, and session chat logs.
- **DS4: `points_ledger & badges` (`points_ledger`, `badges`, `user_badges`):** Stores the trigger-locked append-only ledger of all point credits (+50 tutor, +25 learner) and redemption debits alongside unlocked milestone badges.
- **DS5: `rewards & redemptions` (`rewards`, `redemptions`):** Stores the official campus rewards catalog, row-locked stock quantities, and issued claim vouchers (`LCCB-XXXXXXXX`).
- **DS6: `tutor_applications` (`tutor_applications`, `application_subjects`, `application_documents`, `exam_questions`):** Stores accreditation applications, AES-256-GCM encrypted documents in private Cloudflare R2 storage, and server-graded 30-minute exam attempts.
- **DS7: `subjects & availability` (`subjects`, `user_subjects`, `curriculum_entries`):** Stores collegiate and DepEd curriculum catalogs, accredited tutor subject mappings, and availability windows.
- **DS8: `audit_log` (`audit_log`):** Stores the trigger-locked append-only security and administrative audit trail.

### Process Descriptions

- **Process 1.0 — Login & Authentication:** Verifies institutional Google OAuth tokens (`@lccbonline.edu.ph` / `@lccbacolod.edu.ph`) and bcrypt credentials against DS1, routes first-time accounts through role onboarding and Superadmin legitimacy approval, enforces TOTP 2FA and Step-Up challenges, and issues role-scoped `HttpOnly; SameSite=Strict` JWT sessions validated against `token_version`.
- **Process 2.0 — Referral Management:** Operated by Faculty and Superadmin to create, assign, monitor, or reject remedial referrals in DS2 (`flagged → assigned → in-progress → resolved / rejected`) with AES-256-GCM encrypted notes and formula-safe CSV exports.
- **Process 3.0 — Tutor Accreditation:** Accepts learner applications and magic-byte validated academic documents (encrypted via AES-256-GCM in Cloudflare R2) into DS6, administers and grades the 30-minute server-timed qualification exam, and records Step-Up protected Superadmin approvals (`is_verified = true`, `certified_by_id`) into DS1 and DS7.
- **Process 4.0 — Matching & Booking:** Resolves learner subjects and tutor availability from DS7, enforces whitelisted campus venue (`campus_venues`) and time-slot overlap locks (`rangesOverlap`, `uq_sessions_active_slot`), and writes accepted Online or Face-to-Face sessions into DS3.
- **Process 5.0 — OTP Check-In & Classroom:** Stages 10-minute single-use OTP/QR tokens, records dual tutor-and-learner confirmations ($confirmations \ge 2$) or biometric device verifications into DS3 under `FOR UPDATE` locks with `sameClientHint` anti-proxy checks, and provisions HMAC-SHA256 Jitsi WebRTC classrooms with live WebSocket chat, Socratic AI hints, and client-side PDF notes.
- **Process 6.0 — Wrap-Up & Points Ledger:** Executes an atomic settlement transaction upon session completion: verifies the 5-minute server duration floor (`MIN_SESSION_POINTS_SECONDS = 300`, flagging `needs_faculty_review` if premature), saves tutor notes and 1–5 ratings in DS3, deducts mandatory hours in DS2 (auto-resolving at zero), enforces 500/250 rolling weekly caps, and appends credits and milestone badges to DS4.
- **Process 7.0 — Rewards Redemption:** Processes reward redemptions from both learners and accredited tutors under `FOR UPDATE` user and item locks, decrements stock and records `LCCB-XXXXXXXX` vouchers in DS5, and appends debit entries to DS4.
- **Process 8.0 — Analytics, Audit & Public View:** Appends security and governance events into DS8 (`audit_log`) and aggregates live CTE metrics across DS1–DS5 to serve the Superadmin analytics dashboard and the anonymous General Public landing ledger.

```mermaid
flowchart TB
    ADM([Superadmin]) & FAC([Faculty]) & LEA([Learner]) & TUT([Accredited Tutor]) & PUB([General Public])
    P1["1.0 Login & Authentication"]
    P2["2.0 Referral Management"]
    P3["3.0 Tutor Accreditation"]
    P4["4.0 Matching & Booking"]
    P5["5.0 OTP Check-In & Classroom"]
    P6["6.0 Wrap-Up & Points Ledger"]
    P7["7.0 Rewards Redemption"]
    P8["8.0 Analytics, Audit & Public View"]
```

**Figure 2. Full Data Flow Diagram — Level 0 (DFD) of the LCCB Academix Peer Tutoring and Incentive Ledger System**

## Project Gantt Chart

The Gantt chart below presents the project's actual timeline: requirements gathering and system analysis during early summer, followed by eight modular development sprints (authentication and onboarding, referral lifecycle, tutor accreditation, curriculum matching and dual-mode booking, OTP/QR check-in and live classroom, wrap-up settlement and weekly caps, rewards redemption, and analytics with immutable auditing), end-to-end testing and ISO/IEC 25010:2023 evaluation, and final defense closure.

```mermaid
gantt
    title LCCB Academix — Project Timeline
    dateFormat YYYY-MM-DD
```

**Figure 3. Gantt Chart of the LCCB Academix Peer Tutoring and Incentive Ledger System**

## Development Cost

The total development cost amounts to **₱2,900.00**, covering only the fixed and unavoidable expenses of domain registration (₱800.00), web hosting / cloud deployment (₱1,500.00), and physical printing and binding of the research paper (₱600.00). All development labor, system design, database modeling, core coding, testing, and documentation were performed by the researchers at no charge as part of an academic thesis requirement. The application runs on free-tier cloud infrastructure and embedded local PostgreSQL for offline demonstrations, requiring zero commercial software licenses.

**Figure 4. Development Cost of the LCCB Academix Peer Tutoring and Incentive Ledger System**

| Item | Particulars | Cost (₱) |
|---|---|---:|
| 1 | Domain registration (1 year) | 800.00 |
| 2 | Web hosting / cloud deployment | 1,500.00 |
| 3 | Printing & binding of research papers | 600.00 |
| | **Total Development Cost** | **₱2,900.00** |

## Operating Cost

The projected annual operating cost is **₱2,800.00**, accounting for routine upkeep and a maintenance safety margin. This includes a ₱500.00 contingency buffer for physical supplies (voucher slips, evaluation forms) and ₱2,300.00 for deferred annual domain renewal (₱800.00) and web hosting (₱1,500.00). These hosting fees remain non-incurred during initial institutional rollout because the platform operates on free-tier cloud infrastructure (**Render** Node.js web/WebSocket service, **Supabase** managed PostgreSQL with Row Level Security, and **Cloudflare R2** encrypted object storage). Routine maintenance, encrypted database backups (`npm run db:backup`), rewards inventory updates, and staff orientation are administered by the researchers at zero cost.

**Figure 5. Operating Cost of the LCCB Academix Peer Tutoring and Incentive Ledger System**

| Item | Particulars | Annual Cost (₱) |
|---|---|---:|
| 1 | Contingency buffer (repairs, supplies, voucher forms) | 500.00 |
| 2 | Deferred domain renewal | 800.00 |
| 3 | Deferred shared web hosting | 1,500.00 |
| 4 | System maintenance, backups, staff training (researchers) | 0.00 |
| | **Total Annual Operating Cost** | **₱2,800.00** |

## Cost-Benefit Analysis

The cost–benefit analysis compares the system's total cash outlay against the tangible annual savings it generates for the college once manual record-keeping is retired.

**Tangible Annual Benefits.** The system eliminates four major recurring expenses of the manual process. First, manual encoding of referrals, service-hour certificates, and redemptions by staff or faculty consumes approximately four (4) hours per week, valued at ₱250.00 per hour, for an annual saving of **₱40,000.00**. Second, printed forms, certificates, and approval sheets previously used for referrals and tutorial logs average around 400 pages per term, or **₱8,000.00** per year in paper, ink, and printing. Third, verified digital check-in and the append-only ledger eliminate disputed and duplicated service-hour claims that typically consume 20 staff hours per year to reconcile, valued at **₱5,000.00**. Fourth, automated rewards stock control removes manual catalog reconciliation during redemption periods, worth roughly **₱3,000.00** per year. The total tangible annual benefit is therefore **₱56,000.00**, exclusive of intangible benefits — cryptographic auditability, faster dean decisions, sustained student motivation through transparent recognition, and data-driven tutor deployment.

**Figure 6. Cost–Benefit Analysis Summary (5-Year Horizon, in Philippine Pesos)**

| Year | Recurring Cash Cost (₱) | Total Cost Prev. Cum. (₱)* | Benefit (₱) | Net Cumulative (₱) |
|---|---:|---:|---:|---:|
| 0 (build) | 2,900.00 (one-time) | 2,900.00 | 0 | −2,900.00 |
| 1 | 2,800.00 | 5,700.00 | 56,000.00 | **+50,300.00** |
| 2 | 2,800.00 | 8,500.00 | 56,000.00 | +102,800.00 |
| 3 | 2,800.00 | 11,300.00 | 56,000.00 | +155,300.00 |
| 4 | 2,800.00 | 14,100.00 | 56,000.00 | +207,800.00 |
| 5 | 2,800.00 | 16,900.00 | 56,000.00 | **+263,100.00** |

\* *Cumulative total cost = development cost + cumulative operating cost.*

**Payback period:** The ₱5,700.00 first-year total cash outlay is fully recovered by the ₱56,000.00 annual tangible savings within approximately the first two (2) months of operation, after which the system yields a net annual benefit of roughly ₱53,200.00 to the college.

**Return on Investment (5-year):** (₱263,100.00 ÷ ₱16,900.00) × 100 ≈ **1,556.80%** (≈ **1,557%**), driven primarily by researcher-contributed engineering labor and near-zero recurring cloud overhead relative to the administrative hours displaced.

---

## Webliographies

Aggarao, B. G., Cenal, X. M. U., de Austria, D. B. B., Reminajes, N. J. P., Tacas, M. U. M., Tindowen, D. S., & Catacutan, K. (2023). Effects of peer-assisted learning activities on the academic skills of accounting students. *The Research Probe*, *3*(1), 39–51. https://iiari.org/volume-3-issue-1-june-2023/

Agripa, D. J. B., & Astillero, S. (2022). Development of employee attendance and management system using Quick Response (QR) code in Sorsogon State University, Castilla Campus, Philippines. *European Journal of Education Studies*, *9*(11), 229–243. https://doi.org/10.46827/ejes.v9i11.4545

Ahsan, K., Akbar, S., Kam, B. H., & Abdulrahman, M. D.-A. (2023). Implementation of micro-credentials in higher education: A systematic literature review. *Education and Information Technologies*, *28*(10), 13505–13540. https://doi.org/10.1007/s10639-023-11739-z

Amin, I., Lusiana, V., Hartono, B., & Wahyu, D. (2024). QR code-based attendance system for contact tracking post-pandemic. *CogITo Smart Journal*, *10*(1), 436–450. https://doi.org/10.31154/cogito.v10i1.490.436-450

Bayona, D. G. (2024). Peer instruction as a transformative approach for enhanced academic performance in General Physics 1. *Journal of Interdisciplinary Perspectives*, *2*(11), 343–352. https://doi.org/10.69569/jip.2024.0447

Bengesai, A. V., Amusa, L. B., & Dhunpath, R. (2023). A meta-analysis on the effect of formal peer learning approaches on course performance in higher education. *Cogent Education*, *10*(1), Article 2203990. https://doi.org/10.1080/2331186X.2023.2203990

Danga, M. O. (2022). Peer tutoring: Its effects on academic performance of 5th grade students in mathematics at Sanchez Mira Central Elementary School. *AIDE Interdisciplinary Research Journal*, *2*(1). https://doi.org/10.56648/aide-irj.v2i1.17

International Organization for Standardization. (2023). *ISO/IEC 25010:2023 — Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model*. https://www.iso.org/standard/78176.html

Li, L., Hew, K. F., & Du, J. (2024). Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency: A meta-analysis and systematic review. *Educational Technology Research and Development*, *72*(2), 765–796. https://doi.org/10.1007/s11423-023-10337-7

Lodderstedt, T., Bradley, J., Labunets, A., & Fett, D. (2025). *RFC 9700: Best current practice for OAuth 2.0 security*. Internet Engineering Task Force (IETF). https://www.rfc-editor.org/rfc/rfc9700

Nwabuwe, A., Sanghera, B., Alade, T., & Olajide, F. (2023). Fraud mitigation in attendance monitoring systems using dynamic QR code, geofencing and IMEI technologies. *International Journal of Advanced Computer Science and Applications*, *14*(4), 905–914. https://doi.org/10.14569/IJACSA.2023.01404104

Potutan, F. L., Jr., & Macagba, S., III. (2025). Peer tutoring day: Perceptions and its effectiveness on the academic performance of students in learning high school physics. *International Research Journal of Science, Technology, Education, and Management*, *5*(1), 126–136. https://doi.org/10.5281/zenodo.15193230

Sapid, M. J., Guarin, C. A., Tibay, D. S., Solon, A., Abalo, K. R., & Cabanilla, A., Jr. (2024). The lived experiences of “Tara, Basa!” tutors: Challenges and chances. *International Journal of Multidisciplinary Research and Growth Evaluation*, *5*(6), 1020–1027. https://doi.org/10.54660/IJMRGE.2024.5.6.1020-1027

Zhang, C., Sun, N., Jiang, Y., Liu, H., & Huang, Q. (2025). The impact of peer tutoring programs on students' academic performance in higher education: A meta-analysis. *The Asia-Pacific Education Researcher*, *34*, 1495–1506. https://doi.org/10.1007/s40299-024-00960-0
