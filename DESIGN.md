---
name: Form — gym journal
description: A training journal using Urbanist for interface text, Matricha for the Form wordmark, with Roboto Condensed for numeric displays.
colors:
  ink: "#181818"
  muted: "#707070"
  line: "#e3e3e3"
  paper: "#ffffff"
  soft: "#f4f4f4"
  rail: "#1c1c1c"
  primary-hover: "#3d3d3d"
  secondary-text: "#252525"
  secondary-border: "#cecece"
  control-hover: "#f3f3f3"
  ghost-text: "#545454"
  label: "#555555"
  field-border: "#cdcdcd"
  field-focus: "#565656"
  focus: "#777777"
  caption: "#737373"
  section-rule: "#262626"
  tag-border: "#dbdbdb"
  row-hover: "#f7f7f7"
typography:
  display:
    fontFamily: "Urbanist, Arial, sans-serif"
    fontSize: "44px"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-1.5px"
  headline:
    fontFamily: "Urbanist, Arial, sans-serif"
    fontSize: "40px"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-1.4px"
  title:
    fontFamily: "Urbanist, Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 500
  body:
    fontFamily: "Urbanist, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Urbanist, Arial, sans-serif"
    fontSize: "12px"
rounded:
  tag: "2px"
  control: "3px"
  base: "4px"
  sheet: "6px"
  mobile-sheet: "14px"
spacing:
  step-8: "8px"
  step-12: "12px"
  step-16: "16px"
  step-20: "20px"
  step-22: "22px"
  step-24: "24px"
  step-26: "26px"
  step-28: "28px"
  step-32: "32px"
  step-40: "40px"
  step-48: "48px"
components:
  button-primary:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.secondary-text}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.control-hover}"
  button-ghost:
    textColor: "{colors.ghost-text}"
    rounded: "{rounded.control}"
    padding: "0 7px"
    height: "44px"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 13px"
    height: "46px"
  view-tabs:
    textColor: "{colors.caption}"
    padding: "0 1px"
    height: "47px"
  nav-item:
    rounded: "{rounded.control}"
    padding: "0 11px"
    height: "43px"
  tag:
    textColor: "{colors.caption}"
    rounded: "{rounded.tag}"
    padding: "6px 10px"
  ruled-section:
    padding: "26px 0"
  exercise-row:
    padding: "19px 0"
    height: "65px"
---
# Design System: Form

## Overview

**Creative North Star: "The training journal"**

Form treats the screen as a working training journal: readable records, aligned numbers and ruled sections. Urbanist, white paper and dark ink establish a restrained, practical identity. The user rejected a generic card-heavy interface; the implemented replacement gives dates, exercise rows and daily records the hierarchy.

The interface is mobile-first. Familiar controls, persistent role tabs and compact labels support repeated entry. Sample records use Indian names, including Arjun Sharma, Meera Iyer, Rohan Patel and coach Kabir Mehta.

**Key Characteristics:**

- Flat ruled sections and aligned ledgers.
- Urbanist for interface text, Matricha for the Form wordmark; Roboto Condensed for numeric displays only.
- Grayscale state changes and sharp controls.
- Persistent Member view / Trainer view navigation.

## Colors

A monochrome paper-and-ink palette, with restrained gray distinctions for supporting text, rules and control states. Frontmatter records the normative values; it extracts reusable colors rather than every isolated gray in the stylesheet.

### Primary

- **Ink** provides the main text and active role underline.
- **Rail** supplies the desktop navigation background and primary actions. Primary hover lightens this dark surface.

### Neutral

- **Paper** is the page and input background, and reversed text on dark controls.
- **Muted** and **Caption** support secondary information. **Label** distinguishes field labels.
- **Line** divides entries; **Section rule** provides stronger section boundaries.
- **Soft**, **Control hover** and **Row hover** provide quiet tonal feedback.
- The field, tag and secondary-button border tokens remain separate because the implementation uses different grays for these roles.

**The Grayscale Rule.** Use the implemented monochrome palette for hierarchy and state; introduce no accent hue.

## Typography

Headings and body use Urbanist; the Form wordmark and footer branding use Matricha Regular with Arial and sans-serif fallbacks. Roboto Condensed is reserved for calendar numerals, metric readings and numeric counters. All three fonts are self-hosted through next/font/local; Urbanist supports weights 100–900; Roboto Condensed uses Regular (400) for numeric displays only.

Numeric displays use tabular figures, -.02em tracking, and a 1.12 vertical scale
for the taller watch-like proportions. Individual CSS scale composes with the
existing calendar selection, reflected numerals and value-change animations.

- **Display:** the desktop journal weekday. Its date companion is lighter (400) and smaller (40px). At the mobile breakpoint the weekday becomes (36px) and its date companion (30px); the narrow-phone override uses (33px) and (28px).
- **Headline:** standard page headings. Mobile page headings use (34px), with tighter tracking (-1px).
- **Title:** common section headings. Journal section labels use (17px), weight (500), tracking (-0.3px).
- **Body:** the document default. Supporting descriptions may use line height (1.9) and maximum measure (70ch).
- **Label:** fields and common controls. Dense annotations use smaller type, commonly (10–11px).
- Numeric inputs and exercise rows use tabular numerals. Training titles use (35px), weight (500), line height (1.18), increasing to (40px) on wide screens.

## Interface icons

The interface uses **Hugeicons Stroke Rounded**, selected against the supplied icon reference on 25 November 2026. Rounded endpoints, soft corners, open silhouettes, and a single outline weight establish the app's icon language. Selection is a visual judgment based on the reference; the image does not establish the original icon vendor.

