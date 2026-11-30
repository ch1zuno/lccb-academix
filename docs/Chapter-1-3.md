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

In every academic institution, the learners who fall behind are rarely the ones who cannot be helped — they are usually the ones who are simply not noticed early enough, or noticed but never given a structured way to recover. Peer tutoring remains one of the most cost-effective and consistently validated responses to this problem: decades of research confirm that when students are tutored by fellow students, the tutee gains measurable academic improvement while the tutor deepens and reinforces his or her own mastery of the subject. For a college such as La Consolacion College Bacolod, peer tutoring is not merely an accommodation service; it is a formal obligation under student-welfare programs, and the service hours completed by student-tutors are meant to be recognized with community-service incentives.

However, despite the maturity of the practice, most tutorial programs in local colleges — including La Consolacion College Bacolod — continue to run through traditional, manual means. Faculty members flag at-risk learners through verbal reminders, paper referral slips, or personal chat messages. Students find tutors through word-of-mouth. Session attendance is "confirmed" by the memory and honesty of the participants themselves. The community-service hours of tutors are tallied on scattered spreadsheets or handwritten certificates, and the points a learner or tutor has supposedly earned cannot be verified, audited, or redeemed against any official catalog. This fragmentation creates what is effectively an invisible program: real hours are rendered and real help is given, but no official institutional record ever proves it.

La Consolacion College Bacolod, an Augustinian institution in Bacolod City, exemplifies this operational reality. The college has accredited student-tutors across its departments — Information Technology, Accountancy, Education, Business Administration — and faculty members who actively refer students for remediation, yet the entire cycle from referral to incentive lives on disconnected forms and informal accounts. The absence of a unified digital platform not only exposes the program to disputes, duplicated claims, and audit failure, but also denies the college the one thing a service program needs to justify its budget and scale: reliable data on who is being helped, by whom, and how effectively.

By implementing LCCB ACADEMIX — a faculty-guided peer tutoring and incentive ledger system — the college will not only resolve its immediate record-keeping bottlenecks but also transform peer tutoring from an unrecorded favor into an official, quotable program. Faculty referrals are tracked to resolution; tutor matching is performed through a verifiable directory of accredited, available tutors per subject; session attendance is double-confirmed through one-time identification tokens or through a fingerprint-capable check-in device; and every completed session closes with a tutor's note, a learner rating, an automatic hour deduction from the referral, and an automatic posting of community points to a permanent, append-only ledger that learners can redeem against an official campus rewards catalog. The college gains a single dashboard of live analytics — active tutors, monthly session volume, points issued, and referral recovery rate — that turns the tutoring program into a defensible, data-driven institutional service.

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

To design, develop, and evaluate a centralized, auditable, Faculty-Guided Peer Tutoring and Incentive Ledger System for La Consolacion College Bacolod that integrates referral tracking, tutor matching, verified session attendance, automatic service-hour and community-points accounting, reward redemption, and tutor accreditation into a single digital platform.

### Specific Objectives

To assess the current status of peer tutoring operations at La Consolacion College Bacolod regarding referral handling, session attendance, and service-hour and reward recording.

To identify manual operational challenges and develop a web-based system featuring a faculty referral board, an accredited tutor matching wizard, a double-confirmed OTP and device-fingerprint check-in, an atomic session wrap-up that posts points and badges, and a superadmin approval board with live analytics — all governed by an append-only points ledger.

To evaluate the level of acceptability of the developed system among learners, tutors, faculty, and administrators based on ISO 25010 quality standards in terms of Functional Suitability, Performance Efficiency, Usability, and Security.

---

## Significance of the Study

The development of the Faculty-Guided Peer Tutoring and Incentive Ledger System is expected to provide significant improvements to the tutoring program of La Consolacion College Bacolod. Specifically, the following groups will benefit from this study:

**Faculty / Academic Advisers**

Teachers no longer have to chase paper referral slips or wonder whether a referred student is actually attending sessions. The referral board gives them a live status for every flagged learner — flagged, assigned, in-progress, resolved — together with the remaining mandatory hours, the assigned tutor, and each referral's hour-progress bar. Early intervention becomes measurable: a professor can see at a glance which referrals are recovering and which have stalled.

**Students (Learners)**

The system gives learners a transparent path from being "flagged" to being "resolved." Instead of waiting for a faculty member to personally arrange a tutorial, the learner can search an official directory of accredited tutors by subject and availability, book a session, confirm attendance with a one-time code, and watch attendance credits post directly to a personal ledger. The clouds of uncertainty over "did my hours count?" are eliminated.

**Accredited Student-Tutors**

Tutors earn verifiable community service points (+50 per completed session), achievement badges, and a permanent service record that survives beyond the semester. Their accreditation status is official and searchable, and their accumulated points can be redeemed from an official campus rewards catalog with automatically issued vouchers — ending the informal IOU-style recognition that previously depended on incomplete handwritten records.

**College Administration (Superadmin / Dean)**

The administrator gains a single "bird's-eye view" of the entire tutoring program through a dashboard of CTE-powered analytics: active accredited tutors, monthly session volume, points issued, referral recovery rates, per-department breakdowns, and six-week trends. Every tutor approval records the dean's certification, and every point issuance and redemption sits on an append-only ledger, giving the college a trustworthy audit trail it has never had.

**Future Researchers**

This research provides IT students who want to develop institutional record systems with a complete, reproducible technical reference — a web architecture (React + Express + PostgreSQL) that unites role-based access control, one-time-token attendance verification, atomic ledger transactions, and server-graded examinations. Future researchers examining blockchain-style append-only incentive ledgers or biometric event sourcing can use this study as a baseline.

---

## Scope and Limitations of the Study

