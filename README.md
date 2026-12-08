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


## Business dashboard

Open `/admin` on the main server, or run `npm run build` followed by `npm run start:admin` and open `http://localhost:3001/admin`. The Business dashboard uses the same self-hosted fonts and glass design as the role apps.

Every Business destination now reads the same connected records: Members/Trainers, Nutrition, Progress, memberships, schedule, attendance, payments/receipts, reports, Kitchen and Activity. There is no separate seeded administration directory or invoice dataset. Empty records stay empty. Reports total saved records and receipts; they do not process payments or claim profit. The notification bell opens saved coaching tasks, membership renewals and Kitchen order alerts.

Choose **Open owner local preview** to read this browser's member/trainer accounts and journals plus the server preview Kitchen queue. For shared server records, configure `FORM_OWNER_ACCESS_CODE`, create an owner account and sign in. Owner sessions are independent of member/trainer/Kitchen sessions. Studio-name changes require an authenticated owner; preview is read-only for the shared name.

## Role navigation

| Area | Navigation |
| --- | --- |
| Trainer nutrition | My members → select member → Food → Nutrition plan → Assign/Edit nutrition plan |
| Trainer order visibility | My members → select member → Food → Kitchen orders (read-only) |
| Member meals | Food → Assigned meals, or Browse kitchen menu |
| Member order tracking | Menu → Kitchen orders, or View kitchen orders from either meal screen |
| Planning | Trainer → member → Progress → Monthly priorities / Challenge; Member → Menu → Monthly planner / 100-day challenge (read-only) |
| Feedback | Trainer → member → feedback control; Member → Coach feedback (read-only) |
| Business | `/admin` → Members / Trainers / Coaching → View person; Kitchen; Notifications; Activity |

Default browser accounts remain local to their browser. Server account mode (`NEXT_PUBLIC_ACCOUNT_MODE=server`) uses authenticated shared journals. No live payments or external messages are sent by these workflows.

### Trainer training tools

Choose a member, then open **Workouts → History**. This trainer-only screen imports performed workout sets using its downloadable CSV template, previews validation errors and skips dates already logged. Imports support kg/lb and RPE/RIR; limit files to 1 MB, 2,000 sets and 20 sets per exercise. It does not import photos, nutrition or multiple separate workouts on one date.

Inside **Edit assignment**, use **Browse exercises** for the original structured catalogue and equipment/muscle filters, or **Find substitute** for matching movement patterns. Substitutions retain the workout slot and sets; review the load. **Progression review** considers earlier comparable saved sets and recorded effort. **Apply to draft** is only a proposal; **Save assignment** commits it. Unrecognised exercises, missing effort or mismatched loads/set counts do not produce an automatic increase.

**Edit member’s actual log** adds earlier-session comparisons, RPE/RIR selectors and a Start/Pause/Reset rest timer. Timers use real clock deadlines, survive navigation in the same tab and never mark sets complete. Pending trainer saves are cached by trainer/member on the device and retry while the app is open, including after reload. Independent edits merge; contested values require explicit conflict resolution. Opening the app itself still requires its assets to be available. Default browser accounts remain local-only; cross-device syncing requires the optional server mode above. Native health/watch integrations remain deferred.

Recent trainer training changes record author, time and affected sections, with guarded Undo. Undo refuses to replace records changed since the action. History retains up to 60 recent actions with bounded snapshot storage; large actions can be history-only. This is operational change history, not an immutable compliance audit. Member controls and owner dashboard flows are unchanged.

Trainer Workouts now has one shared member/date hub: **Plan · Coach session · Actual log · History**. The Session coaching shortcut selects Coach session in this same hub. Plan and Actual log are read-only until an explicit edit/record action; Review assignment and Review starting workout open Plan. Saving an editor returns to its originating section, and unsaved changes are guarded when switching sections.

The standalone trainer **Feedback** speech-bubble button opens the selected member’s Coach feedback directly. Assessment is accessed from Overview → View assessment / Assessment details; Session coaching and History remain under Workouts. The trainer More popup has been removed.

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

## Kitchen workspace, menu and meal orders

Helpdesk approvals run at **http://localhost:3000/kitchen-dashboard**; preparation remains at **http://localhost:3000/kitchen** (or the separate Kitchen proxy below). New member orders wait in Pending. The helpdesk reviews meal choices, pickup dates and preparation/allergy notes, then approves the order to send it to Kitchen or declines with a reason visible to the member. Pending orders are excluded from Kitchen’s server responses, and Kitchen cannot start them by calling the update API directly. Decisions are saved with helpdesk audit events and concurrent-update checks. Older unstarted orders also require helpdesk approval; work already in preparation or completed remains compatible. Local preview offers **Load sample orders** in the helpdesk dashboard; sample decisions stay separate from live orders.

Keep the main app running on port 3000, then run `npm run dev:kitchen`. Kitchen listens on `0.0.0.0:3002`: open `http://localhost:3002` or the LAN address printed by the script. This is a separate address/port on the same computer. `KITCHEN_PORT` changes the port; `FORM_APP_URL` selects the main server. `npm run start:kitchen` serves the same proxy against a running production Form server.

