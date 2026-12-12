# LEARNING STYLES

Self-paced EFL professional development. **4 academic hours / 240 planned minutes (60 minutes per hour).** Curriculum 2.0.

## Official course

[Open Learning Styles](https://supervisordocentelalimpia.github.io/learningstyles/). The full course, registration form, diagnostics, lessons and certificate interface are hosted on GitHub Pages. No participant is redirected to an Apps Script web page. The browser sends registration and assessment requests as HTTPS POST JSON bodies to the Apps Script endpoint configured in course.json. Only the API communicates with the private spreadsheet. The standalone preview.html file is for testing without personal information and cannot issue a verified certificate.

## Required update to the existing Apps Script deployment

The old version rendered the entire site through Apps Script and could fail to load remote files. The new Code.gs is a self-contained JSON service, with the assessment answer manifest bundled. It does not retrieve the HTML or curriculum from GitHub.

1. In the existing private spreadsheet, open Extensions > Apps Script and replace all of Code.gs with [apps-script/Code.gs](apps-script/Code.gs). Save.
2. Select the function **setupCourse** and Run. Approve permissions. This binds the private spreadsheet and validates the existing Enrollments and Course Events headers. Do not share the spreadsheet publicly.
3. Deploy > Manage deployments > Edit (pencil) > New version. Execute as the owner. For requests from GitHub Pages without Google login, the web app must allow anonymous access (Anyone), if permitted by your organization's policy. Do not change the spreadsheet's sharing settings. If anonymous web apps are prohibited, do not bypass the policy; use an approved authenticated hosting architecture.
4. Deploy the new version, retaining the existing /exec endpoint. Open /exec directly to check the health response. Expected: {"ok":true,"data":{"service":"learning-styles","apiVersion":2,"version":"2.0","ready":true}}. A JSON response, not a second course page, is correct. If setup is incomplete or headers do not match, the health response reports the category without exposing IDs.
5. Open GitHub Pages and test registration with a fictitious participant in a separate private test spreadsheet before distributing the production course. Confirm that enrollment, diagnostic, assessment, certificate and download request are recorded. The browser reports a connection failure rather than falsely confirming registration.

The web app is deliberately not a public spreadsheet. The API validates submitted data; recovery tokens authenticate access to individual enrollment records, are hashed in the sheet, and must be treated as passwords. Anonymous enrollment is not identity verification. Limit distribution to intended participants, restrict administrative access, define retention and monitor for unauthorized/spam registrations. The course is open-resource, not a proctored exam. Answer keys in the public curriculum are inspectable. Do not put national IDs or credentials into the repository or URL.

## Short recovery codes

New registrations use a random 16-character code, displayed in four groups of four, with no 0, 1, I or O. The browser derives the existing 64-character API token from this code using SHA-256 with the domain prefix learning-styles/recovery/v1:. The API and sheet schema do not change; previously issued 64-character codes remain valid until explicitly replaced. The short code has 80 bits of random entropy. It is an access credential, not an identifier. Keep it private. Do not recover accounts using national ID alone.

After registration the participant sees the code and can copy it or save a private text file. Reopening the same browser normally restores the session. A new browser accepts either code format, ignoring spaces, hyphens and case. Unsynchronized local work remains on its original browser.

**If a participant loses the code:** the administrator can install the optional [RecoveryAdmin.gs](apps-script/RecoveryAdmin.gs) in the existing spreadsheet-bound Apps Script project (add a script file, paste, save, reload the private spreadsheet). If the project already defines onOpen, merge only the menu creation into it rather than defining onOpen twice. After identity verification, select a single row in Enrollments, choose Course recovery > Replace selected participant code, and confirm. The tool replaces only the stored credential hash, preserves grades and progress, and attempts to record RECOVERY_REISSUED in Course Events. Deliver the new code privately. The old credential becomes invalid. No new web app deployment is needed for this optional editor-only tool; the existing Code.gs JSON API must already be deployed. Test on a private test spreadsheet before using it on a real participant.

The course removes utm_* tracking parameters from its address bar on load and includes a Copy course link button using the canonical URL.

## Curriculum

Orientation and Diagnostic Test 1: 20 min; four modules of 50 min each (Foundations, Visual Learners, Auditory Learners, Kinesthetic Learners); Diagnostic Test 2: 20 min. Total 240 planned minutes, not verified seat time.

Diagnostic Test 1 is ungraded and shows a completion confirmation only. Its score is recorded in the private sheet but omitted from participant API responses until the first final assessment. Diagnostic Test 2 displays both scores and percentage-point change, overall and by domain. The first final attempt is retained for comparison, the best final score is used for certification. The same questions with shuffled choices/order may create familiarity effects.

Learning preferences are scored transparently, one unweighted point per chosen category, not a validated diagnostic instrument. Module 1 includes three automatically corrected activation questions rather than an unreviewed brainstorm. Each module has a referenced video, a link to the original source, an alternative study resource and an automatically corrected question before completion. Video availability and embedding depend on the publisher and browser. No narrated slides or reset button.

Adaptive Learn uses recognition, application, typed recall, delayed repetition of errors and scheduled review. Certification requires all study components, initial mastery, at least 80% in each module quiz and at least 80% in the final assessment. Use the same browser and device to preserve local progress; a private recovery code restores synchronized records. No reset of the existing storage namespace.

## Files
- index.html: hosted application, in-page registration, diagnostic comparison.
- course.json: curriculum, references, video sources, checks and assessment bank.
- preview.html: standalone embedded-data preview.
- apps-script/Code.gs: self-contained JSON API for the existing sheet.
- tests/release.cjs: release consistency checks.

When changing graded assessment answers, update the bundled grading manifest in Code.gs and deploy the API again. When changing course content, regenerate preview.html. Do not claim production testing before verifying the actual browser-to-Apps-Script connection and video playback.