This section establishes the specific boundaries of the research by defining the exact features, target users, and deployment environment of the proposed system. It clearly outlines the operational capabilities included in the project, as well as the technical constraints and omitted functionalities necessary to ensure a realistic development timeline.

### Scope
The study focuses on the development and implementation of a web-based peer tutoring and incentive ledger system tailored specifically for the operations of La Consolacion College Bacolod. The system's primary capabilities are bound by the following features:

1. **Referral Management:** A faculty-and-superadmin module for flagging at-risk learners. Each referral records the learner, subject, urgency, topic, and required number of hours, and is tracked through a strict lifecycle (**flagged → assigned → in-progress → resolved / rejected**), with a provision that the referral auto-resolves when its remaining hours reach zero. Sensitive remediation notes are encrypted end-to-end at rest (`enc:v1:<base64>`) using AES-256-GCM. Faculty may reject unneeded referrals, superadmins may remove rejected entries, and referral records can be exported into formula-safe CSV reports.
2. **Tutor Matching and Dual-Mode Booking:** A public tutor directory filterable by subject accreditation, availability, and session mode (Online vs. Face-to-Face), and a learner matching wizard that produces session requests carrying topic, preferred date, time, and mode. For Face-to-Face sessions, bookings are strictly bound to an approved campus venue whitelist (`campus_venues` table) with real-time time-slot collision avoidance (`rangesOverlap`). Only tutors accredited for the requested subject may accept, and double-booking is strictly prevented by a server-level unique constraint (`uq_sessions_active_slot`).
3. **Dual Session Execution (Online Live Classroom & Offline Campus Venues):**
   - **Online Mode:** An integrated WebRTC Live Classroom powered by Jitsi Meet utilizing deterministic, unguessable room derivation via HMAC-SHA256 (`tutoring-<32hex>`), Centrifugo real-time WebSocket signaling for chat, whiteboard sync, and client-side vector PDF notes compilation (zero server-side plaintext storage).
   - **Face-to-Face Mode:** Physical meetings conducted at approved campus venues (e.g. Library Discussion Rooms, Learning Resource Center) preventing unmonitored off-campus meetings.
4. **Dual Cryptographic Check-In & Anti-Ghost Verification:** A two-party attendance verification module. The tutor stages a one-time identification token (both high-entropy QR code and 6-digit random OTP) with a ten-minute validity. Both participants must independently confirm the token from separate authenticated devices before the session officially starts. The system enforces a dual-confirmation threshold (confirmations >= 2) under row-level database locks (`SELECT ... FOR UPDATE`), and correlates client IP addresses and User-Agent fingerprints across check-ins (`sameClientHint`) to log warnings against proxy attendance. A secondary physical channel allows a fingerprint-capable device to import a session roster (`/device/import-roster`) and verify participants (`/device/verify`) through a secured device key (`X-Device-Key`).
5. **Session Wrap-Up, Duration Floor & Anti-Farming Ledger:** A single atomic transaction closing the session by recording tutor notes, learner 1–5 ratings, and debiting hours from the referral. To prevent point farming, the system measures duration strictly on the server: sessions ended below the minimum duration threshold (`minSessionPointsSeconds`, 15 minutes) or lacking verified presence overlap award zero points, zero referral hours, and are automatically flagged with `needs_faculty_review = true`. Completed valid sessions enforce rolling weekly caps (500 points for tutors, 250 points for learners), credit the points ledger (+50 tutor, +25 learner), and award milestone badges.
6. **Rewards Catalog and Redemption:** An official campus catalog of rewards priced in community points, with server-side stock control (row-locked `FOR UPDATE` decrements), a ledger debit against validated user balances, and an automatically generated voucher (`LCCB-XXXXXXXX`) on successful redemption.
7. **Tutor Accreditation & Encrypted Document Ingestion:** A learner-initiated application (target subjects, academic achievement notes, and supporting achievement documents). Uploaded school records (transcripts, Certificates of Registration, and grade slips up to 5 files, 4 MB each) are secured using **AES-256-GCM authenticated encryption at rest** packed as `[12-byte IV][16-byte Tag][Ciphertext]` with SHA-256 integrity checksums (`sha256_hash`), stored in private Cloudflare R2 buckets with zero public URLs and private anti-cache streaming. Applicants undergo a one-shot, 30-minute server-timed qualification examination (answers are never exposed to the client). Superadmins review applications on a dedicated approval board where approval is strictly blocked until the exam is passed and at least one encrypted document is attached.
8. **Superadmin Governance & Step-Up 2FA:** Superadmin access is protected by RFC 6238 TOTP Two-Factor Authentication (Google Authenticator / Authy) with AES-encrypted secrets and single-use recovery codes. Destructive administrative actions (tutor suspension, session revocation, referral deletion, CSV exports) require **Step-Up Authentication (`requireStepUp`)** with a 10-minute token. Superadmins are subject to a 2-hour hard session cap and a **30-minute idle inactivity timeout** (`SUPERADMIN_IDLE_TIMEOUT_MS`). One-click tutor suspension atomically revokes accreditation, disables booking availability, and increments `token_version` to terminate all active sessions globally.
9. **Session Security & Audit Logging:** An append-only `audit_log` protected by database triggers that records administrative approvals, exam attempts, redemptions, cancellations, supervisor room entries, and authentication events with actor IDs, IP addresses, and JSON payloads. Authentication utilizes institutional Google OAuth restricted to `@lccbonline.edu.ph` and `@lccbacolod.edu.ph` domains, alongside JSON Web Tokens (JWT) stored in HttpOnly, SameSite=Strict cookies with database `token_version` tracking for immediate multi-device session revocation.
10. **Institutional Analytics and Public View:** A superadmin dashboard of aggregated CTE-powered KPIs, six-week trends, and department-level statistics; and an anonymous public landing page showing live community ledger totals (verified tutors, hours delivered, points issued, active subjects, and honor roll).
11. **Data Privacy and Retention Compliance:** Automated data subject export (`npm run db:export`) and retention purge routines (`npm run db:purge`) compliant with the Philippine Data Privacy Act of 2012 (RA 10173).

