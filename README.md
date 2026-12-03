# Form — gym journal

Requires Node 24+. A responsive member and trainer prototype built from `Gym_Dashboards_Design_Prompt.md` and the supplied journal photographs.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Sign up as a member or trainer, or log in to your saved account. Choose **Explore the sample journal** to review illustrative Indian member profiles and a sample assigned workout. Choose **Member** or **Trainer** when logging in to open the corresponding workspace.

The app includes onboarding, planner, habits, the 100-day challenge, weight tracking, measurements, monthly review, workout logging, nutrition and wellness, plus trainer assignments and submitted-log review. Plans and member logs are separate records; later plan changes preserve submitted actuals and the original plan snapshot.

By default, accounts and journals are saved **only in this browser** using localStorage. Login is scoped to the current browser tab; password verification uses salted PBKDF2 hashes. This browser prototype does not provide a server authentication boundary or cross-device sync. Clearing site data removes the local accounts and journals. The default works on Vercel without a database, and member/trainer profiles can share records within the same browser. Sample access remains memory-only and separate.

**Optional server mode:** set `NEXT_PUBLIC_ACCOUNT_MODE=server` before building on a persistent Node host. In this mode, accounts and journals are saved on the server in SQLite. Passwords use salted scrypt hashes; sessions use opaque HTTP-only cookies. Members share access by entering a trainer’s code under **My profile → Your trainer** and can stop sharing there. Trainers only access explicitly linked journals. Each account has its own journal; the internal `alex:date` workout key is local to that journal, never a global member identifier.

Both views edit the same saved records within their configured storage mode. Updates refresh about every 1.5 seconds; unrelated sections merge and overlapping edits require review. A conflict keeps unsaved edits on screen with download and version-choice controls. Trainer assignments and member actual logs remain separate, preserving the original plan snapshot. Sample access uses memory only and never populates real accounts.

For **server-mode deployment**, run a Node 24+ server with **one shared persistent disk** and set `FORM_DATA_DIR` to its absolute path. The directory contains accounts, journals, encrypted wearable credentials, and reminder data. Back it up with SQLite-aware tooling, protect its permissions, and serve the app through HTTPS. Ephemeral/serverless filesystems or multiple independent replicas do not provide durable cross-device sync with this storage adapter. No public deployment is performed by these changes. Password reset and email verification are not implemented.

WHOOP connections are stored against the signed-in owner and shared with authorized trainers. Configure the existing WHOOP environment variables for live readings. Smart-bottle setup remains pending integration and its preview is illustrative. Push permissions and subscriptions remain device-specific; saved reminder preferences are visible to the trainer.

```sh
npm run build
npm run typecheck
npx playwright install chromium
npm test
```

For the field checklist, trainer/member walkthrough and unresolved product decisions, see [HANDOFF.md](HANDOFF.md). The visual system is documented in [DESIGN.md](DESIGN.md).

Health cards, morning photo check-ins, gut tracking and scheduled push reminders are described in [HEALTH.md](HEALTH.md). The dev/start commands also run the reminder worker. Local photo OCR works without an API key; WHOOP and optional cloud OCR need credentials. Phone notifications need HTTPS and user permission.


## Gym owner workspace

The local owner preview is at `/admin`. It uses the same self-hosted fonts and glass
surfaces as the member app, with separate sample data and no member-account access.

Run it on a second port while the member dev server stays on port 3000:

```sh
npm run build
npm run start:admin
```

Open http://localhost:3001/admin. The server binds to `0.0.0.0`, so the same route
is available at your machine’s LAN address on port 3001.

The owner preview includes membership plans, a searchable member directory,
check-ins, trainer assignments, class capacity and sample bookings, invoice payment
recording, reports, CSV exports, notifications and editable studio settings. Changes
live only in the current page session. Refresh restores the sample dataset. It has
no live payment processing, owner authentication or connected production database.
Trend charts are illustrative sample history; operational totals derive from the
sample records and update as you use the workspace.


The owner Nutrition section shows sample daily-summary sharing, meal-logging
consistency, calories and assigned protein targets, and coach-review prompts.
Only explicitly shared profiles contribute to aggregates or individual summaries;
newly added members default to not shared. Detailed foods and photos are not
exposed. Averages exclude missing/partial-day logs rather than treating them as
zero intake. Reviews are acknowledged per member and week in page-session state;
no notification is sent. Date ranges, member search, coach filters and review
filters are available. This preview is not connected to member food-log APIs.


## Completed studio UI workflows

