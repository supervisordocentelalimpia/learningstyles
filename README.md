# LEARNING STYLES

Self-paced EFL professional development. **4 academic hours / 240 planned minutes (60 minutes per hour).** Version 1.1.

## Preview
Download [preview.html](preview.html) and open it in a current browser. No real registration or verified certificates are issued in preview mode. External videos and some narration voices require internet. Local browser storage is used for progress.

For static hosting, enable GitHub Pages at Settings → Pages → Source: GitHub Actions. Static hosting is only a preview; for registration, recorded grades and certificates use the Apps Script web app below.

## Administrative deployment
1. Open the private administrative spreadsheet prepared for this course. Keep the Enrollments and Course Events headers intact. Do not share the spreadsheet publicly.
2. Extensions → Apps Script. Replace the entire Code.gs with [apps-script/Code.gs](apps-script/Code.gs). Save.
3. Run setupCourse_ from the editor and authorize the requested permissions. If the function is unavailable, set Project Settings → Script Properties → COURSE_SHEET_ID to the spreadsheet ID. Optional COURSE_REF pins a trusted Git commit SHA instead of main; pin a reviewed release for production.
4. Deploy → New deployment → Web app. Execute as the spreadsheet owner and limit access to the intended audience (prefer the managed Workspace organization). Do not grant participants access to the spreadsheet.
5. Open the generated /exec URL. Test registration, resume, progress, quiz grading, certification and verification with a fictitious participant in a separate private test spreadsheet with identical headers before distributing the production URL.

## Curriculum
- Introduction and reflection: 10 min
- Four modules: 50 min each (15 reading, 10 video/narrated lesson, 15 adaptive practice, 10 module quiz)
- Final assessment: 30 min
- Total: 240 planned minutes. This is workload, not verified seat time.

32 flashcards, 48 assessment items (32 module and 16 final), and 23 references. Initial mastery uses recognition, application and typed recall. Errors are requeued and future reviews scheduled. Certification requires all module activities, initial mastery, at least 80% in each module quiz and the final assessment. Grades are rounded to whole percentages. This is open-resource PD, not a proctored exam or verification of actual teaching competence.

## Data handling
Real registrations are stored in the private sheet; only a hash of the recovery token is stored server-side. The token grants access to the participant's record; treat it as a password. Verification returns the code, masked initials and issue date. No personal records, spreadsheet ID, credentials or recovery tokens are included in GitHub files. Download counts record requested PDF/print actions, not proof of actual opening or printing. Progress is self-reported by the client; assessment answers are graded server-side, but the public curriculum includes answer keys. Restrict access and retention appropriately.

## Editing
- course.json: curriculum, references, video sources, narrated slide scripts, cards and question banks.
- index.html: responsive interface, adaptive scheduler, progress state and PDF generation.
- preview.html: standalone snapshot; regenerate after changes to the first two files.
- apps-script/Code.gs: private administrative integration.

Flashcards use original schematic SVGs. Narrated lessons provide English speech synthesis and transcripts; voice availability depends on the device. Two YouTube lessons are embedded and two British Council lessons linked. No generated MP4 files are included.

## Validation
34 simulated frontend JavaScript checks passed, covering totals, gating, adaptive progression, requeueing, review dates, preferences, assessment scores and PDF structure. 25 mock backend checks passed for registration, authorization, duplicate prevention, progress, grading, retry idempotency, issuing, verification, download requests and resuming. No fictitious entries were written to the real sheet. Real-browser rendering/audio and deployed authorization remain unverified. Complete acceptance testing after deployment.