### Limitations of the Study
To ensure the project remains focused and achievable, the proposed system is subject to the following limitations:

1. **Notification Delivery:** Notifications are delivered in-app only. The system does not integrate SMS or external e-mail gateways, so urgent alerts (a referral flag, a check-in window opening) rely on in-app polling or existing institutional communication channels.
2. **Payment Processing:** The system calculates point debits and issues claim vouchers, but the physical release of merchandise or privileges is handled manually by the campus office. It does not process cash or e-wallet transactions (GCash/Maya).
3. **Real-Time Biometric Sync:** The system does not pull live fingerprint streams over the cloud. The physical device operates in batch mode, importing session rosters and posting verification records over HTTPS with an API authentication key, keeping the web application independent of specific biometric hardware vendors.
4. **Native Mobile Application:** The system is built as a responsive Progressive Web Application (PWA) accessed through standard web browsers. Offline session check-in requires an active network connection to the school's server.
5. **Academic Records Integration:** The system's analytics are limited to the data it captures. It does not directly interface with the registrar's live database or the campus Learning Management System (LMS); referral urgency and academic evaluation remain under faculty discretion.

---

## Definition of Terms

For the purpose of clarity and better understanding of this study, the following terms are defined conceptually and operationally:

- **Accreditation:**  
  *Conceptual:* The formal process by which an institution certifies that an individual possesses the competence to perform a specific service or role.  
  *Operational:* The workflow in the system where a learner submits an application with AES-256-GCM encrypted supporting documents (up to 5 files, 4 MB each), completes a 30-minute server-graded qualification exam, and receives superadmin approval, which flags the account as an officially verified tutor (`is_verified = true`, `certified_by_id`).

- **AES-256-GCM (Authenticated Encryption):**  
  *Conceptual:* A high-security symmetric key cipher that simultaneously provides data confidentiality and cryptographic authenticity verification.  
  *Operational:* The encryption standard implemented in `record-crypto.js` to secure sensitive student school documents (transcripts, COR, grade slips) and faculty referral notes at rest in packed binary format `[12-byte IV][16-byte Tag][Ciphertext]` with SHA-256 integrity verification, rejecting tampered files immediately.

- **Attendance Credit:**  
  *Conceptual:* An official recognition of a person's verified presence at a scheduled activity.  
  *Operational:* The +25 community points automatically posted to a learner's ledger when a checked-in session meeting the duration floor is wrapped up.

- **Audit Log / Audit Trail:**  
  *Conceptual:* A secure, chronological record of system activities that enables the reconstruction and examination of events.  
  *Operational:* The database-trigger protected, append-only `audit_log` table recording actor IDs, IP addresses, action types, entity references, and JSON detail payloads for all critical transactions (logins, password rotations, approvals, redemptions, exam attempts, cancellations).

- **Badge:**  
  *Conceptual:* A visual emblem awarded to recognize the completion of a notable accomplishment.  
  *Operational:* The achievement markers (e.g., "First Session", "Rising Star") the system automatically grants upon completing specified milestones during session wrap-up transactions.

- **Campus Venues:**  
  *Conceptual:* Designated, authorized physical premises recognized by the institution for academic activities.  
  *Operational:* The whitelist of active physical spaces registered in the `campus_venues` table (e.g., Library Discussion Rooms, Learning Resource Center) with real-time time collision prevention (`rangesOverlap`) to which Face-to-Face tutoring sessions are strictly bound.

- **Check-In (Dual Verification):**  
  *Conceptual:* The act of registering one's presence at a scheduled event or session.  
  *Operational:* The two-party verification step where both tutor and learner independently confirm the same 10-minute token (QR code or 6-digit OTP) from separate authenticated devices, requiring two confirmations (confirmations >= 2) under row locks (`SELECT ... FOR UPDATE`) before the session status becomes `in-progress`.

- **Community Points:**  
  *Conceptual:* A unit-based incentive currency earned through verified service or participation and redeemable for benefits.  
  *Operational:* The ledger entries (+50 to tutors, +25 to learners) issued only upon completion of a double-confirmed session meeting the duration floor, subject to rolling weekly anti-farming caps (500 pts for tutors, 250 pts for learners), permanently recorded in an append-only ledger and redeemable from the campus rewards catalog.

- **Dual Session Modes (Online & Face-to-Face):**  
  *Conceptual:* Alternative delivery modalities enabling both remote and in-person academic support.  
  *Operational:* The system infrastructure supporting Online sessions via an integrated WebRTC Live Classroom (Jitsi video with HMAC-SHA256 derived room names) and Face-to-Face sessions via approved campus venue reservations with time-slot conflict detection.

- **Duration Floor & Faculty Oversight:**  
  *Conceptual:* A programmatic threshold of active engagement required to validate participation credit.  
  *Operational:* The server-measured duration requirement (`minSessionPointsSeconds`, 15 minutes) below which a session awards zero points, zero referral hours, and flags `needs_faculty_review = true` on the faculty dashboard.

- **JWT (JSON Web Token):**  
  *Conceptual:* An open-standard, digitally signed token used to securely verify a user's identity between software systems.  
  *Operational:* The digitally signed authentication token transmitted via HttpOnly, SameSite=Strict cookies, validated against a database `token_version` column to enable immediate global session revocation upon password rotation, account logout, or tutor suspension.

