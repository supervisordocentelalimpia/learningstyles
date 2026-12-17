# Learning Styles Self-Paced Course

Self-paced EFL professional development. Curriculum 2.0.

## Official course

[Open Learning Styles](https://supervisordocentelalimpia.github.io/learningstyles/). The full course, registration form, diagnostics, lessons and certificate interface are hosted on GitHub Pages. No participant is redirected to an Apps Script web page. The browser sends registration and assessment requests as HTTPS POST JSON bodies to the Apps Script endpoint configured in course.json. Only the API communicates with the private spreadsheet. The standalone preview.html file is for testing without personal information and cannot issue a verified certificate.


## Password-account update (December 2026)

The official course now supports a numeric national ID as username, full name, institutional email and a participant-chosen password (8–128 characters, no required character classes). The browser derives a credential with PBKDF2-SHA256, and the service stores a salted, server-peppered verifier instead of the password. Login creates a separate random session credential; five failed password attempts lock that account for 15 minutes. Do not share the enrollment spreadsheet.

**Activation:** First make the Learning Styles Course spreadsheet restricted (no public or domain-wide link access). Then copy [apps-script/Code.gs](apps-script/Code.gs) into its bound Apps Script project, save, run `setupCourse` (authorize the Drive read scope needed to verify that sharing is private), and deploy a new version of the existing web app using its existing /exec URL. The additional columns W:AA hold institutional email and password technical metadata; setup will not overwrite occupied columns and it checks sharing before creating them. Do not regenerate COURSE_ACCESS_SECRET or delete previous enrollment or event rows. Health must report `passwordAccounts:true` before the frontend activates the new form. Until then the old access-code flow remains available, avoiding a production outage.

Existing participants: use the previous four-character code or existing legacy recovery credentials once, then set a password on the signed-in overview. Their enrollment ID, progress, assessments and certificate remain unchanged; the former short code is retired only after migration. The numeric login also checks previously stored V/E-prefixed IDs; ambiguous duplicate identities must be resolved by the administrator. Password recovery currently requires contacting the administrator (no public password reset endpoint). Test the migration and positive login with a fictitious participant in a private test spreadsheet before widespread distribution. Do not sign in with or disclose real participant credentials during testing.

## Required update to the existing Apps Script deployment

The old version rendered the entire site through Apps Script and could fail to load remote files. The new Code.gs is a self-contained JSON service, with the assessment answer manifest bundled. It does not retrieve the HTML or curriculum from GitHub.

1. In the existing private spreadsheet, open Extensions > Apps Script and replace all of Code.gs with [apps-script/Code.gs](apps-script/Code.gs). Save.
2. Select the function **setupCourse** and Run. Approve permissions. This binds the private spreadsheet and validates the existing Enrollments and Course Events headers. Do not share the spreadsheet publicly.
3. Deploy > Manage deployments > Edit (pencil) > New version. Execute as the owner. For requests from GitHub Pages without Google login, the web app must allow anonymous access (Anyone), if permitted by your organization's policy. Do not change the spreadsheet's sharing settings. If anonymous web apps are prohibited, do not bypass the policy; use an approved authenticated hosting architecture.
4. Deploy the new version, retaining the existing /exec endpoint. Open /exec directly to check the health response. Expected: a JSON response with ok:true, ready:true and shortCodes:true. A JSON response, not a second course page, is correct. If setup is incomplete or headers do not match, the health response reports the category without exposing IDs.
5. Open GitHub Pages and test registration with a fictitious participant in a separate private test spreadsheet before distributing the production course. Confirm that enrollment, diagnostic, assessment, certificate and download request are recorded. The browser reports a connection failure rather than falsely confirming registration.

The web app is deliberately not a public spreadsheet. The API validates submitted data; recovery tokens authenticate access to individual enrollment records, are hashed in the sheet, and must be treated as passwords. Anonymous enrollment is not identity verification. Limit distribution to intended participants, restrict administrative access, define retention and monitor for unauthorized/spam registrations. The course is open-resource, not a proctored exam. Answer keys in the public curriculum are inspectable. Do not put national IDs or credentials into the repository or URL.

## Four-character access codes

Participants enter only their full name and national identity number, with consent. The server assigns a unique active four-character code containing letters and digits, excluding 0, 1, I and O. On another device, they sign in with the same registered national identity number (including the same V/E prefix if entered) and the code. Codes are case-insensitive. Returning on the same browser normally restores the session. The introduction displays the participant's code and a Copy code button; the course URL is not displayed.

**Required deployment:** replace Code.gs with the updated file, save, run setupCourse, authorize if prompted, then Deploy > Manage deployments > Edit > New version > Deploy. Retain the existing /exec URL. setupCourse adds four private technical columns S:V to Enrollments only if those columns are unoccupied, and generates a server-only HMAC secret in Script Properties. It does not change A:R or delete any records. Do not remove or regenerate COURSE_ACCESS_SECRET. Keep the spreadsheet and script project private. The public health response should include shortCodes:true.

Codes are generated from a keyed HMAC and checked for collisions under a script lock. The sheet stores a keyed code tag, counter, failed attempts, and retry time, not the four-character code itself. The API issues a separate long session credential and stores its hash. Five consecutive incorrect attempts suspend code login for 15 minutes; ten require administrator recovery. Successful login clears the count. The four-character code has limited entropy: it is intended only for this low-stakes course, is not strong authentication, and must be paired with the ID. Do not use this mechanism for sensitive/high-stakes records or treat an ID as verified identity. Keep both details private and restrict access to the administrative sheet.

**Existing accounts:** reopening a signed-in browser or using the secondary legacy sign-in with a previously created password or 16/64-character recovery code assigns a new code after the updated backend is deployed. The enrollment, progress and certificates remain unchanged. After the first four-character sign-in the old session credential is replaced; other devices using the old credential must sign in again. No re-registration is necessary.

**Forgotten or locked code:** after identity verification, the administrator can issue a replacement through the optional RecoveryAdmin.gs menu (select one row in Enrollments, Course recovery > Replace participant access code). Replace any older RecoveryAdmin.gs version with the updated file; save and reload the sheet, and merge an existing onOpen rather than defining two. The replacement revokes the old code and session credential, clears locks and preserves course records. Deliver the new code privately. Do not allow unauthenticated recovery based on national ID alone.

The page still removes utm_* tracking parameters from its address bar. No course-link copy button is displayed.

## Curriculum

The course starts with orientation and Diagnostic Test 1. The four study modules follow: Foundations, Visual Learners, Auditory Learners, and Kinesthetic Learners. Each module goes from Flashcards to Learn, Video lesson, Readings, and Quiz. Diagnostic Test 2 closes the learning pathway.

Diagnostic Test 1 is ungraded and shows a completion confirmation only. Its score is recorded in the private sheet but omitted from participant API responses until the first final assessment. Diagnostic Test 2 displays both scores and percentage-point change, overall and by domain. The first final attempt is retained for comparison, the best final score is used for certification. The same questions with shuffled choices/order may create familiarity effects.

Learning preferences are scored transparently, one unweighted point per chosen category, not a validated diagnostic instrument. Module 1 includes three automatically corrected activation questions rather than an unreviewed brainstorm. Each module has a referenced video, a link to the original source, an alternative study resource and an automatically corrected question before completion. Video availability and embedding depend on the publisher and browser. No narrated slides or reset button.

Adaptive Learn uses recognition, application, typed recall, delayed repetition of errors and scheduled review. Certification requires all study components, initial mastery, at least 80% in each module quiz and at least 80% in the final assessment. Completed study milestones, submitted scores, quiz drafts and the current activity are synchronized with the course account when the deployed service reports syncProtocol: 1. Sign in on another device to restore the last server-confirmed snapshot. Unsynced changes remain on the original device. The existing storage namespace is unchanged.

## Files
- index.html: hosted application, in-page registration, diagnostic comparison.
- course.json: curriculum, references, video sources, checks and assessment bank.
- preview.html: standalone embedded-data preview.
- apps-script/Code.gs: self-contained JSON API for the existing sheet.
- tests/release.cjs: release consistency checks.

When changing graded assessment answers, update the bundled grading manifest in Code.gs and deploy the API again. When changing course content, regenerate preview.html. Do not claim production testing before verifying the actual browser-to-Apps-Script connection and video playback.

## Flow and autosave release

Deploy the updated `apps-script/Code.gs` to the **existing** Apps Script web app (Manage deployments → Edit → New version → Deploy). No new sheet, setup, secret, or migration is required if password accounts are already enabled. Confirm the /exec health response contains `passwordAccounts: true` and `syncProtocol: 1`. Until then, the frontend can save study milestones using the existing protocol but correctly marks drafts as pending on the device.

The non-graded UI snapshot lives in the existing progress JSON. It contains validated quiz order, option order, submitted attempt ID, answers and question position, activity and flashcard location, practice state, and preferences. Scores and certificate eligibility are still determined by the server. On a retry of an uncertain quiz submission the client first checks the attempt in the existing Course Events registry, then submits the same attempt identifier if absent. The server also returns the archived result of duplicate requests. No password, identity number, or email is included in the UI snapshot or public verification.

Run `node tests/release.cjs` before publishing. It runs curriculum, preview, navigation, password, draft sync, old credential and assessment status checks against mock Sheets; it is not proof of a live deployment or real-device compatibility.
