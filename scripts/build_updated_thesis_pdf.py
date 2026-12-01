import os
import pymupdf

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DOCS_DIR = os.path.join(ROOT, 'docs')
EXTRACTED_DIR = os.path.join(DOCS_DIR, 'figures')
OUT_PDF_DOCS = os.path.join(DOCS_DIR, 'LCCB_Academix_Chapters_1_3_Updated.pdf')
OUT_PDF_ROOT = os.path.join(ROOT, 'LCCB_Academix_Chapters_1_3_Updated.pdf')
OUT_MD = os.path.join(DOCS_DIR, 'LCCB_Academix_Chapters_1_3_Updated.md')
SRC_MD = os.path.join(DOCS_DIR, 'Chapter-1-3.md')

os.makedirs(DOCS_DIR, exist_ok=True)

# 1. Build LCB_Academix_Chapters_1_3_Updated.md from the canonical docs/Chapter-1-3.md
with open(SRC_MD, 'r', encoding='utf-8') as f:
    raw_src = f.read()

first_hr = raw_src.find('\n---\n')
body_md = raw_src[first_hr + 5:] if first_hr != -1 else raw_src

HEADER_MD = """# LCCB ACADEMIX: FACULTY-GUIDED PEER TUTORING AND INCENTIVE LEDGER SYSTEM FOR LA CONSOLACION COLLEGE BACOLOD

**Submitted In Partial Fulfillment of the Requirements for**  
**ITS 222: System Analysis and Design**  
**1st Semester, S.Y. 2026–2027**  

**Submitted by:**  
Cemer Daniel Miranda — *Project Manager*  
Jose Ady Tornea — *Project Assistant*  

**Submitted to:**  
Mrs. Bethel B. Tisuela, MSCS — *Subject Teacher*  

**November 2026**

---
"""

with open(OUT_MD, 'w', encoding='utf-8') as f:
    f.write(HEADER_MD + body_md)
print(f"Saved Markdown manuscript to {OUT_MD}")