- **Ledger (Points Ledger):**  
  *Conceptual:* A permanent, append-only record of every value-generating or value-consuming transaction in a system.  
  *Operational:* The system's authoritative `points_ledger` table, protected by PostgreSQL database triggers that strictly prohibit UPDATE and DELETE operations, serving as the official financial audit trail of student incentives.

- **Learner / Tutee:**  
  *Conceptual:* A student who has been identified as needing remediation in a specific subject area.  
  *Operational:* The user role that receives faculty referrals, searches accredited tutors, books sessions, confirms check-ins, and redeems points toward campus rewards.

- **OTP (One-Time Password) Token:**  
  *Conceptual:* A temporary, single-use password used to verify identity for a single event within a limited time window.  
  *Operational:* The six-digit code pair or high-entropy QR code staged by the tutor with a ten-minute validity, which both participants must confirm once each before the session starts; reuse and expired tokens are rejected.

- **Referral:**  
  *Conceptual:* A formal recommendation directing a person toward a specific support service.  
  *Operational:* The faculty-initiated record carrying a learner, subject, urgency, topic, and required hours, with encrypted remediation notes, tracked through the lifecycle statuses `flagged`, `assigned`, `in-progress`, `resolved`, and `rejected`.

- **Rewards Catalog:**  
  *Conceptual:* An official list of items or privileges available to participants in exchange for their accumulated reward currency.  
  *Operational:* The college's official list of campus perks (library passes, photocopy vouchers, printing credits) priced in community points, featuring row-locked `FOR UPDATE` stock decrementing and unique voucher issuance per successful redemption.

- **Session:**  
  *Conceptual:* A scheduled, bounded meeting between a service provider and a recipient for a specific purpose.  
  *Operational:* The booked tutoring hour between an accredited tutor and a learner, carrying a topic, subject, date, time, venue/online room, numeric duration, and a status progressing from `upcoming` through `in-progress` to `completed`.

- **Step-Up Authentication (2FA):**  
  *Conceptual:* An elevated security check requiring re-authentication before executing sensitive or destructive operations.  
  *Operational:* The RFC 6238 TOTP / password verification challenge required by superadmins (`requireStepUp`) yielding a 10-minute token (`x-step-up-token`) before performing tutor suspensions, session revocations, referral deletions, or data exports.

- **Superadmin:**  
  *Conceptual:* The highest-level administrator of a system, with unrestricted access to all modules and data.  
  *Operational:* The dean-level role that manages tutor accreditation approvals, rewards stock, referral oversight, audit logs, and institutional analytics, secured by a 2-hour hard session cap, a 30-minute idle inactivity timeout, and TOTP 2FA.

- **Token Versioning:**  
  *Conceptual:* A stateful invalidation mechanism used to revoke cryptographically signed stateless tokens.  
  *Operational:* The integer counter `token_version` stored in the `users` table, which is incremented upon password changes, global logout requests, or tutor suspensions to immediately invalidate all pre-existing JWTs across all devices.

- **Voucher:**  
  *Conceptual:* A document or alphanumeric code that entitles its holder to claim a specific good or privilege.  
  *Operational:* The automatically generated, cryptographically random claim code (e.g., "LCCB-A6CC65C0") issued to a learner's account upon a successful points redemption transaction.

- **Wrap-Up:**  
  *Conceptual:* The formal closing stage of an activity in which results are evaluated and recorded.  
  *Operational:* The single atomic database transaction that ends a session, saves AES-256-GCM encrypted tutor notes and learner rating, validates the 15-minute duration floor, debits hours from the referral, auto-resolves exhausted referrals, and posts points and badges to the ledger.

---

# Chapter 2

## Review of Related Literature and Studies

This chapter presents a concise review of academic literature and existing systems that establish the foundation for the Faculty-Guided Peer Tutoring and Incentive Ledger System for La Consolacion College Bacolod. The gathered materials highlight gaps in mentoring program record-keeping and the necessity of verified attendance and incentive accounting in educational service programs.

### Review of Related Literature

This section evaluates key concepts and evidence regarding peer tutoring as an academic intervention and the incentive/recognition structures that sustain it.

**Foreign Related Literature**

*Peer Tutoring Effectiveness and Reward Structure.* Recent meta-analytic evidence confirms that peer-assisted learning reliably raises achievement: a 2025 synthesis of 24 studies across STEM disciplines found a large, significant effect of peer tutoring on academic achievement (effect size = 1.23, 95% CI [0.75, 1.70]) (Hidayat & Saad, 2025). An effect of that magnitude, however, materializes only through sessions that are actually matched, delivered, and recorded — which is why an institution cannot simply "encourage" struggling students to find help: the program must be structured so that progress is visible, benefits flow automatically, and matching remains learner-initiated where possible.