The member app stays on port 3000; the owner workspace stays on port 3001.
These are local UI demos, with no live payments, external messages or shared backend.

| Area | Review path |
| --- | --- |
| Member membership | My membership → renew/change plan, freeze/resume, cancel, sample payment receipt and print |
| Member classes | Classes & bookings → choose date/coach, book, waitlist, cancel, view upcoming bookings |
| Attendance | Studio pass & visits → locally generated QR pass, preview check-in/out, date-filtered visit history |
| Nutrition plans | Trainer view → Nutrition planning → select member → assign targets and meal guidance; Member view → My nutrition plan |
| Sharing | My nutrition plan → summary/detailed-meal sharing; My profile → measurement-summary sharing |
| Feedback | Trainer view → Coaching inbox, or a member’s session → dated feedback; Member view → Coach feedback → reply |
| Owner members | Members → edit profile/reassign coach, renew/change membership, freeze, cancel, archive/restore; CSV template, validation and import preview |
| Owner plans/coaches | Memberships → edit price/benefits; Trainers → edit profile, shift and working days; conflicting existing classes prevent invalid availability changes |
| Owner classes | Schedule → create/edit/cancel/restore classes, check room/coach overlap, named rosters, class attendance and waitlist promotion |
| Owner finance | Payments → invoice details, payment method, fixed-amount discount, refund history total, printable receipt; Payments/Reports → expense ledger and operating balance |
| Owner attendance | Attendance → reception member ID/demo pass, check-in/out, searchable visit history and date range |
| Owner progress | Progress → member workouts, visits, consent-labelled sample nutrition/measurement summaries |
| Notifications | Both workspaces → read/unread filters, mark all read, follow relevant action; updates remain inside the preview |

New forms validate missing/duplicate entries, invalid date ranges, conflicts and
capacity. Destructive actions have confirmation dialogs. Long-form drafts have
navigation/dismissal protection and browser-unload warnings. Nested dialogs retain
focus and release page locks correctly. Routes have loading and retry error views.
Missing measurements, targets, classes, results and invoice ranges have explicit
empty states. QR codes encode a clearly marked demo pass; no scanner integration
is claimed. Owner dates and demo fixtures derive from the current local day.

Validation: production build, TypeScript, existing model/data checks, and the
focused browser suites covering the redesigned screens and new studio workflows.
The older persistence-dependent tests still describe a retired browser-storage flow.

### Trainer training tools

Choose a member, then open **Workouts → History**. This trainer-only screen imports performed workout sets using its downloadable CSV template, previews validation errors and skips dates already logged. Imports support kg/lb and RPE/RIR; limit files to 1 MB, 2,000 sets and 20 sets per exercise. It does not import photos, nutrition or multiple separate workouts on one date.

Inside **Edit assignment**, use **Browse exercises** for the original structured catalogue and equipment/muscle filters, or **Find substitute** for matching movement patterns. Substitutions retain the workout slot and sets; review the load. **Progression review** considers earlier comparable saved sets and recorded effort. **Apply to draft** is only a proposal; **Save assignment** commits it. Unrecognised exercises, missing effort or mismatched loads/set counts do not produce an automatic increase.

**Edit member’s actual log** adds earlier-session comparisons, RPE/RIR selectors and a Start/Pause/Reset rest timer. Timers use real clock deadlines, survive navigation in the same tab and never mark sets complete. Pending trainer saves are cached by trainer/member on the device and retry while the app is open, including after reload. Independent edits merge; contested values require explicit conflict resolution. Opening the app itself still requires its assets to be available. Default browser accounts remain local-only; cross-device syncing requires the optional server mode above. Native health/watch integrations remain deferred.

Recent trainer training changes record author, time and affected sections, with guarded Undo. Undo refuses to replace records changed since the action. History retains up to 60 recent actions with bounded snapshot storage; large actions can be history-only. This is operational change history, not an immutable compliance audit. Member controls and owner dashboard flows are unchanged.

Trainer Workouts now has one shared member/date hub: **Plan · Coach session · Actual log · History**. The Session coaching shortcut selects Coach session in this same hub. Plan and Actual log are read-only until an explicit edit/record action; Review assignment and Review starting workout open Plan. Saving an editor returns to its originating section, and unsaved changes are guarded when switching sections.

The standalone trainer **Feedback** speech-bubble button opens the selected member’s Coaching inbox directly. Assessment is accessed from Overview → View assessment / Assessment details; Session coaching and History remain under Workouts. The trainer More popup has been removed.

### Member coaching flow

Members now use the same light glass system and shared training controls, with role-appropriate actions:

- **Home → Your coaching journey** links to the read-only assessment, session, weekly check-in and progress.
- **Workouts → Plan / Session / Actual log / History** separates assigned prescriptions, member readiness and actual performance. Plan highlights assigned muscles; actual logs provide exercise search/substitutions, set steppers, earlier sessions, RPE/RIR and rest timers. Progression suggestions require coach approval; members cannot apply them to assigned plans.
- **Workouts → History** supports template CSV preview/import, saved log navigation, bounded member-authored change history and guarded Undo. Trainer history stays separate.
- **Coach feedback** is available from the member navigation menu; the standalone member button opens Water. The read-only inbox shows dated coach feedback, the saved assessment summary and a Weekly check-in entry point. Members cannot send chat replies. Member responses preserve coach notes and return to awaiting review.
- **Progress** is read-only for members: they can compare weekly photos and measurements, browse monthly readings and view coach decisions. Only trainers can add, upload, edit or delete progress photos and measurements, including older member-recorded check-ins. Existing attribution is preserved until a trainer edits a record. Progress photos remain stored in this browser; unavailable remote photos are labelled rather than fabricated.
- Member pending saves recover on the same device and safely merge independent edits. Default accounts remain browser-local; optional server mode enables shared server journals. This is not a native offline app shell or background wearable integration.

Water entry, device setup, profile and personal planning remain available to members. Coach assessment completion, assigned-plan changes, progression approval and coach review editing remain trainer actions.

Member Feedback is one-way: trainers publish feedback; members read dated coach updates. Legacy member replies remain stored but are hidden from the member feedback feed.

The agreed training goal is trainer-managed through Overview > View assessment > Edit assessment > Goals. Members view the same assessment goal on Home, Profile and Progress; profile editing and onboarding cannot change it. Trainer saves keep the legacy profile goal aligned. Onboarding preserves trainer-managed progress measurements.

Nutrition plans and coach feedback are trainer-managed and member read-only. Trainer Workouts > Plan / Actual log provides Nutrition plan and Coach feedback shortcuts to the dedicated screens rather than duplicate embedded editors. Member navigation remains My nutrition plan / Coach feedback. Local and server saves reject member changes to plan or feedback content while retaining sharing preferences and read markers.

Body readings remain in Overview and Progress. Food contains meals, nutrition totals and assigned targets, without duplicate Sleep, Steps, body measurements or Water sections. Members cannot edit scan values or daily food-journal body metrics. Trainers record scan reports from Overview > Body composition or use Overview > Record body measurements. Existing machine-origin scan records are supported, but live body-composition machine sync still requires a configured connector.

Weight is machine-owned: members and trainers view Weight history read-only. Overview, profile and daily body readings use body composition machine scans (labelled sample scans in demo mode), without manual weight-journal/profile fallback. Journal writes from either role cannot change stored weights, weight measurements or scan weight identity. Live machine ingestion still requires an integration.

Monthly planner separates the assessment-agreed training goal from trainer-assigned monthly priorities. Only trainers edit Priority 1–4; members view them read-only in Planner, Overview and onboarding. Member onboarding preserves saved priorities. Local and server saves reject member changes. Trainer navigation: Member > Progress > Monthly priorities.

Monthly review reflections are trainer-authored and member read-only. Trainers open Member > Progress > Monthly review to write them. Member Menu > Monthly review shows the saved reflections without editors or save action. Monthly measurement summaries stay read-only in both roles.

Hydration and smart-bottle settings are member-owned. Trainer Overview > Water > View water opens dated read-only water and bottle summaries; trainers have no amount adjustment or bottle setup controls. Trainer journal writes cannot change water or bottle settings; trainer meal edits remain supported. Member water logging and bottle setup remain available.

Weekly check-ins are trainer-managed: the trainer records all four feeling ratings, wins, barriers, soreness and coaching notes. Members browse saved ratings and notes read-only, including older records, with no sliders, note editors or save actions. Local/server persistence and member Undo block weekly-check-in changes. Daily session readiness remains member-reported.

Assigned workout plans and every assessment field are protected from member journal edits, including deletion; trainers retain assignment and assessment editing. Daily readiness is protected from trainer edits, while trainer session notes remain separate. Weekly check-ins retain trainer-only editing. Waist/body-fat readings now share a dated resolver in Overview, Progress and Monthly review. Manual corrections from monthly entry and composition details write the same dated transformation measurement record, with source/date labels; original scan values remain visible only as labelled historical reports. Legacy monthly readings retain month-only provenance when no per-reading date exists.