# 2. Compile into academic HTML for PyMuPDF Story rendering (unpaginated, Times New Roman, Yourdon figures)
HTML_CONTENT = """<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
@font-face {
    font-family: 'TimesNewRoman';
    src: url('times.ttf');
}
@font-face {
    font-family: 'TimesNewRoman';
    font-weight: bold;
    src: url('timesbd.ttf');
}
@font-face {
    font-family: 'TimesNewRoman';
    font-style: italic;
    src: url('timesi.ttf');
}

body {
    font-family: 'TimesNewRoman', 'Times New Roman', serif;
    font-size: 11pt;
    line-height: 1.45;
    color: #111111;
}

.title-page {
    text-align: center;
    padding-top: 100pt;
    page-break-after: always;
}
.title-main {
    font-size: 14pt;
    font-weight: bold;
    line-height: 1.4;
    margin-bottom: 50pt;
}
.title-sub {
    font-size: 11pt;
    line-height: 1.5;
    margin-bottom: 50pt;
}
.title-by {
    font-size: 11pt;
    line-height: 1.4;
    margin-bottom: 50pt;
}
.title-to {
    font-size: 11pt;
    line-height: 1.4;
}

.chapter-title {
    font-size: 14pt;
    font-weight: bold;
    text-align: center;
    margin-top: 20pt;
    margin-bottom: 18pt;
    line-height: 1.3;
}

.section-title {
    font-size: 12pt;
    font-weight: bold;
    text-align: center;
    margin-top: 16pt;
    margin-bottom: 10pt;
}

.sub-title {
    font-size: 11pt;
    font-weight: bold;
    margin-top: 12pt;
    margin-bottom: 6pt;
}

p {
    text-indent: 0.5in;
    text-align: justify;
    margin-top: 0;
    margin-bottom: 8pt;
}

.no-indent {
    text-indent: 0;
}

ol, ul {
    margin-top: 0;
    margin-bottom: 8pt;
    padding-left: 0.6in;
}

li {
    text-align: justify;
    margin-bottom: 4pt;
}

.def-term {
    font-weight: bold;
    margin-top: 8pt;
    margin-bottom: 2pt;
    text-indent: 0;
}

.def-body {
    text-indent: 0.3in;
    margin-bottom: 4pt;
    text-align: justify;
}

.fig-container {
    text-align: center;
    margin-top: 12pt;
    margin-bottom: 12pt;
}

.fig-caption {
    font-weight: bold;
    font-size: 10pt;
    text-align: center;
    margin-top: 6pt;
    margin-bottom: 12pt;
    text-indent: 0;
}

table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 10pt;
    margin-bottom: 10pt;
    font-size: 10pt;
}

th, td {
    border: 1px solid #333333;
    padding: 5pt 7pt;
    text-align: left;
}

th {
    background-color: #f5f5f5;
    font-weight: bold;
    text-align: center;
}

.text-center {
    text-align: center;
}

.text-right {
    text-align: right;
}

.page-break {
    page-break-before: always;
}
</style>
</head>
<body>

<div class="title-page">
    <div class="title-main">
        LCCB ACADEMIX: FACULTY-GUIDED PEER TUTORING AND<br>
        INCENTIVE LEDGER SYSTEM<br>
        FOR LA CONSOLACION COLLEGE BACOLOD
    </div>
    <div class="title-sub">
        Submitted In Partial Fulfillment of the Requirements for<br>
        <strong>ITS 222: System Analysis and Design</strong><br>
        1st Semester, S.Y. 2026–2027
    </div>
    <div class="title-by">
        Submitted by:<br><br>
        <strong>Cemer Daniel Miranda</strong> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <strong>Jose Ady Tornea</strong><br>
        <em>Project Manager</em> &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <em>Project Assistant</em>
    </div>
    <div class="title-to">
        Submitted to:<br><br>
        <strong>Mrs. Bethel B. Tisuela, MSCS</strong><br>
        Subject Teacher<br><br>
        <strong>November 2026</strong>
    </div>
</div>

<div class="page-break"></div>

<div class="chapter-title">
    Chapter 1<br><br>
    Introduction
</div>

<p>In every academic institution, the learners who fall behind are rarely the ones who cannot be helped — they are usually the ones who are simply not noticed early enough, or noticed but never given a structured way to recover. Peer tutoring remains one of the most cost-effective and consistently validated responses to this problem: empirical syntheses confirm that when students are tutored by fellow students, the tutee gains measurable academic improvement while the tutor deepens and reinforces his or her own mastery of the subject. For a college such as La Consolacion College Bacolod, peer tutoring is not merely an accommodation service; it is a formal obligation under student-welfare programs, and the service hours completed by student-tutors are meant to be recognized with community-service incentives.</p>

<p>However, despite the maturity of the practice, most tutorial programs in local colleges — including La Consolacion College Bacolod — continue to run through traditional, manual means. Faculty members flag at-risk learners through verbal reminders, paper referral slips, or personal chat messages. Students find tutors through word-of-mouth. Session attendance is "confirmed" by the memory and honesty of the participants themselves. The community-service hours of tutors are tallied on scattered spreadsheets or handwritten certificates, and the points a learner or tutor has supposedly earned cannot be verified, audited, or redeemed against any official catalog. This fragmentation creates what is effectively an invisible program: real hours are rendered and real help is given, but no official institutional record ever proves it.</p>

<p>La Consolacion College Bacolod, an Augustinian institution in Bacolod City, exemplifies this operational reality. The college serves learners from basic education through its four collegiate schools — the School of Business and Information Technology (SBIT), the School of Architecture, Fine Arts and Interior Design (SARFAID), the School of Hospitality and Tourism Management (SHTM), and the School of Sciences, Liberal Arts and Teacher Education (SSLATE) — with accredited student-tutors and faculty members who actively refer students for remediation, yet the entire cycle from referral to incentive lives on disconnected forms and informal accounts. The absence of a unified digital platform not only exposes the program to disputes, duplicated claims, and audit failure, but also denies the college the one thing a service program needs to justify its budget and scale: reliable data on who is being helped, by whom, and how effectively.</p>

<p>By implementing LCCB ACADEMIX — a faculty-guided peer tutoring and incentive ledger system — the college will not only resolve its immediate record-keeping bottlenecks but also transform peer tutoring from an unrecorded favor into an official, quotable program. Newly signed-in accounts pass through role onboarding, curriculum-aligned subject profiling, and superadmin legitimacy verification; faculty referrals are tracked to resolution; tutor matching is performed through a verifiable directory of accredited, available tutors per subject across Online and Face-to-Face campus modes; session attendance is double-confirmed through short-lived identification tokens or through a fingerprint-capable check-in device; and every completed session meeting the duration floor closes with a tutor's note, a learner rating, an automatic hour deduction from the referral, and an automatic posting of community points to a permanent, append-only ledger that both learners and accredited tutors can redeem against an official campus rewards catalog. The college gains a single dashboard of live analytics — active tutors, monthly session volume, points issued, and referral recovery rate — that turns the tutoring program into a defensible, data-driven institutional service.</p>

<div class="section-title">Statement of the Problem</div>

<p>The study aims to design and develop a Faculty-Guided Peer Tutoring and Incentive Ledger System for La Consolacion College Bacolod.</p>

<p class="no-indent">Specifically, it seeks to answer the following questions:</p>

<ol>
    <li>What is the current status of the peer tutoring operations of La Consolacion College Bacolod in terms of:
        <ol type="a">
            <li>Referral handling for at-risk learners and tutor matching per subject;</li>
            <li>Session scheduling, attendance, and check-in verification;</li>
            <li>Service-hour recording, community-points accounting, and reward redemption?</li>
        </ol>
    </li>
    <li>What are the challenges encountered by the faculty, learners, accredited tutors, and administrators using the current manual procedures?</li>
    <li>What is the level of acceptability of the developed system in terms of:
        <ol type="a">
            <li>Functional Suitability</li>
            <li>Performance Efficiency</li>
            <li>Usability</li>
            <li>Security</li>
        </ol>
    </li>
</ol>

<div class="section-title">Objectives of the Study</div>

<div class="sub-title">General Objective</div>
<p>To design, develop, and evaluate a centralized, auditable, Faculty-Guided Peer Tutoring and Incentive Ledger System for La Consolacion College Bacolod that integrates institutional onboarding, curriculum-aware tutor matching, referral tracking, verified session attendance, automatic service-hour and community-points accounting, anti-farming integrity caps, reward redemption, encrypted tutor accreditation, and immutable audit logging into a single digital platform.</p>

<div class="sub-title">Specific Objectives</div>
<ol>
    <li>To assess the current status of peer tutoring operations at La Consolacion College Bacolod regarding referral handling, session attendance, and service-hour and reward recording.</li>
    <li>To identify manual operational challenges and develop a web-based system featuring:
        <ul>
            <li>Institutional Google OAuth authentication, post-sign-in role onboarding, Superadmin legitimacy verification, and a DepEd/CHED curriculum-backed learner academic profile flow;</li>
            <li>A faculty referral management board with AES-256-GCM encrypted remediation notes, tutor assignment, rejection handling, and formula-safe CSV export;</li>
            <li>An accredited tutor matching wizard supporting dual session modes (Online Jitsi Live Classroom and whitelisted Face-to-Face Campus Venues) with server-level slot collision prevention, Classroom Tasks, and 1:1 booking-gated messaging;</li>
            <li>A dual-confirmation attendance verification module using short-lived (10-minute) OTP/QR tokens and physical biometric fingerprint device integration;</li>
            <li>An atomic session wrap-up transaction enforcing a 5-minute server-measured duration floor (<code>MIN_SESSION_POINTS_SECONDS = 300</code>) and rolling 7-day weekly points caps (500 pts for tutors, 250 pts for learners) while deducting mandatory referral hours and awarding milestone badges;</li>
            <li>A server-side row-locked rewards redemption catalog issuing unique cryptographic voucher codes to learners and accredited tutors;</li>
            <li>A tutor accreditation module featuring AES-256-GCM encrypted supporting document storage in private Cloudflare R2 buckets, a 30-minute server-timed qualification examination with concealed answer keys, and a Step-Up 2FA protected superadmin approval board; and</li>
            <li>Dual trigger-enforced append-only database ledgers (<code>points_ledger</code> and <code>audit_log</code>) paired with a CTE-powered institutional analytics dashboard.</li>
        </ul>
    </li>
    <li>To evaluate the level of acceptability of the developed system among learners, tutors, faculty, and administrators based on ISO/IEC 25010:2023 software quality standards in terms of Functional Suitability, Performance Efficiency, Usability, and Security.</li>
</ol>

<div class="section-title">Significance of the Study</div>

<p>The development of the Faculty-Guided Peer Tutoring and Incentive Ledger System is expected to provide significant improvements to the tutoring program of La Consolacion College Bacolod. Specifically, the following groups will benefit from this study:</p>

<p><strong>Faculty / Academic Advisers:</strong> Teachers no longer have to chase paper referral slips or wonder whether a referred student is actually attending sessions. The referral board gives them live status visibility for every flagged learner — flagged, assigned, in-progress, resolved, or rejected — together with remaining mandatory hours, early-termination review flags, and encrypted pedagogical notes. Early intervention becomes measurable: a professor can see at a glance which referrals are recovering and which have stalled.</p>

<p><strong>Students (Learners):</strong> The system gives learners a transparent path from being "flagged" to being "resolved." Upon first sign-in, learners capture their academic level and program to automatically surface their current DepEd MATATAG, Strengthened SHS, or CHED collegiate subjects, search an official directory of accredited tutors by subject and mode, confirm attendance with a one-time code, complete assigned practice tasks, and watch attendance credits (+25 per qualifying session) post directly to a personal ledger for campus reward redemption.</p>

<p><strong>Accredited Student-Tutors:</strong> Tutors earn verifiable community service points (+50 per completed session up to weekly anti-farming caps), achievement badges, and a permanent service record that survives beyond the semester. Their accreditation status is official and searchable, and their accumulated points can be redeemed from an official campus rewards catalog with automatically issued vouchers — ending the informal IOU-style recognition that previously depended on incomplete handwritten records.</p>

<p><strong>College Administration (Superadmin / Dean):</strong> The administrator gains a single "bird's-eye view" of the entire tutoring program through a dashboard of CTE-powered analytics: active accredited tutors, monthly session volume, points issued, referral recovery rates, per-department breakdowns, and six-week trends, alongside new-user legitimacy verification and Step-Up 2FA governance. Every approval and every point movement sits on trigger-enforced append-only tables, giving the college a trustworthy audit trail it has never had.</p>

<p><strong>Future Researchers:</strong> This research provides IT students developing institutional record systems with a complete, reproducible technical reference — a full-stack architecture (React + Express + Supabase PostgreSQL + Cloudflare R2 on Render) uniting role-based access control, TOTP Step-Up 2FA, one-time-token attendance verification, AES-256-GCM encrypted record storage, atomic ledger transactions, and trigger-enforced append-only audit logging.</p>

<div class="section-title">Scope and Limitations of the Study</div>

<div class="sub-title">Scope</div>
<p>The study focuses on the development and implementation of a web-based peer tutoring and incentive ledger system tailored specifically for La Consolacion College Bacolod:</p>

<p><strong>Institutional Onboarding, Verification & Academic Profiling:</strong> Authentication restricts Google OAuth sign-ins to official <code>@lccbonline.edu.ph</code> and <code>@lccbacolod.edu.ph</code> accounts. Newly registered users select their role (Student, Tutor, or Faculty), submit their institutional School/Faculty ID and verification details, and enter <code>pending_approval</code> until verified by the Superadmin (isolating unverified Tutor applicants strictly to the Qualification Exam and Document Upload view). Approved first-sign-in Learners complete a resumable Academic Profile wizard (Elementary MATATAG Grades 1–6, JHS Grades 7–9 MATATAG and Grade 10 K–12 BEC, Strengthened SHS Grade 11/12 Track and Cluster, or LCCB College SBIT/SARFAID/SHTM/SSLATE Program and Year) that resolves official subjects from curriculum data tables to pre-populate tutor search and booking options.</p>

<p><strong>Referral Management:</strong> A faculty-and-superadmin module for flagging at-risk learners. Each referral records the learner, subject, urgency, topic, and required hours, tracked through a strict lifecycle (<strong>flagged &rarr; assigned &rarr; in-progress &rarr; resolved / rejected</strong>) that auto-resolves when remaining hours reach zero. Sensitive remediation notes (<code>enc:v1:&lt;base64&gt;</code>) and supporting referral attachments are encrypted at rest using AES-256-GCM, and boards export to formula-safe CSV reports.</p>

<p><strong>Tutor Matching, Dual-Mode Booking, Classroom Tasks & Messaging:</strong> A tutor directory filterable by subject accreditation, availability, and session mode (Online vs. Face-to-Face), paired with a learner booking wizard. Face-to-Face sessions bind strictly to an approved campus venue whitelist (<code>campus_venues</code>) with time-slot overlap checks (<code>rangesOverlap</code>) and server-level slot locks (<code>uq_sessions_active_slot</code>). Accredited tutors and booked learners also access 1:1 booking-gated text messaging and a Classroom Tasks module supporting Google Forms links and Cloudflare R2 image attachments.</p>

<p><strong>Dual Session Execution (Online Live Classroom & Campus Venues):</strong> Online sessions launch an integrated WebRTC Live Classroom powered by Jitsi Meet using HMAC-SHA256 unguessable room names (<code>tutoring-&lt;32hex&gt;</code>), native WebSocket (<code>/realtime-ws</code>) and Centrifugo chat/presence signaling, Socratic AI hints and wrap-up quiz synthesis, and client-side vector PDF study notes. Face-to-Face sessions take place at whitelisted campus study venues.</p>

<p><strong>Dual Cryptographic Check-In & Anti-Ghost Verification:</strong> The tutor stages a 10-minute single-use identification token (scannable QR matrix and 6-digit OTP pair). Both tutor and learner must confirm the token from separate authenticated sessions (<em>confirmations &ge; 2</em>) under row locks (<code>SELECT ... FOR UPDATE</code>), with IP and User-Agent correlation (<code>sameClientHint</code>) flagging proxy attempts. A secondary hardware channel (<code>/device/import-roster</code>, <code>/device/verify</code> guarded by <code>X-Device-Key</code>) supports batch fingerprint verification in physical laboratories.</p>

<p><strong>Session Wrap-Up, Duration Floor & Anti-Farming Ledger:</strong> A single atomic transaction closing the session with tutor notes and learner 1–5 ratings. Server-side settlement enforces a 5-minute minimum duration floor (<code>MIN_SESSION_POINTS_SECONDS = 300</code>, plus &ge;50% presence overlap when online telemetry is recorded); premature endings post zero points, deduct zero referral hours, and set <code>needs_faculty_review = true</code>. Qualifying sessions deduct referral hours, enforce rolling 7-day caps (500 pts tutor, 250 pts learner), credit <code>points_ledger</code> (+50 tutor, +25 learner), and award milestone badges.</p>

<p><strong>Rewards Catalog and Redemption:</strong> An official campus rewards catalog redeemable by both learners and accredited tutors, enforcing row-locked (<code>FOR UPDATE</code>) stock decrements, balance validation, append-only ledger debits, and unique cryptographic voucher generation (<code>LCCB-XXXXXXXX</code>).</p>

<p><strong>Tutor Accreditation & Encrypted Document Storage:</strong> Applicants submit target subjects and up to 5 supporting academic records (PDF, DOC/DOCX, PNG, JPEG, WebP up to 4 MB each, magic-byte verified), encrypted at rest with <strong>AES-256-GCM</strong> (<code>[12-byte IV][16-byte Tag][Ciphertext]</code>) and SHA-256 integrity hashes in private Cloudflare R2 storage, and take a 30-minute server-graded qualification exam with concealed answer keys. Superadmin approval requires passing exam thresholds and attached documentation.</p>

<p><strong>Superadmin Governance, Step-Up 2FA & Immutable Auditing:</strong> Elevated accounts support RFC 6238 TOTP 2FA with recovery codes; destructive superadmin actions require a 10-minute Step-Up token (<code>requireStepUp</code>). Superadmin sessions enforce a 2-hour hard TTL and a 30-minute idle timeout, while <code>token_version</code> counters enable instant global session revocation. Both <code>points_ledger</code> and <code>audit_log</code> enforce PostgreSQL <code>BEFORE UPDATE OR DELETE OR TRUNCATE</code> triggers, and all public tables enforce Supabase Row Level Security (RLS).</p>

<p><strong>Institutional Analytics, Public Ledger & Data Privacy:</strong> A superadmin dashboard of CTE-powered KPIs, six-week trends, and departmental breakdowns; an anonymous landing page displaying live community totals; and automated data-subject export (<code>npm run db:export</code>) and retention purge (<code>npm run db:purge</code>) scripts.</p>

<div class="sub-title">Limitations of the Study</div>
<ol>
    <li><strong>Notification Delivery:</strong> Notifications are delivered in-app only; external SMS or SMTP email gateways are not integrated.</li>
    <li><strong>Payment Processing:</strong> Rewards redemption issues verifiable claim vouchers, while physical item release is fulfilled manually by the campus office without cash or e-wallet (GCash/Maya) payment processing.</li>
    <li><strong>Real-Time Biometric Sync:</strong> The biometric attendance terminal operates via authenticated HTTPS batch roster import and verification posts rather than vendor-locked cloud streaming.</li>
    <li><strong>Native Mobile Packaging:</strong> The platform is delivered as a mobile-first Progressive Web Application (PWA) in standard browsers rather than a native Android/iOS store binary, and live check-in requires network connectivity.</li>
    <li><strong>External Registrar / LMS Sync:</strong> Curriculum subjects are resolved from the internal DepEd/CHED catalog tables; the system does not pull live registrar grades or external LMS rosters automatically.</li>
</ol>

<div class="section-title">Definition of Terms</div>

<div class="def-term">Academic Profile</div>
<div class="def-body"><em>Conceptual:</em> A structured record of a learner's educational stage, program of study, and enrolled subjects.</div>
<div class="def-body"><em>Operational:</em> The first-sign-in learner configuration stored in <code>student_academic_profiles</code> (capturing Elementary, JHS, SHS track/cluster, or LCCB College school/program/year) that resolves official DepEd/CHED subjects to pre-populate tutor discovery and session booking.</div>

<div class="def-term">Accreditation</div>
<div class="def-body"><em>Conceptual:</em> The formal process by which an institution certifies that an individual possesses the competence to perform a specific service or role.</div>
<div class="def-body"><em>Operational:</em> The workflow where a tutor applicant uploads AES-256-GCM encrypted supporting credentials (up to 5 files, 4 MB each), completes a 30-minute server-graded qualification exam, and receives Superadmin approval (<code>is_verified = true</code>, <code>certified_by_id</code>).</div>

<div class="def-term">AES-256-GCM (Authenticated Encryption)</div>
<div class="def-body"><em>Conceptual:</em> A symmetric-key cipher that simultaneously guarantees data confidentiality and cryptographic integrity verification.</div>
<div class="def-body"><em>Operational:</em> The encryption standard in <code>record-crypto.js</code> protecting uploaded academic records in Cloudflare R2 (<code>[12-byte IV][16-byte Tag][Ciphertext]</code> plus SHA-256 hash) and faculty referral notes (<code>enc:v1:&lt;base64&gt;</code>) at rest.</div>

<div class="def-term">Attendance Credit</div>
<div class="def-body"><em>Conceptual:</em> Official recognition of verified participation in a scheduled academic activity.</div>
<div class="def-body"><em>Operational:</em> The +25 community points posted to a learner's ledger (within the 250-point rolling weekly cap) when a dual-confirmed session meeting the 5-minute duration floor wraps up.</div>

<div class="def-term">Audit Log / Audit Trail</div>
<div class="def-body"><em>Conceptual:</em> A chronological, tamper-evident record of system events enabling security and administrative reconstruction.</div>
<div class="def-body"><em>Operational:</em> The PostgreSQL trigger-locked, append-only <code>audit_log</code> table recording actor IDs, roles, IP addresses, action codes, and JSON details for logins, onboarding approvals, exam submissions, redemptions, and step-up actions.</div>

<div class="def-term">Badge</div>
<div class="def-body"><em>Conceptual:</em> A visual micro-credential awarded to recognize a notable milestone.</div>
<div class="def-body"><em>Operational:</em> The milestone markers (e.g., "First Session", "Rising Star") automatically unlocked in <code>user_badges</code> upon completing verified tutoring wrap-ups.</div>

<div class="def-term">Campus Venues</div>
<div class="def-body"><em>Conceptual:</em> Authorized physical institutional spaces designated for supervised academic activities.</div>
<div class="def-body"><em>Operational:</em> The active room whitelist in <code>campus_venues</code> (e.g., Library Study Rooms, Learning Resource Center) enforced with time-slot overlap checks (<code>rangesOverlap</code>) for all Face-to-Face bookings.</div>

<div class="def-term">Check-In (Dual Verification)</div>
<div class="def-body"><em>Conceptual:</em> The act of registering verified presence at a scheduled session.</div>
<div class="def-body"><em>Operational:</em> The two-party verification step where both tutor and learner confirm the same 10-minute QR/OTP token under database row locks (<code>SELECT ... FOR UPDATE</code>), or via authenticated biometric device verification, transitioning the session to <code>in-progress</code>.</div>

<div class="def-term">Community Points</div>
<div class="def-body"><em>Conceptual:</em> A unit-based incentive currency earned through verified service or participation and redeemable for institutional perks.</div>
<div class="def-body"><em>Operational:</em> The append-only <code>points_ledger</code> credits (+50 to tutors, +25 to learners) awarded upon qualifying session wrap-up, governed by 7-day rolling caps (500 pts tutor, 250 pts learner) and redeemable by both learners and tutors in the Rewards Catalog.</div>

<div class="def-term">Dual Session Modes (Online & Face-to-Face)</div>
<div class="def-body"><em>Conceptual:</em> Complementary delivery modalities supporting remote virtual instruction and in-person campus tutoring.</div>
<div class="def-body"><em>Operational:</em> Online mode provisions Jitsi Meet WebRTC rooms (<code>tutoring-&lt;32hex&gt;</code>) with WebSocket chat, Socratic AI hints, and client-side PDF notes; Face-to-Face mode binds bookings to whitelisted campus venues.</div>

<div class="def-term">Duration Floor & Faculty Oversight</div>
<div class="def-body"><em>Conceptual:</em> A minimum active engagement threshold required before service or attendance credit is granted.</div>
<div class="def-body"><em>Operational:</em> The server-measured minimum duration (<code>MIN_SESSION_POINTS_SECONDS = 300</code>, 5 minutes in production) below which a closed session awards zero points, deducts zero referral hours, and flags <code>needs_faculty_review = true</code>.</div>

<div class="def-term">JWT (JSON Web Token)</div>
<div class="def-body"><em>Conceptual:</em> An open-standard, digitally signed token used to assert authenticated identity across requests.</div>
<div class="def-body"><em>Operational:</em> The HS256 session token stored in <code>HttpOnly; SameSite=Strict</code> cookies with role-scoped lifetimes (Superadmin 2h, Tutor 12h, Learner/Faculty 48h) and <code>token_version</code> validation for instant global revocation.</div>

<div class="def-term">Ledger (Points Ledger)</div>
<div class="def-body"><em>Conceptual:</em> A permanent, append-only accounting record of all credit and debit movements.</div>
<div class="def-body"><em>Operational:</em> The <code>points_ledger</code> table guarded by PostgreSQL triggers (<code>forbid_ledger_change()</code>) blocking <code>UPDATE</code>, <code>DELETE</code>, and <code>TRUNCATE</code> operations.</div>

<div class="def-term">Learner / Tutee</div>
<div class="def-body"><em>Conceptual:</em> A student seeking or referred for academic support in a specific subject.</div>
<div class="def-body"><em>Operational:</em> The approved student role that configures an Academic Profile, receives faculty referrals, books accredited tutors, confirms check-ins, submits classroom tasks, and redeems earned points.</div>

<div class="def-term">OTP (One-Time Password) Token</div>
<div class="def-body"><em>Conceptual:</em> A short-lived, single-session code used to verify presence within a bounded time window.</div>
<div class="def-body"><em>Operational:</em> The six-digit code pair (e.g., <code>836701-793354</code>) and QR payload staged by the tutor with a 10-minute validity, requiring independent confirmation by both participants before expiry.</div>

<div class="def-term">Referral</div>
<div class="def-body"><em>Conceptual:</em> A formal faculty recommendation directing an at-risk learner toward structured remediation.</div>
<div class="def-body"><em>Operational:</em> The faculty-created record storing learner, subject, urgency, topic, encrypted notes, and mandatory hours, tracked across <code>flagged</code>, <code>assigned</code>, <code>in-progress</code>, <code>resolved</code>, and <code>rejected</code>.</div>

<div class="def-term">Rewards Catalog</div>
<div class="def-body"><em>Conceptual:</em> An official inventory of institutional privileges redeemable with earned incentive points.</div>
<div class="def-body"><em>Operational:</em> The campus perks catalog (library passes, printing/photocopy credits, meal vouchers) using <code>FOR UPDATE</code> row-locked stock control and atomic point debits.</div>

<div class="def-term">Session</div>
<div class="def-body"><em>Conceptual:</em> A scheduled, bounded instructional meeting between a tutor and a learner.</div>
<div class="def-body"><em>Operational:</em> The booked tutoring engagement carrying subject, topic, date, time, duration, mode (online Jitsi room or campus venue), and lifecycle status (<code>upcoming</code>, <code>in-progress</code>, <code>completed</code>, <code>cancelled</code>, <code>missed</code>, <code>auto-closed</code>).</div>

<div class="def-term">Step-Up Authentication (2FA)</div>
<div class="def-body"><em>Conceptual:</em> Secondary re-authentication required immediately prior to high-privilege administrative actions.</div>
<div class="def-body"><em>Operational:</em> The RFC 6238 TOTP or password verification challenge (<code>requireStepUp</code>) issuing a 10-minute <code>X-Step-Up-Token</code> required for user approvals, tutor suspensions, session revocations, referral deletions, and CSV exports.</div>

<div class="def-term">Superadmin</div>
<div class="def-body"><em>Conceptual:</em> The highest-level institutional administrator overseeing governance, approvals, and auditability.</div>
<div class="def-body"><em>Operational:</em> The dean-level role managing new-user legitimacy approvals, tutor accreditation certifications, rewards inventory, audit logs, and CTE analytics under a 2-hour session cap and 30-minute idle timeout.</div>

<div class="def-term">Token Versioning</div>
<div class="def-body"><em>Conceptual:</em> A server-side counter mechanism that invalidates stateless cryptographic tokens immediately upon security events.</div>
<div class="def-body"><em>Operational:</em> The <code>users.token_version</code> integer incremented on password changes, global logouts, and tutor suspensions to reject all previously issued JWTs.</div>

<div class="def-term">Voucher</div>
<div class="def-body"><em>Conceptual:</em> An official claim instrument entitling the holder to a redeemed institutional benefit.</div>
<div class="def-body"><em>Operational:</em> The cryptographically generated claim code (e.g., <code>LCCB-A6CC65C0</code>) issued to a learner's or accredited tutor's wallet upon atomic reward redemption.</div>

<div class="def-term">Wrap-Up</div>
<div class="def-body"><em>Conceptual:</em> The formal closing stage of a tutoring session in which outcomes and credits are settled.</div>
<div class="def-body"><em>Operational:</em> The single atomic database transaction (<code>settleSessionRow</code>) that closes a session, records tutor notes and learner 1–5 ratings, verifies the 5-minute duration floor and rolling weekly caps, deducts referral hours (auto-resolving at zero), and posts points and badges.</div>

<div class="page-break"></div>

<div class="chapter-title">
    Chapter 2<br><br>
    Review of Related Literature and Studies
</div>

<p>This chapter presents a concise review of contemporary academic literature and implemented systems (2022–2025) that establish the theoretical and technical foundation for the Faculty-Guided Peer Tutoring and Incentive Ledger System for La Consolacion College Bacolod. The reviewed works highlight persistent gaps in mentoring program administration and establish the necessity of verified attendance, anti-fraud controls, and transparent incentive accounting in institutional academic support programs.</p>

<div class="section-title">Review of Related Literature</div>

<p>This section evaluates recent empirical evidence regarding structured peer-assisted learning as an academic intervention and the gamified incentive and credentialing structures that sustain student participation.</p>

<div class="sub-title">Foreign Related Literature</div>

<p><strong>Peer Tutoring Effectiveness, Structured Accountability, and Learner Autonomy.</strong> Recent meta-analytic evidence in higher education confirms that formal peer-assisted learning programs — such as supplemental instruction and structured peer tutoring — produce significant improvements in course performance and retention, particularly for academically vulnerable learners (Bengesai, Amusa, &amp; Dhunpath, 2023). Crucially, Bengesai et al. (2023) demonstrate that informal or ad-hoc study groups yield inconsistent results compared with institutionally structured programs where tutor preparation, session expectations, and voluntary learner-initiated participation are explicitly defined. When both tutees and student-tutors experience clear role accountability and mutually visible academic and service benefits while retaining scheduling autonomy, engagement persists beyond one-off exam cramming. This directly explains why a college cannot merely "encourage" at-risk students to seek help informally: the intervention must pair faculty-guided identification with an accessible, learner-driven matching workflow and automatic mutual recognition.</p>

<p><strong>Gamified Incentives and Verifiable Credentials in Digital Learning Environments.</strong> Contemporary syntheses on educational gamification resolve long-standing debates over extrinsic rewards. In a comprehensive meta-analysis and systematic review, Li, Hew, and Du (2024) found that points, badges, and progress indicators positively enhance students' intrinsic motivation, perceived autonomy, and social relatedness — <em>provided</em> that game mechanics are anchored to authentic, verifiable learning tasks rather than superficial "participation theater," which breeds compliance fatigue. Complementing this finding, Ahsan, Akbar, Kam, and Abdulrahman (2023) systematically reviewed digital badges and micro-credentials in higher education, concluding that institutional badges carry lasting value only when backed by rigorous, auditable assessment criteria and tamper-evident institutional records. Together, these findings establish the core ledger rules of LCCB Academix: community points (+50 for tutors, +25 for learners) are never granted for account creation, logins, or unverified claims; they post exclusively after a dual-confirmed session meets the server-enforced duration floor, subject to rolling weekly anti-farming caps, while badges and accreditation records stand on an immutable institutional audit trail.</p>

<div class="sub-title">Local Related Literature</div>

<p><strong>Peer Tutoring in the Philippine Setting.</strong> Recent Philippine empirical research across elementary, secondary, and collegiate levels strongly parallels global findings. At the tertiary level, Aggarao et al. (2023) examined peer-assisted learning activities among undergraduate accounting students at a Philippine university and documented substantial gains in quantitative problem-solving, critical thinking, and study management skills. Similar quasi-experimental studies in Philippine secondary and senior high school classrooms found that structured peer instruction and dedicated peer tutoring sessions produced statistically significant post-test gains (<em>p</em> &lt; .001) alongside heightened learner confidence and classroom engagement (Bayona, 2024; Potutan &amp; Macagba, 2025). Likewise, Danga (2022) demonstrated large-effect mathematics improvements among Grade 5 learners in Cagayan following structured peer tutoring, emphasizing that a tutorial program's impact depends critically on how systematically its sessions are engineered and monitored. Across these Philippine studies, a recurring operational theme emerges: peer tutoring reliably improves student outcomes, yet institutional record-keeping around referrals, attendance verification, and tutor service hours frequently remains manual and fragmented.</p>

<div class="sub-title">Synthesis of Related Foreign and Local Literature</div>

<p>Both recent international meta-analyses (Ahsan et al., 2023; Bengesai et al., 2023; Li et al., 2024) and local Philippine empirical studies (Aggarao et al., 2023; Bayona, 2024; Danga, 2022; Potutan &amp; Macagba, 2025) converge on a single design principle: peer tutoring is a high-impact intervention, but its sustainability depends on deliberate structural engineering — combining learner autonomy in tutor selection, strict verification of rendered sessions, and transparent, competency-backed incentives. This directly justifies LCCB Academix's integration of a curriculum-aware tutor directory, dual-confirmation attendance verification, anti-farming duration and weekly caps, and an append-only points ledger.</p>

<div class="section-title">Review of Related Studies</div>

<p>This section reviews recent studies on higher-education tutoring administration, fraud-resistant QR/OTP attendance systems, and Philippine institutional implementations.</p>

<div class="sub-title">Foreign Related Studies</div>

<p><strong>Peer Tutoring Program Administration in Higher Education.</strong> A meta-analysis of 27 experimental and quasi-experimental higher-education studies by Zhang, Sun, Jiang, Liu, and Huang (2025) confirmed a significant moderate positive effect (<em>g</em> = 0.480) of peer tutoring on college students' academic performance, with particularly strong effects in individualized formats and Asian university contexts. Importantly for software architecture, Zhang et al. (2025) isolated key administrative moderators of program success: structured session workflows, explicit tutor qualification and role boundaries, and systematic session reporting. In LCCB Academix, these moderators map directly to database invariants: tutors must pass a server-timed qualification exam and encrypted document review before accreditation, sessions enforce distinct tutor and learner roles with slot-collision locks, and hours/points settle only upon transactional wrap-up.</p>

<p><strong>Verified Digital Attendance and Anti-Proxy Check-In Systems.</strong> Digital attendance studies confirm that dynamic, short-lived QR codes substantially reduce manual encoding errors and deter proxy attendance compared with paper sign-in sheets (Amin, Lusiana, Hartono, &amp; Wahyu, 2024). Addressing collusion risks such as screenshot sharing and "buddy punching," Nwabuwe, Sanghera, Alade, and Olajide (2023) demonstrated that combining time-bound dynamic codes with venue constraints and client device correlation effectively neutralizes attendance fraud in university settings. LCCB Academix operationalizes these exact defenses by staging single-use, 10-minute OTP/QR tokens requiring independent confirmation from both tutor and learner under database row locks (<code>SELECT ... FOR UPDATE</code>), restricting Face-to-Face bookings to whitelisted campus venues, correlating client IP and User-Agent signatures (<code>sameClientHint</code>), and enforcing a server-measured minimum duration floor before credits post.</p>

<div class="sub-title">Local Related Studies</div>

<p><strong>Community-Service Peer Tutoring and Tutor Recognition in Philippine Higher Education.</strong> Investigating college student-tutors deployed under a Philippine community-service literacy initiative, Sapid et al. (2024) documented strong pedagogical growth and civic commitment among student-tutors, but highlighted persistent administrative bottlenecks: scheduling conflicts, inconsistent attendance monitoring, and delayed release of service recognition and allowances when records are managed manually. This finding directly validates LCCB Academix's automated settlement engine, where every qualifying wrap-up atomically deducts referral hours, posts community-service points (+50 tutor, +25 learner), unlocks milestone badges, and enables immediate self-service voucher redemption without waiting on manual spreadsheet tallies.</p>

<p><strong>Web-Based QR Attendance Systems in Philippine Universities.</strong> At Sorsogon State University, Agripa and Astillero (2022) developed and evaluated a web-based Quick Response (QR) attendance and management system, demonstrating that digital scanning drastically shortened verification queues and produced defensible, timestamped institutional records. This supports LCCB Academix's dual-channel attendance architecture: an in-app dual OTP/QR confirmation workflow for online WebRTC and smartphone-equipped campus sessions, paired with a key-authenticated biometric device channel (<code>/device/import-roster</code>, <code>/device/verify</code>) for physical laboratory venues where students lack personal devices or connectivity.</p>

<div class="sub-title">Synthesis of Related Foreign and Local Studies</div>

<p>Contemporary studies demonstrate that structured, monitored, and tangibly recognized tutoring programs consistently outperform informal arrangements (Sapid et al., 2024; Zhang et al., 2025), while time-bound digital tokens and venue/device checks provide defensible proof of physical or virtual presence (Agripa &amp; Astillero, 2022; Amin et al., 2024; Nwabuwe et al., 2023). Because existing literature and systems typically address tutoring pedagogy, QR attendance, or gamified badges in isolation, a clear institutional gap remains for a unified platform governing the complete collegiate remediation and service lifecycle: role onboarding and curriculum profiling &rarr; faculty referral &rarr; accredited tutor matching &rarr; dual-verified attendance &rarr; duration-guarded wrap-up &rarr; append-only points and voucher redemption &rarr; encrypted accreditation and immutable audit logging. Filling this end-to-end gap is the exact contribution of LCCB ACADEMIX.</p>

<div class="page-break"></div>

<div class="chapter-title">
    Chapter 3<br><br>
    Methodology
</div>

<p>The system was developed through iterative sprints (an Agile-style workflow) so that each module — authentication and onboarding, referral management, tutor accreditation, curriculum-backed matching, dual check-in and live classroom, wrap-up settlement, rewards redemption, and institutional analytics — was demonstrated and verified incrementally. This chapter presents the system analysis through its Context Flow Diagram (CFD) and Level 0 Data Flow Diagram (DFD), the project schedule through a Gantt chart, and financial viability through development cost, operating cost, and five-year cost–benefit analysis.</p>

<div class="section-title">Context Flow Diagram (CFD)</div>

<p>The Context Flow Diagram below illustrates the highest-level boundary of the Faculty-Guided Peer Tutoring and Incentive Ledger System for La Consolacion College Bacolod. Following standard Yourdon structured notation, it depicts the platform as a single central circular process bubble (<code>0.0 LCCB Academix</code>) surrounded by the five primary external entities shown in Figure 1 (plus an optional batch Biometric Check-In Terminal interface for physical laboratory verification):</p>

<ul>
    <li><strong>Superadmin (Dean / Department Head):</strong> Approves new-user legitimacy registrations and tutor accreditation applications, resets stranded exams, and oversees referrals and rewards stock; in return, receives the CTE analytics dashboard, append-only audit logs, encrypted application files, and CSV reports.</li>
    <li><strong>Faculty / Academic Adviser:</strong> Searches students, flags at-risk learners with encrypted notes, and assigns tutors or updates referral statuses; in return, receives real-time referral tracking boards, remaining mandatory hours, review alerts, and CSV exports.</li>
    <li><strong>Learner (Tutee / Tutor Applicant):</strong> Completes academic curriculum profiling, searches accredited tutors, books Online or Face-to-Face sessions, confirms 10-minute OTP/QR check-ins, participates in live classrooms, submits 1–5 ratings, applies for tutor accreditation, and redeems points; in return, receives matched tutors, referral progress, +25 attendance credits, wallet balances, and claim vouchers.</li>
    <li><strong>Accredited Tutor (Verified Student-Tutor):</strong> Sets availability, accepts or counter-proposes bookings, stages OTP/QR check-in tokens, hosts live classroom sessions, assigns practice tasks, records wrap-up notes, and redeems earned points; in return, receives session requests, verified service records, +50 session credits, milestone badges, and claim vouchers.</li>
    <li><strong>General Public (Landing Page Visitor):</strong> Accesses the unauthenticated landing page and receives live community ledger totals, verified tutor honor rolls, subject statistics, and rewards previews. <em>(In laboratory deployments without personal devices, an auxiliary Biometric Device also posts roster imports and fingerprint verifications over HTTPS via <code>X-Device-Key</code>.)</em></li>
</ul>

<div class="fig-container">
    <img src="figure1_cfd.png" style="width: 440pt; height: auto;">
</div>
<div class="fig-caption">Figure 1. Context Flow Diagram (CFD) of the LCCB Academix Peer Tutoring and Incentive Ledger System</div>

<div class="page-break"></div>

<div class="section-title">Data Flow Diagram (Level 0 DFD)</div>

<p>The Level 0 Data Flow Diagram decomposes <code>0.0 LCCB Academix</code> into its <strong>eight (8) numbered processes (<code>1.0</code> through <code>8.0</code>)</strong> and <strong>eight (8) data stores (<code>DS1</code> through <code>DS8</code>)</strong>, matching Figure 2 one-to-one:</p>

<ul>
    <li><strong>DS1: <code>users</code> (<code>users</code>, <code>user_avatars</code>, <code>student_academic_profiles</code>):</strong> Stores institutional credentials, roles, onboarding approval status, DepEd/CHED academic profiles, TOTP secrets, and <code>token_version</code> counters.</li>
    <li><strong>DS2: <code>referrals</code> (<code>referrals</code>, <code>referral_documents</code>):</strong> Stores faculty-initiated remedial referrals, urgency levels, mandatory and remaining hours, lifecycle statuses, and AES-256-GCM encrypted notes and attachments.</li>
    <li><strong>DS3: <code>sessions &amp; check_ins</code> (<code>sessions</code>, <code>session_requests</code>, <code>session_check_ins</code>, <code>session_messages</code>, <code>campus_venues</code>):</strong> Stores scheduled Online and Face-to-Face bookings, venue locks, 10-minute OTP/QR tokens, dual check-in rows, and session chat logs.</li>
    <li><strong>DS4: <code>points_ledger &amp; badges</code> (<code>points_ledger</code>, <code>badges</code>, <code>user_badges</code>):</strong> Stores the trigger-locked append-only ledger of all point credits (+50 tutor, +25 learner) and redemption debits alongside unlocked milestone badges.</li>
    <li><strong>DS5: <code>rewards &amp; redemptions</code> (<code>rewards</code>, <code>redemptions</code>):</strong> Stores the official campus rewards catalog, row-locked stock quantities, and issued claim vouchers (<code>LCCB-XXXXXXXX</code>).</li>
    <li><strong>DS6: <code>tutor_applications</code> (<code>tutor_applications</code>, <code>application_subjects</code>, <code>application_documents</code>, <code>exam_questions</code>):</strong> Stores accreditation applications, AES-256-GCM encrypted documents in private Cloudflare R2 storage, and server-graded 30-minute exam attempts.</li>
    <li><strong>DS7: <code>subjects &amp; availability</code> (<code>subjects</code>, <code>user_subjects</code>, <code>curriculum_entries</code>):</strong> Stores collegiate and DepEd curriculum catalogs, accredited tutor subject mappings, and availability windows.</li>
    <li><strong>DS8: <code>audit_log</code> (<code>audit_log</code>):</strong> Stores the trigger-locked append-only security and administrative audit trail.</li>
</ul>

<div class="sub-title">Process Descriptions</div>

<p><strong>Process 1.0 — Login &amp; Authentication:</strong> Verifies institutional Google OAuth tokens (<code>@lccbonline.edu.ph</code> / <code>@lccbacolod.edu.ph</code>) and bcrypt credentials against DS1, routes first-time accounts through role onboarding and Superadmin legitimacy approval, enforces TOTP 2FA and Step-Up challenges, and issues role-scoped <code>HttpOnly; SameSite=Strict</code> JWT sessions validated against <code>token_version</code>.</p>

<p><strong>Process 2.0 — Referral Management:</strong> Operated by Faculty and Superadmin to create, assign, monitor, or reject remedial referrals in DS2 (<code>flagged &rarr; assigned &rarr; in-progress &rarr; resolved / rejected</code>) with AES-256-GCM encrypted notes and formula-safe CSV exports.</p>

<p><strong>Process 3.0 — Tutor Accreditation:</strong> Accepts learner applications and magic-byte validated academic documents (encrypted via AES-256-GCM in Cloudflare R2) into DS6, administers and grades the 30-minute server-timed qualification exam, and records Step-Up protected Superadmin approvals (<code>is_verified = true</code>, <code>certified_by_id</code>) into DS1 and DS8.</p>

<p><strong>Process 4.0 — Matching &amp; Booking:</strong> Resolves learner subjects and tutor availability from DS7, enforces whitelisted campus venue (<code>campus_venues</code>) and time-slot overlap locks (<code>rangesOverlap</code>, <code>uq_sessions_active_slot</code>), and writes accepted Online or Face-to-Face sessions into DS3.</p>

<p><strong>Process 5.0 — OTP Check-In &amp; Classroom:</strong> Stages 10-minute single-use OTP/QR tokens, records dual tutor-and-learner confirmations (<em>confirmations &ge; 2</em>) or biometric device verifications into DS3 under <code>FOR UPDATE</code> locks with <code>sameClientHint</code> anti-proxy checks, and provisions HMAC-SHA256 Jitsi WebRTC classrooms with live WebSocket chat, Socratic AI hints, and client-side PDF notes.</p>

<p><strong>Process 6.0 — Wrap-Up &amp; Points Ledger:</strong> Executes an atomic settlement transaction upon session completion: verifies the 5-minute server duration floor (<code>MIN_SESSION_POINTS_SECONDS = 300</code>, flagging <code>needs_faculty_review</code> if premature), saves tutor notes and 1–5 ratings in DS3, deducts mandatory hours in DS2 (auto-resolving at zero), enforces 500/250 rolling weekly caps, and appends credits and milestone badges to DS4.</p>

<p><strong>Process 7.0 — Rewards Redemption:</strong> Processes reward redemptions from both learners and accredited tutors under <code>FOR UPDATE</code> user and item locks, decrements stock and records <code>LCCB-XXXXXXXX</code> vouchers in DS5, and appends debit entries to DS4.</p>

<p><strong>Process 8.0 — Analytics, Audit &amp; Public View:</strong> Appends security and governance events into DS8 (<code>audit_log</code>) and aggregates live CTE metrics across DS1–DS5 to serve the Superadmin analytics dashboard and the anonymous General Public landing ledger.</p>

<div class="fig-container">
    <img src="figure2_dfd.png" style="width: 405pt; height: auto;">
</div>
<div class="fig-caption">Figure 2. Full Data Flow Diagram — Level 0 (DFD) of the LCCB Academix Peer Tutoring and Incentive Ledger System</div>

<div class="page-break"></div>

<div class="section-title">Project Gantt Chart</div>

<p>The Gantt chart below presents the project's actual timeline: requirements gathering and system analysis during early summer, followed by eight modular development sprints (authentication and onboarding, referral lifecycle, tutor accreditation, curriculum matching and dual-mode booking, OTP/QR check-in and live classroom, wrap-up settlement and weekly caps, rewards redemption, and analytics with immutable auditing), end-to-end testing and ISO/IEC 25010:2023 evaluation, and final defense closure.</p>

<div class="fig-container">
    <img src="figure3_gantt.png" style="width: 440pt; height: auto;">
</div>
<div class="fig-caption">Figure 3. Gantt Chart of the LCCB Academix Peer Tutoring and Incentive Ledger System</div>

<div class="section-title">Development Cost</div>

<p>The total development cost amounts to <strong>₱2,900.00</strong>, covering only the fixed and unavoidable expenses of domain registration (₱800.00), web hosting / cloud deployment (₱1,500.00), and physical printing and binding of the research paper (₱600.00). All development labor, system design, database modeling, core coding, testing, and documentation were performed by the researchers at no charge as part of an academic thesis requirement. The application runs on free-tier cloud infrastructure and embedded local PostgreSQL for offline demonstrations, requiring zero commercial software licenses.</p>

<div class="fig-caption">Figure 4. Development Cost of the LCCB Academix Peer Tutoring and Incentive Ledger System</div>

<table>
    <tr>
        <th style="width: 15%;">Item</th>
        <th style="width: 55%;">Particulars</th>
        <th style="width: 30%;">Cost (₱)</th>
    </tr>
    <tr>
        <td class="text-center">1</td>
        <td>Domain registration (1 year)</td>
        <td class="text-right">800.00</td>
    </tr>
    <tr>
        <td class="text-center">2</td>
        <td>Web hosting / cloud deployment</td>
        <td class="text-right">1,500.00</td>
    </tr>
    <tr>
        <td class="text-center">3</td>
        <td>Printing &amp; binding of research papers</td>
        <td class="text-right">600.00</td>
    </tr>
    <tr>
        <td colspan="2" style="font-weight: bold; text-align: right;">Total Development Cost</td>
        <td class="text-right" style="font-weight: bold;">₱2,900.00</td>
    </tr>
</table>

<div class="section-title">Operating Cost</div>

<p>The projected annual operating cost is <strong>₱2,800.00</strong>, accounting for routine upkeep and a maintenance safety margin. This includes a ₱500.00 contingency buffer for physical supplies (voucher slips, evaluation forms) and ₱2,300.00 for deferred annual domain renewal (₱800.00) and web hosting (₱1,500.00). These hosting fees remain non-incurred during initial institutional rollout because the platform operates on free-tier cloud infrastructure (<strong>Render</strong> Node.js web/WebSocket service, <strong>Supabase</strong> managed PostgreSQL with Row Level Security, and <strong>Cloudflare R2</strong> encrypted object storage). Routine maintenance, encrypted database backups (<code>npm run db:backup</code>), rewards inventory updates, and staff orientation are administered by the researchers at zero cost.</p>

<div class="fig-caption">Figure 5. Operating Cost of the LCCB Academix Peer Tutoring and Incentive Ledger System</div>

<table>
    <tr>
        <th style="width: 15%;">Item</th>
        <th style="width: 55%;">Particulars</th>
        <th style="width: 30%;">Annual Cost (₱)</th>
    </tr>
    <tr>
        <td class="text-center">1</td>
        <td>Contingency buffer (repairs, supplies, voucher forms)</td>
        <td class="text-right">500.00</td>
    </tr>
    <tr>
        <td class="text-center">2</td>
        <td>Deferred domain renewal</td>
        <td class="text-right">800.00</td>
    </tr>
    <tr>
        <td class="text-center">3</td>
        <td>Deferred shared web hosting</td>
        <td class="text-right">1,500.00</td>
    </tr>
    <tr>
        <td class="text-center">4</td>
        <td>System maintenance, backups, staff training (researchers)</td>
        <td class="text-right">0.00</td>
    </tr>
    <tr>
        <td colspan="2" style="font-weight: bold; text-align: right;">Total Annual Operating Cost</td>
        <td class="text-right" style="font-weight: bold;">₱2,800.00</td>
    </tr>
</table>

<div class="page-break"></div>

<div class="section-title">Cost-Benefit Analysis</div>

<p>The cost–benefit analysis compares the system's total cash outlay against the tangible annual savings it generates for the college once manual record-keeping is retired.</p>

<p><strong>Tangible Annual Benefits:</strong> The system eliminates four major recurring expenses of the manual process:</p>
<ol>
    <li><strong>Manual encoding:</strong> Staff and faculty encoding of referrals, service-hour certificates, and redemptions consumes approximately 4 hours per week, valued at ₱250.00 per hour, for an annual saving of <strong>₱40,000.00</strong>.</li>
    <li><strong>Paper and printing supplies:</strong> Printed forms, certificates, and approval slips previously used average around 400 pages per term, or <strong>₱8,000.00</strong> per year.</li>
    <li><strong>Dispute reconciliation:</strong> Verified digital check-in and immutable ledgers eliminate disputed and duplicated service-hour claims that typically consume 20 staff hours per year to reconcile, valued at <strong>₱5,000.00</strong>.</li>
    <li><strong>Catalogue inventory reconciliation:</strong> Automated stock decrements and voucher generation remove manual catalog audits during redemption periods, worth roughly <strong>₱3,000.00</strong> per year.</li>
</ol>

<p>The total tangible annual benefit is therefore <strong>₱56,000.00</strong>, exclusive of significant intangible benefits — cryptographic auditability, faster dean decisions, sustained student motivation through transparent recognition, and data-driven deployment of tutors to subjects of greatest need.</p>

<div class="fig-caption">Figure 6. Cost–Benefit Analysis Summary (5-Year Horizon, in Philippine Pesos)</div>

<table>
    <tr>
        <th style="width: 15%;">Year</th>
        <th style="width: 25%;">Recurring Cash Cost (₱)</th>
        <th style="width: 20%;">Total Cost Prev. Cum. (₱)*</th>
        <th style="width: 20%;">Benefit (₱)</th>
        <th style="width: 20%;">Net Cumulative (₱)</th>
    </tr>
    <tr>
        <td class="text-center">0 (build)</td>
        <td class="text-right">2,900.00 (one-time)</td>
        <td class="text-right">2,900.00</td>
        <td class="text-right">0.00</td>
        <td class="text-right">-2,900.00</td>
    </tr>
    <tr>
        <td class="text-center">1</td>
        <td class="text-right">2,800.00</td>
        <td class="text-right">5,700.00</td>
        <td class="text-right">56,000.00</td>
        <td class="text-right">+50,300.00</td>
    </tr>
    <tr>
        <td class="text-center">2</td>
        <td class="text-right">2,800.00</td>
        <td class="text-right">8,500.00</td>
        <td class="text-right">56,000.00</td>
        <td class="text-right">+102,800.00</td>
    </tr>
    <tr>
        <td class="text-center">3</td>
        <td class="text-right">2,800.00</td>
        <td class="text-right">11,300.00</td>
        <td class="text-right">56,000.00</td>
        <td class="text-right">+155,300.00</td>
    </tr>
    <tr>
        <td class="text-center">4</td>
        <td class="text-right">2,800.00</td>
        <td class="text-right">14,100.00</td>
        <td class="text-right">56,000.00</td>
        <td class="text-right">+207,800.00</td>
    </tr>
    <tr>
        <td class="text-center">5</td>
        <td class="text-right">2,800.00</td>
        <td class="text-right">16,900.00</td>
        <td class="text-right">56,000.00</td>
        <td class="text-right">+263,100.00</td>
    </tr>
</table>

<p class="no-indent" style="font-size: 9pt; font-style: italic;">* Cumulative total cost = development cost + cumulative operating cost.</p>

<p><strong>Payback period:</strong> The ₱5,700.00 first-year total cash outlay is fully recovered by the ₱56,000.00 annual tangible savings within approximately the first two (2) months of operation, after which the system yields a net annual benefit of roughly ₱53,200.00 to the college.</p>

<p><strong>Return on Investment (5-year):</strong> (₱263,100.00 &divide; ₱16,900.00) &times; 100 &approx; <strong>1,556.80%</strong> (&approx; <strong>1,557%</strong>), driven primarily by researcher-contributed engineering labor and near-zero recurring cloud overhead relative to the administrative hours displaced.</p>

<div class="page-break"></div>

<div class="chapter-title">
    Webliographies
</div>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Aggarao, B. G., Cenal, X. M. U., de Austria, D. B. B., Reminajes, N. J. P., Tacas, M. U. M., Tindowen, D. S., &amp; Catacutan, K. (2023). Effects of peer-assisted learning activities on the academic skills of accounting students. <em>The Research Probe</em>, <em>3</em>(1), 39–51. https://iiari.org/volume-3-issue-1-june-2023/
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Agripa, D. J. B., &amp; Astillero, S. (2022). Development of employee attendance and management system using Quick Response (QR) code in Sorsogon State University, Castilla Campus, Philippines. <em>European Journal of Education Studies</em>, <em>9</em>(11), 229–243. https://doi.org/10.46827/ejes.v9i11.4545
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Ahsan, K., Akbar, S., Kam, B. H., &amp; Abdulrahman, M. D.-A. (2023). Implementation of micro-credentials in higher education: A systematic literature review. <em>Education and Information Technologies</em>, <em>28</em>(10), 13505–13540. https://doi.org/10.1007/s10639-023-11739-z
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Amin, I., Lusiana, V., Hartono, B., &amp; Wahyu, D. (2024). QR code-based attendance system for contact tracking post-pandemic. <em>CogITo Smart Journal</em>, <em>10</em>(1), 436–450. https://doi.org/10.31154/cogito.v10i1.490.436-450
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Bayona, D. G. (2024). Peer instruction as a transformative approach for enhanced academic performance in General Physics 1. <em>Journal of Interdisciplinary Perspectives</em>, <em>2</em>(11), 343–352. https://doi.org/10.69569/jip.2024.0447
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Bengesai, A. V., Amusa, L. B., &amp; Dhunpath, R. (2023). A meta-analysis on the effect of formal peer learning approaches on course performance in higher education. <em>Cogent Education</em>, <em>10</em>(1), Article 2203990. https://doi.org/10.1080/2331186X.2023.2203990
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Danga, M. O. (2022). Peer tutoring: Its effects on academic performance of 5th grade students in mathematics at Sanchez Mira Central Elementary School. <em>AIDE Interdisciplinary Research Journal</em>, <em>2</em>(1). https://doi.org/10.56648/aide-irj.v2i1.17
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
International Organization for Standardization. (2023). <em>ISO/IEC 25010:2023 — Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model</em>. https://www.iso.org/standard/78176.html
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Li, L., Hew, K. F., &amp; Du, J. (2024). Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency: A meta-analysis and systematic review. <em>Educational Technology Research and Development</em>, <em>72</em>(2), 765–796. https://doi.org/10.1007/s11423-023-10337-7
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Lodderstedt, T., Bradley, J., Labunets, A., &amp; Fett, D. (2025). <em>RFC 9700: Best current practice for OAuth 2.0 security</em>. Internet Engineering Task Force (IETF). https://www.rfc-editor.org/rfc/rfc9700
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Nwabuwe, A., Sanghera, B., Alade, T., &amp; Olajide, F. (2023). Fraud mitigation in attendance monitoring systems using dynamic QR code, geofencing and IMEI technologies. <em>International Journal of Advanced Computer Science and Applications</em>, <em>14</em>(4), 905–914. https://doi.org/10.14569/IJACSA.2023.01404104
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Potutan, F. L., Jr., &amp; Macagba, S., III. (2025). Peer tutoring day: Perceptions and its effectiveness on the academic performance of students in learning high school physics. <em>International Research Journal of Science, Technology, Education, and Management</em>, <em>5</em>(1), 126–136. https://doi.org/10.5281/zenodo.15193230
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Sapid, M. J., Guarin, C. A., Tibay, D. S., Solon, A., Abalo, K. R., &amp; Cabanilla, A., Jr. (2024). The lived experiences of “Tara, Basa!” tutors: Challenges and chances. <em>International Journal of Multidisciplinary Research and Growth Evaluation</em>, <em>5</em>(6), 1020–1027. https://doi.org/10.54660/IJMRGE.2024.5.6.1020-1027
</p>

<p class="no-indent" style="margin-left: 0.5in; text-indent: -0.5in; margin-bottom: 8pt;">
Zhang, C., Sun, N., Jiang, Y., Liu, H., &amp; Huang, Q. (2025). The impact of peer tutoring programs on students' academic performance in higher education: A meta-analysis. <em>The Asia-Pacific Education Researcher</em>, <em>34</em>, 1495–1506. https://doi.org/10.1007/s40299-024-00960-0
</p>

</body>
</html>
"""

archive = pymupdf.Archive()
archive.add(r'C:\Windows\Fonts')
archive.add(EXTRACTED_DIR)

story = pymupdf.Story(html=HTML_CONTENT, archive=archive)
temp_pdf = os.path.join(DOCS_DIR, 'temp_unpaginated.pdf')
writer = pymupdf.DocumentWriter(temp_pdf)

mediabox = pymupdf.Rect(0, 0, 612, 792)
rect = pymupdf.Rect(72, 72, 540, 720)

story.write(writer, lambda rno, filled: (mediabox, rect, None))
writer.close()

doc = pymupdf.open(temp_pdf)
total_pages = len(doc)

doc.save(OUT_PDF_DOCS, garbage=4, deflate=True)
doc.save(OUT_PDF_ROOT, garbage=4, deflate=True)
doc.close()

try:
    if os.path.exists(temp_pdf):
        os.remove(temp_pdf)
except Exception:
    pass

print(f"Successfully generated updated PDF with {total_pages} pages!")
print(f"1. {OUT_PDF_DOCS}")
print(f"2. {OUT_PDF_ROOT}")