- **Trainer assignment:** My members → select member → Food → Nutrition plan → Assign/Edit nutrition plan → set Service from / Service until → Choose from kitchen for a meal slot → select the dish/options → Use for [slot] → Save nutrition plan.
- **Trainer orders:** member → Food → Kitchen orders. Only linked members' orders are visible in authenticated mode. Trainers cannot place, cancel or prepare them.
- **Member assigned meals:** Food → Assigned meals → choose an approved dish → Order → pickup day, portions and optional preparation notes → Confirm order.
- **Member menu:** Food → Browse kitchen menu → choose/customise a published dish → pickup day → Review order → Place order.
- **Member tracking:** Menu → Kitchen orders (also linked from both meal entry screens). Live and History are the single order-tracking destination. Load older orders retrieves additional history pages.
- **Kitchen:** port 3002 → Orders → start preparation with a 1–180 minute estimate → Ready → Collected. Kitchen staff may revise preparation estimates; helpdesk handles unavailability with a required reason. History → Load older orders exposes older pages.
- **Inventory:** Kitchen dashboard → Inventory → Add ingredient. Record unit, opening stock, minimum level, supplier and optional nearest expiry. Restock/Manage → Restock, Use, Waste or Stock count → quantity and reason → Save stock change. Manage also exposes ingredient details, zero-stock archival/restoration and paginated stock history. Kitchen → Inventory is read-only. Preview offers Load sample stock. Quantities are manually maintained; orders do not automatically deduct ingredients or alter meal availability.
- **Helpdesk catalogue:** Kitchen dashboard → Menu → Add/Edit menu item, customisation groups and availability. Kitchen → Menu is read-only, alongside trainer/member catalogue views.
- **Cannot prepare:** Kitchen dashboard → Orders → Approved/All → View details → Cannot prepare → enter the reason → Mark unavailable. Available for approved Placed/Preparing orders; members and Kitchen see the saved reason.

Written meal guidance stays visible but is never orderable unless linked to a published Kitchen dish. Each trainer selection saves a stable recipe version and description; changing the recipe requires trainer re-selection before ordering. Availability is checked separately. Existing assignments without recipe review or service dates remain readable and require an explicit trainer update before ordering. Orders must have a valid pickup day, and assigned orders must fall within the plan's service dates. Preparation cannot start before the service day.

Orders preserve immutable dish/choice snapshots and do not change the food diary or trainer plan. Members cancel only Placed orders. Server transactions retain an audit event for placement, every status transition and estimate revision, including actor, time, previous/new status and reason. Stale updates are rejected and repeated order requests do not add duplicate orders/events. Older sample/legacy orders without events are labelled honestly.

The order API provides separate active/history views and cursor pagination (`view=history&before=<cursor>`). Active orders are not hidden by a recent-history cap. Member and Kitchen screens retain loaded history while polling for updates. Estimates show pending/remaining/overdue honestly; they never automatically mark an order Ready.

Default local-account mode uses labelled preview sessions/records, separate from real account orders. Preview assignments come from browser journals. Production preview is disabled unless explicitly enabled for a private preview with `FORM_ALLOW_KITCHEN_PREVIEW=1`. For real member accounts use `NEXT_PUBLIC_ACCOUNT_MODE=server` and persistent `FORM_DATA_DIR`. Kitchen opens directly without a sign-in screen in local preview and production. Opening `/kitchen` creates a Kitchen-only, HTTP-only workstation session; local mode uses the preview queue, and production uses live orders and menu records. Production Kitchen access intentionally does not require account authentication. Kitchen self-service sign-up remains disabled; the former access screen is archived in `bin.md` for later restoration. Real member orders are verified against the server-saved trainer plan and real trainer order access requires a saved trainer/member link.

Local preview includes eight labelled menu examples and Load sample orders. Seeding is idempotent and preserves staff edits, progress and genuine orders. Authenticated menus start empty. Fulfilment is gym pickup; pricing, payment processing and delivery are not implemented.

## Owner connected oversight

Business routes share one snapshot and source label. Members and Trainers use saved account identities and links. Nutrition/Progress open the same person's relevant journal sections. Wellness contains hydration and daily readings, without repeating meals. Schedule deduplicates saved class records and shows saved member bookings; attendance and receipt views read the member journals. Date ranges apply to visits, schedules and receipts. Notifications derive from coaching tasks, membership dates and Kitchen orders and open their related records. Activity includes trainer/member journal changes, server saves and Kitchen audit events.

Coaching → View person includes assessments, workouts/actual logs, optional display-only 3D focus, progression evidence, sessions/readiness, nutrition, progress/photos, wellness/devices, priorities/habits, daily planning/challenges, feedback, membership/visits and change history. These are view-only. Owner Kitchen shows menu availability, orders, preparation estimates and audit details without fulfilment/edit controls. Shared studio-name updates in Settings require a real owner account and are rejected for unsigned, member, trainer, Kitchen and preview sessions.

`/api/owner` requires the separate HTTP-only owner session. It exposes safe identities, links, journals, Kitchen snapshots/events and save events; never password hashes or wearable tokens. Member-scoped wearable reads require an existing member target. Browser-local progress-photo files remain limited to that browser, and missing files/disconnected wearables are shown honestly. This pass does not migrate browser journals or photos into cross-device storage.

Daily planner notes, challenge targets, notes and marks are trainer-owned. Members browse dates/statuses read-only. Local/server journal saves and legacy member Undo enforce those permissions, and trainer planning changes enter change history.
