# Project agent memory

This file is the project's committed home for project-intrinsic agent knowledge: build, test, release, architecture, and sharp-edge notes that should travel with the code.

- Add durable project-specific notes here as they are discovered through real work.

## Content is data, not JSX

Nearly every public claim on the site lives in `src/content/*.js`. Update copy there, not
in components. The exception is the positioning copy, which is hardcoded in the components
and in `index.html`; see "Site positioning lives in several places" below. A few things
that are easy to get wrong:

- There is no separate changelog module. Each product's `updates` array in
  `src/content/projects.js` is the update feed, rendered by the `04 Updates` section of
  `src/pages/ProductDetailPage.jsx`. Newest entry first, and for the Trackday Tuner, Oasis
  Race Control, Attend, draftSpace, Diaz on Demand, Dealership Parts Demand Forecasting,
  Shelter Flow, Redline, and Systemscape feeds `src/App.test.jsx` pins the newest entry's
  date, tag, title, and pull request or commit link, so adding an entry to one of those
  means updating that test in the same commit.
- `src/content/latestSignal.js` drives the home page "Latest" block, and
  `src/App.test.jsx` asserts its heading, body, and link targets. Changing that
  copy means updating that test in the same commit.
- `ProductDetailPage.jsx` splits `nextStep` on the first period and renders that sentence
  as the `05 What's next` headline, then repeats the whole field below it. So the first
  sentence has to stand alone as a headline, and `nextStep` cannot open with a decimal.
- `src/App.test.jsx` also asserts the retired CTX Chat name never renders on the Attend
  page, so copy about the rename has to describe it without quoting the old name.
- The `Why this matters` box on `ProductAnalysisPage.jsx` reads `src/content/productAnalyses.js`
  heading-first with a substance fallback: `betHeading` else the first sentence of `productBet`;
  `metricsHeading` else the first sentence of `successMetrics[0].detail` (hand-ordered
  `{ label, detail }`, so entry zero is the headline metric); `users.buyer` under
  `users.buyerLabel ?? 'Buyer'`, which reads `Mission` on OncoPath. `src/App.test.jsx` pins all
  three rows on all four analysis pages, so editing any of those fields means updating that test
  in the same commit. Never give a row a fallback equal to its own label - that is how the box
  shipped a stuttering `Product bet Product bet`, hidden by the two products that write a heading.
  Unlike the `nextStep` split above, `firstSentence` survives decimals and `.mrc` / `.erg`.
  Deriving is the box's rule alone: the `03` / `05` headings and the `06` shipped intro are
  omitted when absent, never defaulted (one once printed Trackday Tuner's headlines and a
  "fourteen pull requests" claim onto Attend), and `App.test.jsx` pins those three present and
  absent on every product. `Eyebrow` takes an `as` prop so those two sections render it as `h2`
  exactly when the authored headline is absent, one level-2 heading each and never two; the
  `.eyebrow` comment in `src/styles/legacy.css` says why the promoted tag needs its line box back.

For the per-product record shape, which fields exist and which are optional, read
`src/content/projects.js` alongside the `ProductTile` propTypes in
`src/components/Tiles.jsx`. For the supported `status` values, read
`src/content/productHelpers.js`.

Two things those files will not tell you. Nothing currently renders `status` or
`evidenceSignal`; both are defined in `src/content/projects.js` and consumed by no
component. So express lifecycle nuance ("prototype") in the copy rather than inventing a
new status value, and treat `evidenceSignal` as an internal note whose text reaches no
rendered surface, so editing it does not change the site. And a product with no screenshot
should omit `image` and `visualAssets` rather than carry a placeholder path.

Nine products are featured, in the owner's order: Oasis Race Control, the Diaz Martial Arts
website, Diaz on Demand, Attend, Trackday Tuner, Systemscape, Dragonglass AI, Dealership Parts
Demand Forecasting, and Shelter Flow. The older builds carry `featured: false`,
which keeps their pages and a row in the `Older work` list under the `/products` wall but
drops them from `flagshipProducts` and so from every featured surface. Redline and HSNBA
automation carry `listed: false`, which keeps the page at its own URL and takes the product off
every list of products, the `Older work` list included; read
the comment above `allProducts` in `src/content/projects.js` before featuring, retiring or
unlisting one. The wall and the
home page's six product tiles, in two rows of three, are drawn layouts with their own orders,
`WALL_ORDER` and `HOME_ROWS` at the foot of that file, and `src/App.test.jsx` pins both.