*Gamified Incentives in Digital Learning Environments.* A meta-analysis of 35 gamified-versus-ungamified classroom interventions involving 2,500 students found a significant but small gain in intrinsic motivation (Hedges' g = 0.257), stronger gains in perceived autonomy (g = 0.638) and relatedness (g = 1.776), and only a marginal effect on perceived competence (g = 0.277); crucially, reward contingency was the strongest moderator, with the largest effects when rewards were explicitly tied to performance such as each unit solved (Li, Hew & Du, 2024). The companion systematic review of 31 studies likewise found the main obstacles to be students' lack of perceived competence and autonomy — including discomfort among the lowest-ranked participants on public leaderboards. Together these findings establish the design rule adopted by the present system: points are never issued for accounts or activity; they post only after a double-verified session has closed, and badges serve as legible milestones on an audited service record.

**Local Related Literature**

*Peer Tutoring in the Philippine Setting.* Local experimental evidence strongly parallels the foreign findings. In a pretest-posttest study of sixty Grade 9 students at a Philippine public high school, structured peer tutoring produced a significant gain in reading comprehension from pretest to posttest (Gubalani, Basco, Bulig & Bacatan, 2023). In another study, Grade 5 pupils in Sanchez Mira, Cagayan experienced significant, large-effect improvement in mathematics after structured peer tutoring — leading the author to stress that a tutoring program's effect depends critically on how well its structure is engineered (Danga, 2022). Both works share a common undertone for the present study: in the Philippine context, the tutoring itself works, but it is the *record-keeping around it* that usually collapses — referrals circulate informally, sessions are attended without verification, and service hours are stacked on paper.

**Synthesis of Related Foreign and Local Literature**

The reviewed literature establishes that structured peer tutoring is a validated high-impact intervention and that incentives sustain it only when they are tied to verified performance rather than bare participation. Both global meta-analytic evidence and local Philippine experimental studies converge on the same principle: the tutoring works, but only when its structure — matching, verification, and recognition — is engineered deliberately rather than administered by memory. This justifies the present system's design of an institution-backed directory, an automatic double-confirmation check-in, and an append-only incentive ledger.

### Review of Related Studies

This section presents existing research on implemented systems for tutoring program administration, verified attendance systems, and incentive ledgers.

**Foreign Related Studies**

*Peer Tutoring Program Administration in Higher Education.* A recent comprehensive meta-analysis focused specifically on peer tutoring in higher education confirmed significant positive effects on tutees' academic performance and, importantly for system builders, isolated the conditions under which programs succeed: structured sessions, explicit role expectations, and clear reporting (Zhang, Sun, Jiang et al., 2025). These moderators map directly to software features: a session cannot exist without both parties' roles being fixed at creation, and cannot be "counted" without a completed wrap-up record.

*Verified Digital Attendance Systems.* QR code-based attendance implementations have demonstrated that short-lived, digitally verified codes substantially reduce manual record errors and eliminate proxy attendance compared with pen-and-paper logs (Amin, Lusiana, Hartono & Wahyu, 2024). At the same time, these studies identify the key security risk of digital check-in — token replay and reuse — which the present system neutralizes by issuing strictly one-shot identification tokens with a ten-minute validity and rejecting any reuse with an immediate server-side rejection.

**Local Related Studies**

*Peer Tutorial Programs and Student Recognition.* A qualitative study of a university-based peer tutoring program in the Philippines — fifteen student tutors at a state university in Southern Cebu — documented through thematic analysis the program's benefits to the tutors themselves: academic transformation, professional growth, resilience and confidence in teaching, and a heightened sense of social responsibility (Alburo, 2025). Because these benefits accrue only to tutors who actually complete their service, the present system insists that recognition be mechanical rather than occasional: each completed wrap-up posts credits and badges regardless of whether anyone remembers to do so manually.

*Web-Based Biometric and QR Attendance Systems in Philippine Institutions.* A system developed for a state university in Sorsogon demonstrated that QR-based recording dramatically reduced manual verification time and produced defensible, timestamped attendance records in an institutional setting (Agripa & Astillero, 2022). This supports the present system's dual-channel design: a fully digital check-in (dual OTP confirmations) for online or device-capable sessions, and a device-fingerprint channel (`/device/import-roster`, `/device/verify` secured by a device key) for physically held laboratory sessions where participants lack reliable personal devices.

**Synthesis of Related Foreign and Local Studies**

Existing studies consistently demonstrate that structured, verified, and recognized tutoring programs outperform informal ones, and that digital verification of attendance is the single most defensible way to anchor claims about service rendered. While foreign and local research frequently addresses each component in isolation — either tutoring outcomes or attendance devices or gamified incentives — a gap remains for a unified platform tailored to the complete cycle of a college peer tutoring program: referral → matching → verified attendance → wrap-up → automatic points → redemption → accreditation, all under one append-only ledger. This is the specific gap that the LCCB ACADEMIX system fills.

---

# Chapter 3

## Methodology

The system was developed through iterative sprints (an Agile-style workflow) so that each module — referral, matching, check-in, wrap-up, rewards, accreditation — was demonstrated to stakeholders before the next was built. The methodology chapter presents the system analysis through its Context Flow Diagram (CFD) and Data Flow Diagram (DFD Level 0), the project timeline through a Gantt chart, and the project's financial viability through its development cost, operating cost, and cost–benefit analysis.

## Context Free Diagram (CFD)

The Context Flow Diagram presented below illustrates the highest-level overview of the Faculty-Guided Peer Tutoring and Incentive Ledger System developed for La Consolacion College Bacolod. It depicts the system as a single central process — represented by a cylinder labeled "LCCB ACADEMIX" — surrounded by all external entities that interact with it. The CFD does not show internal processes or data stores; instead, it focuses on identifying the key actors in the system and the nature of the data that flows between them and the system as a whole. Six external entities are identified in the diagram.

The **Superadmin**, who represents the dean or department head, formally approves tutor accreditation and oversees the referral pipeline, and in return receives the full institutional dashboard with its analytics and the append-only ledger record. The **Faculty / Academic Adviser** submits referrals for at-risk learners and assigns or monitors them, and in return receives live referral statuses, remaining mandatory hours, and hour-progress overviews for every referral. The **Accredited Student-Tutor** applies for accreditation, answers the qualification exam, accepts session requests, stages check-in tokens, and submits session wrap-ups, and in return receives session details, community-point credits, badges, and a permanent service record. The **Learner (Tutee)** searches accredited tutors, books sessions, confirms check-ins, and redeems points, and in return receives booking confirmations, session records, attendance credits, and redemption vouchers. The **Biometric / Check-In Device** sends imported session rosters and fingerprint verification events to the system and receives the matched session and check-in results in exchange. Finally, the **General Public (Visitor)** sends no credentials at all: the anonymous landing page hands the community's live ledger totals — verified tutors, delivered hours, points issued — to anyone who browses.

![Figure 1. Context Flow Diagram (CFD) of the LCCB Academix Peer Tutoring and Incentive Ledger System](../lccb_academix_cfd.svg)

**Figure 1. Context Flow Diagram (CFD) of the LCCB Academix Peer Tutoring and Incentive Ledger System**

## Data Flow Diagram (Level 0 DFD)

The Data Flow Diagram at Level 0 decomposes the central system into its seven major processes and identifies the underlying data stores, represented using the standard open-ended rectangle notation as DS1 through DS7:

- **DS1: Users & Profiles** (`users`, `user_subjects`, `tutor_availability`): Stores credentials, roles, profile bios, department affiliations, accreditation status, and `token_version` counters.
- **DS2: Referrals** (`referrals`): Stores faculty-initiated remedial referrals, urgency levels, remaining hours, and lifecycle statuses (`flagged`, `assigned`, `in-progress`, `resolved`, `rejected`), with AES-256-GCM encrypted referral notes.
- **DS3: Sessions & Attendance** (`sessions`, `session_check_ins`, `check_in_tokens`, `session_requests`): Stores scheduled bookings, active slot locks, mode configurations (online Live Classroom vs. campus venue), 10-minute check-in tokens, and dual-party confirmation timestamps.
- **DS4: Points Ledger** (`points_ledger`): Stores an append-only, trigger-protected ledger of all credit (+50 tutor, +25 learner) and debit (redemption) point movements, guarded by duration floor checks.
- **DS5: Rewards & Redemptions** (`rewards`, `redemptions`): Stores campus perks catalog, stock quantities, and issued redemption claim vouchers (`LCCB-XXXXXXXX`).
- **DS6: Tutor Applications & Supporting Documents** (`tutor_applications`, `application_subjects`, `application_documents`, `exam_questions`): Stores accreditation applications, AES-256-GCM encrypted document attachments stored in Cloudflare R2 private storage with SHA-256 checksums, and server-side exam scoring records.
- **DS7: Audit Log** (`audit_log`): Stores an append-only, trigger-protected record of high-value administrative and security operations (logins, approvals, redemptions, cancellations, exam resets, step-up verifications).

### Process Descriptions

- **Process 1 (P1) — Login, Authentication, and Session Security:** Handles credential verification against DS1 using bcrypt password hashing alongside institutional Google OAuth domain whitelisting (`@lccbonline.edu.ph` and `@lccbacolod.edu.ph`). Upon successful validation, issues signed JSON Web Tokens (JWT) with role-tiered expiration lifetimes (Superadmin: 2 hours, Tutor: 12 hours, Learner: 48 hours) transmitted via HttpOnly, SameSite=Strict cookies with a 30-minute idle inactivity timeout. Enforces RFC 6238 TOTP two-factor authentication (2FA) with a 10-minute Step-Up re-authentication window for privileged administrative actions. Checks `token_version` on every authenticated request to support instant session revocation upon password change, account suspension, or global logout. Failed login attempts are throttled by an IP-based rate limiter.
- **Process 2 (P2) — Referral Management:** Operated by Faculty and Superadmin to record at-risk learners into DS2. Enforces the referral lifecycle (`flagged → assigned → in-progress → resolved / rejected`) with sensitive pedagogical notes encrypted at rest via AES-256-GCM. Provides filtering, tutor assignment, rejection handling, and formula-safe CSV data export for departmental meetings.
- **Process 3 (P3) — Matching and Session Request:** Allows learners to search accredited, available tutors in DS1. Supports dual session modes: Online Live Classroom and Face-to-Face Campus Venues. Online sessions provision WebRTC video rooms on Jitsi Meet with HMAC-SHA256 derived room names (`tutoring-<32hex>`), Centrifugo WSS signaling, and in-session PDF exports. Offline sessions require selection of approved campus venues (`campus_venues` whitelist) and enforce `rangesOverlap` collision checks alongside server-side unique constraints (`uq_sessions_active_slot`) to prevent double-booking.
- **Process 4 (P4) — Check-In and Verification:** Delivers a dual check-in mechanism supporting both QR code scanning and 6-digit OTP code pairs staged by tutors with 10-minute time-bound validity. Enforces a dual-confirmation threshold (confirmations >= 2) under row-level database locking (`SELECT ... FOR UPDATE`) to prevent race conditions. Runs anti-collusion device fingerprinting (`sameClientHint`) that flags identical IP and User-Agent signatures. Also receives batch roster import and fingerprint verification events from the physical Biometric Device. Transitions session status to `in-progress` once dual confirmation is established.
- **Process 5 (P5) — Wrap-Up and Incentive Ledger:** Executes a single atomic database transaction at session conclusion. Enforces an automated session duration floor (`minSessionPointsSeconds`, 15 minutes minimum); premature terminations award zero points, deduct zero referral hours, and auto-flag `needs_faculty_review = true` for administrative audit. Valid sessions record AES-256-GCM encrypted tutor notes and learner 1–5 ratings, debit session duration from DS2 referral hours (auto-resolving at zero hours remaining), evaluate rolling 7-day weekly caps (500 pts tutor, 250 pts learner), append credits to DS4, and award milestone badges.
- **Process 6 (P6) — Rewards Redemption:** Receives point redemption requests from learners. Evaluates current balances against DS4 using `FOR UPDATE` row-locking, decrements inventory stock in DS5, posts debit ledger rows to DS4, logs an audit entry in DS7, and issues an alphanumeric claim voucher (`LCCB-XXXXXXXX`).
- **Process 7 (P7) — Tutor Accreditation and Examination:** Manages the candidate accreditation workflow. Ingests supporting academic achievement documents (up to 5 files, 4 MB each) validated via MIME and magic-byte signature sniffing, encrypts payloads at rest via AES-256-GCM authenticated encryption with SHA-256 integrity checksums, and stores them in Cloudflare R2 private storage with zero public URLs. Administers a 30-minute server-timed qualification examination where answer keys remain server-side. Provides superadmins with a Step-Up 2FA protected approval board where approval is strictly blocked unless the exam is passed and at least one document is attached, with an option to reset stranded exam attempts.

```mermaid
flowchart TB
    FAC([Faculty / Adviser]) & LEA([Learner / Tutee]) & TUT([Accredited Student-Tutor]) & ADM([Superadmin]) & DEV([Biometric / Check-In Device]) & PUB([General Public / Visitor])

    P1["P1 — Login, Auth & Session Security"]
    P2["P2 — Referral Management"]
    P3["P3 — Matching & Dual-Mode Booking"]
    P4["P4 — Dual Check-In & Verification"]
    P5["P5 — Wrap-Up & Incentive Ledger"]
    P6["P6 — Rewards Redemption"]
    P7["P7 — Accreditation & Examination"]

    D1[("DS1 — Users & Profiles")]
    D2[("DS2 — Referrals (Encrypted Notes)")]
    D3[("DS3 — Sessions & Check-Ins")]
    D4[("DS4 — Points Ledger (Trigger-Locked)")]
    D5[("DS5 — Rewards & Vouchers")]
    D6[("DS6 — Tutor Apps (AES-256-GCM & Exams)")]
    D7[("DS7 — Trigger-Enforced Audit Log")]

    FAC -- credentials --> P1
    LEA -- credentials --> P1
    TUT -- credentials --> P1
    ADM -- credentials + 2FA / Step-Up --> P1
    P1 <--> D1
    P1 -- signed JWT + role cookies --> FAC & LEA & TUT & ADM
    P1 -- audit event --> D7

    FAC -- referral details (encrypted notes) --> P2
    ADM -- assign / oversee --> P2
    P2 <--> D2
    P2 -- status & remaining hours --> FAC

    LEA -- subject & mode filters (online/f2f) --> P3
    TUT -- accept / decline request --> P3
    P3 <--> D1
    P3 -- active slot lock & session record --> D3

    TUT -- staged QR/OTP token --> P4
    LEA -- QR scan / OTP confirmation --> P4
    DEV -- roster + fingerprint events --> P4
    P4 -- attendance rows & session in-progress --> D3

    TUT -- notes (encrypted) + ratings --> P5
    LEA -- wrap-up confirmation --> P5
    P5 -- debit referral hours --> D2
    P5 -- duration floor check + credit points & badges --> D4
    P5 -- auto-flag if < 15 min --> D2

    LEA -- redeem points --> P6
    P6 <--> D5
    P6 -- row-locked point debit --> D4
    P6 -- voucher LCCB-XXXX & audit log --> D7

    LEA -- application + encrypted documents --> P7
    LEA -- exam answers (server-timed) --> P7
    P7 <--> D6
    ADM -- step-up approval / reset exam --> P7
    P7 -- update verified tutor role --> D1
    P7 -- audit log --> D7

    PUB -- anonymous request --> D4
    PUB -- live ledger totals --> PUB
```

**Figure 2. Data Flow Diagram — Level 0 (DFD) of the LCCB Academix Peer Tutoring and Incentive Ledger System**

## Project Gantt Chart

The Gantt chart below presents the project's actual timeline: requirements gathering and system analysis during the early summer, followed by eight development sprints (reflection of the system's modular build — authentication, referral lifecycle, matching, check-in channels, wrap-up/ledger transaction, rewards and wallet, accreditation, and analytics), a dedicated testing and evaluation phase, and documentation closure for the final defense.

