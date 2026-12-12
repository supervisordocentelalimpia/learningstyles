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

## Participant passwords

Registration now requires full name, national identity number, a participant-chosen password (8–128 characters, entered once). Returning participants sign in with their registered identity number and password. Use the same V/E prefix if entered at enrollment; punctuation and case of the ID are normalized. Passwords are case-sensitive and not trimmed. No uppercase, number or symbol combination is required. The form has a show-password checkbox. Obvious common passwords and passwords containing the registered ID are rejected in the interface. Use a unique, preferably longer passphrase and a password manager. The minimum length is a usability trade-off for this small course; it does not make the API a hardened identity service.

The browser derives a 256-bit bearer credential using PBKDF2-HMAC-SHA-256 (600,000 iterations), with the course-specific domain and normalized ID as salt. The API stores only the SHA-256 hash of that credential in the existing credential-hash column. Neither the plaintext password nor confirmation is sent or stored. The browser retains the derived bearer credential to remember the session; it must be protected like a password. This is a lightweight course access mechanism, not a fully featured identity provider with MFA or server-side per-account rate limits. Do not reuse sensitive passwords. The registration/login flow works with the existing JSON API because it uses the same register/resume operations.

**Existing accounts:** sign in with the previous short or long recovery code in the secondary access-code option, or reopen a browser that already has the session. Set your own password from the introduction. For password changes and migration, the updated Code.gs must be deployed to the same /exec URL. Update Code.gs, save, then Deploy > Manage deployments > Edit > New version > Deploy. No new spreadsheet or schema changes are necessary. If this API update has not happened, the old credential remains valid. Password changes replace the hash in column E only, preserve all course records, and invalidate previous credentials. If a password-change response is lost, try signing in using the new password.

**Forgotten password:** after verifying the participant's identity, the administrator can issue a temporary access code through the optional RecoveryAdmin.gs menu (select a participant row, Course recovery > Issue temporary access code). The participant uses the secondary access-code form and chooses a new password. Do not authenticate a recovery request using national ID alone. The code remains valid until replaced; send it privately, and have the participant set a new password promptly. Install the optional utility in the existing spreadsheet-bound Apps Script editor, save and reload the sheet. Merge with an existing onOpen rather than defining two. The utility must be tested in a private test spreadsheet.

The page no longer displays the course URL or a copy-link button. The canonical link is unchanged, and utm_* tracking parameters are removed on load.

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