`liveUrl` and `repoUrl` are both optional and both render in the product hero as
`Live at <host> ↗` and `Source on GitHub ↗`. `src/App.test.jsx` pins the exact values for the resume's
projects, so a changed deployment or a renamed repository means updating that test.

## Notes: one index, two kinds

`/notes` is the only writing section. `src/content/writing.js` is the merged list rendered by
`NotesIndexPage.jsx`: case studies from `caseStudies.js` first, then notes from `blogPosts.js`,
each carrying a `kind` derived from which array it came from rather than hand-written on the
record. Order is by hand and deliberately not by date - case studies have no date (`timeframe` is
free text like "Architecture decision"), so a date-ordered list would either invent one or sort the
strongest work to the bottom. The merged list keeps each source array's own order, case studies
first and then the notes, and the index numbers rows by position across the whole list, so array
order in both source files is content. Within `caseStudies.js` that order is newest first, so a new
case study goes at the top of that array; `src/App.test.jsx` pins that order plus the leading `01`
numeral on the first row of `/notes`, so a new study changes that test in the same commit. The home
page draws the studies in its own order, `HOME_ORDER` in `caseStudies.js`: the first is the wide
tile, a study missing from the list is appended unless its record carries `home: false`
(`moonfin-offline-progress` does, so it is on `/notes` and at its own URL only), and the same test
pins that order too.

Two things not to undo. The `Case study` / `Note` tag on each row and the pinning of case studies
above the notes are the only signals separating a tenancy decision from a short essay, because both
kinds render through the identical `case-row` markup. And `/case-studies` and `/blog` are redirects
to `/notes`, while every item URL beneath them (`/case-studies/:slug`, `/blog/:slug`,
`/case-studies/:slug/diagrams`) is public and unchanged; do not "tidy" those onto a `/notes/:slug`
prefix.

`subjects` on a case study or a blog post is the link between writing and the work it came out of:
product slugs from `projects.js` or engagement slugs from `engagements.js`, read in both directions
by `getWritingForSubject` and `getSubjectsForWriting`. It is what puts the `06 Decisions & writing`
block on a product page and the `Related` block on a case study or note. Adding a piece of writing
without `subjects` silently orphans it from the work it came out of.
The deliberate exceptions are `firstmate-hook-prompt` and `moonfin-offline-progress`, open-source
contributions to someone else's project: their `subjects` are empty, the first on the owner's
decision and the second by following it, so their pages have no `Related` block. Do not attach
either to a product.

`src/content/engagements.js` holds the one client engagement (Lambda Curry), which has no
live app, no update feed and no product page. It is derived from its case study rather than
restating it, and it appears as a row in the `Older work` list under the `/products` wall, where
its `href` opens the case study instead. HSNBA is a product on the `hsnba` slug, not listed, which
its case study and note still point at.

## Case study fields, and the diagram pages hung off them

