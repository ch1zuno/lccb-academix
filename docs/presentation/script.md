# LCCB Academix Pitch Script & Timing Guide

- **Occasion:** ITS 222 System Analysis and Design Defense (La Consolacion College Bacolod)
- **Presenters:** Cemer Daniel Miranda (Project Manager) & Jose Ady Tornea (Project Assistant)
- **Adviser:** Mrs. Bethel B. Tisuela, MSCS
- **Total Spoken Words (Slides 1 to 9):** **631 words** (strictly under 700 limit)
- **Estimated Run Time at 140 WPM:** **4:30** (with `(CUT IF LONG)` lines dropped: **548 words / 3:55**)

## Timing Table

| Slide | Title | Speaker | Clock | Budget | Words | Cuttable |
| :--- | :--- | :--- | :--- | :--- | ---: | ---: |
| 1 | LCCB Academix | JOSE | 0:00 to 0:10 | 0:10 | 37 | 31 |
| 2 | Tutoring happens, but nothing proves it | JOSE | 0:10 to 0:40 | 0:30 | 63 | 54 |
| 3 | One platform for the whole cycle | JOSE | 0:40 to 1:10 | 0:30 | 69 | 55 |
| 4 | Referral and matching | JOSE | 1:10 to 1:45 | 0:35 | 74 | 67 |
| 5 | Both people must show up, and the system proves it | CEMER | 1:45 to 2:25 | 0:40 | 77 | 68 |
| 6 | One wrap-up closes the session | CEMER | 2:25 to 3:05 | 0:40 | 94 | 84 |
| 7 | Rewards and accreditation | JOSE | 3:05 to 3:40 | 0:35 | 75 | 66 |
| 8 | Oversight and security | CEMER | 3:40 to 4:10 | 0:30 | 72 | 64 |
| 9 | Impact and close | BOTH | 4:10 to 4:40 | 0:30 | 70 | 59 |

---

## Slide 1: LCCB Academix

**Speaker:** `JOSE` | **Clock:** 0:00 to 0:10 (0:10) | **Words:** 37

Good day panel and teachers. We are Jose Ady Tornea and Cemer Daniel Miranda. This is LCCB Academix, our peer tutoring and incentive ledger for La Consolacion College Bacolod. (CUT IF LONG) Built for ITS 222 under Mrs. Bethel Tisuela.

## Slide 2: Tutoring happens, but nothing proves it

**Speaker:** `JOSE` | **Clock:** 0:10 to 0:40 (0:30) | **Words:** 63

Peer tutoring already happens on campus, yet almost nothing proves it. Teachers send referrals through paper slips and group chats. Students find tutors only by word of mouth. Attendance runs on the honor system, while service hours sit in scattered spreadsheets. (CUT IF LONG) When terms end, staff spend hours reconciling missing logs. The result is an invisible program: real academic help with no official record.

## Slide 3: One platform for the whole cycle

**Speaker:** `JOSE` | **Clock:** 0:40 to 1:10 (0:30) | **Words:** 69

We built one platform to run the complete cycle from end to end. It connects faculty referrals, tutor matching, verified check-in, session wrap-up, community points, and campus rewards. Only accredited tutors feed into that pool. Faculty, learners, tutors, the superadmin, a biometric device, and the public landing page all work off one source of truth. (CUT IF LONG) Every point and decision lands in one ledger nobody can edit, also called append-only.

## Slide 4: Referral and matching

**Speaker:** `JOSE` | **Clock:** 1:10 to 1:45 (0:35) | **Words:** 74

The cycle starts with two role-specific screens. On the left, faculty flag at-risk students on a referral board tracking flagged, assigned, in-progress, and resolved cases with remaining hours and CSV export. On the right, learners use a mobile matching wizard that only lists accredited, available tutors. Our server enforces two hard rules: only verified tutors can accept bookings, and double-booking the same slot or room is blocked. (CUT IF LONG) That removes informal matching and schedule clashes.

## Slide 5: Both people must show up, and the system proves it

**Speaker:** `CEMER` | **Clock:** 1:45 to 2:25 (0:40) | **Words:** 77

To end honor-system attendance, both people must prove they showed up. The tutor generates a single-use twelve-digit code or QR code that expires in ten minutes. Both the tutor and learner confirm it before the session clock starts. For campus labs without phones, we also support a biometric fingerprint device channel. Sessions run either in our online live classroom or in eight approved campus venues for face-to-face meetings. (CUT IF LONG) Reusing a code is rejected immediately on the server.

## Slide 6: One wrap-up closes the session

**Speaker:** `CEMER` | **Clock:** 2:25 to 3:05 (0:40) | **Words:** 94

When the session ends, one atomic wrap-up updates everything together. The tutor logs notes and the learner submits a one-to-five rating. Referral hours deduct automatically and the referral resolves once hours hit zero. Points then post to a ledger nobody can edit or delete because database triggers block changes: fifty points for the tutor, twenty-five for the learner, plus milestone badges. To stop point farming, sessions must pass a five-minute floor and stay under weekly caps of five hundred and two hundred fifty points. (CUT IF LONG) Short sessions are flagged for faculty review with zero points.

## Slide 7: Rewards and accreditation

**Speaker:** `JOSE` | **Clock:** 3:05 to 3:40 (0:35) | **Words:** 75

Points matter because students can redeem real campus perks, including library passes, free photocopying, printing credits, and cafeteria vouchers. The server locks item stock and wallet balance during redemption and issues a unique claim voucher code. On the right, tutor accreditation protects quality. Applicants pick subjects, upload encrypted documents, and take a thirty-minute, fifteen-question exam graded strictly on the server so answers never reach the browser. (CUT IF LONG) The superadmin then approves and records the dean's certification.

## Slide 8: Oversight and security

**Speaker:** `CEMER` | **Clock:** 3:40 to 4:10 (0:30) | **Words:** 72

Administrators see live impact on one dashboard: active tutors, monthly sessions, points issued, referral recovery rate, six-week trends, and department breakdowns. A public landing page also shows anonymous community totals without exposing student data. Security is built into every layer: role-based access, HttpOnly cookie sessions with token versioning, superadmin two-factor login, encrypted documents, and a permanent audit log aligned with RA 10173 privacy rules. (CUT IF LONG) Revoking a session signs a user out immediately.

## Slide 9: Impact and close

**Speaker:** `BOTH` | **Clock:** 4:10 to 4:40 (0:30) | **Words:** 70

JOSE: Financially, our estimated one-time build cost is two thousand nine hundred pesos, with about two thousand eight hundred pesos per year to operate on free-tier cloud hosting. Retiring paper logs and manual encoding saves an estimated fifty-six thousand pesos a year, paying back in roughly two months. (CUT IF LONG) CEMER: Next, we aim for a live pilot in one LCCB class. BOTH: LCCB Academix delivers tutoring that is recorded, verified, and rewarded. Thank you.