```mermaid
gantt
    title LCCB Academix — Project Timeline
    dateFormat YYYY-MM-DD
    axisFormat %b

    section Research
    Requirements gathering & interviews      :r1, 2026-06-01, 2026-06-30
    System analysis (DFD / CFD / ERD)        :r2, 2026-07-01, 2026-07-31

    section Sprint Development
    Sprint 1 — Auth, roles, subjects         :s1, 2026-08-01, 2026-08-31
    Sprint 2 — Referral lifecycle            :s2, 2026-08-15, 2026-09-15
    Sprint 3 — Matching & booking            :s3, 2026-09-10, 2026-09-30
    Sprint 4 — Check-in (OTP/QR, device)     :s4, 2026-09-25, 2026-10-10
    Sprint 5 — Wrap-up, points, badges       :s5, 2026-10-05, 2026-10-20
    Sprint 6 — Rewards & wallet              :s6, 2026-10-12, 2026-10-24
    Sprint 7 — Accreditation & approvals     :s7, 2026-10-18, 2026-10-28

    section Evaluation
    E2E testing & bug fixes                  :e1, 2026-10-20, 2026-11-08
    ISO 25010 evaluation & statistics        :e2, 2026-11-01, 2026-11-15

    section Closure
    Documentation & defense preparation      :d1, 2026-11-10, 2026-12-05
    Final defense                            :milestone, m1, 2026-12-05, 0d
```

