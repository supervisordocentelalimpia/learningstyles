# LEARNING STYLES

Self-paced EFL professional development. **4 academic hours / 240 planned minutes (60 minutes per hour).** Release 2.0.

## Course pathway

- Registration, orientation, diagnostic: 20 min.
- Module 1 — Learning Styles: Approaches & Facts: 50 min.
- Module 2 — Visual Learners: 50 min.
- Module 3 — Auditory Learners: 50 min.
- Module 4 — Kinesthetic Learners: 50 min.
- Final assessment and comparison: 20 min.

Each module includes readings, video lessons, flashcards, adaptive Learn, and a quiz. The course discusses preferences critically, without assuming matching instruction to a fixed sensory type improves learning. The initial diagnostic is not graded. The first final attempt is compared with the diagnostic overall and by domain; both use the same items with shuffled order and choices. Practice effects are possible. The best final score counts toward certification.

The original 12-item preference questionnaire assigns one unweighted point per selected category; each score is choices in category divided by 12, multiplied by 100. It has no psychometric validation, norms, or diagnostic cutoffs. The donut and item-by-item scoring make that transparent.

## Preview and official course

[GitHub Pages](https://supervisordocentelalimpia.github.io/learningstyles/) and [preview.html](preview.html) are previews; they do not collect national IDs or issue verified certificates. For actual registration, learners open the existing Apps Script web app's /exec URL. The public preview's Start the course button opens the official registration URL configured in course.json. [Official registration and course](https://script.google.com/macros/s/AKfycbwuZSfzg8DmH2TU4MTL4BS0Wp_XX4xjv3Z8_AQWX5WVVp6iKvd7popDaX4yZhaZuOgozA/exec). Never embed credentials or personal records.

The official Apps Script home page collects full name, national identity number and consent before the diagnostic. The server already uses the existing Enrollments and Course Events sheets. Do not change their original headers. No spreadsheet rebuild is needed.

## Update an already deployed Apps Script

The previous backend can serve the updated frontend and grade the new module/final quizzes when COURSE_REF is main, but it does not record diagnostic or first-final domain results on the server. They remain local until the new backend is deployed.

To enable full before/after tracking, replace Code.gs in the existing bound Apps Script project with [apps-script/Code.gs](apps-script/Code.gs). Save. Keep the existing COURSE_SHEET_ID script property. If COURSE_REF pins an older SHA, set it to the reviewed release or main. Deploy > Manage deployments > Edit > New version > Deploy; keep the existing deployment and URL. Execute as owner, restrict access to authorized learners. No new spreadsheet or new registration scheme is needed. If setup has never been completed, run setupCourse_ from the editor or set COURSE_SHEET_ID directly.

The updated backend stores the baseline and first-final result in the existing Progress JSON column and logs DIAGNOSTIC and FIRST_FINAL events. Late baseline synchronization is marked as such. The original worksheet schema is unchanged. Verify with a fictitious participant in a separate private test spreadsheet before distributing the production link.

## Progress and data handling

Use the same browser and device, avoid private mode, do not clear site data. There is no reset-preview button. Recovery codes can restore server-recorded enrollment progress. Version 1.1 local data remains under its original storage key; the revised curriculum uses a separate 2.0 namespace so earlier unrelated assessment results are not mislabeled as mastery of the new curriculum.

Registration and verified certificates require the Apps Script version. National ID is stored in the restricted sheet, not public verification. Recovery tokens are hashed server-side; treat the private recovery code like a password. Preview certificates are clearly unverified. Course Events records requested downloads/prints, not evidence that a file was opened.

## Video and references

Each video lesson has the original source link and a relevant alternative study activity if the embed fails. Video publishers, network and browser policies can restrict playback. The introductory video was provided by the course administrator; its playback has not been independently confirmed. The other video links reference SEAL, British Council TeachingEnglish and ProLiteracy. No narrated slide lessons are included. Flashcards retain English speech synthesis where the browser supports it.

Edit course.json for content and video links (replaceWith accepts an HTTPS MP4/WebM or supported YouTube URL). Edit index.html for the interface. Regenerate preview.html after changes. favicon.svg is the course icon. Do not publish identity records.

## Validation

Release 2.0 passed 58 simulated frontend checks and 28 mock backend checks, including diagnostic gating, adaptive practice, before/after comparison, retained first attempt, score calculation, preference scoring, certificate eligibility and recovery. No test participant was written to the actual spreadsheet. Live Google deployment, embedded video playback and device-specific audio require production acceptance testing.