`src/content/caseStudies.js` is rendered by `CaseStudyPage.jsx`. Five fields the older entries
carry reach no rendered surface:
`sections.usersStakeholders`, `sections.constraints`, `sections.ownership`,
`sections.metrics`, and `sections.confidentialityNote`. Writing them changes nothing, so a
new entry should carry only what renders. `sections.context`, `.problem`, and `.goal` are the
opposite case: `CaseSection` declares `body` required, so omitting one warns and renders an
empty section. The list sections, `sections.decisions` through `sections.lessons`, are the
other way round: `CaseListSection` declares `items` optional, so an entry that skips one
(`diaz-deploy-gate` has no `lessons`) renders nothing for it and logs nothing. A list item is
a string, or `{ lead, body: [paragraphs] }` when it is long enough to need a line to scan by:
the lead renders as an `h3` in the text face, a plain sentence and never a label, and the
body as short paragraphs under it (`diaz-martial-arts-design`'s decisions are the example).
The optional `diagrams` field (`{ path, label, blurb }`, plus an optional `eyebrow` that
defaults to `System design`) is what draws the diagrams block on the detail page; entries
without it render exactly as before. The optional `figures` array puts screenshots in the
page: each `{ after, caption, shots }` renders a full-width figure after the block `after`
names (`hero`, `goal` or `decisions`, the only slots the page draws), and each shot is `{ source, alt, width, height, label? }`
with `source` a `?shot` import, so a content module imports its images the way
`projects.js` does. A pair of shots shares one row sized by aspect ratio, so a 1440 desktop
and a 390 phone come out the same height; a `label` is for a bare value only (a width, a
route, Before or After, a date), never a kicker. Two studies carry them. `diaz-martial-arts-design`'s two
"before" shots were built from the parent commits named in its comment, and
`src/App.test.jsx` pins its labels in order and pins that no `.eyebrow` renders on it.
`moonfin-offline-progress` carries one Before and After pair, pinned the same way. Neither
the case study page nor the note page draws a label over its Related heading either,
because the owner treats those labels as clutter, and `src/App.test.jsx` pins that on both.
Everything between the title and `01` is drawn field by field: the `tagline` line, the
Role / Team / Outcome row (only when all three values exist), `challenge`, and
`impactHighlights`. `firstmate-hook-prompt`, `track-tuner-atomic-save`,
`diaz-martial-arts-design` and `moonfin-offline-progress` omit them, the first on the owner's review of the rendered page
and the others by following it, and carry `deck` instead of `tagline`, which
`getCaseStudyDeck` hands to the `/notes` row and the home page's wide tile; their `role` and
`featuredOutcome` stay because the home tiles print them (Moonfin's go undrawn under `home: false`), through `getCaseStudyTile`, which
prefers a study's shorter `tile` fields where it carries them.
`src/App.test.jsx` pins the full block on every other study.

Several pages render wireframes from raw HTML strings in a content module, with React owning
the chrome around them: `RideSenseWireframesPage`, which draws one board;
`SessionCompareWireframesPage` and `OasisTenancyDiagramsPage`
(`/case-studies/:slug/diagrams`, which redirects for any slug but `oasis-multi-tenancy`),
where React owns a toggle between views (`FirstmateHookDiagramsPage` and
`TrackTunerAtomicSaveDiagramsPage` each sit on their own literal route, wear `.otd-page` and
import the Oasis stylesheet, so a change to an `.otd-*` rule lands on all three, and share
the `.fhd-*` frame rules in `FirstmateHookDiagramsPage.css`; what each draws is one
Excalidraw diagram as two static SVGs, a wide layout and a stacked one served below 1100px
through `<picture>`, both generated from one Mermaid file so their words cannot drift, with
the page title drawn in and a visually hidden `h1` kept for the outline; the editable
`.excalidraw` scenes sit beside them in `src/assets/firstmate-hook-prompt/` and
`src/assets/track-tuner-atomic-save/`, and `tools/excalidraw/README.md` has the regenerate
steps and the per-drawing layout modules - Excalidraw is tooling only and must not become a
runtime dependency); and
`DiazVideoFirstWireframesPage`, which the next section covers. Three things to know before
adding another. The hand-drawn ones' look depends on Caveat and Kalam, which are requested by
the single Google Fonts `<link>` in `index.html` and used nowhere else on the site. The
hand-maintained stylesheets and the RideSense page's inline style name `'Segoe Print',
'Bradley Hand', 'Noteworthy'` before the generic `cursive` keyword, because bare `cursive`
is Comic Sans MS on Windows; `src/content/sessionCompareWireframes.js` deliberately does
not, because it is generated from a Claude Design export and kept byte-faithful to it.
The site TopBar is `position: fixed`, its pills end 69px down the page, and it draws
shell-palette chrome with no background of its own, so it is unreadable over any page that brings its own ground - a
light paper canvas in dark theme, a dark canvas in light theme. The fix used by the pages
that carry it is a `::before` strip, `inset: 0 0 auto`, 80px, painted `var(--void)`, which
`main`'s stacking context puts behind the bar, plus 96px of top padding so the page's own
backbar clears it. A breakpoint that rewrites that page-root padding has to keep clearing
the 80px strip; `RideSenseWireframesPage.css` and `OasisTenancyDiagramsPage.css` are the only
two that override it at 720px, and both use 88px there. All six standalone pages carry the
strip: `OasisTenancyDiagramsPage.css`, `SessionComparePage.css`, `DiazVideoFirstPage.css`,
`DiazVideoFirstWireframesPage.css`, `SessionCompareWireframesPage.css`, and
`RideSenseWireframesPage.css`. Copy the pattern into any new standalone page rather than
inventing something, but read the page before copying the number: the strip has to outrank
the page's own highest `z-index`, which is why it is 1 on most of them, 4 on the Session
Compare wireframes (whose injected HTML carries inline `z-index:2` and `z-index:3`) and 9
on the RideSense wireframes (whose callout pins are 8). Nothing inside `main` can cover the
bar, so raising it is safe; copying `1` without checking is how the strip silently paints
under the page. And the muted tones the Session Compare wireframes use (`#7a766c`,
`#8a8a8a`, `#b4b0a6`) fail WCAG AA against their own backgrounds; the tokens at the top of
`OasisTenancyDiagramsPage.css` are the measured replacements. Verify reflow in a browser
rather than by reading the CSS - fixed-width phone frames happen to fit at 390 and a board
of columns does not.

## Feature presentations, and the Diaz wireframes lifted from their artifact

`featurePresentations` on a product in `src/content/projects.js` draws the
`Working briefs and wireframes` block on `ProductDetailPage`. Two products carry one: Trackday
Tuner's Session Compare (`/products/:slug/session-compare` and `.../wireframes`) and Diaz on
Demand's video-first browse and watch (`/products/:slug/video-first` and `.../wireframes`). All
four routes take `:slug` but each page redirects to `/not-found` for any product but its own, so a
new pair means a new literal path segment plus that guard, not a shared generic route.

The Diaz wireframes are the reviewed standalone artifact, not a redraw.
`src/content/diazVideoFirstWireframes.js` holds its `.app` markup and the second half of
`DiazVideoFirstWireframesPage.css` - everything under the `PRODUCT SURFACE` rule - is its own
stylesheet with every selector prefixed `.dvf-canvas` and its one `@keyframes` renamed. Treat both
halves as mechanical: hand-tuning them means the page stops matching the drawing that was signed
off.

That fidelity is to the drawing as reviewed, flaws included, so it is not the same as the drawing
being internally consistent. One known example, verified as present in the source artifact rather
than introduced by the lift: the "Guard Retention - Defense" course reads `2 lessons / 19m` in the
library frames and `4 lessons / 38m` in the watch and locked frames. Each frame agrees with its own
visible rows, so there is no one-line correction, and it is deliberately preserved because changing
it would mean authoring drawing content the owner never reviewed. It is filed as issue #61
rather than fixed; do not "repair" it as a lift error. Four more things that had to be true
for the lift to work, and stay true:

- The artifact's `<script>` is gone, so the frames are static. Its `<button>`s and heading tags
  became `<div>`s, its JS-only data attributes were dropped, and `data-open` survived because
  `.dvf-canvas .expand[data-open='1'] { height: auto }` is now what holds the one open course row
  open.
- `.dvf-canvas` goes on the frame wrappers, never on the page root. The artifact's token block
  redefines `--bg` and `--text`, which the portfolio also owns, so the shadowing has to stay inside
  artifact-only subtrees. `.body`, `.mono` and `.shell` are class names both sides use; the resets
  under the `PRODUCT SURFACE` rule are why the drawing survives the site's globals.
- Each frame is drawn at the width it was reviewed at, 1280px or 390px, and scaled to fit by
  `ScaledFrame` rather than reflowed. Its `ResizeObserver` watches the fixed-width inner element
  only, never the holder whose height it writes, because observing what you resize is how a
  ResizeObserver loop starts; a window `resize` listener covers the holder.
- The typeface is Decision 4, so Barlow and Barlow Condensed are requested from the single Google
  Fonts `<link>` in `index.html` and used on these two pages and nowhere else. Oswald 600 comes
  from that same link and is not a leftover from before the decision that replaced it:
  `.dvf-canvas .gradpost .mono` draws the monogram of the `poster-surface.tsx` design the new
  direction supersedes, and that "being replaced" exhibit has to depict the current product
  accurately, because a case study whose "before" is subtly degraded is arguing with a rigged
  comparison. Oswald stays as long as that exhibit does.

## Site positioning lives in several places

The home page renders the positioning and experience from `src/content/experience.js`
(company, role, dates, `summary` only, never `evidence`), the hardcoded hero
chip and `HERO_LINES` in `src/pages/HomePage.jsx`, the tile copy in `src/content/wall.js`
(shared with `/products`), the positioning line in `src/components/Preloader.jsx`, and
`profile.heroSupport`. The titles and descriptions
in `index.html` carry it too. In `src/content/profile.js`, only `heroSupport` and
`contactLinks` have a consumer.

`src/content/resumeContent.js` renders nowhere: `ResumePage.jsx` exists but `/resume` is
not routed in `src/App.jsx`, and `src/App.test.jsx` pins that it stays unexposed.

Everything under `public/` is published as a static asset whether or not a page links to
it. `src/App.test.jsx` pins that `public/resume/` stays absent and that no redirect in
`vercel.json` targets `/resume/`.

## Attend screenshots

The images in `src/assets/attend/` plus the card image `src/assets/attend.png` are
captures of the Attend app (the repository is still named `ctxconnect`, and the public
route slug is still `ctx-chat`; both are deliberate, see the comment above the Attend
entry in `src/content/projects.js`). To retake them, run that app per its README against
any local Postgres and its seed. Two sharp edges: start it with `next dev --webpack`,
because its next-auth v4 `/api/auth/*` routes 500 under Turbopack dev, and set a
placeholder `OPENAI_API_KEY` so the inbox shows brief coverage instead of a
not-configured warning (do not click "Run pass" with a placeholder key). Manager screens
use the seeded gm login, demo screens use the seeded demo service advisor. Capture at
2x device pixels: 1440x900 viewport for most shots, 1280x860 for the login, 1280x900
for tasks-status-views, 1710x826 for the card image.

`attend-08-tasks-status-views.png` needs one state the seed does not give you. Under the
seeded demo service advisor every task starts Open, so In Progress, Done, and Canceled
all read zero and only one labeled section renders. Before capturing, use the app's own
inline status controls to move at least one task into each of those three statuses, so
all four labeled sections are visible. Shooting the default state leaves the image no
longer supporting its `Tasks with status views` label, its alt text, or the PR #8 update
entry in `src/content/projects.js`.

## Oasis wall board screenshot

`src/assets/oasis-race-control/oasis-race-control-03-tv-board.png` is the live app's `/tv`
captured with the browser viewport emulated at 1272x601 at 2x device pixels, the venue wall's
real resolution, and its alt text and the `visualAssets.note` in `src/content/projects.js`
say so. The board rotates on a timer and opens on a standby screen when nothing has landed
tonight, so wait for a track board with rows before capturing, and retake at the same
viewport or the alt text stops being true.

## CodeRabbit reviews

CodeRabbit reviews a pull request once, when it is opened, and does not re-review
automatically. That is deliberate: `reviews.auto_review.auto_incremental_review` is
`false` in `.coderabbit.yaml`.

Any pull request that gained commits after it was opened must be re-reviewed by
commenting `@coderabbitai review` before it is merged. Skipping that merges those
commits unreviewed.

## The hero headline sets its own leading, and both its lines are italic

`.hero__title` in `src/styles/pages.css` overrides the leading it would otherwise inherit
from the shared `.display` rule in `src/styles/signal.css`. That override is deliberate and
load-bearing - read the comment on the rule before touching either number, and do not
"unify" it back onto `.display`, which is worn by the interior page and footer headings and is
set to 1.03 for the headings that wrap (its comment says why); the hero keeps its own tighter
0.92 on purpose.

Three things the markup does not say out loud:

- `.hero__line:last-child { font-style: italic }` reads as though it italicises only
  "to shipped", but each `.hero__line` is the only child of its own `.hero__line-mask`, so
  it matches both lines and the whole headline is italic. Italic Source Serif 4 drops "g"
  0.26em below the baseline, which at the hero's 0.92 leaves it 0.10em clear of the line
  beneath it.
- Descenders are clipped in two places, not one: `.hero__line-mask` and, while motion is
  allowed, the `.kt-word` each character sits in. Each buys room below the line with a
  `padding-bottom` / negative `margin-bottom` pair at no net layout cost, and a box's cut
  lands about 0.11em below the baseline plus its room. The italic "g" and "p" reach 0.259em,
  so the hero gives both boxes 0.18em (`.hero__line .kt-word` overrides the shared 0.1em
  only in the hero), and the hero rise starts at `yPercent: 128` so the taller mask still
  hides each character at the first frame. Releasing either box alone hands the cut to the
  other and looks like "clipping is not happening" - a false negative. jsdom cannot measure
  glyphs, so check this in a browser at a desktop and a phone width, in both motion states.
- `splitChars` only runs when motion is allowed. Under `prefers-reduced-motion` the per-char
  inline-blocks are absent, so the browser shapes the line normally and the glyphs sit
  slightly tighter than in the animated state. Measure hero type in both states; reduced
  motion is the worst case.

## Maintaining this file

Keep this file for knowledge useful to almost every future agent session in this project.
Do not repeat what the codebase already shows; point to the authoritative file or command instead.
Prefer rewriting or pruning existing entries over appending new ones.
When updating this file, preserve this bar for all agents and keep entries concise.