**Figure 3. Gantt Chart of the LCCB Academix Peer Tutoring and Incentive Ledger System**

## Development Cost

The total development cost amounts to **₱2,900.00**, covering only the fixed and unavoidable expenses of domain registration (₱800.00), web hosting (₱1,500.00), and physical printing and binding of the research paper (₱600.00). All development labor, system design, database modelling, core coding, testing, and documentation were performed by the researchers at no charge, as this system was built in-house as part of an academic thesis requirement. The application runs on free-tier cloud services, and the embedded PostgreSQL database runs locally for demonstrations, so no software licences were purchased.

**Figure 4. Development Cost of the LCCB Academix Peer Tutoring and Incentive Ledger System**

| Item | Particulars | Cost (₱) |
|---|---|---:|
| 1 | Domain registration (1 year) | 800.00 |
| 2 | Web hosting / cloud deployment | 1,500.00 |
| 3 | Printing & binding of research papers | 600.00 |
| | **Total Development Cost** | **₱2,900.00** |

## Operating Cost

The projected annual operating cost is **₱2,800.00**, which accounts for future system upkeep and a maintenance safety margin. This includes a ₱500.00 contingency buffer allocated for unexpected operational issues, minor local repairs, or physical supplies (rewards voucher paper, evaluation forms). The remaining ₱2,300.00 covers the deferred annual renewal expenses for domain registration (₱800.00) and shared web hosting (₱1,500.00). These web fees are currently non-incurred and will only apply if the management decides to migrate the software permanently online, as the platform is currently fully operational using free-tier hosting (Vercel Hobby tier and a free managed PostgreSQL instance). All other recurring operational needs — including system maintenance, database backups, rewards stock updates, exam-question refreshes, and continuous staff training — are managed directly by the researchers at zero cost, as they have been formally designated to oversee the system administration upon deployment.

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