| Library researched | Relevant capabilities | Decision for Form |
| --- | --- | --- |
| [Hugeicons](https://hugeicons.com/docs/integrations/react/quick-start) | Free Stroke Rounded set; React renderer; adjustable size and stroke. [Free-set MIT license](https://hugeicons.com/docs/faqs/license-questions). | Chosen for the closest rounded geometry and coverage of health, training, nutrition, camera, and navigation symbols. |
| [Phosphor](https://github.com/phosphor-icons/react) | Six weights including light, regular, bold, fill, and duotone; React support and tree shaking. | Strong choice when a product needs several weights; this app uses one outline family. |
| [Lucide](https://lucide.dev/guide/react/) | Optimized inline SVG components, configurable strokes, TypeScript, and tree shaking. | Existing library; replaced alongside custom navigation glyphs to give the entire app the selected rounded family. |
| [Tabler](https://docs.tabler.io/icons/libraries/react) | React components with configurable size, color, and stroke; per-icon tree shaking. | Broad utility coverage; Hugeicons is the closer visual match for this reference. |
| [Iconoir](https://iconoir.com/docs/packages/iconoir-react) | 24px grid, 1.5 default stroke, React provider, and MIT license. | A useful lighter alternative; Hugeicons better matches the reference's soft, substantial outlines. |

Use named imports from `src/components/icons.tsx` for every interface symbol. This module statically imports individual Hugeicons assets, sets a default 1.8 stroke on the 24px grid, forwards SVG props and refs, and hides decorative icons from assistive technology. Labeled symbols receive an image role. Keep accessible names on icon-only buttons.

Use 16–20px icons for compact controls and 24–30px icons in primary navigation. Inherit foreground color from the control; use its existing selected surface and label for active state. Keep the Home, utensils, dumbbell, and profile navigation meanings. Do not introduce another icon family or hand-drawn interface glyphs. Charts, interactive measurement dials, and fillable water graphics remain data visualizations with their own SVG geometry.

Installed packages: `@hugeicons/react` 1.1.10 and `@hugeicons/core-free-icons` 4.4.0. Use the MIT-licensed free pack; its license ships in the dependency. No Pro assets are required.

## Layout

The desktop shell has a fixed navigation rail (224px), an (88px) topbar and a centered main area with maximum width (1510px). Main padding is (40px 48px 0). Wide screens at (1500px) increase horizontal padding to (60px).

The journal uses a flexible main column and (300px) aside separated by a rule, with a (42px) gap. At (1180px) the rail narrows to (205px); at (1000px) it narrows to (190px) and the journal becomes one column with a two-column supporting area below.

At (760px) and below the rail becomes a dismissible drawer, the main offset disappears, and bottom navigation appears. Main padding becomes (29px 22px 0); at (375px) horizontal padding becomes (18px). Supporting sections stack vertically. Role tabs remain visible in the topbar. Bottom navigation reserves safe-area padding and the footer leaves space beneath the content.

Exercise rows retain named exercise, sets, reps and kg columns. Their numeric columns narrow from (48px) to (30px, 30px, 32px) on mobile; long exercise names wrap. Form grids become one column, with two-column sheet fields until the narrow-phone breakpoint.

## Elevation & Depth

Journal content is flat: rules, whitespace and typography define structure. Floating feedback and dialogs are the exceptions. The desktop sheet uses the existing dialog shadow; toast feedback uses its lighter floating shadow. Scrims separate modal layers from the journal. Preserve the exact values in the sidecar rather than adding surface shadows.

Motion communicates a change of state: buttons transition color and borders, exercise disclosure rotates, completed marks briefly scale in, and sheets enter with a short vertical movement. Reduced-motion preferences suppress these effects.

## Shapes

Controls have sharp, lightly softened corners, primarily the control radius in frontmatter. Tags use the smaller tag radius. Sections remain flat with horizontal rules rather than enclosed rounded containers. Circular avatars, small status dots and the circular arrow action are existing functional exceptions.

Desktop dialogs use the sheet radius. Mobile sheets attach to the bottom with rounded top corners, square bottom corners and a short drag-handle shape. This sheet treatment is reserved for modal content.

## Components

### Buttons

Primary, secondary and ghost variants share inline alignment, medium weight, a minimum touch height and compact type. Primary actions reverse white onto the rail tone; secondary actions use white with a gray border; ghost actions use text and a quiet hover fill. Disabled buttons reduce opacity to (0.4) and use the disabled cursor. Generic keyboard focus uses a gray outline (2px) with offset (4px).

### Chips

Status tags are small, outlined, nearly square labels, with no decorative fill. A tag is informational; interactive date selections use their own selected treatment.

### Cards / Containers

The shared section container is a ruled region: strong top rule, vertical padding and no background enclosure or shadow. Preserve this construction when adding journal sections.

### Inputs / Fields

Persistent labels sit above white bordered fields with a small gap. Focus darkens the border and adds an inset-positioned outline (1px). Textareas allow vertical resizing. At the mobile breakpoint fields use (16px) text and minimum height (48px). Native date controls remain available through labeled date actions.

### Navigation

Desktop navigation uses the dark rail, muted labels and white active rows. Hover uses a lighter dark fill. Member view and Trainer view are persistent underlined tabs; the selected tab uses ink and a bottom rule (2px). Mobile navigation uses fixed icon-and-label destinations on paper; the full journal drawer supplies additional destinations.

### Workout ledger

Exercise entries are clickable ruled rows with an ordinal, exercise name and right-aligned sets, reps and kg. Numeric data remains aligned across rows; hover adds a subtle paper tint. Keep the headings and column relationships when adapting to narrow screens.

### Sheets

Sheets support labeled forms, a close action, focus trapping, Escape dismissal and focus restoration. Desktop sheets center within a scrim, use maximum width (530px) and cap height at (90dvh). Mobile sheets anchor to the bottom and include safe-area padding.

## Do's and Don'ts

### Do:

- **Do** use Urbanist for interface text and Matricha for wordmark branding; reserve Roboto Condensed for numbers.
- **Do** align numeric workout data and retain tabular numerals.
- **Do** preserve persistent field labels, keyboard focus and reduced-motion behavior.
- **Do** use ruled sections and restrained grayscale to organize records.
- **Do** retain visible Member view and Trainer view tabs across viewport sizes.

### Don't:

- **Don't** introduce accent colors, gradients or additional typefaces.
- **Don't** return to a generic grid of rounded dashboard cards.
- **Don't** apply sheet rounding or floating shadows to ordinary journal sections.
- **Don't** use placeholder-only labels or rely on color alone to identify the active role.

## Interaction feedback — November 2026

Motion reinforces an action or a real state change. The glass surfaces stay visually
stable; feedback is local to controls and values. The implementation uses existing
CSS and the browser Web Animations API, with no additional animation package.

Research informing this pass:

- [Apple: Motion](https://developer.apple.com/design/human-interface-guidelines/motion):
  brief, purposeful, interruptible feedback; adapt to input and accessibility settings.
- [Nielsen Norman Group: Microinteractions](https://www.nngroup.com/articles/microinteractions/):
  identify a trigger and a small contextual response close to that trigger.
- [Nielsen Norman Group: Animation duration](https://www.nngroup.com/articles/animation-duration/):
  tailor duration and easing to frequency and purpose. The timings below are Form's
  implementation choices, not experimentally validated thresholds.
- [W3C: Animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions):
  respect reduced-motion preferences and retain information without motion.
- [MDN: Element.animate](https://developer.mozilla.org/en-US/docs/Web/API/Element/animate)
  and [Animation.cancel](https://developer.mozilla.org/en-US/docs/Web/API/Animation/cancel):
  use cancelable native animations without queuing successive interactions.

| Trigger | Feedback | Timing | Without motion |
| --- | --- | --- | --- |
| Press a button | Small compression, preserving its glass material | 120 ms | Existing focus/pressed color and action result |
| Select a navigation tab | Icon settles; label fades into selected white capsule | 160–220 ms | Instant selected capsule and `aria-current` |
| Change water amount | Actual total updates immediately with a short value acknowledgment | 220 ms | Immediate value and polite announcement |
| Select a water vessel | Selected vessel lifts 2 px inside its card | 220 ms | Selected styling and `aria-pressed` |
| Complete a workout set | Local mint glow plus existing check mark | 280 ms | Checked state, row tint and muscle map update |
| Focus a form field | Label and field styling transition | 160–200 ms | Immediate visible focus indicator |
| Save or log an entry | Brief confirmation entrance and mint check | 220–280 ms | Text confirmation in a polite status region |
| Repeat the same save/log action | A fresh confirmation, one toast at a time | Same as above | Re-announced confirmation text |
| Hover a directional action using a mouse | Arrow nudges toward its destination by 1 px | 160 ms | Standard hover/focus styling |

Implementation constraints:

- Values are never interpolated through fictitious readings. Data updates are not
  delayed to wait for animation, and controls remain usable during feedback.
- Value feedback skips initial render. Workout glow only runs when a person checks
  a set; loading existing completed sets does not replay it.
- A rapid subsequent update cancels the prior animation on that value. Undo cancels
  completion feedback. Cleanup removes listeners and animations on unmount.
- Changing the system preference to reduced motion also cancels active native
  feedback. CSS feedback disables motion under the same preference.
- Existing sheet and route transitions are retained. No additional scroll effects,
  autoplay loops, sounds, vibration, confetti, or pointer tracking are introduced.
- Keyboard focus is not moved by confirmations. Disabled controls receive no press
  animation; numbers retain their live status semantics.

Validation: `tests/interactions.spec.ts` exercises rapid updates, repeated identical
confirmations, keyboard completion and undo, reduced motion, live preference changes,
and responsive layout. Existing water, profile, navigation and workout suites cover
shared data and action behavior.

## Water logging sources

The water screen has keyboard-accessible Manual entry and Smart bottle tabs
inside a single glass pill, with a warm white selected state. A compact custom
entry form places the amount, unit and Add water action together; narrow phones
move the action to its own row. White translucent surfaces follow the water
screen's existing gradient.
Manual mode keeps the existing serving shortcuts and adds custom ml/US fl oz
entry. Both update the same dated `Nutrition.water` total used by the home card
and nutrition screens, retaining precision until display formatting. Custom
entries above 5,000 ml are rejected without changing the journal.

The bottle setup sheet saves a brand/model and display name in the optional
session-only `Store.smartWaterBottle` field. Its status remains pending: saving
details does not pair hardware or claim a successful sync. Sample journals can
preview a dated 750 ml example with three sample drinks. The preview never writes
to water totals and is explicitly labelled. Removing bottle settings preserves
water entries. Live ingestion requires a supported bottle-specific integration;
no vendor API or Bluetooth pairing is implemented by these UI controls.

The setup picker includes HidrateSpark PRO 2, LARQ PureVis 2 and another-bottle
entry. HidrateSpark direct integration is presented as pending vendor access;
public API availability was not verified. LARQ's route uses its app's Apple Health
water sharing and requires a native iPhone connector to read that data into Form.
The browser does not request HealthKit access or claim a connection. Provider
selection is saved with the bottle details and determines the setup guidance.
References: [HidrateSpark integration help](https://hidratespark.zendesk.com/hc/en-us/articles/219256347--Apple-Health-Watch),
[LARQ Apple Health](https://support.livelarq.com/hc/en-us/articles/37061029850011-Apple-Health-compatibility),
[Apple HealthKit setup](https://developer.apple.com/documentation/healthkit/setting-up-healthkit).

## Body composition overview

The home page includes a separate glass composition card below the three wearable
health cards. A light peach/rose gradient, a luminous rim,
fine grain and warm dark type give the card its own palette within the health-card finish. It shows body fat percentage, weight and skeletal
muscle, with a three-row dot-matrix fat/fat-free meter. The last scan date sits
in the upper-right corner. Tapping anywhere on the card opens details through
a full-card button that also supports Enter/Space and restores focus on dismissal;
the arrow, source pill and redundant
fat/fat-free mass row are omitted from the card. Source and full readings remain
in the detail sheet.
A subtle glass recess holds the meter; rose/plum dots indicate the fat fraction
against quieter unfilled dots. The continuous percentage fill is masked into the
same fixed grid so it remains accurate for fractional readings. There is no
circular marker. The treatment draws from RonDesignLab’s SuperPower health
visualizations, adapted to the card’s peach/rose palette. A detail sheet exposes
available readings and lets members record report values manually for the current
session. Roboto Condensed is reserved for numeric values; labels use Urbanist.

`Store.bodyCompositionScans` is optional. The latest scan on or before the selected
day is shown; equal-date entries favor the newest record. Sample values exist only
in the sample journal and on two dated scans. Missing muscle/water/BMR readings
stay unavailable. Manual entries are labelled separately, and muscle values above
fat-free mass are rejected. Fat and fat-free mass are calculated from weight and
body fat percentage. InBody hardware/API integration is not connected by this UI.

## Named anatomical workout model

The workout viewer now uses the Z-Anatomy Blender atlas, derived from BodyParts3D,
from pinned revision `7be0bfc49409b45fda74bf86fc13086fad0f4df2`. Source archive
SHA-256: `e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736`.

The prior merged user-supplied model and manually traced positional masks have
been replaced. The export preserves 114 named workout muscle parts across the
existing 18 muscle groups, including separate pectoral and deltoid heads and all
four quadriceps muscles on both sides. Green targets muscle tissue; authored
tendon surfaces keep their neutral material. Untrained muscle uses a natural red
anatomical palette, with ivory bone/tendon support. Highlight roles still describe
exercise associations rather than measured muscle activation.

To keep the browser asset small, supporting anatomy and nonselectable muscle parts
are combined. Mapped muscle-part nodes retain their anatomical names and group
metadata. The athletic adaptation uses a shared, symmetrical spatial deformation
to broaden the shoulders and add chest, arm, thigh and calf volume. Muscle,
tendon and support geometry follow the same field to retain their attachments;
head and foot shapes are preserved. The reference A-pose opens the arms another
25 degrees around the shoulders and the legs another 10 degrees around the hips.
Free limbs rotate rigidly, with blending limited to their attachment regions;
below the waist, the arm region begins outside the thighs so lateral muscle and
fascia surfaces cannot be pulled outward by the shoulder rotation.
the finished model is re-centered and normalized to two units tall.
The Front and Reset controls use a centered, level orthographic view with the
camera and target at the same height, removing pitch and perspective skew.
Equal neutral
portrait lights balance both halves of the face. This stylized build is for fitness
visualization. It does not represent measured muscle growth or clinical anatomy.
The prepared model is about 3.5 MB, with roughly 769k unique-mesh
triangles and 218 rendered primitive instances. Rendering remains on demand;
the model loads only on the workout screen.

Rebuild with Blender installed:

```sh
BLENDER_BIN=/path/to/blender npm run prepare:anatomy
```

`scripts/export-z-anatomy.py` runs with Blender auto-execution disabled, bakes each
selected source object's modifiers before combining support geometry, and omits
viewport subdivision. `scripts/prepare-muscle-model.mjs` verifies the source ZIP,
normalizes scale and simplifies with bounded error and locked borders.
`scripts/athletic-anatomy.mjs` applies the coherent body shaping in normalized
world coordinates, preserves named nodes and tissue materials, and recalculates
surface normals before Meshopt compression. Shared source meshes are cloned
before deforming their instances, preventing mirrored parts from being changed
twice. `FORM_ANATOMY_CACHE` optionally selects the conversion cache;
`--reuse-export` explicitly reuses its intermediate export. Blender and the atlas
are build-time tools, not runtime or deployment dependencies.

Model assets retain CC BY-SA 4.0 licensing. Source credits, upstream notices and
modification details ship in `public/anatomy/`. The exported subset excludes
inner-ear, kidney and other organ-system assets. The viewer links the attribution
from its model credits disclosure.

`checks/anatomy-model.test.mjs` validates provenance, anatomical node mappings,
separate muscle/tendon materials, bounds and source exclusions. Workout browser
tests exercise highlighting, direct 3D selection, framing, logging and fallback.

The viewer adds a shared 512px procedural color/bump surface to mapped muscles,
with per-part fiber coordinates. Pectoral striations fan toward the upper-arm
attachment; elongated muscle parts follow their principal geometry direction.
Tendon surfaces keep their ivory material and receive much finer relief.
The neutral fiber map preserves primary/assisting green when the workout changes.
Textures are generated once per viewer, use mipmaps and bounded anisotropy, and
are disposed with the model. Pixel ratio is capped at 2 and rendering stays on
demand. Pinch/scroll zoom is bounded, and Reset restores the full-body view.
These are surface-detail improvements to the existing atlas, not additional
anatomical sculpt geometry or a scan of the reference image.

Facial skull, cartilage and fascia surfaces use a warm anatomical tint blended
only above the neck, softening the formerly white scalp and cheek patches.
Vertex colors keep the body's original tendon and bone finish unchanged; eyes,
iris, teeth and workout muscle materials retain their separate roles. The head
keeps its source geometry and the existing balanced portrait lighting.


## Shared trainer workspace

Trainer member details reuse the member’s health cards, body composition, nutrition forms, water tracker, muscle map, measurement comparison and journal screens. A named member heading and selected date establish context above a wrapping navigation row: Body & health, Workouts, Nutrition & wellness, Water, Progress, Member journal and Connections. Progress and Journal have compact secondary navigation. Preserve the ruled sections, existing fonts and health-card finishes. The body overview groups weight, food totals and training status with direct food/workout edit actions. Device setup is explicitly pending where integrations are unavailable. Real accounts show save/sync state and review controls for conflicting edits; sample access is labelled session-only.

On phones, the selected member’s sections sit in a fixed two-row bottom menu with Health, Workouts, Food, Water, Progress, Journal and Devices. The full accessible names are preserved. The member name/date stays in the menu, the application’s general bottom bar is hidden in member details, and content reserves clearance plus the safe-area inset. Section changes return to the top. Mobile is the sole design target for this workflow.

The trainer overview shows three stacked mobile summary cards for weight, food and training. Each has a matching transparent 3D scale, food bowl or dumbbell rendered at 96px, restrained lavender/peach/teal card tints, and clear value/source text. The date control is a 48px icon-only calendar button aligned to the right; its accessible label and selected-date description remain available. Signup defaults to a member account; an optional trainer signup link replaces the account-type dropdown.


## Current trainer member navigation

The approved mobile navigation supersedes the earlier seven-item menu. Use five primary tabs: Overview, Workouts, Food, Progress and More, with the same icon family. More opens Water, Journal and Devices as individual pages. The header shows the current section, member name and selected date; Overview keeps the member name as its title. Header Back returns to the parent page, and each tab/parent retains its scroll position. The member profile avatar opens a separate profile page. Workout assignments, actual logs and meal editors have their own deeper pages; saving returns to the source section. Member food editing remains a sheet in the member’s own workspace.

A compact trainer date strip replaces the plain calendar-only row. It shows a nearby seven-day strip, entry markers, previous/next-day controls, Today, and an accessible calendar button. Dates update all member sections and stay unchanged when navigating. Editing pages show a fixed entry date. Styling follows the existing lavender/teal glass controls, with 44px date targets and a single-row bottom menu.

Trainer date controls: show the day strip only on Overview. Its toolbar contains the month/year and calendar icon; remove visible previous/next arrows, Today shortcut and footer legend. Other sections show a right-aligned icon-only calendar, disabled while editing an entry. Entry dots stay on the day buttons.

Trainer More is now a floating, body-portaled icon menu above the glass navigation, rather than a separate page. It preserves the current page/date/scroll until a destination is chosen. Water, Journal and Devices use icon-only tiles with accessible labels, an outside-tap scrim and a separate circular close action. Menu focus is trapped; Escape closes and restores the More trigger. A short rise/scale/fade, closing fade and local tap feedback provide micro animations, with reduced-motion and live preference changes respected. Trainer bottom navigation is icon-only, retaining aria-labels and white selected capsules.

The Overview date strip now contains every day of the selected month, from day 1 through month end. Touch uses native momentum and proximity snapping; mouse dragging and wheel input are supported. Date selection updates records immediately, then centers with a cancelable 480ms ease-out and a 240ms local scale/opacity acknowledgment. New gestures interrupt programmatic scrolling, dragging never selects a day accidentally, and live reduced-motion preferences stop the effects. Home/End select the first/last day of the month.

Member detail date controls now live in the header immediately before the profile avatar. Overview’s month strip contains only scrollable day buttons, with no month/year title or calendar control inside it. The selected date stays under the page title; the header calendar stays disabled while editing.


Monthly priority cards retain the previous responsive grid (four columns on desktop, two on mobile, one at very narrow widths), existing gradients, rounded surfaces and large bottom 01–04 ordinals. Remove visible Priority 1–4 labels. Keep readable 16px content, trainer-only editing and static member readings. Restore the 68px ordinal type, 58px dial and 1.15 scale with 24px separation above the dial so the numbers do not overlap content. Preserve existing colours and focus treatment.


Habit tracker: keep month selection above a compact view-switcher row. Place
the selected weekday and month/day at the right of that row (the selected month
in monthly view). Each habit is a separate existing glass panel with 16px gaps,
retaining the current palette, typography, rounded controls and month totals.
A vertical Hugeicons three-dot disclosure sits at each card’s top-right, with
a transparent background, no border or shadow, and a 44px touch target. Its white
glass popover contains Delete text. Monthly totals use 48px Roboto Condensed
with the existing small Urbanist caption. Reserve 28px above the habit input
and total row so both sit below the top-right menu without overlap. Delete opens the existing confirmation sheet
with the habit name, Cancel and Delete habit. Cancellation preserves all data.


Local account mode keeps the existing account form and glass styling. Its
supporting text explicitly says accounts and journals are saved in this browser
only and removed when browser data is cleared. Sharing copy describes same-browser
accounts; save status and footer must not claim cross-device synchronization.


## Trainer daily check-in consistency

Sleep and Steps sit directly beneath a plain section heading, without a nested
glass panel. Preserve their lavender and rose gradients, metric typography,
waveform/dots and editing actions. Remove the blurred moon/person illustrations.
Use the body-composition card's 28px corners and feathered white edge lighting:
inset 0 0 16px 5px white at 100%, plus inset 0 0 40px 10px warm white at 65%.
The white rim is soft and stationary, following the health cards above.


## Shared member/trainer date selector

The trainer Overview reuses the member DateStrip component and its existing
indigo-to-cyan glass surface, large centered selected numeral, faded neighboring
dates, side arrows and weekday/month caption. Keep the trainer header calendar
and selected date shared across its sections. Trainer planning retains future
dates through 2100; the member selector keeps its existing today limit.


## Trainer weekly transformation reviews

The selected member’s Progress tab opens weekly check-ins, with monthly measurements available as a separate tab. Reuse the existing lavender/teal glass panels, white rims, Urbanist labels, Roboto Condensed values, Hugeicons and 44px controls. A dated check-in holds optional Front/Side/Back photos, weight, body fat and circumference measurements in cm. Compare any two recorded dates at the same photo angle, retain missing readings as unavailable, and show numeric changes without judging their clinical meaning. Photos are resized into browser-local IndexedDB blobs; only opaque image references are included in journal data. State explicitly that photos do not sync to other devices. Confirm member agreement before attaching photos.

Coach reviews combine measurement changes, actual journal workout logs, food logging coverage, logged-day calorie/protein averages and any assigned nutrition targets. Missing food dates never become zero intake or inferred non-adherence. The coach chooses a decision, records evidence and planned workout/diet changes, and sets a follow-up date. Saving a review does not silently modify a plan; explicit actions open the selected member’s workout editor, actual workout log, nutrition target editor or food diary. No synthetic weekly transformation data or photos are generated. Preserve other members’ records and existing monthly measurements.


## Structured trainer coaching flow

Trainer entry combines a Today view and searchable My members view using the existing lavender/teal glass panels, 28px card corners, white rims, Urbanist labels, Roboto Condensed counters and Hugeicons. Today shows real recorded appointments and a coaching task queue from each accessible member journal. Missing or unavailable summaries must not be interpreted as completed assessments or empty schedules. Queue actions open the relevant member and screen. All coach tools use the linked roster, including nutrition planning and coach feedback; do not route these tools through the former hardcoded member selector.

Member Overview contains a journey card with the recorded goal, assessment/plan/session/review steps and a context-sensitive next action. The five-step assessment covers Goals, Context, optional Baseline, Starting plan and Schedule, saving field changes as a draft. It records screening review status without granting medical clearance. Weekly transformation photos and measurements remain a separate dated record; a missing scan/photo does not block onboarding. Completed assessments record the first session and review schedule.

Session coaching records pre-session member feedback, actual session outcome and next appointment; it never silently completes exercise sets. Weekly conversations capture subjective responses, barriers, wins and trainer notes, with a reviewed state and an action to compare transformation records. Preserve unsaved session/conversation drafts on navigation. Keep the existing Overview, Workouts, Food, Progress and More navigation. More retains icon-only glass tiles in a six-item two-row grid: Water, Journal, Devices, Assessment, Session coaching and Coach feedback, plus the existing close control. All controls retain their accessible names and 44px minimum targets.

Sample trainer assessments open with editable dummy goals, context and schedule. Label the dummy data clearly, fill only empty fields, and leave completion unset. In sample mode screening is explicitly simulated so the dummy flow can complete; saved accounts retain the screening review requirement. Validation takes the trainer to the step containing missing information. Saved accounts can explicitly choose Use dummy data using the existing secondary glass button.

## Trainer member journey refinement

The member journey uses the existing lavender/teal glass palette with a stronger editorial goal heading, a compact status capsule and an inset milestone panel. Replace the inline checklist with four equally spaced rounded glass stage tiles (Assessment, Plan, Sessions, Reviews), using checks for completed stages, a dark plum/teal active stage, and restrained numbered upcoming stages. Each tile opens its relevant coaching screen. Keep the main next-action button visually dominant and assessment details secondary. Below the journey, use three compact glass action tiles for Session coaching, Weekly conversation and Review progress, with Hugeicons and directional arrows. Retain existing content and actual completion state; do not add invented metrics or decorative circles. Use Urbanist labels, Roboto Condensed stage numbers, white borders and existing soft inset rims. On phones, tiles remain comfortably tappable and text wraps without horizontal scrolling.

Sleep and Steps gradient spread: use broad full-surface radial fields with the existing lavender/blue and peach/rose colours, following the body-composition card’s 78% corner fades and feathered white rim. Replace small isolated gradient blobs and blurred silhouettes. Keep readings, typography, graphs, layout and edit actions unchanged. The rim remains visible on hover.

Activity gradient refinement: follow Recovery/Lung’s centred diffusion rather than a diagonal corner accent. Sleep and Steps share an 85% × 75% radial colour field centred at 50%/42%, with a subtle lower glow and pale vertical base; preserve the established lavender/rose hues and feathered white inset rims.

Activity gradient final spread: make the existing lavender and rose colours opaque across the full card, using the deeper existing #b0a3cf/#b2b4d9 and #d98f9b/#dfa4aa tones. Match Recovery’s 85% broad upper radial field with a lower colour field, rather than fading the colour to transparency over a near-white base. Use Recovery-style 8px/26px feathered inset lighting; the white rim must not wash out most of the surface.

Member and trainer Sleep/Steps cards must share --activity-sleep-surface, --activity-steps-surface and --activity-card-rim. Trainer check-in cards retain their existing metric editing sheet and layout, but must not fall back to the older pale radial spots or broad white wash.

Sleep and Steps text is white in both member and trainer cards: titles, subtitles, numeric readings and units. Preserve gradient surfaces and waveform/dot colours.

Sleep waveform and Steps dots use white on member and trainer cards. Wave bars are 70% white with the trainer peak fully white; active dots are solid white and inactive dots 32% white. Preserve empty-state dimming and motion preferences.

Starting workout review must resolve the same non-empty saved assignment used by its availability status. Prefer the assessment first-session date, then the selected date, then the next available assignment from the first session (latest saved date as fallback). Show its name and date in the existing training panel and navigate to that date before opening the editor. The journey Plan tile uses the same resolver. Empty assignments are not reviewable plans.

Sample session preview: opening Session coaching in sample mode adds three clearly marked editable records (completed, partial and in-progress) with readiness, notes and follow-up appointments. Preserve existing dated records, isolate each member, and never generate actual workout sets. Saved accounts remain empty until coach entry. Session history uses existing coach-panel and task-list styles, and dated navigation must respect unsaved drafts.

## Trainer coaching canvas

Following the RonDesignLab health references (Spinetic, Neka and SuperPower), trainer assessments, session coaching and weekly conversations use a coaching canvas rather than long uniform form stacks. Retain the established lavender, rose, mint and dark plum/teal palette, broad radial glass surfaces, white feathered rims, Urbanist text, Roboto Condensed readings and Hugeicons. Use an editorial header with an actual step or saved status, a segmented journey rail, selectable goal/experience cards, duration chips, and a compact weekday strip. Choice controls must be actual accessible radios with visible selected states, keyboard support and 44px targets. Notes appear as distinct glass note cards with borderless text areas, labels and auto-sizing space, rather than repeated large rectangular inputs. Native date/time fields remain available in compact appointment tiles.

Session coaching uses Before session and Wrap up panels with a state-preserving phase switch. Readiness is a five-choice visual meter with explicit subjective labels; it must not invent a health score. The workout summary derives exercise counts and time from the selected date's actual record. Outcomes are selectable glass cards. Dated history remains visible below as compact selectable session cards and respects unsaved edits. Weekly conversations show a two-by-two grid of subjective energy, sleep, stress and hunger cards, followed by focused wins, barriers and coaching note cards. Preserve every existing field, validation, save/review action, selected member, dated assignment behavior, sample labels and photo/privacy behavior. Use restrained selection/entry motion with reduced-motion support, no decorative rings or arbitrary charts, and no extra data or backend claims.

Weekly feeling cards use a full-width 44px-tall native range control, five labelled levels (Very low to Very high) and an explicit unrecorded position. Show the selected verbal value prominently; zero is Not shared, not a health score. This avoids narrow touch targets inside paired mobile cards. Readiness choices wrap on narrow phones to retain 44px targets.

Coach note cards begin as readable summaries, not exposed textareas. Tapping a card opens its editor inline; Done returns to the summary without pretending to save session or weekly drafts. Assessment keeps its existing auto-save behavior. Main session/weekly Save buttons and unsaved-navigation guards remain authoritative.

## Trainer visual direction: focused gradient instruments

The refined trainer aesthetic follows the RonDesignLab Aera and SLPX health references: one dominant radial gradient instrument per screen, restrained neutral supporting surfaces, precise fine rules/ticks, large actual readings and floating clear-glass controls. This supersedes the repeated muted lavender/teal panel framing in the first coaching-canvas pass. Preserve the approved selection controls, all fields, save/validation behavior and note editing.

Use existing Recovery pink/plum and Blood health dark teal/mint colours for focal surfaces, with existing feathered white rims and a restrained soft-light texture. Surrounding assessment/session panels become transparent, removing the card-inside-card treatment. Supporting note summaries use white or faint tinted glass, with the milestone and next-action surfaces accented. Goal and experience options use semantic Hugeicons rather than administrative numbered cards. The existing transparent trainer-training.png illustrates strength goals and the session's actual workout; do not introduce new anatomy illustrations or stock assets.

Assessment focal content shows the actual goal, current step, available days and agreed session duration. Session focal content shows the actual assigned title, exercise count, time and up to two named exercises. Weekly focal content shows the actual number of recorded subjective responses out of four and an icon rail reflecting their recorded state; it is not a health score. Ruler marks represent workflow steps or explicit subjective levels, never invented trends. Use Urbanist labels and Roboto Condensed large readings. Choice states, keyboard/touch targets, reduced motion, note previews and draft protection remain intact. Compact paired note cards expand to full width while being edited. Retain 28px major corners, 18–22px secondary corners, white active capsules and neutral page gutters.

The member journey and trainer Today header follow the same focal/surround rule: an approved pink/plum or dark teal gradient instrument, white text, translucent stage controls and a solid white current/primary capsule. Supporting coaching-action tiles stay neutral white. Keep the current selection semantics and destinations.

## Restored full trainer spatial UI

Restore the complete user-approved spatial pass across assessment, session coaching and weekly conversations. Assessment uses the five-step segmented glass dial and the pink/plum-to-teal focal surface. Weekly conversations use a four-segment glass dial showing the actual recorded response count. Session coaching centres the existing 3D dumbbell with floating actual exercise-count/time callouts and a white directional capsule in its glass action. Supporting controls, summary notes and dated history retain the existing behavior and approved selection states. Wide screens place each focal summary alongside its working controls, with the summary sticky; phones stack naturally. Preserve all fields, save/validation behavior, member isolation, sample labels, keyboard controls, reduced motion and 44px touch targets. Glass dials are labelled representations of real workflow state, not decorative rings or health scores.

## Trainer direction: light mode with spatial liquid glass

The user's latest instruction is to keep the trainer UI in light mode. This supersedes the earlier dark Aera environment choice. Assessment, session coaching and weekly conversations retain the established light page, dark slate text, white/translucent supporting surfaces and pink/plum-to-teal focal cards from the restored spatial UI. Keep the surrounding trainer header/navigation light. Use the existing Urbanist labels, Roboto Condensed readings, feathered glass rims and approved selection states. Do not apply a dark page background or violet/magenta environment overrides. Preserve all fields, note editors, validation, draft protection and real data.

The session's focal scene may reuse the existing anatomical GLB viewer in a compact display mode, with name-based planned muscle focus derived from the actual assigned exercises. It must clearly identify planned focus and must not write completed sets or imply live muscle measurements. Existing full muscle-viewer behavior, lighting, controls and model assets remain unchanged outside compact mode. The compact preview has no orbit/scroll capture and exposes loading/unavailable states. Its muscle-group controls may highlight a selected planned group without changing workout data. On unsupported devices, retain the actual anatomy reference and the planned muscle list. Keep the restored assessment/weekly glass dials tied to actual steps/responses. Support 320px phones, keyboard interaction and reduced motion.

## Light trainer composition refinement

Keep the light page and established palette. Following the light framing of the RonDesignLab health references, make the actual assessment/response dial the central focal instrument, larger than supporting controls. Present its goal/title above, and available days/duration in two floating glass capsules below. Use 28px focal corners, a thin reflective edge and restrained existing feathered rim; avoid multiple inner outlines around the focal card. Goal/experience/outcome choices become compact horizontal capsules with a semantic icon, persistent title/hint and existing accessible radio selection. Use established dark slate, lavender/plum and white tokens only. Notes sit on a quiet translucent surface with a fine top rule, expanding inline when edited. Weekly subjective controls use the established lavender/rose/mint colors with a broad soft radial spread, prominent verbal readings, precise existing range ticks and clear glass thumbs. Do not add invented data, decorative rings, new fonts, icons, or dark page backgrounds. Keep 44px touch targets, 320px layout support and all existing behavior.

## Trainer entry screens: editorial instrument composition

The light trainer redesign includes Today, member roster, the member journey and coaching shortcuts, not only the inner forms. Keep existing colors, fonts and icon family. Today uses an asymmetric heading/object scene with the existing transparent dumbbell asset, a dock of three actual counters and quiet white ruled session/review lists. At desktop widths, welcome sits beside session/review panels; the member roster spans below. Never add invented activity curves or progress scores. Member journey uses the actual four recorded stages in a large glass dial alongside the goal and milestone, with stage-navigation capsules beneath and one clear white next-action capsule. Its dial counts recorded stages, not fitness or medical progress. Retain all four clickable stages and both action destinations. Follow the current light page, approved rose/plum-to-teal focal palette, 28px corners, thin reflective glass and readable slate/white text. Supporting actions become a single translucent icon dock with dividers rather than three competing gradient boxes. Phones stack the journey's goal, dial and milestone; at 320px retain full labels and touch targets. Do not remove information or alter data, validation, native controls or navigation semantics.

Dial centre typography uses one clear numeric reading, a much smaller baseline-aligned total, and a separate label underneath with 10px clearance. Keep the entire reading within the central lens. The outer guide follows the same open sweep as the segments and must never cross the label or lens.

Trainer dials use clear liquid glass rather than opaque white segment fills. Build the existing SVG arc bodies with translucent white gradients, fine bright-to-transparent reflective borders and subtle highlights. Active segments have stronger edges and caustics while the card's existing color remains visible through their centres. The central lens has restrained backdrop blur/saturation, a transparent middle and thin reflective rim. Preserve the four-unit gaps, outer guide, reading hierarchy and actual state labels; avoid new ornament, opaque frost or animation.

## Compact home date navigator

The home date carousel is a compact glass instrument, not a large metric card. Retain its existing indigo/lavender-to-cyan gradient, white text, Urbanist date caption and Roboto Condensed numbers. Use a 104px-high surface on desktop and 96px on phones, 24px corners, a thin reflective white border and restrained feathered rim. Date buttons remain at least 44px tall/wide; a translucent reflective rounded capsule identifies selection rather than oversized numerals. Adjacent numbers stay readable with a mild opacity hierarchy. Put the existing weekday/month/year caption on one quiet line beneath the dates (12px on phones, 13px desktop). Preserve swipe, drag, wheel, keyboard, earlier/later controls, future-date restrictions, plan markers' accessible titles and selected-date semantics. The shared member/trainer calendar must remain visually consistent. Do not alter the full date-picker modal or monthly planner.

The home date carousel has been removed at the user's request. Member home and the trainer's member overview retain their existing date-picker button as the date navigation entry point; do not render the large or compact date strip there. Other date pickers and the monthly planner remain available.

The member journey must stay compact: on phones the goal sits beside a 140–160px glass dial, followed by a full-width milestone, compact stage rail and contained action buttons. This supersedes the earlier vertically stacked large journey dial. Preserve all content. Each CTA uses a flexible wrapping label plus a fixed 32px arrow disc inside the button padding. Stack the CTAs when paired labels cannot fit; no arrow may protrude beyond its button or card. Dial typography scales down with this compact journey only; assessment and weekly instrument sizes remain unchanged.

The journey dial returns to the middle at the user's request, at a moderate 220px on phones (200px on narrow phones) and 240px on desktop. Keep the card shorter than the earlier large-dial layout by placing the goal above with minimal gaps, retaining a compact milestone/stage rail and pairing CTAs when they fit. Preserve the contained arrow discs. Do not return to the 270–300px journey dial or large empty margins. Assessment and weekly dials are unchanged.

For the compact member-journey dial, move “Stages recorded” outside the central lens into the open space below the arc. Centre the current count inside the lens with a much smaller total on the same baseline. Keep the overall dial and card sizes unchanged. Assessment and weekly dial labels retain their existing placement.

The member-journey focal background uses a centred radial spread: dark slate (#40566c) behind the dial, pink (#dea0c7) blooming symmetrically from above, and teal (#416e74) from below over the existing plum (#82728f). Use soft elliptical fades, not a diagonal/linear-looking corner-to-corner blend. Keep the current white glass edge, content, dial and dimensions unchanged.

## Trainer navbar with selected destination text

Match the supplied member navbar reference in the trainer's mobile member workspace: charcoal translucent glass capsule, white unselected icons, and a solid white expanded selected pill containing a dark icon and its destination name. Keep the existing Overview, Workouts, Food and Progress destinations; only the active label is visible, with all controls retaining accessible names. The separate matching charcoal glass circle uses the previous hamburger icon to open the existing More tools menu (and X when open), retaining its focus, dismissal and expanded-state behavior. Keep a visible gap between surfaces, at least 44px targets, and a complete selected label on 320px screens. Use Urbanist labels, existing Hugeicons and selected icon variants; do not change member navigation or add routes.

The trainer More control morphs its existing Hugeicons hamburger into a cross: top and bottom paths move to the centre and rotate ±45°, while the middle path contracts and fades. Use 220ms cubic-bezier(.16,1,.3,1), reversible without queued animations. Both the navbar trigger and portalled close control use the same icon, so the morph remains visible when the menu opens. Preserve focus trapping, Escape/backdrop dismissal, accessible button names and expanded state. Under reduced motion, show the correct state immediately with no transition. Keep the charcoal glass circle stationary.

Compact trainer-session anatomy opens with neutral tissue and no green highlights. A planned-focus selection highlights only that named group, retaining primary/assisting green semantics. Selecting the same chip again clears the preview. Posterior groups (including triceps, lats and rear shoulders) automatically use the back view so the highlighted tissue is visible; anterior selections return to the front. This applies only to the compact coaching preview, not full workout activity maps, and must not create logged sets or completed training.

## Read-only workout set ledger

Assigned and submitted workout views display compact readings, not input-like pills. Render set number/completion and aligned reps/kg as plain Roboto Condensed numerals (24px desktop, 22px phones) with Urbanist column labels. Remove borders, rounded field backgrounds and padding around read-only numbers. Use fine slate/white row rules, 60px rows, and existing glass exercise container. Retain labelled native completion checkboxes with a 28px circular visual inside a 44px label target; checked controls use slate with white check marks and the established soft completion tint. Read-only views hide unused slots with no reps, weight or completion; never change their stored indexes or omit recorded zero values. If none exist, show No sets recorded yet. All editable workout inputs, blank entry slots, validation and save behavior remain available in the editor. Do not introduce steppers for read-only planned values.

## Food-entry composer

Food entry uses the existing light glass design instead of a vertical stack of six form pills. Group product and serving in one quiet identity block: persistent Urbanist labels, a prominent borderless product input, and a compact inline serving input beneath a fine rule. Calories are an editable Roboto Condensed reading on one broad lavender/mint radial glass surface with a small kcal unit. Protein/carbs/fat share one three-column translucent dock with thin dividers, editable condensed numerals and gram units. Use established slate text, white glass edges, 28px major corners and 12/16/20/24px spacing. Inputs remain native, labelled, keyboard editable and at least 44px tall, with a clear focus outline; empty readings show a dash placeholder, never an invented zero. Preserve required product validation, nonnegative decimal nutrients, all existing data fields, save/edit/delete, date/member isolation and modal accessibility. Scope styling to the food composer so other forms do not change. Support both the member sheet and trainer food editor page at 320px and wider.

## Weekly measurement composer

The weekly check-in's body measurements use one quiet two-column glass reading surface instead of ten standalone input pills. Keep all ten measurements in their current order with persistent Urbanist labels, Roboto Condensed editable readings (32px desktop, 30px phone) and small inline cm/kg/% units. Use the established light lavender/mint radial palette, thin reflective outer edge, 26px corners and fine internal dividers. Native inputs are borderless and at least 44px tall, with clear keyboard focus; show a dash for unmeasured values rather than zero. Display Body fat once with a % unit, preserving its existing accessible field name. Keep original min/max/decimal validation, saved measurement keys, optional blank values, photo consent, dates, notes, draft protection and save behavior unchanged. Scope styling to the weekly editor. At 320px retain two columns with adequate input width and no page overflow.

Monthly measurement comparisons use the same reading-first treatment as weekly measurement entry. Retain the Measurements / Now / Vs. Last Month columns and all ten rows, with plain editable condensed numerals for Now and aligned quieter previous-month values. Remove pill backgrounds/borders from current-value inputs; keep 44px targets and clear focus outlines. Use compact 60px rows and fine slate rules within the existing glass section. Keep units next to measurement labels and render Unavailable in small Urbanist text when previous data is missing. Preserve all current-month save handlers, previous-calendar-month lookup, decimal values and accessible field names. Apply this shared style to Results and Monthly review in both member and trainer views.

## Editable session prescription

Prescribe the session / Your session uses an editorial title and compact coaching notes rather than large input pills. Keep the Muscle Group field native and labelled, with borderless Urbanist 28px type. Warm Up and Cool Down remain native labelled textareas inside one quiet ruled notes area, with 14px Urbanist text, transparent backgrounds and content-driven heights (48px minimum, 240px maximum then internal scrolling). Stack notes on phones and pair them on desktop. Use existing slate text, thin rules and light radial glass section; no new colors or decorative widgets. Keep visible focus outlines, placeholders and 44px interaction targets. The actual workout's time fields sit in a compact transparent reading dock. Preserve every field, existing assignment/actual/template save behavior, unsaved guards and native date/time controls. Changes apply only to the session header, not exercise/cardio editors.

## Selection-first controls — trainer app only

Apply this selection-controls pass only to trainer screens. Member onboarding, profile, reminders, member workout/library and food inputs, and owner dashboard retain their earlier controls. Shared fields opt in with explicit suggestions; do not infer dropdown behavior from labels globally.

Keep native dropdowns for bounded trainer values such as member, screening status and weekly check-in day. Provide optional native datalist suggestions with the existing Hugeicons chevron for trainer workout focus, exercise names, cardio type, training equipment/location and food serving size. Custom text remains valid. Numeric values, personal identity and notes remain directly editable. Trainer library and trainer actual-log editors opt in; member library and actual-log editors do not.

Use the shared CircleChoice native checkbox/radio in trainer profile goals, assessment training days and progress-photo consent, plus circle/check indicators on trainer goal/experience/outcome cards. The 22px mark uses Hugeicons Check within a 44px native input target. Preserve native keyboard behavior, FormData, selected states, disabled state, privacy/consent and accessible names. Checklist groups stay multi-select, radios stay single-select. Use slate, translucent white, existing glass edges, Urbanist, clear focus and reduced motion. Do not introduce custom popup focus traps or change existing stored values.

## Trainer exercise set controls

In trainer workout assignment, template and actual-log editors, replace large reps/weight field pills with compact reading controls. Keep a borderless native Roboto Condensed number input (28px) and paired 44px minus/plus targets below it, using existing translucent white glass and slate Hugeicons. Reps adjust by 1; weight adjusts by 2.5 kg while still accepting any directly typed decimal. Do not round or modify stored values until the trainer edits them. Blank remains unrecorded; decrement is disabled for blank or zero, and values cannot step below zero. Keep all six editable set slots and existing completion behavior. Use fine row rules and a compact three-column set/reps/kg ledger, with no card-sized input backgrounds. The exercise selector becomes a quiet borderless headline with the existing dropdown suggestions. Preserve labels, validation, custom exercise names, save handlers and member app controls. At 320px maintain two 88px-wide control groups and a narrow set-label column without overflow. Keep visible focus rings and 44px touch targets.

## Member journey optical progress ring

The trainer journey's four-stage dial uses a full circular optical ring instead of the previous open watch-style gauge. Retain the compact centred 240px desktop / 220px phone / 200px narrow size, existing radial card colours, white type and actual four-stage completion mapping. Four broad transparent glass arcs have visibly separated round ends, thin gradient rims, stronger completed reflections and quiet unfinished surfaces. Use only sixteen restrained outer calibration marks; omit the old enclosing guide and dense tick field. A smaller clear central lens contains the Roboto Condensed completed count and quieter total on one baseline, with the Urbanist “Stages recorded” caption below the ring, outside the lens. Keep lens and arcs separated, no decorative new colours, no automatic rotation, no invented percentage. Preserve accessible count and existing stage-navigation controls. Assessment and weekly-feedback dials remain unchanged.

All unfinished journey-ring pills must remain clearly visible over the card: use 65% body opacity on the reflective white gradient, an 80% rim and 80% inner glint. Completed segments retain full body and rim opacity. Do not multiply already faint fills by very low opacity; the whole pill silhouette must read at phone size.

Every journey-pill highlight uses the exact same 54-degree arc, 86-unit radius and 0.8-unit round stroke, rotated around the dial centre in 90-degree steps. Match both end insets and keep highlight opacity equal for completed and unfinished stages; completion changes only the glass body and rim.

The centre-lens highlight shares the pill highlights’ 54-degree span, 0.8-unit stroke, 80% opacity and round ends. Inset its radius six units from the 53-unit lens edge (47-unit radius), keeping its existing upper-left placement.

Trainer set plus/minus icons remain visible at all times. Remove their separate circular backgrounds and the instructional hint. Use small 14px slate icons in transparent 44px targets beside the 24px number on desktop, and on phones. Keep compact 64px desktop / 96px phone rows, subtle row rules and all six set slots. Do not hide controls on blur. Preserve direct typing, focus rings, blank semantics, decimal values and member UI.

Trainer set values use horizontal “minus / number / plus” controls on phones too. Move the Set label to a small full-width line above the two readings so each has room, retaining 44px targets. Use 80px phone rows and 22px numeric readings. Below 280px available editor width, stack the two horizontal controls with small Reps/kg labels instead of squeezing targets or returning to a two-tier stepper. Use container queries so the narrow treatment follows actual editor space. Keep all icons visible and remove neither set slots nor data.

Trainer set plus/minus controls have visible 32px circular glass surfaces inside their existing 44px touch targets: a thin slate translucent border, soft white fill and restrained inset reflection. Keep the horizontal layout and small icons unchanged. Disabled circles remain visible at 50% opacity; do not restore the earlier large stacked circles or increase row heights.

Trainer cardio Type uses a real native select, including Incline walk and the existing cardio choices. Preserve existing custom values as options; “Other / custom” reveals a labelled editable custom activity field. Selecting a standard option hides that custom field. Text inputs with datalist suggestions must not display a decorative dropdown chevron: let the browser show its suggestion indicator only when available. Keep current glass fields, labels, keyboard behavior and member controls.

## Completed assessment review

Opening an already completed trainer assessment shows read-only labelled values, not editable fields or “Tap to edit” cards. Keep the existing hero and step navigation, with a quiet “Completed assessment · Read-only” status and explicit “Edit assessment” CTA in the existing glass button style. Review navigation is local and must not save changes to the assessment. Use Urbanist slate values, smaller muted labels, fine row rules, and two columns on desktop / one on phones. All five steps remain inspectable. Only explicit Edit assessment opens the existing autosaving editor; show “Changes save as you go” and “Finish editing” instead of completing again. Preserve the original completion timestamp, validation and member isolation. Pending first assessments keep their existing flow.

All secondary assessment-details/review actions and the Assessment stage-rail tile navigate to the distinct assessment-review route. Review is read-only even before completion; show missing answers as Not recorded and offer an explicit Continue assessment action. Only the primary Start assessment action opens the pending editor directly. Entering review must not seed dummy data or update stored navigation steps. Remount the assessment component when switching between edit and review routes so edit state cannot leak into review.

## Visual assessment coaching brief

Read-only assessment sections use a visual coaching brief rather than a ruled definition list. Keep all existing answers, labels, missing-value states and read-only boundaries. Goals and Starting plan lead with a broad 28px Urbanist spotlight on the existing pink/slate/teal radial glass surface; notes and motivation sit on quiet white translucent cards with a small Hugeicons symbol and generous 20px padding. Use 24px corners, thin white reflective edges and a 12px grid gutter. Compact facts and dates pair in two columns; real count/duration readings use Roboto Condensed 32px with a smaller Urbanist unit. Show available training days as seven static day markers with full accessible weekday names, selected days using existing slate fill and white text; these are not buttons. Use existing lavender/mint radial glass for light metric tiles, muted slate labels, plain slate body text and no extra controls, invented scores, decorative circles or new colour families. At 320px long-form cards span both columns and text wraps naturally. Keep current hero, step navigation, explicit Edit/Continue assessment action and persistence behavior unchanged.

Assessment tasks in the trainer home “Ready for your review” attention queue must also use assessment-review. Keep their task titles and other task destinations unchanged. The primary Start assessment action still opens the editor; queue entry requires explicit Continue/Edit to change answers.

## Consistent anatomy lighting

The existing anatomical model uses the same neutral portrait softboxes for front, back and orbit views. Rotate the existing directional light rig with the viewing camera, retaining the front view’s light intensities, colours, hemisphere, tone mapping, tissue material and green primary/assisting highlights. This prevents the back view being lit only by the cooler rim light and appearing dark brown. Keep the model geometry, texture detail, backgrounds, camera framing, on-demand rendering and interaction behavior unchanged.

## Session-time overlay glass

The trainer anatomy session-time badge needs stronger legibility over the moving hand. Retain its current position, dimensions and white condensed time, but use a slate-tinted transparent glass base (#40566c at 30%), 2px backdrop blur, restrained saturation, fine white reflective border and existing soft inset rim. Keep the hand silhouette and some anatomical detail visible through the glass, with restrained white reflections; do not blur it into an opaque-looking surface. Give the label 90% white and subtle slate text shadows; use a more opaque slate fallback when backdrop filtering is unsupported. Apply this only to the session-time badge; keep the model, exercise badge, layout and values unchanged.

## Trainer training tools

Add the new training capabilities only inside the trainer workspace and trainer-enabled workout editors. Keep the member app and owner dashboard controls unchanged. Use the existing light glass surfaces, slate text (#40566c/#667c91), white reflective edges, lavender/mint radial panels, 24–28px corners, Urbanist labels and Roboto Condensed numeric readings. Use existing Hugeicons, 12/16/20/24px spacing, 44px touch targets, visible focus rings, modal focus/dismissal behavior and reduced motion.

Exercise search opens the existing Sheet pattern with a labelled search box, native Equipment and Muscle filters, clear matching results and an explicit choose/substitute action. Custom exercise text remains possible; stable catalogue IDs are separate from workout exercise-instance IDs. Show alternatives as suggestions and preserve prescribed sets when changing an exercise. No external animations or openGym code are imported.

Trainer actual-log editors show a quiet previous-session comparison, editable RPE/RIR effort selectors and one compact rest-timer glass dock per exercise, with start/pause/reset, preset durations and a real elapsed-time countdown. Timers never complete a set or fabricate performance. Proposed progression changes appear in a separate glass review panel with evidence and reason; only Apply to draft changes the prescription, and the trainer still saves the assignment. Missing effort or insufficient comparable logs must not trigger automatic load increases.

Member Training tools contains a clear read/edit status, Workout history CSV import with template, validation errors, preview, duplicate-day skips and explicit confirmation, plus a chronological change history with author, date, changed sections and guarded Undo. Do not render raw JSON in normal flows. Undo must refuse to replace fields changed after the original operation. Keep history/import entry points inside Workouts → History. Progress photos, device data and nutrition are not imported as workout history.

Trainer offline work uses an actor/member-scoped pending draft that survives reload, an explicit sync status and safe three-way merging of independent changes. Conflicting edits require the existing review/resolve controls; never silently discard a member’s remote edits. Clear cached member data on access rejection. Local browser accounts remain a prototype, and native health/watch connectivity is deferred. Keep member sync behavior unchanged unless the trainer-specific option is enabled.

Trainer navigation uses a direct Feedback action instead of More. Retain the standalone circular liquid-glass button and its existing size/position, replacing the hamburger with the existing Hugeicons BubbleChat outline icon (24px). Use the accessible label/title Feedback, active-page state only for Coach feedback, existing focus/pressed feedback and unsaved-navigation guard. Tapping opens the selected member’s Coach feedback immediately; no menu or assessment shortcut is rendered. Assessment remains accessible through Overview → View assessment / Assessment details. Session coaching and history remain inside Workouts. Keep member navigation unchanged.

Pending trainer saves recover on this device when the app can open; this is not a native background-sync or offline app-shell promise. Rest countdowns use per-tab session storage and wall-clock deadlines, scoped to trainer, member, date and exercise. CSV import supports the provided template format, a 1 MB / 2,000-set limit and at most 20 sets per exercise; reject invalid files as a whole.

## Unified trainer workout hub

Trainer Workouts is one member/date-scoped hub with four sections: Plan, Coach session, Actual log and History. Reuse the existing trainer-subnav glass pill navigation, slate/white colours, Urbanist labels and 6px gaps; use 44px minimum button targets. On phones allow horizontal scrolling and reveal the selected pill when entering through a shortcut. The Workouts main-navigation item remains active throughout all four sections and their explicit editors. The Session coaching shortcut opens Coach session inside this hub. Switching sections retains the same member/date and returns Back to the previous non-hub destination; opening an explicit editor and saving returns to the originating section. Keep existing unsaved-change confirmation when leaving an editor or unsaved coaching notes.

Plan and Actual log open read-only. Review assignment and Review starting workout lead to Plan; Edit assignment or Assign workout explicitly opens the assignment editor. Actual log has an explicit Edit member’s actual log or Record actual log action. Start session & open workout remains an intentional shortcut to actual logging, returning to Coach session after save. History includes the existing CSV import and guarded change history. Remove the duplicate plan/log switcher inside the hub, preserving all existing records, snapshots, coaching phases, timers and trainer tools. Member and owner navigation remain unchanged.

## Assigned workout muscle map

In the trainer Workouts Plan section, the full 3D map always highlights muscles associated with the selected member/date’s assigned exercises, including primary and assisting groups in the existing green shades. Use the current card, model, typography and muscle pills. Label it Muscles assigned with an Assigned focus badge and assigned-exercise count; do not label these as completed sets. This section has no unrelated chest/thigh preview toggle. Recorded actual performance must not replace assigned highlights here. Known catalogue exercises use their structured muscle metadata; custom names use existing associations or an explicit unmapped notice. An empty assignment stays neutral. Keep Actual log and member-side map behaviour unchanged. Highlighting never records completion or alters the plan.

## Abdominal highlight visibility

The atlas contains superficial oblique surfaces over the rectus abdominis. When Abs is actively highlighted, retain those named surfaces as a restrained translucent anatomical layer (5% opacity per surface, approximately 18% combined across four surfaces, with depth writes disabled) so the actual green rectus meshes remain visible. Restore the original surface opacity/depth writing when Abs is inactive. Keep unassigned obliques neutral; do not falsely colour them as Abs. Preserve all muscle geometry, green primary/assisting shades, tendons, camera framing and other highlights. Compact coaching previews apply this only when Abs is selected.

Abs highlights use the same vivid green material as primary thigh highlights (#20cf60 base, #12ad45 emissive, 0.38 normal / 0.58 selected emissive intensity), including when Abs is an assisting group. Preserve the truthful primary/assisting labels and all other muscle colours. Retain the existing abdominal-layer reveal so the stronger green remains visible.

## Saved assessment summary

Reuse coachingAssessment.notes for key findings and agreed next steps, coachingAssessment.milestone for the starting approach/first milestone, and coachingAssessment.nextReview for the next review date. Do not add another feedback record. Completed trainer assessment review shows one light glass Assessment summary card with these three labelled readings and the existing days/duration context. Its explicit Add/Edit assessment summary action opens the existing Sheet pattern. Editing uses two existing note-style textareas plus the native date control, explicit Save, Cancel/unsaved guard and a conflict notice if those saved fields changed. Preserve completion status, screening and every other assessment field. The existing Schedule notes field is labelled Assessment summary so the terminology matches.

Members see the same saved summary read-only at Coach feedback, above the conversation. Show the summary only after assessment completion; use honest Not recorded states and no fabricated findings. Trainer navigation is Select member → View assessment → Assessment summary → Add/Edit assessment summary. Member navigation is menu → Coach feedback → Assessment summary. Use existing workflow-card/coach-panel glass surfaces, slate typography, 16–24px spacing, 44px buttons and Sheet dismissal/focus behaviour.

## Member coaching and training parity

Apply the trainer's light liquid-glass system, slate/white typography, radial surfaces, 44px controls, numeric set steppers, native choices, note cards, dials, soft edges and feedback interactions to member workflows. Member Home adds a four-stage read-only coaching journey with direct View assessment, Workouts, Weekly check-in and Progress navigation. Assessments and coach progression decisions remain read-only; members do not complete assessments, approve progression or edit assigned workout/nutrition plans or coach reviews.

Member Workouts uses the same Plan / Session / Actual log / History pill hub. Plan highlights assigned muscles and reads the coach's prescription; Session collects the member's readiness, soreness and notes in a separate dated member check-in visible to their trainer; Actual log opens read-only with an explicit Start/Edit action, then supports searchable actual exercise substitutions, plus/minus values, earlier-session comparisons, RPE/RIR and the real rest timer. History provides CSV preview/import, saved workout history, recent member changes and guarded Undo of member-owned actions. Progression proposals are informational for members; only the trainer applies them. Keep unsaved guards, original plan snapshots and selected-date context.

Members can submit weekly feelings/wins/barriers; preserve coach review notes, set resubmitted responses to awaiting review, and prevent member Mark reviewed / coach-note edits. Progress uses the shared weekly photo/measurement comparisons and monthly view. Members view check-ins and coach decisions read-only; only trainers create, upload or edit progress photos and measurements, with no member coach-decision editor or plan-adjustment actions. Clearly attribute check-ins to Member or Coach; legacy entries are Coach-recorded. Preserve photo consent and actual missing-data states.

Member bottom navigation is Home / Workouts / Food / Progress plus the same standalone Feedback speech-bubble action. Profile, water, device setup, habits and personal planning remain in member navigation; water tracking remains available on Home. Coach feedback contains the saved assessment summary and an explicit weekly check-in action. Member data uses its own bounded recent-change history and actor/member-scoped pending-save recovery, independent field merges and explicit conflict handling, without taking ownership of trainer history. Default browser accounts remain local-only; native integrations stay deferred.

The member journey card’s next-step paragraph, including “Meet your coach to agree your assessment and starting plan,” uses white (#ffffff) text over the existing radial gradient. Preserve its typography, spacing and other card content.

## Member receives coach feedback

Member Feedback is a read-only feed of this member's coach-authored feedback. Keep the existing page/card design and assessment/weekly check-in navigation; remove conversation-date inputs, member reply fields, chat prompts and Send reply actions. Label the page Coach feedback, show dated coach notes newest first through today, and show an honest No coach feedback yet state. Do not display legacy member replies or another member's messages, and do not delete existing records. Keep assessment summaries read-only and structured weekly check-ins separate. Only the trainer variant of the feedback component includes a publishing form and feedback notifications.

## Daily member readiness ownership

The member’s dated session check-in is the single source for self-reported energy, soreness and notes. Trainer Before session displays it read-only, without duplicate ratings, soreness inputs or a copy action; coaching observations remain a separate Pre-session notes control. Preserve older coach-recorded readiness as clearly attributed read-only history when no member check-in exists. Missing check-ins must not prevent coaching. Do not change weekly check-in ownership in this pass.

Member Session uses existing light lavender/mint radial glass, white soft edges, slate #40566c text and #667c91 supporting text. Use a compact header, dated assigned-focus strip and a visible energy question above five labelled meter choices. Active choices use the existing light lavender/mint radial glass with slate text and glyphs, a slate-tinted border and a white reflective inner edge. Keep keyboard focus distinct from selection. Keep 44px minimum touch targets, 12/16/20/24px spacing, 24–28px corners, short note preview cards with member-specific prompts and responsive wrapping. Readiness summaries use labelled readings and honest missing states. Scope these overrides to Session, preserving other cards and weekly controls.

Member Session note cards use a uniform 24px radius on all four corners in preview and editing states, with a continuous white glass border. Do not inherit the trainer editorial note treatment with square top corners.

## Weekly response ownership

Only trainers edit weekly energy, sleep quality, stress, hunger, wins, barriers, soreness and review notes. Members browse saved weekly check-ins read-only: static five-level indicators, labelled note readings, no sliders, editable note cards or Save/Mark reviewed actions. Preserve the existing pastel palettes, radial glass, typography and layouts. Trainer weekly view provides sliders and note editors for all weekly fields and saves the complete dated record. Show honest missing states; preserve legacy values and label older records as previously recorded rather than falsely claiming trainer authorship. New trainer saves are attributed to the trainer. Local/server persistence and member Undo reject changes to weekly check-ins. Daily session readiness ownership remains unchanged.

The member standalone circular bottom-navigation action opens the existing Water tracker, using its existing Droplet outline icon, glass surface, Open water tracker accessible label and selected state on Water. Coach feedback remains accessible in the member navigation menu. Trainer Feedback navigation is unchanged.

Weekly Energy uses a distinct soft apricot palette: #edb47d at 50% opacity over warm cream #f7eee2. Use the same 120% × 110% radial field at 50% 25%, fading to transparent at 90%, as the existing weekly cards. Preserve the white reflective rim, slate text, sizing and interaction states. Apply in member and trainer weekly views; Sleep stays lavender, Stress rose and Hunger mint.

## Wearable-owned Sleep and Steps

Sleep duration and step counts are read-only wearable measurements in both member and trainer views. Reuse the existing lavender/rose cards, white typography, full radial spread, rim, layout and visualizations. Render non-interactive articles without edit affordances, hover lift or update sheets. Source readings from the dated member-scoped wearable metrics endpoint used by HealthOverview, never manual nutrition metrics. Explicit sample journals may show labelled sample wearable values; disconnected, unsupported or failed readings show an em dash and a short honest source status. Keep loading, unavailable and zero distinct. Preserve legacy manual entries in storage but do not use them as wearable fallbacks. Weekly subjective Sleep quality stays member-editable. Water and other manual measurements remain unchanged.

## Actual food diary ownership

Trainers add, edit and remove actual meal entries for their linked member, alongside the assigned nutrition plan. Members view the dated entries, portions, calories, macros, subtotals and target comparisons read-only in the existing glass sections, with no Add food, edit, remove or meal-save controls. Show an honest coach-recorded, read-only explanation for members; trainers retain the existing food editor and a separate Edit/Assign nutrition plan action. Preserve member water and other non-meal journal controls. Reject member changes to actual meals in local and server persistence; linked trainers may save meals. Preserve all existing records.

## Trainer-managed progress records

Only trainers add, upload, edit or delete weekly progress photos, measurements and coaching progress records. Members can browse dates, compare check-ins, select photo angles and enlarge available photos, but have no create/edit/delete/upload controls, including for older member-authored entries. Preserve legacy attribution and records; a trainer-edited record is attributed to the trainer. Empty member timelines explain that their coach will add the first check-in. Member monthly measurements, baseline readings and before/after summaries are static readings in existing comparison/table layouts; month selection and body viewing controls remain usable. Keep the current glass surfaces, slate text, white edges and spacing. Enforce ownership in local/server saves and disallow member Undo of trainer-managed progress fields. Photo blobs retain existing browser-local storage and consent behavior.

## Trainer-owned agreed goal

The training goal is edited only in Trainer: Overview > View assessment > Edit assessment > Goals. The assessment goal is the authoritative source; trainer saves mirror it into the legacy profile My Goal field. A legacy profile goal is displayed only when no assessment exists. Members see static agreed-goal readings in Home, Profile, profile editing, onboarding and Progress; remove goal radios from member profile/onboarding and prevent their saves from writing the goal. Trainer monthly measurements link to Edit assessment goal instead of maintaining a second goal picker. Reuse existing slate readings, glass panels and secondary buttons. Member journal persistence rejects goal changes while preserving other profile editing and existing trainer-assigned monthly priorities.

## Dedicated trainer nutrition and feedback screens

Only trainers assign/edit nutrition plans and publish coach feedback; members see the saved plan and dated feedback read-only. Trainer Workouts Plan and Actual log use one existing glass section with secondary Nutrition plan and Coach feedback navigation buttons instead of embedded editors. Keep member/date context and existing unsaved-navigation guards. Member plan/feedback screens contain no plan editor or publishing form. Enforce protected nutrition-plan and message-content ownership in local/server saves while retaining member sharing preferences and read markers. Validate studio plan/feedback records before accepting saved changes. Preserve existing plans, messages and notifications.

## Authoritative body readings

Trainer Overview displays Weight, Waist and Body fat as read-only labelled numeric readings, not fields. Select the latest available value on or before the chosen date from composition scans, trainer weekly check-ins or monthly trainer measurements; show each source/date and honest missing readings. Never infer waist or body fat, and do not use legacy daily food-journal metrics as a fallback. Keep water logging unchanged. Trainer Overview shows the same readings with Record body measurements linking to the trainer progress editor. Composition scan details remain viewable to members, with no record/edit controls; only trainers can record manual scan reports. Machine-origin records retain their source; no live machine connection is claimed without a configured connector. Use existing glass sections, slate labels, 16px spacing and Roboto Condensed readings. Reject member scan and daily body-metric changes in local/server saves. Preserve historical data in storage.

## Trainer-assigned monthly priorities and agreed training goal

Monthly planner displays two sections using existing Section, slate readings, helper text and secondary buttons. Agreed training goal is a static assessment reading with View assessment for members and Review assessment for trainers. Only trainers edit monthly Priority 1–4; members see static readings and honest unassigned states, including in Overview and onboarding. Member onboarding must preserve saved priorities. Local and server persistence reject member priority changes. Trainer Progress includes Monthly priorities navigation to the planner. Preserve stored records and the existing visual design.

Monthly planner has no page-level Save changes CTA: trainer priority edits save through the existing automatic persistence flow. Keep the calendar-note sheet’s explicit Save entry action.

Monthly review shows the shared monthly measurement ledger as static read-only readings for both roles. Keep month selection and reflections. Trainer measurement editing is available only in Progress > Monthly measurements; weight remains machine-owned and read-only. Reuse existing sections, ledger typography and helper text.

Monthly reflections are trainer-authored. In Monthly review, members see labelled static readings using the existing journal-records layout, no reflection textareas or save action, and honest missing states. Trainers retain the three reflection editors and save action. Reject member changes to monthly reviews in persistence and Undo. Preserve stored question keys and all existing responses. Trainer Progress includes a Monthly review destination.

## Member-owned hydration and bottle setup

Members log water and configure their smart bottle. Trainers see static dated totals, glass markers and saved bottle identity/status, with no plus/minus, amount fields, serving buttons or bottle setup/edit/remove controls. Retain date browsing, the existing water gradients, typography, illustrations and glass surfaces. Trainer water-card action says View water and opens a read-only hydration screen. Render glass markers as non-interactive spans with the same dimensions as member buttons. Trainer device views use a static bottle summary and honest disconnected/pending states. Local and server persistence reject trainer changes to daily water and smartWaterBottle while permitting trainer food edits. Preserve member logging and bottle setup flows.

Member Food contains meals, calories/macros and assigned-target comparisons only. Remove the DailyCheckInSection from Food; Sleep and Steps remain on Overview, body composition/measurements remain on Overview and Progress, and hydration remains on Overview and Water. Use Food & nutrition as the page/menu label. Preserve all wellness data and role permissions.

## Shared measurement sources and role boundaries

Assigned plans and the entire coaching assessment are trainer-owned. Daily member readiness is member-owned; trainers record separate session notes. Enforce these boundaries for local/server journal writes and member Undo, retaining member actual-workout logging. Weekly check-ins remain trainer-owned under the latest rule. Current waist/body-fat readings use one dated resolver across Overview, Progress comparisons and Monthly review. Trainer manual corrections from monthly measurements or scan details are saved to the dated transformation measurement record, preserving original scan reports and legacy monthly data. Show source and measurement date alongside readings; historical scan details are explicitly historical. Weight remains machine-only. Preserve existing surfaces, colours, spacing and controls; use existing small helper text for source labels.

## Member coaching journey — electric blue/indigo payment-card reference

Match the latest Upcoming Payments reference with a deep indigo #080a4c focal centre, cobalt #1747b7 base, electric blue #237bed along the sides, azure #399ed9 at the top, and a soft lavender #9c91d4 / sky-blue #5d8fd9 glow at the bottom. Build broad radial fades around the dark central lens; retain the existing frosted white rim and cool inner glow. Preserve white typography, the glass dial, layout, dimensions, content and actions. Scope only to .member-coaching-journey.coach-journey-dashboard.

The member journey’s frosted edge uses a brighter translucent white border and three soft inset layers: 8px blur/3px spread at 92% white, 24px/8px at 52% #e7fbff, and 40px/12px at 22% #e7fbff. The milky perimeter feathers inward while leaving the indigo centre, text and dial crisp. Keep the current gradient, card geometry and content unchanged.

## Member journey action hierarchy

Keep exactly two CTAs below the member journey stage rail: Open your session as the existing white primary capsule and View assessment as the existing secondary glass capsule. Keep Weekly check-in and View progress shortcuts off this card; the stage rail and member menu retain those destinations. Centre the paired actions in two equal columns with a 12px gap and a 720px maximum group width, 48px minimum touch height, 13px centred labels and 12px/10px button padding. Preserve the blue gradient, frosted edge, stage navigation and trainer card actions.

Member My nutrition plan does not show a meal-entry sharing switch: trainers manage these records and members view them read-only. Explain this beside the existing nutrition-summary preference, which applies only to gym summaries and does not control trainer access. Preserve the existing workflow-card, typography, summary switch and stored legacy preferences.

Trainer Workouts > History > Change history includes actual meal edits, assigned nutrition plans, monthly priorities and monthly reviews. Reuse existing history articles, section labels and Undo confirmation. Scope Undo to dated meals, the assigned nutrition plan, or the affected month; preserve hydration, device settings, feedback, other months and later edits. Members cannot Undo trainer-managed records.

## Retired manual morning check-in

Recovery and Overall body show wearable readings only. Remove the manual Morning check-in sheet, its CTA and the legacy weight footer from both roles. Retire the associated Morning reminders entry points on Overview and Profile; preserve wearable connection, refresh and date-browsing controls. Old #morning bookmarks return to Overview. Weight remains available through existing machine-sourced body composition/weight history screens. Preserve all stored records and existing health-card styling.

## Compact body-readings summary

Keep Weight, Waist and Body fat in three equal columns with 16px gaps at every viewport. Use existing slate labels at 14px and Roboto Condensed 28px values with 12px units. Remove long source paragraphs beneath individual values. Place sources and dates in one collapsed native disclosure labelled Sources & dates below the numeric row, with 12px slate supporting text, 12px spacing, a subtle existing divider and three labelled rows when expanded. Keep full source names, honest missing readings and month-only dates without inventing a day. Preserve trainer-only measurement entry and all stored records.

## Trainer Your coaching day gradient

Use the supplied teal coaching-journey reference for the trainer home Your coaching day card only (.coach-home .coach-welcome). Set a deep navy-teal #102332 base, dark teal #0b4b55 across the upper field, a broad turquoise #249c99 radial bloom from the lower centre-left, and muted blush-plum #705d67 on the right. Preserve the soft white frosted perimeter with the existing 8px/3px, 24px/8px and 40px/12px inset layers. Retain the current light page, white typography, counters, sizing, layout and behavior. Omit the decorative dumbbell image. Remove its reserved 190px desktop heading offset and use the existing 40px heading margin, with vertically centred desktop content.

The trainer Your coaching day headline uses the full available card width. Remove the illustration-era character-width limits and explicit line break; let “Every member. A clear next step.” wrap naturally while keeping the existing font size, line height and margins.

## Trainer-owned workout library

Trainers create and edit reusable workout templates. Members keep the existing searchable library layout but see View-labelled rows that open the existing WorkoutRead sections, read-only descriptions and no New/Create/Edit/Save template controls. Empty member libraries explain that their trainer adds references. Preserve stored templates and trainer editing/assignment behavior. Reject all member template additions, modifications and deletions during local/server saves, and disable member Undo for legacy library changes. Reuse existing PageHeading, Section, slate text and glass surfaces.

## Trainer-managed habits

Only trainers add, rename, delete or mark habits, including daily completion and monthly marks. Members browse daily/monthly views and month controls read-only. Keep existing radial cards, totals and checkmarks, with static 20px Urbanist slate habit names instead of fields, no options or add controls, and non-interactive completion statuses/calendar cells. Use existing 44px calendar cell sizes, white reflective borders, 12px corners and selected glass for recorded days. Remove reserved options spacing in read-only cards. Overview habit rows and onboarding are also read-only for members; onboarding preserves trainer records. Enforce ownership during local/server saves and legacy Undo. Retain trainer controls and record trainer habit edits in history.

Trainer habit editing is reached through Select member > Progress > Habits, using the existing Progress subnavigation style. Avoid duplicating the Journal section tabs on this destination.

## Kitchen role and member meal ordering

Kitchen is a separate workspace on a light #f4f4f4 canvas, with a compact Form wordmark, Kitchen label, live queue freshness and clear connection errors. Reuse Urbanist headings/body, Roboto Condensed order numbers/counts, Hugeicons, 28px glass corners, 16/24/32px spacing and 44px minimum touch targets. A dark navy-teal/turquoise radial hero with the existing frosted white inset rim introduces “A good meal. Right on time.” Use the existing lavender, mint and peach radial glass for order cards, restrained slate typography, translucent pill filters and a white selected pill. Order cards lead with meal, member, quantity, submitted time and preparation notes; keep one primary next-status action with a quiet unavailable action. Show honest empty/loading/disconnected states. Kitchen sees meal-order snapshots only, never assessments, body readings or other member journal data.

Members order from Food > My nutrition plan > Order from kitchen, using trainer-assigned meal descriptions only. Present existing glass meal cards with meal/time/description, a quantity stepper, optional allergy/preparation notes and a confirmation sheet. Show pickup-only fulfillment and no payment collection. Preserve trainer ownership of the plan; ordering never edits the food diary or nutrition prescription. Display order history with Placed, Preparing, Ready, Collected, Cancelled or Unavailable statuses. Members may cancel only Placed orders. Kitchen may start preparation, mark ready, mark collected or decline a Placed order with a reason. Invalid/stale status transitions must not overwrite newer updates. Preserve snapshots of the ordered plan, prevent duplicate submissions, and keep local-preview orders clearly labelled and separate from authenticated account orders.

Kitchen local preview includes an explicit Load sample orders secondary action and a small Sample order label beneath each demo ticket number. Reuse existing button, typography and muted supporting text. Demo orders cover every queue status with realistic meal descriptions, quantities and preparation notes. Seed idempotently; reloading samples must preserve status changes and all genuine orders. Sample orders never enter the authenticated queue or member journals.

The Kitchen service card (.kitchen-queue-hero) uses the supplied magenta balance-card reference: a deep plum #240a24 focal centre, wine #790846 base, saturated magenta #cb0b66 / #bc136c blooms along the side edges, and a soft rose #c33583 lower glow. Use broad radial fades with the current frosted perimeter, white typography, actual counts and glass stats dock. Scope this palette to the service card; preserve its dimensions, content and layout.

Kitchen order-status filter strip uses a light rose/lavender companion to the magenta service card: broad #dea0c7 at 30% opacity on the left and #82728f at 15% on the right over #f3f0f7. Keep slate #40566c labels, the white selected pill and reflective border, existing pill geometry and scrolling behavior.

## Member kitchen entry and preparation estimates

Member Food exposes a quiet Assigned meals action beside Browse kitchen menu. On My nutrition plan, show the existing assigned-meal ordering panel before the longer nutrition summary. Order cards stay view-only for the trainer prescription; members choose portions and preparation notes, then confirm.

Kitchen confirms preparation time when starting an order. Use an existing glass sheet with 10/15/20/30/45/60-minute pill choices and a small custom-minute field (1–180 minutes), plus one confirmation CTA. Staff may revise the estimate while Preparing. Derive estimated ready time on the server, enforce staff-only changes and reject stale estimate edits. Members see a compact lavender/blush glass estimate strip with existing slate labels, a 20px Roboto Condensed estimate and a smaller ready-by clock time; use the same strip on Kitchen cards. Placed orders say Awaiting kitchen confirmation, missing estimates remain honest, and overdue estimates say Taking a little longer instead of showing zero or marking an order Ready. Ready means ready for pickup; terminal orders omit the preparation estimate. Keep existing order states, layouts, gradients, privacy boundaries and 44px touch targets.

On the member nutrition page, the orderable meal cards are the single display of assigned meal guidance; the supporting nutrition summary keeps daily macro targets, coach notes and update date without repeating the meal list. Trainer plan views retain their full guidance list.

## Member Kitchen menu and meal customisation

Add a dedicated member Kitchen menu screen, reachable from Food and the member menu. Reuse the light page, Urbanist headings, Roboto Condensed portions, 28px radial glass cards, white reflective edges and 16/24px gutters. Use one compact light glass PageHeading and a small available-meals summary row, a search field, horizontally scrollable category pills and a responsive two-column meal grid (one column on phones). Meal cards show name, category, description, base-recipe ingredient notes, availability and one Choose meal action. Label sample menu items in local preview. Do not invent prices or macro totals.

Customisation uses the existing glass sheet: kitchen-defined single-choice option pills, portions, preparation/allergy notes and an explicit review step before ordering. Required choices must be made, unavailable items cannot be ordered, and chosen options must be carried into both the member order history and Kitchen ticket. Member menu selections create separate order snapshots; they never edit trainer-assigned nutrition plans or the food diary. Retain preparation estimates and pickup statuses.

Kitchen staff manage the catalogue through Orders/Menu workspace tabs. Reuse existing glass cards and edit sheets for item names, category, description, ingredient notes, availability and option groups; do not expose menu editing to members. Preview starts with eight labelled sample dishes. Authenticated menus start empty until staff add items. Check menu versions and allowed choices on the server before creating an order, preserving original order snapshots when the catalogue changes.

Keep the member menu introduction compact: one PageHeading card and a small meal-count/assigned-meals row, without a second marketing hero, so menu items appear sooner on phones.

The member Food diary entry card stays compact: an 18px Urbanist heading with a quiet 12px Read-only label, one 14px supporting sentence, and 16px separation before actions. Browse kitchen menu is the secondary glass capsule; Assigned meals is a quieter text action with a 44px touch target. Use existing slate typography, radial lavender/mint surface and 28px corners. Actions wrap when space is limited; no equal-weight pair of large pills or repeated permission paragraphs.

## Trainer Member journey — burnt-orange radial glass

For the trainer member-detail journey only (.trainer-member-detail .coach-journey-dashboard), translate the electric-blue reference's dark-centre/light-surround relationship into orange. Use a deep burnt-orange #70250e focal centre, #92370f inner transition and #c45318 base, with #ef7c2d side blooms, #ef9b50 across the top and #edb17d at the bottom. Use broad radial fades, never black, and retain a milky frosted white border with 8px/3px at 92% white, 24px/8px at 52% warm white #fff0de and 40px/12px at 22% warm white. Preserve the existing white typography, transparent glass dial, stage rail, actions, geometry and content. Scope this change to the trainer Member journey; the member journey and trainer coaching-day hero keep their current palettes.

## Trainer kitchen-meal assignments

In the trainer nutrition-plan editor, each Breakfast/Lunch/Dinner/Snack slot can choose an available Kitchen catalogue dish. Use the existing secondary glass button and light meal-selection sheet, searchable menu cards, category/sample labels and kitchen-defined option pills. Required choices must be selected before Use for [slot]. Show the selected dish and options as a compact slate summary with Change/Remove actions, retaining optional written coach guidance. Save these selections with the trainer-owned plan; selecting does not place an order. Preserve draft/cancel behavior. Members see the assigned kitchen dish/options read-only and can order portions with preparation notes. Revalidate Kitchen availability/options on ordering and carry the dish and choices into the immutable Kitchen ticket; never silently substitute an unavailable dish. Trainers have read-only catalogue access, with no Kitchen menu editing or member-order permissions. Preserve free-text assigned meals and nutrition targets.

## Owner connected oversight

Owners can view all member, trainer and Kitchen records through Coaching, Kitchen and Activity destinations in the existing owner sidebar. Reuse the owner light canvas, lavender/mint radial glass panels, 24–28px corners, white frosted rims, slate #40566c/#667c91 text, Urbanist labels, Roboto Condensed counts, Hugeicons and 44px controls. Show a searchable people list, linked trainers/members, actual journey completion dial and a dark burnt-orange journey summary matching the trainer card. Member detail uses wrapping/scrollable section pills for assessment, workouts, sessions/readiness, nutrition, progress/photos, wellness/devices/water, priorities/habits/planner, feedback, membership/attendance and change history. Readable labelled records and collapsed history sections replace edit fields; all stored records remain reachable, and missing values are honest. Preserve photo consent and label browser-only unavailable photo files. Wearable reads use the selected member identity; owners cannot change device connections, measurements or role-owned records.

Owner Kitchen shows the same immutable orders, customisations, preparation estimates and full catalogue with search/status filters, including unavailable dishes. Provide no preparation, ordering or catalogue-edit controls. Owner Activity shows trainer/member change records, server journal events and Kitchen order snapshots with explicit event source; an order snapshot is not a complete status-change log. Separate real authenticated records from explicit local preview. Preview reads only public account identities, links and journals stored in this browser plus the server preview Kitchen queue. Never upload browser journals for oversight, mix sample administration figures with real operational counts, or expose credentials/tokens. All owner administration destinations use the connected snapshot; remove independent sample-management populations and route Members, Trainers, Nutrition, Progress and Overview through the shared records. Server oversight requires a separate owner session and administrator-issued access code for owner creation; member/trainer/Kitchen sessions do not grant owner access. All new oversight destinations are view-only.

Owner workout inspection reuses the existing display-only 3D muscle model with the selected date's assigned workout focus, set completion data, read-only progression evidence and previous-session comparisons. Load the model only after View 3D muscle focus; show an honest empty state for dates without an assignment. Do not expose progression approval, rest-timer mutation, import, edit or Undo controls. Keep the optical journey count positioned within its own lens. On narrow owner headers omit the redundant source badge (the connected view retains its full source label) and keep member section pills in a horizontally scrollable row.

## Unified Business records and dated Kitchen fulfilment

Business navigation uses one connected owner snapshot for Overview, Members, Trainers, Nutrition, Progress, Schedule, Attendance, Memberships, Payments, Reports and Notifications, alongside Coaching/Kitchen/Activity. Remove sample administration from those routes; an empty dataset shows a clear empty state. Retain the owner sidebar, light canvas, approved glass panels, typography, spacing and accessible controls. Nutrition and Progress select the same connected people and open their corresponding record section. Business notifications derive from saved coaching tasks, memberships and Kitchen orders, and navigate to the relevant member or order; read markers never suppress role-owned content. Owner Settings changes the shared studio name only after authenticated owner sign-in. Local preview cannot change the shared name. Wellness shows hydration/daily readings without meal entries.

Only trainers edit daily planner notes and challenge targets, notes and marks. Members see static readings/statuses, retaining date browsing and Show more. Add Challenge to the trainer Progress tabs. Enforce these permissions for saves and legacy Undo, and include trainer planning changes in history.

Kitchen assignments retain a stable recipe version plus the selected dish description and choices. Recipe changes require trainer re-selection before ordering. A nutrition plan has explicit From/Until service dates; members choose a pickup day in that range. Written guidance stays readable with no order CTA. All orders show the pickup day. Use existing date fields, glass sheets, option pills and compact helper text without a new visual style. Kitchen can mark a Placed or Preparing order Unavailable with a required reason; never transition it automatically.

Member Kitchen orders has one dedicated destination, reached from the Kitchen menu, assigned meals and member navigation. Those entry screens link to it without repeating the full history. Use separate active/history browsing and a Load older orders action with server cursors, preserving loaded pages on refresh. Trainers have a read-only member Orders destination under Food. Kitchen History also loads older records. Actual menu orders, estimates and status changes create an immutable server audit event with time, actor, previous/new status and reason; show these in order details and Business Activity. Legacy orders without events are labelled as such rather than inventing a history. Preserve status snapshots, idempotency and optimistic concurrency. Keep authenticated, preview and member scopes separate for orders and events.

## Owner Overview — original dashboard with connected metrics

Restore the existing owner Overview composition: four pastel summary cards, the pink Steady growth collection bar chart and deep teal Room for movement glass donut, followed by attention and today's floor panels. Reuse the existing admin module's radial palettes, white frosted rims, Urbanist text, Roboto Condensed numeric readings, 24–28px corners and 16–24px spacing. Retain light mode and the Business sidebar. Expand Overview with compact, directly visible metric ledgers for memberships, coaching, nutrition, progress, Kitchen and account connections, using the existing lavender/mint/blue/peach surfaces. Use two columns on desktop and one on phones; metric labels wrap without overlapping values. Keep 44px action targets and scope all added styles to owner Overview. Compact the source/refresh toolbar without hiding source attribution; explanatory local-preview details can expand on demand. All values come from the connected snapshot, never legacy generated sample business records. Distinguish selected-range counts, current membership/Kitchen counts and today's schedule. Mark missing wearable connection information as unavailable, sample journals/scans explicitly as samples, and recorded collections as saved paid receipts rather than live sales/profit. Metric panels and attention rows link to existing owner destinations with the same member context.

## Owner sample studio preview

The owner local preview may start with a clearly labelled, isolated demo snapshot to illustrate Overview and its existing destinations. Reuse the unchanged owner dashboard layout, approved gradients and typography. In the existing toolbar show Demo data · Sample studio, a short illustrative-data notice and Use connected records; the connected view offers Show demo data. The same sample people, journals and Kitchen orders feed all owner destinations while demo mode is selected. Never merge the fixture into live records, create real accounts/orders, present sample scans as machine readings or enable shared Settings writes in demo mode. Remember the display choice in this browser; real owner sign-in defaults to connected data. Retain owner authentication and read-only oversight.

## Kitchen sign-in only

Kitchen entry offers email/password sign-in for existing staff accounts. Remove the create-access toggle, name/access-code fields and all sign-up copy while preserving the current hero, glass login card, typography, spacing and local-preview action. Kitchen self-service registration is disabled in the account endpoint as well; existing sign-in behavior remains available.

## Kitchen direct workspace entry

Kitchen opens directly to its Orders/Menu workspace in local preview and production, without the access hero, email/password form, sign-up controls or Sign out action. Archive the original access screen and create-access variant in bin.md for explicit future restoration. Keep the existing Kitchen queue hero, magenta gradients, glass cards, filter strip, type and spacing unchanged. Show the existing short loading status while opening; on connection failure reuse the glass empty state with one Reconnect kitchen action, without returning to authentication. The header shows Local preview or Kitchen workstation. Direct local entry uses the isolated preview queue; production uses live Kitchen records. Issue a Kitchen-only server session for direct entry; do not grant owner, trainer or member account privileges. Same-origin write checks, menu validation, audit attribution as Kitchen workstation and member-order boundaries remain enforced. Production Kitchen intentionally requires no account authentication at the user's request; do not reintroduce an access screen without being asked.

## Business demo content entry

Owner access offers View demo dashboard using the existing secondary capsule; this opens only the isolated sample snapshot without owner authentication or fetching live journals/orders. Its toolbar keeps Demo data · Sample studio and the illustrative-data notice, with Close demo and Use connected records. Connected records still require owner access. Preserve the current dashboard composition and styling. Populate sample visits with varied daily totals, dated class schedules, recorded workouts, meal diary entries and dated coach feedback. All demo destinations share the same fixture, and samples never write into real accounts, journals or Kitchen records.

## Business trainer detail content

Selecting a trainer from Coaching, Trainers or the Overview workload strip opens a trainer-specific read-only summary even when that trainer has no personal journal. Reuse owner-connected-card, owner-connected-metrics, owner-connected-tabs, workflow list/line/button classes and existing slate typography, white rims, approved radial surfaces, 24px card padding and 44px controls. Provide Overview, Members, Schedule, Activity and Profile tabs. Derive workload, member links, dated coached sessions and classes from the existing owner snapshot; never show a member assessment dial, body readings or inferred credentials as a trainer profile. Demo-only trainer profile metadata may provide labelled specialities, experience, qualifications, joining date, availability and coaching notes; absent connected metadata says Not recorded. Linked-member actions open that member in Coaching, retaining identity. Demo staff profiles and activity never write to actual journals or accounts.

## Compact trainer Food context strip

On trainer Food only, replace the large Member food diary permission card and explanatory paragraph with one compact glass strip. Use Meal diary as a quiet 13px slate label and retain the Assign nutrition plan / Edit nutrition plan secondary capsule with a 16px arrow. Reuse the existing lavender/mint radial colours, white border, 24px radius, 12px/16px padding, 16px vertical spacing and 44px minimum action height. Keep the label and action on one row when space permits, allow text wrapping without overflow, and remove the repeated heading and permission paragraph. Preserve the existing Food title, date controls, diary content, plan destination and member-side entry card.

## Kitchen console — scan-first order and menu redesign

Use the hierarchy observed in public Swiggy and Cult.fit screenshots as layout inspiration, while retaining Form's light canvas, Urbanist labels, Roboto Condensed quantities, Hugeicons, white frosted edges, 24–28px rounded cards, 16/24px spacing and current colours. Scope to the Kitchen staff app (.kitchen-console); member ordering and Business oversight retain their current layouts. Do not import either brand's orange/dark theme, copyrighted screenshots, invented prices, food photographs, nutrition or delivery promises.

Replace the promotional queue hero with a compact magenta radial service strip containing the three actual Placed/Preparing/Ready counts as filter actions. Use the approved deep plum #240a24/#790846 centre and magenta #cb0b66/#bc136c/#c33583 blooms with existing frosted inset edges. Keep the pale rose/lavender workspace/status pills. Add an order/member/meal search field and a pickup filter (All pickups / Today / Upcoming / Earlier), preserving status browsing and older-history loading. Surface a quiet sync indicator and an icon refresh button; preview loading stays a small labelled sample-data action.

Order cards show reference/status, member name, meal name, quantity, pickup date and placed time; use small choice chips, full preparation/allergy notes and any failure reason. Keep these operational notes visible and untruncated. Only Preparing cards show one compact live ETA line. Show one prominent next-state action and one Order details action. Future-service Placed cards and their details show Scheduled for [pickup date] with a disabled preparation action until that day. Move recipe descriptions, assigned meal time, complete choices, full estimate explanation and audit history into a light glass Order details sheet. Retain Cannot prepare and Update estimate in that sheet, with all existing validation, stale-update protection and required reasons. Sheet data must follow current order snapshots rather than freeze the opening version.

Keep the grid compact: one column on phones, two on tablets and three on wide desktops, without horizontal page overflow. Maintain 44px touch targets and clear focus states. Never hide allergy/preparation notes behind a sheet or truncate them for aesthetics. Missing estimates and pickup dates remain honestly labelled.

Kitchen Menu uses a compact heading, actual available/total count, search, category pills and existing Add menu item action. Each compact recipe card shows its existing category icon, name, availability switch, Sample label when applicable, Edit action and a collapsed Recipe & choices disclosure containing the full description, ingredient notes and required/optional choices. Keep edits in the existing sheet with all validation and optimistic concurrency. Remove repeated prose, raw group counts and large introductory blocks. Use the existing lavender/mint glass surfaces and rose companion cards, never fictitious food images. Availability changes retain existing saved-recipe behavior; do not alter assigned meals or member order snapshots.

Member Kitchen menu retains its existing back capsule and Food destination, labelled Back to Food so its text matches the destination. Other PageHeading back actions retain their current default label.

## Distinct weekly progress names

Use Weekly review for the feelings, reflections and coach review screen in member navigation, feedback links and trainer review actions. Use Transformation check-ins for the Progress tab and photo/measurement timeline, with Add transformation check-in and Edit transformation check-in actions. Keep existing routes, permissions, data and visual styling; shared owner summaries use Weekly reviews for coachingWeeklyFeedback and Transformation check-ins for transformation records. Long tab labels may wrap within the existing 44px targets without overflow.

Member Kitchen meal cards use Customisable when choices exist and Standard recipe otherwise; append Sample menu item for sample records. Never expose option-group counts to members.

## Business workout and menu labels

Assigned workouts and Actual workout logs in owner member Workouts use the existing owner-connected-card and owner-record-array disclosures, with formatted calendar dates and saved template/workout names as summaries instead of storage keys. Preserve every record and its view-only details; missing dates or names receive honest fallbacks without exposing internal member keys. Business Kitchen Menu search says Search meals or categories; Orders retains its meal/member/reference hint. Keep existing styling and data unchanged.

## UI consistency across role destinations

Kitchen queue counts show an em dash until the first successful load, including status filters and the visible-order count. Future Placed orders show Scheduled for [formatted pickup date] in shared estimate panels, with preparation timing explained as appearing on the pickup day after Kitchen starts the order; refresh the displayed day as time passes. Member Kitchen orders uses Back to Food; member weight navigation uses Weight history. Trainer Nutrition plan retains its existing page heading, Food tabs and editable plan card, removing the extra introduction, repeated card heading and duplicate destination buttons.

Owner member navigation keeps Overview, Assessment, Workouts, Nutrition and Progress as primary capsules and groups all other destinations in a native More selector styled with the existing capsule typography, white rim, slate text and 44px target. Keep a single row on narrow widths: primary capsules scroll within their own container while More stays visible, with the existing ChevronDown icon indicating the native selector. Selecting a secondary destination shows its name in the selector. Membership section labels use Membership, Receipts, Classes, Attendance and visits, Sharing preferences, Meal sharing and Measurement sharing. Reuse existing surfaces and spacing without new visual tokens.

## Kitchen role — researched service-board composition

This section refines the Kitchen console composition while retaining the existing role and data contracts. Research reviewed public [Swiggy Partner listing and order screenshots](https://play.google.com/store/apps/details?id=in.swiggy.partnerapp), [cult.fit Aurora principles and foundation visuals](https://blog.cult.fit/posts/aurora-design) and [RonDesignLab Aera](https://dribbble.com/shots/27904968-Aera-Glucose-Tracking-Ring-Companion). Apply Swiggy's status-first operational hierarchy, Cult's deliberate spacing and reusable controls, and RonDesignLab's radial depth, translucent rims, restrained type and capsule actions. These are visual/product references, not evidence of private app testing; do not copy brand assets or their performance claims.

Scope all refinements to the Kitchen staff console and its sheets. Keep the light canvas, Urbanist, numeric Roboto Condensed, Matricha wordmark and Hugeicons. Reuse approved deep-plum/magenta radial service colours (#240a24, #790846, #cb0b66, #bc136c, #c33583), white frosted insets and lavender/mint/peach recipe and status surfaces. Use 28px cards, 16/24px spacing, 44px minimum targets, visible focus, reduced motion and slate #40566c / #667c91 text. Dark colours belong inside the service card, not the whole page.

Use a compact service composition: heading and date, a small glass dial showing actual active order count and its Placed/Preparing/Ready distribution, and three selected-state count capsules with consistent status names. Counts remain dashes during loading; an empty dial shows an empty track rather than invented progress. Preserve search, pickup filters, status tabs and history pagination. Live view groups existing tickets into labelled Placed, Preparing and Ready lanes on wide screens. Tablet lanes use two-card rows and phones use one card per row; hide empty lanes on narrow widths, and retain one clear overall empty state. Filtered/history views use the existing responsive card grid. No drag-and-drop or automatic status transitions.

Meal name and portion count lead each ticket; member, pickup and placed time remain readable. Retain every customisation, full preparation/allergy note and failure reason. Use status-toned glass tickets, a white capsule next action with a slate arrow disc and an icon-only 44px Details button with accessible label/title. Recipe, estimates, failure actions and audit remain in existing detail sheets. Distinctly show future pickup dates and disabled scheduled actions.

Menu receives a light rose/lavender catalogue header with actual available/total counts, existing Add menu item action, search and filters. Cards use existing Food glyphs, clear availability switches, meal names, collapsible recipes and Edit actions. Never invent food photographs, macros, prices or delivery estimates. Preparation sheets emphasise the chosen duration and calculated estimated-ready time, with existing preset and custom-minute controls. Preserve validation, required reasons, concurrency protection and all member/owner layouts. Motion stays brief and local, with reduced-motion support.

## Kitchen role — uploaded food-app visual references

Apply the uploaded coffee, snack and recipe references to the staff Kitchen role: food-led rounded cards, readable editorial meal titles, compact category pills, glass action docks and a floating navigation capsule. Keep Form's light canvas, Urbanist/Roboto Condensed/Matricha, Hugeicons, existing magenta/plum service gradient, lavender/mint/peach companion gradients, white frosted rims and 16/24px spacing. Do not introduce the references' brands, serif faces, black page backgrounds, prices, ratings, nutrition metrics, shopping carts or customer-only actions.

Original generated illustrations may enrich the eight existing sample dishes. Mark large sample visuals as Sample illustration; match only known sample identities and names. New or renamed real menu items retain an honest neutral Food-glyph placeholder. Do not represent an illustration as an actual recipe photograph or infer ingredients from it. Keep generated alpha assets in public/images/kitchen, separate from saved menu/order data. The service card may use a clearly decorative kitchen-food illustration with actual live-count glass reading; status count capsules remain real data with loading dashes. This replaces the previous decorative service dial composition, while retaining all status filters and order lanes.

Menu cards place the dish title and illustration above a translucent action dock; Edit and availability remain the real staff actions. Use two columns on phones at least 380px wide and one on narrower phones, two on tablets, three on wide screens. Keep readable names, full recipes/ingredient notes on disclosure, 44px controls and no page overflow. Tickets use compact sample-food thumbnails alongside meal names, with notes and choices fully visible. Do not hide allergy or failure notes.

Kitchen workspace navigation has Orders, Menu and History destinations with Hugeicons and text, using an anchored liquid-glass capsule on phones and the existing header position on desktop. History opens the existing Orders history, not a new duplicate screen. Primary selection is white glass; use approved slate/plum ink. Reserve bottom content space and keyboard-safe sheets so controls remain reachable. Give staff order-details, preparation, menu-edit and failure sheets the same light lavender/mint frosted surface, glass inputs, duration tiles and readable capsule actions; do not modify shared member/owner sheets. Use small-area backdrop blur with opaque fallbacks, visible focus, reduced-motion support and existing unsaved/concurrency guards.

Kitchen menu density: shorten staff recipe cards without changing their colours, frosted edges or content. Use an 8px vertical gap, natural-height titles and a 156px desktop / 140px narrow-phone / 112px two-column-phone illustration area. Keep recipe disclosures at a 44px touch height, with no extra closed-state margins, and retain the glass Edit dock's 44px action. Expanded recipes grow naturally; never clip meal names or ingredient notes.

Kitchen meal editor: replace the long uniform form stack with an editorial recipe composition inside the existing staff sheet. Use a compact lavender/mint frosted header with a 96px sample illustration (neutral glyph for real meals), a large editable meal name, and a clearly labelled availability switch. Category choices use wrapping 44px glass pills drawn from existing categories plus Breakfast, Bowls, Wraps, Drinks and Snacks; retain a labelled custom-category field. Put description and ingredient/allergen notes in separate rounded glass sections with small numbered headings and natural-height text areas. Customisation groups use numbered glass cards, an accessible remove icon, a required-choice toggle and a preview of the actual comma-separated choices. Preserve all limits, validation, labels and save behaviour. Use a compact two-action footer, no invented metrics or extra navigation; stack the header gracefully on narrow phones. Only the Kitchen meal editor changes.

Kitchen service illustration finish: feather the decorative food sprite at its outer bounds with an alpha mask so the sprite's glow has no rectangular seam against magenta. Keep the live-order glass capsule below the plate rather than drawing its white rim through the food. Reserve space for the capsule at every breakpoint. Do not alter the food asset or other menu illustrations.

Kitchen workspace navbar follows the uploaded Form navigation reference: reuse the existing mobile-nav dark charcoal translucent gradient, silver/white frosted rim and inset glass highlights. Keep the three real Kitchen destinations Orders, Menu and History, each with its current Hugeicon and accessible name. Show icon plus bold text only for the active destination inside an expanding white capsule with #171717 ink; inactive destinations show white icons with accessible labels/tooltips. Use the same 220ms flex and 160ms colour transitions with reduced-motion support. Preserve the existing desktop header and mobile bottom placement, 44px targets, safe-area clearance and all navigation behaviour. No extra destinations.

Kitchen order tickets — food-led refinement: replace the small meal glyph row with a compact two-column meal composition: readable meal name, portion badge and member on the left; a 128px sample-food illustration on the right (104px on narrow phones). Keep the existing status-toned radial gradients, frosted rims and glass action dock. Mark sample art as Illustration. Support exact aliases of the existing seeded sample dishes, including Paneer & quinoa lunch, without applying sample visuals to real dishes. Preserve all pickup, choices, full notes, estimates and actions; use a neutral image placeholder when no known illustration exists. No additional card height for decorative empty space.

Kitchen ticket text density: keep the meal illustration at 112px (96px below 380px) to give the meal name more horizontal room. Use a 22px Urbanist title with 1.25 line height and natural wrapping. Beneath it, place the member name and a small portion pill in one wrapping metadata row; remove the redundant initials avatar and standalone quantity row. Preserve full names and quantities without truncation, all other ticket details and the existing colour/material treatment.

Kitchen order-status filter refinement: use one light lavender/mint liquid-glass rail with a white frosted rim, individual count lenses and a plum radial selected capsule drawn from the service-card palette (#790846 / #240a24). Keep the five existing labels and actual counts, loading dashes, pressed states and filtering. At phone widths show all five destinations in equal-width cells with count above label; desktop uses inline label/count. No clipped History label or visible scrollbar. Use 44px minimum targets, slate inactive text, white selected text, keyboard focus and reduced-motion support. Scope exclusively to kitchen-status-tabs so the dark Kitchen workspace navbar remains unchanged.

## Kitchen Orders — food-service composition

Refine only the Orders page using the reviewed public Swiggy Partner listing, cult.fit Aurora principles and RonDesignLab Aera reference. Translate food-service clarity and image-led merchandising into Form, without copying brand colours or adding commerce features. Retain the Kitchen navbar and Menu editor.

Use a split service masthead: a compact plum/magenta frosted banner with the actual live-order total, date and one clearly decorative sample-food illustration; three separate lavender, peach and mint status tiles show real Placed/Preparing/Ready counts with small glass icons and arrow affordances. Loading counts are dashes. The banner replaces the existing plate with an overlapping total capsule. On phones the banner is one compact row and the three status tiles sit below it.

Group the queue heading, search, pickup selector and existing five status lenses into a single lightly frosted toolbar. Use a contextual heading for the selected status. Keep desktop live status lanes and existing phone stacking, all search/filter behaviour and history pagination. No decorative KPIs or new routes.

Tickets become food-led receipts: a rounded lavender/mint/peach meal panel with a 132px illustration beside a 22px naturally wrapping meal title; member and portion metadata underneath the meal panel on one full-width row. Give pickup and placed time clear small labels in two equal glass cells. Preparation notes use a restrained open note section with icon and separator, keeping all text visible. Keep customisations, estimated-ready information and failure notes. Use a plum/magenta primary capsule action with white text, plus the existing separate glass Details button. Keep 28px ticket rims, 20px inner meal panels, 16px padding, 44px controls and full food captions. On narrow phones use 104px art and a 20px title. Palette, fonts, icons and frosted materials reuse existing tokens only. No inferred allergens, prices, delivery estimates, ratings or real-food image claims.

Kitchen Orders colour correction: retain the new food-service layout, but restore the previous full-ticket lavender/mint gradient for Placed, peach/lavender for Preparing and mint for Ready. Inner meal panels use a light translucent white wash over those colours. Restore white primary action capsules with slate text and slate arrow discs. Selected status tiles use a brighter white frosted rim and a subtle slate shadow rather than a magenta outline. Apply the same white-glass selection and slate ink to the five order-status lenses; preserve their layout, counts and focus outlines. Keep the service banner and dark workspace navbar unchanged.

Kitchen service banner uses one centered bowl illustration with its caption beneath it. Do not layer dishes or overlap the illustration with text; keep the existing banner layout, palette and frosted edges.

Kitchen status-tile selection: remove the outer selection ring and exterior shadow. Keep each tile's existing gradient and white frosted border unchanged. Indicate selection locally with a brighter white glass icon disc and a small slate check beside the status label; hide the decorative arrow on the selected tile. Preserve aria-pressed and the keyboard-only focus outline. Do not change the five status-filter lenses or workspace navbar.

Kitchen Orders pickup selector: inset the existing Hugeicons ChevronDown 14px from the right edge, use a 16px icon and reserve 36px right padding for the text. Keep the native select interaction and accessible label; hide only its browser arrow. Scope to the Orders toolbar, with no change to other selectors.

Kitchen service banner copy refinement: remove the visible decorative illustration caption and the extra uppercase eyebrow/marketing headline. Use a single compact Kitchen service heading, the actual live-order total with its label, and a short date (Mon, 7 Dec), arranged with 16px vertical spacing. Keep the bowl decorative and aria-hidden, with no caption. Retain the current layout, colours, frosted edges and status tiles.

## Kitchen — uploaded Swiggy reference refinement

This section supersedes the earlier Kitchen service-board/receipt composition. Apply the supplied screenshots' clean hierarchy to the staff Kitchen role only: restrained section headings, a single tab strip, small filter controls, visual category shortcuts and food-first cards. Keep Form's light canvas, Urbanist/Roboto Condensed, Hugeicons, magenta service banner, pastel lavender/mint/peach gradients, white frosted edges and the current dark bottom navbar. Do not add Swiggy branding, offers, ratings, prices, customer carts or unsupported controls.

Orders: one compact service banner holds the total/date and a single decorative bowl. Remove the duplicate three status tiles and desktop status lanes; the existing five pressed-state tabs are the sole status navigation and counts. Render all matching orders in the existing chronological order in one responsive feed (one phone, two tablet, three desktop columns). Put search and pickup controls on an open row, followed by a slim horizontal tab strip with a white-glass active segment and a slate underline. Keep all five labels visible on phones, small inline counts, 44px targets and no horizontal page overflow. Retain the native pickup control with its 14px inset chevron.

Order cards: keep the full-card status gradients with frosted white rims. Use a clean 112px rounded image tile beside the naturally wrapping 22px meal name, with order ID/status above and member/quantity below. Remove the nested meal-panel frame and the two separate logistics boxes; show pickup and placed time as readable inline details with icons. Keep every customisation, full preparation/allergy note, failure reason and real estimate visible. White capsule next action and separate glass Details control remain. Do not hide notes to reduce card height.

Menu: use an open header with actual available/total count and the existing Add/Refresh controls. Search and availability controls sit on one clear row. Category shortcuts use 64px known sample-food illustrations (neutral Food glyph for real recipes) above small labels; preserve native button semantics, pressed state, keyboard focus and a scrollable internal rail with no visible scrollbar. Add no categories beyond those in saved menu data. Menu cards use a square pastel image tile at the top, category/availability on a compact row, then the meal name, full recipe disclosure and a restrained Edit footer. Use two columns from 380px phone width, one below, two tablet and three desktop. Keep image area compact (max 176px desktop, 140px two-column phones) and 44px Edit/toggle targets. Remove excess surrounding glass capsules so spacing and typography provide hierarchy; retain card-level frosted edges. Known sample illustrations stay labelled; existing real-image fallbacks remain honest. Sheets and all save/validation/concurrency logic are unchanged.

Kitchen reference review — typography finish: apply the existing Urbanist 500 title weight to Kitchen section headings, menu meal names and order meal names, so the food-first layout scans clearly. Keep current font sizes, natural wrapping, colours and spacing. Category selection uses the same 500 weight with its existing slate underline. Menu recipe-disclosure labels stay at 12px and footer metadata at 11px for readability on two-column phones. Retain all existing controls and layouts.

## Kitchen — second Swiggy-inspired card pass

Retain the current staff navigation, data flows, colours and frosted materials. Move Orders closer to the references' food-image/listing layout: one 132px food tile beside a compact information column containing the full meal name, member/quantity and inline pickup/placed metadata. Keep the order reference/status above, and full preparation notes, choices, estimates and next-action controls below. The food tile spans the information column's height rather than adding another vertical section. At widths below 380px use 104px art and a 20px naturally wrapping title. Preserve every note and accessible label.

Menu cards use a stronger food-first composition: the real availability switch sits in a small white-glass lens at the top right of the pastel image tile, category text sits just below the image, then the meal name and recipe/Edit actions. Remove the previous standalone category/availability header row to reduce card height. The toggle remains a minimum 44px target, its selected state and visible Available/Unavailable wording remain readable, and the sample illustration caption stays at the image's bottom edge. Use a 156px image on two-column phones and 184px desktop image; keep the known sample imagery, no overlapping dishes and no inferred food facts. Keep existing 500-weight titles and 18px phone menu names. A compact 132px minimum service banner and 72px category thumbnails complete this pass. Do not change the meal editor, owner/member/trainer screens or APIs.

## Kitchen — open food-grid refinement

Use the supplied Swiggy screenshots' image/details rhythm for this pass. Menu cards lose the extra outer glass container: apply frosted white rims and pastel radial colour only to the rounded food tile, with the full meal title and real actions on the open canvas below. Keep 500-weight meal titles, current colour palette, all real availability switches and full recipe disclosures. The image tile shows the actual category in a small lower-left glass badge; the sample illustration caption sits upper-left, and availability remains upper-right. Reserve clear caption/selector spacing and do not layer food images. Recipe & choices becomes a clean text disclosure with the existing ChevronDown, rotating when expanded. Footer retains Customisable/Standard recipe and the Edit action, without extra enclosing capsules.

Menu layout uses two columns on phones from 380px, one below, three at 761–1279px, and four at desktop widths of 1280px or more. Use 20px card gaps (16px phones), 156px phone food tiles and 184px wider tiles; natural text wrapping and expanded recipes grow without truncation. On phones use 56px category illustrations and 64px shortcut targets with 8px spacing so five category shortcuts can be seen across the screen before scrolling. Keep 44px controls, keyboard focus and internal-rail scrolling. Order tickets keep their existing status-coloured outer glass card and information layout, but remove the extra frame/background around the food itself. Keep all notes, dates, customisations and order actions. The Kitchen navbar, APIs, meal editor and other roles remain unchanged.

Open food-grid alignment: reserve a two-line minimum height for menu meal titles (2.6em at the existing 1.3 line height), so adjacent recipe disclosures and Edit rows align. Longer names grow naturally; do not clamp or hide content.

Kitchen order cards: omit the visible Illustration caption beneath food artwork. Preserve the existing image accessible description, food sizing and order content.

## Kitchen Orders — photo-first service cards

Replace the compact side-by-side order listing with the uploaded Swiggy screenshots' wide food image above readable details. This supersedes the earlier order-summary layout only; keep Menu and the shared Kitchen navbar unchanged. Each ticket has a 176px pastel radial food cover (160px on phones) with one centred known sample illustration or neutral real-meal placeholder. Order reference/sample indicator and status remain in small white-glass labels at the cover's upper corners, with actual portion count in a lower-right glass badge. Food images never overlap each other and no visible Illustration caption is added.

Below the cover, use a white translucent body over the existing status palette: full-width 22px/500 Urbanist meal name, member name, compact pickup/placed metadata, complete choices, notes and failure reasons, then any real preparation estimate and the existing action row. Use 20px body padding (16px phones), 12px vertical gaps, 28px frosted outer corners, no text truncation and no fabricated delivery times. Maintain chronological order, future pickup disabled actions, Details, status transitions and all save/estimate logic. The existing three/two/one-column responsive order feed remains. Status filters become a flat label/count strip with a slate underline and weight 500 for selection; remove the extra enclosing pill track and keep all five destinations and keyboard focus. Preserve the service banner, palette and all other roles.

## Cross-role UI audit corrections

Member Kitchen orders keeps its existing page heading and suppresses the shared browser's duplicate Kitchen orders heading; retain Refresh orders, tabs, search, cancellation and history beneath it. Trainer's standalone orders browser retains its heading. Rename only the trainer feedback date field from Conversation date to Feedback date, including its accessible label.

Member Kitchen menu reuses KitchenMealVisual for the exact known sample dish names and aliases, preserving the neutral placeholder for real/renamed dishes. Put the visual in a 160px rounded pastel/glass header area, with category and sample illustration captions, matching the current Form palette, white frosted rim and typography. Keep every existing description, allergen note, choice and ordering action.

Kitchen History has one destination in the workspace navbar. Orders exposes only Live, Placed, Preparing and Ready status tabs; when History is selected hide this active-order strip, keep the History heading/search/pickup filter, and preserve older-order pagination and return-to-Orders behaviour. Use four equal status columns at all widths.

Business Kitchen menu shows each option group as a native expandable row with its label, Required/Optional badge, existing ChevronDown and choice pills. Remove internal option IDs and generic field names from this menu view only. Reuse existing white-glass surfaces, 16px inner corners, slate text and 44px summary targets; keep owner oversight read-only and generic All records views unchanged.


## Kitchen helpdesk dashboard

The separate `/kitchen-dashboard` route is the helpdesk approval workspace. Reuse Form’s light canvas, Urbanist interface typography, Roboto Condensed counters, Hugeicons, slate text (#40566c), lavender/mint/peach radial cards, magenta Kitchen hero and white frosted edges. Use a compact header with a Kitchen app link, a magenta radial overview showing pending approvals and concise flow copy, three small Pending/Approved/Declined counters, then one open toolbar with search, pickup-day filter and refresh. Approval tabs use white glass selected capsules; no duplicate navigation. The responsive order feed uses three desktop, two tablet and one phone column, 20px gaps, 28px outer corners, 16–24px padding, 44px controls and visible keyboard focus. Show food art only for known sample dishes; real meals retain honest neutral placeholders.

Approval cards prioritise member, full meal name, portions, pickup date, order time, all preparation/allergy notes and choices. Pending cards have one compact Approve action and a secondary Review action; the review sheet uses Approve & send. The review sheet uses the existing lavender/mint radial glass surface, 28px corners, white frosted rim, slate heading, glass fields and gradient primary capsules. It exposes the full recipe, notes, choices and audit history, and requires a reason when declining. Approval is confirmed on the server before the order appears in Kitchen. Approved/declined rows show a compact decision summary with no repeat approval actions. Pending orders show Awaiting helpdesk approval in member, trainer and owner views. Preserve the current Kitchen preparation controls and member cancellation before preparation. Refresh every five seconds, show placeholders before initial load, keep stale actions disabled after connection failures, and make approval, cancellation and concurrent decisions safe to retry.


Kitchen operational ownership: the helpdesk dashboard owns menu creation/editing, meal availability switches and marking an approved order unavailable, including after preparation has started. Add one Orders/Menu workspace switch beneath its existing header using the current white glass capsule selection. Reuse the existing Kitchen catalogue, editor sheets, food imagery, frosted edges and responsive grid in the dashboard Menu section. Kitchen keeps a read-only Menu catalogue: replace switches with noninteractive Available/Unavailable badges in the card footer, clear of image captions, omit Add/Edit controls and editor sheets, and retain recipe disclosures/search/filtering. Kitchen order details omit Cannot prepare and its sheet; preparation and timing actions remain. Server writes enforce helpdesk ownership. Helpdesk Orders → Approved/All → View details exposes Cannot prepare for approved Placed/Preparing orders; its existing glass review sheet collects a required reason and Mark unavailable action. Show that reason in member, Kitchen and owner order history, and preserve preparation/approval audit events.


## Helpdesk kitchen inventory

Add Inventory to the existing helpdesk Orders/Menu glass workspace switch. Inventory is an operational ledger, using existing Urbanist/slate text, Roboto Condensed quantities, Hugeicons Food/Scale/ClipboardList, lavender/mint radial white-glass panels, 28px frosted rims, 16–24px spacing and 44px controls. Use a compact Inventory heading with Add ingredient and Refresh, three small glass summary readings (Tracked items, Low/out of stock, Expiry due), then one search/category/status toolbar. Display ingredient rows on a shared glass surface: name/category/supplier, stock and unit, minimum level, stock status and optional nearest expiry, plus Restock/Manage actions. Desktop columns align; phone rows stack into readable compact blocks with full labels and no sideways overflow. Never sum different units.

The Manage sheet uses the existing helpdesk glass treatment, with Restock, Use, Waste and Stock count selection pills, one large numeric quantity control with compact minus/plus buttons, a reason/note and one Save stock change action. Use/Waste/Stock count require a reason. Stock cannot become negative. Keep units fixed after creation, allow editing ingredient metadata/threshold/nearest expiry, and archive only zero-stock items while preserving history. Show recorded stock movements with actor, date, before/after quantities and reason; older movements remain accessible. Empty stock and low stock use existing slate and peach/mint palette distinctions, alongside text badges. All controls have visible focus and minimum touch targets.

Kitchen gets a read-only Inventory destination using the same ledger and movement history, with no mutation controls. Its four-item dark glass navbar uses existing icons and an active capsule with flex-grow 3 so Inventory fits 320px phones. Inventory writes require the helpdesk workspace on the server, with preview/live separation, stale-edit protection and idempotent movement requests. Sample ingredients are explicitly labelled and loaded only into preview. Inventory quantities are manually recorded; do not imply recipe-linked automatic deductions or automatic meal-availability changes.


## Kitchen/helpdesk audit finish

Use the same first six uppercase order-ID characters as the displayed reference across Kitchen tickets/details, helpdesk cards, member/trainer order history and Business Kitchen cards. Generate the label through one shared helper; preserve the full underlying ID and existing actions. Inventory rows expose one Manage stock action for helpdesk; Restock remains a choice inside the sheet. In Edit ingredient, the fixed unit becomes a small read-only white glass value badge with a visible Unit label and no selector arrow; Add ingredient retains the actual unit selector.

Helpdesk Orders → Approved/All gains a Preparation status selector with All stages, Placed, Preparing, Ready and Completed. Completed means Collected; explain this when selected. Apply this filter before pagination, alongside search and pickup filters. Reset it when changing approval tabs or clearing filters. Use the existing native glass select with an inset Hugeicons chevron. On phones with this control, lay out tabs and search on full-width rows, with pickup/preparation selectors side by side. Preserve pending-order approvals, counts, polling and permissions.

Kitchen History shows full placed date/year and time on completed, cancelled and unavailable tickets. Active tickets retain the compact time. Missing pickup dates show only Not recorded beneath the Pickup label; other dated pickups retain readable dates and include the year when not Today/Tomorrow. Let logistics text wrap naturally and preserve all notes/actions and frosted card styling.


## Kitchen/helpdesk search and navigation clarity

Kitchen and helpdesk order search accepts the displayed reference with or without a leading #, ignoring case and surrounding spaces; preserve member/meal-name matching. Helpdesk review sheets place a compact reference and current-status badge above the existing member/portion summary, using existing slate text and white-glass badges. Preserve all existing review actions, notes and audit history.

Persist the selected Kitchen/helpdesk workspace section in a validated section URL parameter, including Kitchen History. Refreshing, direct links and browser Back/Forward restore the same section. Do not add another navigation surface or change roles/permissions. Use the current selected capsule styles.

Label the dashboard hero summaries All orders so their global scope is explicit. Show the full filtered matching-order count beside Order approvals, independently of the number of loaded pages; show a loading placeholder while results are pending. Keep the existing hero layout, white-on-magenta labels, 12px slate result badge, 8–12px gaps and natural wrapping on phones. Apply search/pickup/approval/preparation filters before counting, and ignore pagination cursors in the matching total. Preserve polling and old-history controls.

## Cross-role Kitchen audit clarity

Business sample orders use deterministic unique six-character reference prefixes while remaining explicitly labelled sample records. Member/trainer order browsers and Business Kitchen use the shared reference-search normalisation: optional leading #, case-insensitive, ignoring surrounding whitespace. Preserve meal/member name searches and full underlying order IDs.

Inventory in both Kitchen and helpdesk labels the existing global summary All inventory and places a compact X matching ingredients count above the list, with singular handling and a loading placeholder. Reuse the current 12px slate supporting typography, existing gaps, radial surfaces and frosted edges; keep all filters and stock permissions unchanged.

The trainer's unrecorded weekly review says No weekly review recorded for this date. Member wording remains role appropriate. Member/trainer order browsers retain a visible Loading orders… state after connection until the first order-browser response completes, and only show an empty result after successful loading; errors remain distinct. Meal review explains Helpdesk approves your order. Preparation time appears when Kitchen starts preparing it. Preserve the existing payment note and all review/order actions.

## Kitchen meal-picker and Business nutrition labels

The trainer Kitchen meal picker shows No meals match your search with one Clear search action when a populated catalogue has no matches. Keep loading, unavailable-meal and unpublished-menu states distinct; reuse the current helper text and secondary button in the same sheet.

Business member Nutrition retains the current read-only record cards and native disclosures. Label the selected member's own plan with their actual name and Nutrition plan; never display the journal's internal alex key as a person. Preserve other saved plans under numbered Additional nutrition plan labels. Food diary disclosures use readable day–short month–year dates, preserving each underlying dated entry and every meal field. Keep generic All records unchanged.

Read-only pickup dates in Kitchen order details, member/trainer order browsers and Business Kitchen use the shared day–short month–year format (8 Dec 2026). Missing or invalid dates show Not recorded. Native date inputs keep their ISO values and existing date validation. Existing active ticket Today/Tomorrow labels remain. The helpdesk unavailable-reason placeholder reads Explain why this meal cannot be prepared…; pending-order decline keeps its approval-specific wording. Reuse existing typography, colours, frosted surfaces, spacing and controls throughout.