**Tangible Annual Benefits.** The system eliminates four major recurring expenses of the manual process. First, the manual encoding of referrals, service-hour certificates, and redemptions by staff or faculty consumes approximately four (4) hours per week, valued at ₱250.00 per hour, for an annual saving of **₱40,000.00**. Second, the printed forms, certificates, and approval sheets previously used for referrals and tutorial logs average around 400 pages per term, or **₱8,000.00** per year in paper, ink, and printing. Third, verified digital check-in and the append-only ledger eliminate disputed and duplicated service-hour claims that typically consume 20 staff hours per year to reconcile, valued at **₱5,000.00**. Fourth, the automated rewards stock control removes the manual catalogue reconciliation previously handled during redemption periods, worth roughly **₱3,000.00** per year. The total tangible annual benefit is therefore **₱56,000.00**, exclusive of the intangible benefits — auditability, faster dean's decisions, student motivation through visible recognition, and data-driven deployment of tutors to the subjects of greatest need.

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

**Payback period:** the ₱5,700 first-year total cash outlay is fully recovered by the ₱56,000.00 annual tangible savings within approximately the first two (2) months of operation, after which the system yields a net annual benefit of roughly ₱53,000.00 to the college.

**Return on Investment (5-year):** (₱263,100.00 ÷ ₱16,900.00) × 100 ≈ **1,556%**, with the figure driven primarily by the fact that development labor was donated by the researchers. Even excluding the labor exemption, the system remains decisively positive because its recurring cost is negligible against the administrative labor it displaces.

---

## Webliographies

Agripa, D. J. B., & Astillero, S. (2022). *Development of employee attendance and management system using Quick Response (QR) code in Sorsogon State University, Castilla Campus, Philippines.* European Journal of Education Studies, 9(11). Retrieved from https://doi.org/10.46827/ejes.v9i11.4545

Alburo, E. (2025). *From Tutors to Teachers: A qualitative study on the perceived academic and career impact of the Tara Basa tutoring experience among higher education students.* Psychology and Education: A Multidisciplinary Journal, 48(4). Retrieved from https://ejournals.ph/article.php?id=32493

Amin, I., Lusiana, V., Hartono, B., & Wahyu, D. (2024). *QR code-based attendance system for contact tracking post-pandemic.* CogITo Smart Journal, 10(1), 436–450. Retrieved from https://doi.org/10.31154/cogito.v10i1.490.436-450

Danga, M. O. (2022). *Peer tutoring: Its effects on academic performance of 5th grade students in mathematics at Sanchez Mira Central Elementary School.* AIDE Interdisciplinary Research Journal, 2(1). Retrieved from https://ejournals.ph/article.php?id=18148

Gubalani, J., Basco, J., Bulig, M. R., & Bacatan, J. (2023). *The effectiveness of peer tutoring in enhancing reading comprehension of ninth grade students.* Canadian Journal of Language and Literature Studies, 3(4), 75–89. Retrieved from https://doi.org/10.53103/cjlls.v3i4.108

Hidayat, R., & Saad, M. R. M. (2025). *A meta-analysis of the effect of peer tutoring in Science, Technology, Engineering and Mathematics (STEM) subjects.* International Journal of Educational Research Open, 8, 100446. Retrieved from https://doi.org/10.1016/j.ijedro.2025.100446

Internet Engineering Task Force. (2015). *RFC 7519: JSON Web Token (JWT).* Retrieved from https://datatracker.ietf.org/doc/html/rfc7519

International Organization for Standardization. (2011). *ISO/IEC 25010: Systems and software engineering — Systems and software quality requirements and evaluation (SQuaRE).* Retrieved from https://www.iso.org/standard/35733.html

Li, L., Hew, K. F., & Du, J. (2024). *Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency: A meta-analysis and systematic review.* Educational Technology Research and Development, 72(2), 765–796. Retrieved from https://doi.org/10.1007/s11423-023-10337-7

Zhang, C., Sun, N., Jiang, Y., et al. (2025). *The impact of peer tutoring programs on students' academic performance in higher education: A meta-analysis.* The Asia-Pacific Education Researcher, 34, 1495–1506. Retrieved from https://doi.org/10.1007/s40299-024-00960-0
