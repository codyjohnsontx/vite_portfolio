import dmaHome1440 from '../assets/diaz-martial-arts/design-home-1440.jpg?shot';
import dmaHome390 from '../assets/diaz-martial-arts/design-home-390.jpg?shot';
import dmaPrograms1440 from '../assets/diaz-martial-arts/design-programs-1440.jpg?shot';
import dmaCoaches1440 from '../assets/diaz-martial-arts/design-coaches-1440.jpg?shot';
import dmaHeroBefore1440 from '../assets/diaz-martial-arts/design-hero-before-2026-08-1440.jpg?shot';
import dmaWhyBefore390 from '../assets/diaz-martial-arts/design-why-before-2026-11-390.jpg?shot';
import dmaWhyAfter390 from '../assets/diaz-martial-arts/design-why-after-390.jpg?shot';
import moonfinDetailBefore from '../assets/moonfin-offline-progress/detail-before.png?shot';
import moonfinDetailAfter from '../assets/moonfin-offline-progress/detail-after.png?shot';

/* `subjects` is what this study is about: a product slug from projects.js or an
   engagement slug from engagements.js. It is the only link between a piece of
   writing and the work it came out of, and it is read in both directions - the
   subject's page lists its writing, and the writing lists its subject. */
export const caseStudies = [
  // Newest first. Add a new case study at the top of this array; the /notes
  // index renders it in plain array order. The home page draws the studies as
  // tiles in the order HOME_ORDER gives at the foot of this file.
  //
  // `tile` is what a study's home page tile prints where the full field does
  // not fit: a shorter `company`, `role` or `title`, and `line`, which restates
  // `featuredOutcome` (and for one study its deck) shorter. It may drop detail
  // but must never say more than the fields it is cut from.
  {
    slug: 'moonfin-offline-progress',
    // Empty on purpose, like the firstmate study further down: these are
    // fixes to someone else's open-source project, not one of the products,
    // so the page has no Related block.
    subjects: [],
    // Listed on /notes and open at its own URL, but not drawn on the home
    // page, whose case study rows are a drawn layout of seven. Set this to
    // true, or delete the line, to give the study a home page tile.
    home: false,
    company: 'Moonfin-Client/Moonfin-Core',
    timeframe: 'Open-source contribution, September to November 2026',
    // Same shape as the firstmate study: no `tagline`, `team`, `challenge` or
    // `impactHighlights`, so the page goes from the title straight to the
    // numbered sections, and `deck` is the line the /notes row prints. `role`
    // and `featuredOutcome` are what a home page tile would print; nothing
    // draws them while `home` is false.
    role: 'Contributor',
    title: 'The sync that ran too early',
    deck: 'Moonfin lost your place in a downloaded film if you closed the app and opened it again with the network back. The sync that should have saved it ran once, before sign-in had finished.',
    featuredOutcome:
      'Offline progress now reaches the server when the app is opened with the network already up.',
    /* Both shots are the item detail screen on an iPhone simulator at 3x,
       cropped to the top 582 points, after the same steps on the build
       before the fix and on the fix. The film is a ten-minute test clip. */
    figures: [
      {
        after: 'goal',
        caption:
          'The same steps on the build before the fix and on the fix: watch a download with the server off, close the app, bring the server back, open the app. The download had been played to 3:23 in the first run and to 4:12 in the second.',
        shots: [
          {
            source: moonfinDetailBefore,
            alt: 'Before: the detail screen of a ten-minute test film in Moonfin, with a button reading Resume from 1m.',
            width: 402,
            height: 582,
            label: 'Before',
          },
          {
            source: moonfinDetailAfter,
            alt: 'After: the same detail screen, with the button reading Resume from 4m.',
            width: 402,
            height: 582,
            label: 'After',
          },
        ],
      },
    ],
    sections: {
      context:
        "Moonfin is an open-source client for Jellyfin media servers that runs on phones, TVs, desktops and the web. It can download a film and play it with no network. When the server is reachable again it reconciles the two positions by a rule the project already had: the furthest progress wins. I don't maintain Moonfin. I picked up a bug report from someone who uses it, and everything below was merged by the people who do maintain it.",
      problem:
        "The report was short. Watch a download with no network, close the app completely, reconnect, open the app, and your progress is back at whatever the server last had. I reproduced it on an iPhone simulator against a Jellyfin server. The download had been played to 3:23, the item offered Resume from 1m, and pressing Resume saved 1:08 over the offline position. The rule was fine. It wasn't running. The sync only started when the app saw the server go from unreachable to reachable, and on a cold start with the network already up that moment never comes. The app tried once at launch, before sign-in had produced a server client, found nothing to sync with and returned silently. In a debug build the client registered about 1.4 seconds later, and nothing tried again.",
      goal:
        "Run the sync the project already had at the first moment it can work, which is when a server client is signed in. Same rule, same order. The reporter's steps should end with the server holding the offline position.",
      decisions: [
        'The smallest fix was to remember the dropped launch attempt and replay it once the session was ready. I had that working first and said so on the issue. But it only helps a sign-in that passes through the startup screen, and the login screen, Quick Connect, a server switch and a deep link never do.',
        "So the trigger went into the one function every sign-in ends in. That choice turned up a second bug. The sync wasn't scoped to a server, and Jellyfin answers a stop report for an item it doesn't have with success. With downloads from two servers, a sync while signed into B pushed A's progress to B and marked it synced, and A never got it. A sync at every sign-in would do that on every server switch, so scoping it to the active server went into the same pull request.",
        'The third piece is a guard. Sign-in, the launch check and a network change can all ask for the sync within a second of each other, so it now runs one at a time, and a server that signs in during a run gets its own run afterwards.',
      ],
      tradeoffs: [
        "I tested it on iOS only. The change is in shared code, so the pull request says that plainly and covers Android's different startup with a unit test.",
        'For a second or two after launch the screen still shows the older position, until the sync lands. I listed that in the pull request with the other open questions I had found, for the maintainers to decide, and kept the fix to the bug that was reported.',
      ],
      execution: [
        'Fourteen unit tests, the first on this path. They run the real sync and connectivity code against a fake server that answers the way Jellyfin does. With each part of the fix taken out on purpose, the matching tests fail.',
        "Then the real app, with positions read from the server's API and the app's own database at every step instead of from the screen. On the reporter's steps the server had the offline 4:12 two seconds after launch. Across repeated cold starts the fix pushed the offline progress 6 times out of 6, and the build before it 0 out of 6. With two servers, each one received only its own progress.",
      ],
      outcomes: [
        'Offline progress now reaches the server when the app is opened with the network already up, and after a sign-in from the login screen or Quick Connect. Before, it only did when the connection came back while the app was open.',
        'Source of record: https://github.com/Moonfin-Client/Moonfin-Core/pull/1621 - merged 2026-09-27, authored by codyjohnsontx, 668 lines added, 558 of them the test file. It closed the report it started from: https://github.com/Moonfin-Client/Moonfin-Core/issues/1603',
        'Three smaller fixes followed in November, all in how the app shows and changes artwork. A maintainer trimmed each of them before merging it, and the lines below describe what was merged.',
        "https://github.com/Moonfin-Client/Moonfin-Core/pull/2406 - merged 2026-11-25. A playlist keeps its own backdrop once its tracks load, where it used to switch to the first track's cover.",
        'https://github.com/Moonfin-Client/Moonfin-Core/pull/2425 - merged 2026-11-26. A backdrop set in the Change Artwork dialog shows on the detail page without reopening the item, however the dialog was closed.',
        'https://github.com/Moonfin-Client/Moonfin-Core/pull/2503 - merged 2026-11-28. Clear All in that dialog removes every image, including when it is confirmed while the item is still loading.',
      ],
    },
  },
  {
    slug: 'diaz-martial-arts-design',
    subjects: ['diaz-martial-arts'],
    company: 'Diaz Martial Arts',
    timeframe: 'Visual identity, February to November 2026',
    // Opens straight onto the home page figure and then the numbered
    // sections, like the two studies below it: no `tagline`, `team`,
    // `challenge` or `impactHighlights`. `role`, `deck` and
    // `featuredOutcome` feed the home page tile and the /notes row.
    role: 'Designer and developer',
    title: 'A gym site that stopped explaining itself',
    deck: 'Diaz Martial Arts got a front door that looks like the gym. Most of the design work was deciding what not to put on it.',
    tile: {
      line: 'One typeface, one red, the gym’s own photo, live at diazmartialarts.com.',
    },
    featuredOutcome:
      'One typeface, one red, the gym’s own photo, and headings with nothing stacked around them, live at diazmartialarts.com.',
    /* Every screenshot is captured at 2x in Chromium at its `width`. The
       two "before" states were built from the parent commits of the pull
       requests that changed them (c092203 for the hero, f2fd764 for the
       labels), and their labels carry that commit's date rather than its
       hash. The four current-site shots and the hero pair's "after" are the
       live site on 3 November 2026 after the white background landed
       (062ede1), so the hero pair also shows everything since August, the
       Manrope switch and later nav items included; its caption names the
       font change. The phone pair's "after" was captured between the labels
       coming off and the background change the same day, and is kept as it
       was so the pair shows one change, not two. */
    figures: [
      {
        after: 'hero',
        caption:
          'The home page as it is live today. The next class up sits beside the headline on a desktop and under the buttons on a phone, read from the weekly schedule on the gym’s clock.',
        shots: [
          {
            source: dmaHome1440,
            alt: 'Diaz Martial Arts home page at 1440 pixels wide: a dark photo of the gym behind the headline Martial arts for real progress, with the word progress in gold, two pill buttons, and a pale grey card listing the next class up.',
            width: 1440,
            height: 900,
            label: '1440 px',
          },
          {
            source: dmaHome390,
            alt: 'The same home page at 390 pixels wide: the headline, the two buttons, and the next-class card stacked in one column over the photo.',
            width: 390,
            height: 844,
            label: '390 px',
          },
        ],
      },
      {
        after: 'goal',
        caption:
          'The same display setting carries every page: one family at its heaviest weight, uppercase, tracked in, with the leading under the cap height. A program without a photograph gets a striped tile with its discipline on it, not a stock image.',
        shots: [
          {
            source: dmaPrograms1440,
            alt: 'The programs page at 1440 pixels: the word Programs in large uppercase type, a row of pill filters, and a two-column grid of program cards with photographs or a striped placeholder tile.',
            width: 1440,
            height: 900,
            label: '/programs, 1440 px',
          },
          {
            source: dmaCoaches1440,
            alt: 'The coaches page at 1440 pixels: the word Coaches in large uppercase type above a portrait of Eddie Diaz in a blue gi and a bronze line reading 8th Degree Grandmaster, Chief Head Instructor.',
            width: 1440,
            height: 900,
            label: '/coaches, 1440 px',
          },
        ],
      },
      {
        after: 'decisions',
        caption:
          'The home hero the day before the photo went in and as it is now. Same words, same card. The accent word moved from ember to gold because ember on the dark photo measures 1.1 to 1. The before is also still in the system font: Manrope was in the bundle but not applied until eleven days later.',
        shots: [
          {
            source: dmaHeroBefore1440,
            alt: 'The home hero before August 2026: dark headline on a pale sand band, the word progress in ember red, and the next-class card to the right.',
            width: 1440,
            height: 900,
            label: 'Before, 18 August 2026',
          },
          {
            source: dmaHome1440,
            alt: 'The home hero as it is live: the same headline in light type over a darkened photo of the gym, the word progress in gold.',
            width: 1440,
            height: 900,
            label: 'After',
          },
        ],
      },
      {
        after: 'decisions',
        caption:
          'The reasons rows and the first program card at phone width, just before and just after the labels came off. The card’s age range replaced its one-word sub-line because a parent needs it and a tag reading Grappling says nothing the title does not. Both sit on the tan page that went later the same day.',
        shots: [
          {
            source: dmaWhyBefore390,
            alt: 'Before: a small-caps label reading Why Diaz with a short ember dash above the headline, a Programs label above the next heading, and the first program card carrying a Grappling tag above its title and a Gi and No-Gi sub-line below it.',
            width: 390,
            height: 1440,
            label: 'Before, 1 November 2026',
          },
          {
            source: dmaWhyAfter390,
            alt: 'After: the same headings with no label above them and no sub-line below, and the first program card showing its numeral, title, sentence and age range.',
            width: 390,
            height: 1360,
            label: 'After, 3 November 2026',
          },
        ],
      },
    ],
    sections: {
      context:
        "Diaz Martial Arts is a martial arts school in San Marcos, Texas, open since 1998 and run by Eddie Diaz, an eighth-degree grandmaster. Twelve programs, from Lil' Dragons at age four to adult jiu jitsu and tactical classes, six days a week. I design and build the website, and it publishes what the owner sends: the weekly schedule, the monthly flyers, the events. The site has one job. A parent or a new adult student lands on it, usually on a phone, and either books a free trial or does not. Everything on the page is there to make that step obvious, and anything that is not helping is in the way.",
      problem:
        'The first version shipped in February 2026 with the right ingredients and too many of them. Two typefaces, a condensed display face over a sans. A hero that was a card inside a card, with discipline pills, a second call-to-action card beside it, and three places on one screen to book a free trial. A grid of program cards. By June it had also grown a scrolling ribbon of disciplines, a small-caps label above every heading, and a sub-line under most of them. Each piece was defensible on its own. Together they read like a template, and nothing on the page looked like the gym, which is a working room with mats and heavy bags, not a boutique.',
      goal:
        'A site that looks like the gym and gets out of the way. One typeface, one red, the owner’s own photograph, headings that stand on their own, and a free-trial button that is the obvious next step at every width.',
      decisions: [
        {
          lead: 'One typeface, set hard.',
          body: [
            'In June I dropped the condensed display face and set everything in Manrope. Headlines are the same family at its heaviest weight, uppercase, tracked in by 2.5 percent, with the leading pulled under the cap height to 0.92.',
            'That is the whole display system, six lines of CSS. It sets the 96 pixel headline on the home page, the 88 pixel page titles and the numbered program rows, and the body is the same family at regular weight. The voice comes from weight, case and tracking alone, which is how a gym talks.',
          ],
        },
        {
          lead: 'One red, rationed.',
          body: [
            'The palette has carried the same five names since the first commit: ink, sand, ember, bronze and gold. Ember is the primary button, the active underline in the navigation, the numerals on the program and reasons rows, the focus ring and the text selection, and nothing else.',
            'For nine months everything else was ink on a warm sand: two faint radial washes of ember and bronze in the top corners over a slow tan gradient. On 3 November I took the tan out too. It had started to read like a template, which is the thing this whole site is trying not to be. The page is flat white now, the sand and clay panels moved to neutral greys, and ink, ember and the charcoal panels stayed where they were. With less colour on the page, the one red carries more.',
          ],
        },
        {
          lead: 'The gym’s own photo, with contrast as a guarantee.',
          body: [
            'In August the home hero went from a plain band to the gym’s photo, inverted to light on dark. The photo has a white wall across its top third, so a scrim holds it at no less than 82 percent coverage anywhere in the section. The lightest backdrop the section can produce is rgb(69, 61, 62), which makes the contrast figures a floor rather than a reading off one crop.',
            'The accent word moved from ember to gold, because ember on that backdrop measures 1.1 to 1 and no scrim can rescue it. The photo is framed through a box a quarter taller than the section and anchored to its top, so the crest baked into the photo’s corner never surfaces to fight the crest in the header.',
          ],
        },
        {
          lead: 'Rows, not cards.',
          body: [
            'On the home page, sections are rows rather than grids of cards. The reasons section is a headline column beside three numbered rows ruled with hairlines, and the programs are a two-column ruled grid, each cell a numeral, a title, a sentence and an arrow.',
            'A box stays only where the content is a unit of its own. The next class up is a pale panel in the hero that reads the schedule on the gym’s clock rather than the visitor’s, the one thing a current member comes back for. Each program card holds one program.',
          ],
        },
        {
          lead: 'One motion effect, only where it costs nothing.',
          body: [
            'On a desktop with a fine pointer, the hero photo drifts down a fifth of its frame over the first screen of scrolling, driven by the scroll position rather than a timer. On phones, coarse pointers, reduced-motion settings and browsers without scroll timelines there is no effect, and the hero is pixel-identical to the still one.',
            'The travel runs downward on purpose. It pushes the crest in the photo further out of frame instead of toward it.',
          ],
        },
        {
          lead: 'Then take things away.',
          body: [
            'The scrolling ribbon went in August; every one of its labels was already a filter button on the programs page. The hero label went the same week; the city and the founding year live in the footer and in the structured data.',
            'On 3 November the small-caps labels above headings and the decorative sub-lines went at once, the label component with them: 252 lines out and 105 in across 28 files. The rule written into the repository is short. Headings stand alone, and a line stays only if it carries a fact a visitor needs, like a price, an address or an age range.',
            'The labels over a live value stayed: Coming up, Starts in, Tonight and Later in the next-class panel. They name data rather than decorate it, which is the same rule.',
          ],
        },
      ],
      tradeoffs: [
        'Inverting the hero cost the headline its ember. Gold does the job on the dark photo, and ember stays on the buttons, where white on ember holds 6.57 to 1.',
        'The hero photograph is 960 pixels wide and the image optimizer does not upscale, so on a 1920 pixel screen the browser stretches it about two times. The heavy scrim is what keeps that from reading as blur. A sharper hero needs a bigger file from the gym, not a code change.',
        'Buttons come in six variants rather than two, because a border or a focus ring that carries on sand collapses on ink. The outline on the photo is white at 50 percent because 25 percent measured 2.1 to 1 against the imagery, and the ghost border on dark panels sits at 35 percent, the smallest step that clears 3 to 1 on every panel it appears on.',
        'Taking the labels off the program cards also took off their one-word sub-lines. The age range took their place as plain text, because a parent needs it and a tag like Striking tells them nothing they cannot see in the title.',
      ],
      execution: [
        'Every contrast figure was measured from rendered pixels in Chromium at 320, 768, 1280 and 1920 pixels wide, not reasoned from the stylesheet. The scrim floor was measured by painting the photo pure white and sampling the whole section, so the figure does not depend on which crop of the photo happens to be behind the type.',
        'Tailwind emits nothing for an opacity step off its scale. Three values in use were off it, so a muted caption at 72 percent rendered as fully opaque sand while the build stayed green. A unit test now reads the generated stylesheet and fails on the next off-scale value.',
        'Manrope was downloaded on every page for six months and applied to none of them. The arbitrary class that set it was read as a font weight, so the whole site fell through to the system stack until 29 August. The fix is one data-type hint; the guard is a Playwright test that reads the computed font off the body in a real browser, since neither the source nor the class list could see the bug.',
        'Focus rings are measured per surface. The ember ring that carries on the light pages reaches 1.66 to 1 against the hero photo, so every primary button on a dark panel opts into a white ring, which the end-to-end suite reads back as a computed outline colour.',
        'Playwright runs a desktop project and a 390 pixel mobile project on every pull request, and CodeRabbit reviews each one once.',
      ],
      outcomes: [
        'The site is live at https://www.diazmartialarts.com and publishes what the owner sends.',
        'What a visitor sees now: one typeface, one red on a white page, the gym’s own photo, headings with nothing stacked around them, and a free-trial button first on the screen at every width.',
        'The only numbers in this study are the ones measured in the browser and recorded in the commits.',
        'Source: https://github.com/codyjohnsontx/DiazMartialArts',
      ],
      lessons: [
        'Most of the design happened by removal. The commits that changed how the site looks most are the ones that deleted a ribbon, a label, a card, a second typeface or a tint.',
        'Treat contrast as a floor you can prove, not a sample you took once. The scrim comment in the hero owns its figures and how they were measured, so the next change to the photo has something to be checked against.',
        'A design decision that is not rendered is not a decision. The type system sat in the stylesheet for nearly three months before a browser showed it.',
      ],
    },
  },
  {
    slug: 'track-tuner-atomic-save',
    subjects: ['track-tuner'],
    // The product renders as Trackday Tuner; the essay calls it Track Tuner,
    // in the owner's own words, and the text is kept as he wrote it.
    company: 'Trackday Tuner',
    timeframe: 'Product decision, September 2026',
    // Same shape as the firstmate study below: no `tagline`, `team`,
    // `challenge` or `impactHighlights`, so the page goes from the title and
    // the drawing straight to the numbered sections. `role`, `deck` and
    // `featuredOutcome` feed the home page tile and the /notes row.
    role: 'Software engineer',
    title: 'The save that could half-happen',
    deck: 'My app promised it would never lose a session without telling you. Four review rounds in, I realized I was patching that promise instead of keeping it.',
    featuredOutcome: 'A whole class of bug gone at once, and a retry that is safe by construction.',
    diagrams: {
      eyebrow: 'The save, before and after',
      path: '/case-studies/track-tuner-atomic-save/diagrams',
      label: 'View the drawing',
      blurb:
        "The phone's save followed through the server twice: three separate writes with a cleanup delete, then one all-or-nothing transaction.",
    },
    sections: {
      context:
        "Track Tuner is a setup logbook for track days. Riders and drivers log tire pressures, suspension clicks and lap times after every session, then compare sessions to figure out which change actually helped. The website is in a founding-rider beta. The phone app is what I'm building now, because the paddock has a problem the website can't fix: most tracks barely have signal. So the app is local-first. Every screen reads a database that lives on the phone. When you save a session, the app writes it locally and drops it in an outbox, which is just a queue of changes waiting to go up. Whenever the phone finds signal, it drains the queue. I wrote one promise into the plan for all of this, and it's the one I care about most. Nothing is lost silently. If something still only exists on your phone, you can see it.",
      problem:
        'The server saved a session in three separate writes. First the session, then its lap times, then the weather and track conditions. If the lap write failed, the server tried to delete the session to clean up after itself. But whatever kills the lap write on the server\'s side, a dead database connection or a rejected write, usually kills the cleanup delete too. Now the server has a session with no laps. On the website you\'d see the failure. On the phone the outbox retries for you, and that\'s where the trap is: the phone never got an answer, so it does exactly what it was built to do and sends the save again. The server sees the session is already there, answers "already saved," and the phone clears it from the outbox. The laps are gone and nothing on screen says so. The one promise I wrote down, broken by the code that was supposed to keep it. No rider ever hit this. The automated reviewer on my pull request found it before the app shipped to anyone.',
      goal:
        'Keep the promise instead of patching it. The fix I wanted would take a whole class of bug off the table at once, instead of repairing the half-save and waiting to see what the repair broke, and leave the retry safe no matter when it landed.',
      decisions: [
        "This is the part worth writing about, because I handled it wrong for a while. The plan for that pull request said no new database functions. I'd signed off on that to keep the change small. The first few review rounds hardened the endpoint in ordinary ways, and then one round found the half-save. With the constraint in place, the fix went into the retry: on a repeat save, check what actually got stored and fill in whatever's missing.",
        "That repair did exactly what it said. The next round found the hole it opened. If a rider edited their laps on the website in the meantime, a late retry from the phone would quietly overwrite them with the old copy.",
        "The repair was reasonable on its own, and it opened a new edge case in the same shape as the one it closed. One cycle of that was enough to see the pattern. When a patch produces a bug shaped like the one it fixed, you've stopped fixing bugs. You're defending a design.",
        'I try to stay attached to the problem, not to whatever solution I sketched first. Here I\'d done a quieter version of the opposite: I got attached to a constraint. "No new database functions" was a scoping choice. It kept the pull request small, and a small pull request is output. The outcome I actually cared about was the promise.',
        'It also helps me to ask which kind of risk I\'m really looking at. Will riders want it, can they use it, can we build it, does it work for the business. This looked like a can-we-build-it problem, an engineering detail about what order the writes happen in. It was a do-they-want-it problem. A logbook that sometimes forgets your laps without telling you is a logbook you stop trusting, and then you stop logging.',
        "So I dropped the constraint. The server now saves a session in a single transaction, one all-or-nothing database step where the session, its laps and its conditions either all land or none of them do. A half-saved session can't exist anymore, which makes the retry safe by construction. If the session is on the server, it's complete.",
      ],
      tradeoffs: [
        "One new database function, which I apply by hand because the hosted database has no migration history. One more review round. And a line in a plan I'd approved, which I had to be fine with walking back.",
        'I also had a third option: accept the rare loss and document it. It would have shipped that afternoon. I passed, because "rare" was doing a lot of work in that sentence. The failure needs a write to die partway through a save on the server\'s side, which hosted databases do now and then, and the phone retries every unanswered save from a paddock with one bar of signal. That retry is what turns a half-save into lost laps, and it\'s a lot closer to normal than "rare" makes it sound.',
      ],
      execution: [
        'I made this call on September 27, 2026, in between keeping a live leaderboard running at an off-site sim racing event. The atomic save merged the next day, and the website’s own new-session form moved onto the same function a week later.',
        "The retry code got shorter instead of longer, since the cleanup delete and the repair path both disappeared.",
      ],
      outcomes: [
        'What the change bought is a whole class of bug gone at once, instead of another repair loop where each fix waits for the review that finds what it broke.',
        "The first test I wanted shipped with it: make the database fail right after the session row is written and check that nothing of that session survives. The second needs a real track: pull the phone's signal after a save that landed and watch the retry find it whole.",
      ],
    },
  },
  {
    slug: 'firstmate-hook-prompt',
    // Empty on purpose: this is a contribution to someone else's open-source
    // project, not one of the products. With no subject the page simply has
    // no Related block; do not attach it to an unrelated product.
    subjects: [],
    company: 'kunchenguid/firstmate',
    timeframe: 'Open-source contribution, September 2026',
    // No `team`, `challenge`, `impactHighlights` or `tagline`, on the owner's
    // review of the rendered page: it goes straight from the title to the
    // numbered sections. `role`, `deck` and `featuredOutcome` stay because the
    // home page tile and the /notes row read them; CaseStudyPage draws the
    // Role / Team / Outcome row only when all three of its values exist.
    role: 'Contributor',
    title: 'A prompt nobody could answer',
    deck: "For about two weeks, half my code review wasn't happening and I didn't notice.",
    tile: {
      line: "For about two weeks, half my code review wasn't happening. Every second review since has started clean.",
    },
    featuredOutcome: 'Every second review since has started clean.',
    diagrams: {
      eyebrow: 'How it broke and how we fixed it',
      path: '/case-studies/firstmate-hook-prompt/diagrams',
      label: 'View the drawing',
      blurb: 'One launcher and three paths out of it, with the one-line fix marked as not taken.',
    },
    sections: {
      context:
        "For about two weeks, half my code review wasn't happening and I didn't notice. I review everything twice. First an automated pipeline, then a second pass from a different vendor's model. Not because one review isn't enough, but because the first reviewer is the same model family that wrote the code. It misses things in exactly the shape it made them. A second vendor misses different things. That's the entire argument.",
      problem:
        'The second reviewer had stopped starting. Not crashed, not erroring. Sitting there. A prompt: "Hooks need review. 11 hooks are new or changed. Hooks can run outside the sandbox after you trust them." Three options, cursor parked on "Review hooks." Those eleven hooks were mine. GitKraken\'s integration on my laptop, plus three of my own session-start tools. None of it belonged to the project under review, and none of it was anything the reviewer needed. It was being asked to vouch for my desk before it could read my diff. The thing that launches these reviewers can send Enter, Escape, and Ctrl-C. No arrows. So it couldn\'t move the cursor off "Review hooks" even if I\'d wanted it to. Pressing Enter would have picked the wrong option confidently.',
      goal:
        "Reviewers now launch with the hook layer off. They never meet the prompt, because there's nothing left to trust. Nothing is bypassed and nothing is pre-approved. The question just stops applying.",
      decisions: [
        'I could have written the trust decision into the config. One line. Prompt gone, reviews running inside a minute.',
        'I keep coming back to why that bothered me. The line says a human trusted eleven hooks. No human did.',
        "I'd have been writing myself a permission slip and signing it, and six months later I'd read that config and believe it. Consent you manufacture for yourself isn't consent, it's a note in your own handwriting.",
      ],
      tradeoffs: [
        "Two things I left alone on purpose. The finished-turn signal stays, so a reviewer still reports when it's done.",
        "And my long-running assistant keeps the old behavior, because it isn't disposable and the reasoning doesn't transfer.",
      ],
      execution: [
        "Then I had it tested against the real tool: not just a check on my flags, though that's there too, but one that runs them against the installed version and fails if a future release changes what that flag means.",
        "Silent stalling is how this started. I'd rather it break loudly.",
        '234 lines, merged upstream. Most of it tests and the written record of why.',
      ],
      outcomes: [
        'Every second review since has started clean. Last week those reviews found real bugs in three of my own pull requests, all of which the pipeline and CodeRabbit had already passed.',
        'My favorite one: two sessions at the same circuit, on different layouts of that circuit, were being scored as the same track. Nothing about it looked wrong. It would have quietly fed the wrong laps into the setup advice, and the rider would never have known why the advice got worse.',
        "That's the bug the second reviewer exists for. It was two weeks from finding it.",
        'Source of record: https://github.com/kunchenguid/firstmate/pull/4689 - merged 2026-09-17, authored by codyjohnsontx, 234 lines added.',
      ],
    },
  },
  {
    slug: 'diaz-deploy-gate',
    subjects: ['diaz-on-demand'],
    company: 'Diaz on Demand',
    timeframe: 'Incident and fix, September 2026',
    role: 'Software Engineer (Freelance)',
    team: 'I design, build and operate the product',
    title: 'A build that refuses to ship',
    tagline:
      "Diaz on Demand's API was deployed early, while the product was still being built and tested. For a month, health checks passed, the catalogue loaded, webhooks arrived, and everything that ran was a read.",
    challenge:
      "Diaz on Demand's API was deployed early, while the product was still being built and tested. For a month, health checks passed, the catalogue loaded, webhooks arrived, and everything that ran was a read. Then the first real sign-in attempt returned 500, and it took a while to find out why, because the first two explanations were wrong. It wasn't the auth keys and it wasn't the connection pooler. It was the database: five migrations had never reached it, the oldest from 1 August. Reads had worked that whole month because reads only touch old, stable schema. Sign-in was the first write anything had attempted, and it hit the gap immediately.",
    impactHighlights: [
      "Code that needs a schema the database doesn't have never gets published against it.",
      'It only looks. It never applies anything.',
      'The gate is about 300 lines, nearly half of them comments.',
    ],
    tile: {
      role: 'Freelance',
      line: 'A gate of about 300 lines that stops a deployment that reads fine for a month and breaks on its first write.',
    },
    featuredOutcome:
      'The gate is about 300 lines, nearly half of them comments. What it prevents is a deployment that reads fine for a month and breaks on its first write - which is a much easier thing to ship than it sounds.',
    sections: {
      context:
        "Diaz on Demand's API was deployed early, while the product was still being built and tested. For a month, health checks passed, the catalogue loaded, webhooks arrived, and everything that ran was a read. Then the first real sign-in attempt returned 500, and it took a while to find out why, because the first two explanations were wrong. It wasn't the auth keys and it wasn't the connection pooler. It was the database: five migrations had never reached it, the oldest from 1 August. Reads had worked that whole month because reads only touch old, stable schema. Sign-in was the first write anything had attempted, and it hit the gap immediately.",
      problem:
        "Applying them failed on the last one. It tried to drop a constraint that wasn't there, from a migration the database said it had already applied. It hadn't. The schema had been pushed straight from the Prisma file rather than migrated, and Prisma doesn't model check constraints, so that one statement got skipped while the migration was marked complete. I fixed it by hand: added the constraint, marked the failed migration rolled back, re-ran the deploy so it genuinely executed.",
      goal:
        'Then I had a gate built, because nothing in the setup would have stopped this from happening again - and next time it might not be a test sign-in.',
      decisions: [
        "It sits in front of the API build on Vercel. Before the build starts, it asks Prisma to compare the migration files in the repo against the ones the database has actually applied. If anything is pending, it exits with an error, the build fails, and the previous deployment keeps serving. Code that needs a schema the database doesn't have never gets published against it.",
        'It only looks. It never applies anything.',
        'Where it runs changes what it does. On Vercel production it refuses. On a preview it warns and carries on. On a laptop pointed at a real database it refuses, same as production.',
        "There's an off switch for a real emergency, and it only accepts 1 or true - a typo doesn't disarm it.",
      ],
      tradeoffs: [
        "That's the design decision I'd defend hardest: a gate that fixes the problem is a gate that migrates production as a side effect of pressing deploy, and that's worse than the outage.",
        'On a laptop with no database configured it skips, so nobody is blocked from building locally.',
      ],
      execution: [
        'When it refuses, the message names the pending migrations and the exact command to run, including the detail that cost me time: Neon migrations need the direct connection string, not the pooled one.',
        "The part I didn't expect came from testing it. I'd assumed Prisma's own deploy command would refuse a database whose migration history had diverged - the state mine was in. It doesn't.",
        "Measured on 6.19.2 against Postgres 17, it applied the migration and reported success, leaving the same migration recorded twice under different names. So for that particular failure, the gate isn't belt-and-braces over something Prisma already catches. It's the only check there is.",
      ],
      outcomes: [
        'The gate is about 300 lines, nearly half of them comments.',
        'What it prevents is a deployment that reads fine for a month and breaks on its first write - which is a much easier thing to ship than it sounds.',
      ],
    },
  },
  {
    slug: 'oasis-multi-tenancy',
    subjects: ['oasis-race-control'],
    company: 'Oasis Race Control',
    timeframe: 'Architecture decision',
    role: 'Software Engineer (Freelance)',
    team: 'The venue owners, who want to franchise',
    title: 'One database or many: picking a tenancy model for a sim racing platform',
    tagline:
      'Oasis Race Control was built for one venue because there was one venue. Then the owners said they wanted to franchise. This is the case for one shared database with a venue column, including the parts that point the other way.',
    challenge:
      'Oasis Race Control runs a sim racing shop: twenty-odd iRacing machines on the floor, live timing on a TV wall, a league that runs on Wednesday nights. Franchising turns a straightforward question into the one decision everything else hangs off. Does a second location get its own database, or does every venue share one with a column saying which venue each row belongs to?',
    impactHighlights: [
      'Had the schema swept for assumptions that stop being true with two venues. Thirteen turned up.',
      'Chose shared, on reversibility: shared to separate is a partition you can run, separate to shared is a merge of driver identities with no email address to match on.',
      'Separated the four questions that mattered from the dozen that did not, so nothing gets built before it needs to be.',
    ],
    tile: {
      role: 'Freelance',
      title: 'One database or many',
      line: 'One shared database with a venue column, decided and written down with the argument attached.',
    },
    featuredOutcome:
      'One shared database with a venue column, decided and written down with the argument attached. The schema work is three to four weeks and is not scheduled, because there is still only one venue.',
    diagrams: {
      path: '/case-studies/oasis-multi-tenancy/diagrams',
      label: 'View the system design wireframes',
      blurb:
        'Three states drawn side by side: the single venue today, one shared database with a venue column, and a database per franchise.',
    },
    sections: {
      context:
        'Oasis Race Control runs a sim racing shop. Twenty-odd iRacing machines on the floor, live timing on a TV wall, a league that runs on Wednesday nights. It was built for one venue because there was one venue. Then the owners said they wanted to franchise it.',
      problem:
        'Before deciding anything I had the schema swept for assumptions that stop being true with two venues. Thirteen turned up. A unique index permits exactly one open league round across the entire table, so Dallas opening their Wednesday round hands Austin’s staff a constraint violation, which is a hard stop rather than a degradation. The function that decides what today means has the timezone hardcoded, correct at the time and quietly wrong the moment a franchise opens in Phoenix: laps land on the wrong day, which puts them in the wrong league round, which makes the season standings wrong. Rig numbers and driver names are globally unique, and every venue has a Rig 01 and plenty of venues have a Mike. None of these are bugs. Each was the right call when it was made, and every week of single-venue work adds another one.',
      goal:
        'Decide whether a second location gets its own database or shares one with a venue column, and decide it before more single-venue work piles up behind the answer. Nobody needed this built yet. They needed to know what it costs and which door closes if they wait.',
      decisions: [
        'Went with one shared database and a venue column on every row. The reason a shop pays for this rather than buying something off the shelf is that a driver’s lap follows them to any Oasis: fastest Spa time across the whole network, season standings that roll up nationally. In a shared database that is the query I already run with the venue filter left off, on indexes that already exist.',
        'Made a driver one person across the network rather than a separate account at each shop, for the same reason. Every registration taken under the other model deepens a commitment that gets harder to unwind, and it costs nothing to decide correctly on day one.',
        'Answered the isolation question with an application boundary, and with row level security in the database if a franchisee wants it in writing. What is in the schema is a display name, a hashed four-digit PIN, and lap times. No driver email addresses, no payment data. The strongest case for a database per tenant is regulatory or contractual, and a franchisee’s real worry is commercial: can the shop across town see my customer list.',
        'Left the split available rather than ruled out. If it becomes correct later, the venue column is the seam it partitions on.',
      ],
      tradeoffs: [
        'Separate databases make isolation physical rather than promised. In a shared database one missed WHERE clause leaks a franchise’s data to another franchise. In separate databases a bug cannot cross a connection boundary, because there is no connection to cross.',
        'Backup and restore get much better with separate databases. Restoring one venue to a point in time is trivial when it owns its database and awkward when it shares one, where you are doing table-level exports and hoping you got the dependency order right.',
        'When a franchisee leaves, separate databases mean handing them a connection string. In a shared database you are writing an export script.',
        'Separate databases mean running every migration N times, with partial failure semantics, and redesigning a build gate I actually like. Right now a production deploy fails if the database is behind, so the previous schema-matching version keeps serving instead of a broken one going live. That gate works because it asks one question about one database. Asking it about a fleet is how it stops being trusted.',
        'Splitting also makes the network leaderboard a second system: a warehouse, a sync job, a freshness guarantee, and a new category of bug where the network board disagrees with the venue board. It means choosing to make the differentiator the hardest thing I own.',
      ],
      execution: [
        'Swept the schema for single-venue assumptions before weighing any option, and wrote down all thirteen rather than the three that were easy to find.',
        'Priced the option that looked expensive so it could be removed from the argument rather than left as a vague worry. Neon charges nothing for suspended compute, so the bill scales with venue opening hours rather than venue count: ten or twenty dollars per venue per month, either way.',
        'Drew both candidate architectures against what actually exists, the rig agents, the app, the wall board, and the tables laps land in, so the extra machinery in the split option was visible rather than argued about.',
        'Wrote the decision down with the argument attached rather than just the outcome. I will be the person reading this in six months and I would rather not have to reconstruct it.',
      ],
      outcomes: [
        'Decided: one shared database with a venue column, and a driver who is one person across the network.',
        'The schema work is three to four weeks and is not scheduled. There is still only one venue, and nobody needed this built yet.',
        'Timezones, per-venue branding, whether the scoring scale varies by location, and which day league night falls on all looked like they belonged in this decision. None of them do. Every one is a column or a config value, changeable in an afternoon, with nothing else in the codebase depending on the answer.',
      ],
      lessons: [
        'Everything else here was a judgment call. This part was not. Going from shared to separate later is a clean partition: you already have a venue column on every row, and you split on it. Going the other way is a merge, with N independent driver namespaces and no reliable way to decide whether the Mike at Dallas and the Mike at Phoenix are the same person. No email addresses, a four-digit PIN. At some point you are guessing, and people notice when you guess wrong about who they are. One direction you can walk back. The other you cannot.',
        'Sorting the expensive choices from the cheap ones turned out to be more useful than the recommendation, because it tells you what you are allowed to ignore for now. Most of what looked like one big architectural decision was four questions that mattered and a dozen that did not.',
        'What would change my mind is a franchise contract requiring physically separate data. An actual clause, written by an actual lawyer, not a preference someone expressed in a meeting. If that shows up, separate databases become correct and the split is worth doing then, when it is known to be needed rather than guessed at. Until then I would rather ship the network leaderboard.',
      ],
    },
  },
  /* The slug is a public URL, so it stays as it is. */
  {
    slug: 'hsnba-automation-and-gis',
    subjects: ['hsnba'],
    company: 'Humane Society of New Braunfels Area (HSNBA)',
    timeframe: 'Volunteer automation work, 2024 - 2025',
    role: 'Software Engineer (Volunteer)',
    team: 'Shelter staff who run ShelterManager day to day',
    title: 'Correcting a shelter’s records inside the system it already had',
    tagline:
      'Selenium automation that signs into the shelter’s ShelterManager back office, works through its own maintenance reports, and corrects records with logging and state checks on the checkbox and flags it sets, so a rerun does not stack a change already made.',
    challenge:
      'HSNBA keeps its animal records in ShelterManager, a browser-based cloud application with no API available to the shelter. Movement records filed as Offsite Adoption or Working Cat needed correcting, and uploaded images sat unnamed, so staff cleaned both up by hand, one record and one page load at a time, in the gaps between the work the shelter actually exists to do.',
    tile: {
      company: 'HSNBA',
      role: 'Volunteer',
      line: 'Two report-driven cleanup jobs run end to end, and a rerun leaves an already-correct record alone.',
    },
    featuredOutcome:
      'Two report-driven cleanup jobs run end to end against the live system, with sign-in, navigation, and every movement change logged, and a rerun that leaves an already-correct record alone.',
    impactHighlights: [
      'Automated two administrative workflows that staff had been working through by hand in the shelter’s existing management platform.',
      'Corrected historical movement records in place, with the animal flags they implied, instead of exporting and re-importing data.',
      'Made each run safe to repeat: the Offsite Adoption checkbox is only clicked if it is not already checked and the Feral and Working Cat flags are only added if missing, a corrected movement drops out of the report, and a failed type change or save is logged and skips that record.',
    ],
    sections: {
      context:
        'The shelter had no engineering staff and no budget for a new system. Its records lived in ShelterManager, which exposes maintenance reports in the browser but, for this shelter, no API. The work had to run against the application staff already used, with their credentials, and leave the system in a state they would recognise.',
      problem:
        'Two backlogs had built up. Movement records filed as “Offsite Adoption” or “Working Cat” needed to become plain adoptions, with the right checkbox set and, for working cats, the Feral and Working Cat flags added to the animal’s record. And a report of unnamed JPEGs, such as driver’s license photos, needed each image labelled or skipped. Both were repetitive clicks through the same screens, which is where mistakes come from.',
      goal:
        'Take the repetition off staff without taking the judgment away from them: automate the navigation and the writes, keep a person in the loop where a decision is needed, and make the scripts safe to run again after an interruption.',
      decisions: [
        'Selenium against the real browser session, because the shelter had no API and needed something that could run on the existing setup immediately. An API would be the long-run approach if the vendor ever exposes one.',
        'Each script drives one of ShelterManager’s own maintenance reports rather than its own query, so the list of records to fix is always the application’s list, not a snapshot that could drift.',
        'State checks on the writes that would otherwise stack: the Offsite Adoption checkbox is only clicked if it is not already checked, the Feral and Working Cat flags are only added if missing, and a corrected movement no longer appears in the report. The movement type change and the image rename set their value outright, which is harmless to repeat because both set the same value every time.',
        'The image job stays interactive, prompting per image to rename, skip, or move on, because deciding whether a photo is an ID or an animal is a judgment call the script should not make alone.',
      ],
      tradeoffs: [
        'Browser automation is slower and more brittle than an API, and it breaks when the vendor changes a page. That was accepted in exchange for shipping on the system the shelter already had.',
        'Credentials come from a local .env file rather than a secrets manager, which is appropriate for a script a staff member runs on their own machine and would not be for anything shared.',
      ],
      execution: [
        'Built the two jobs in Python with Selenium and python-dotenv, each signing in, navigating the menus to its report, and working through the entries it lists.',
        'Logged sign-in, navigation, and every movement change with timestamps through Python’s logging module, so a run can be audited afterwards and a failure located.',
        'Error handling is scoped per step, and the write-up says which: a failed movement type change or save is logged and the record is skipped; inside the flag step, a flag that cannot be selected is printed and the record is still saved, so it leaves the report with that flag missing; and a failure opening a record itself is logged and ends the run, so the next run starts from the report again.',
      ],
      outcomes: [
        'Both cleanup jobs run end to end against the live ShelterManager system, and the movement correction handles both record types including the follow-on animal flags.',
        'A rerun is safe: records already corrected have left the report, and the checkbox and flag writes check the current value before changing it, so the report shrinks as the backlog clears.',
        'Source: https://github.com/codyjohnsontx/HSNBA',
      ],
      lessons: [
        'The useful question was not “what system should the shelter have?” but “what can be fixed inside the one it has?”. Shipping against the existing platform was the whole value.',
        'Idempotency is what makes automation trustworthy to non-engineers.',
      ],
    },
  },
  {
    slug: 'lambda-curry-scope-monitoring',
    subjects: ['lambda-curry'],
    company: 'Lambda Curry',
    timeframe: 'Contract product work',
    role: 'Product Owner',
    team: 'Client stakeholders, engineering, design, and operations',
    title: 'Driving multi-product delivery from scope through measurable launch outcomes',
    tagline:
      'Turned competing stakeholder asks into scoped product work across healthcare, consumer, e-commerce, and B2B applications, using requirements, acceptance criteria, backlog priorities, and release metrics to guide delivery.',
    challenge:
      'Multiple product lines and stakeholder requests were competing for the same delivery capacity. The work required clarifying what was actually needed, defining ready-to-build scope, sequencing the backlog, and making sure launches were measured by business and user outcomes instead of output alone.',
    tile: {
      title: 'Multi-product delivery, scope to launch',
      line: 'Requirements and success measures for a checkout redesign that contributed to a 12 percent first-week sales increase.',
    },
    featuredOutcome:
      'Defined the requirements and success measures for a checkout redesign that contributed to a 12 percent first-week sales increase.',
    impactHighlights: [
      'Owned requirements and delivery coordination across healthcare, consumer, e-commerce, and B2B applications.',
      'Translated stakeholder needs into requirements, user stories, acceptance criteria, and release-ready scope for engineering teams.',
      'Worked alongside developers and QA on application design, defect investigation, regression testing, and release validation.',
    ],
    sections: {
      context:
        'Lambda Curry required balancing healthcare, consumer, e-commerce, and B2B product priorities while keeping stakeholders aligned around business impact, user behavior, and delivery constraints.',
      problem:
        'Stakeholder requests often arrived as desired outputs rather than clear product problems. Without requirements, acceptance criteria, prioritization, and success metrics, the team risked shipping work that was on time but not tied to conversion, retention, or user behavior.',
      usersStakeholders:
        'Primary stakeholders included clients, internal engineering teams, designers, operations partners, and the delivery leads accountable for on-time execution.',
      goal:
        'Prioritize high-impact features, define release scope clearly, and use conversion, retention, and behavioral data to guide post-launch iteration.',
      constraints: [
        'Competing priorities across healthcare, consumer, e-commerce, and B2B product work',
        'Stakeholders balancing business urgency, user feedback, and delivery realities',
        'Need to define validation criteria before each release without slowing sprint execution',
      ],
      ownership: [
        'Translated stakeholder asks into requirements, user stories, acceptance criteria, and release-ready scope',
        'Maintained backlog priorities and delivery visibility across multiple product surfaces',
        'Coordinated sprint execution, dependencies, blocker removal, and release readiness across teams',
      ],
      decisions: [
        'Prioritized features based on business impact and user behavior rather than stakeholder urgency alone.',
        'Wrote PRDs for higher-risk features to lock scope and secure sign-off before engineering began.',
        'Defined success metrics and validation criteria before each release so post-launch iteration had a real signal.',
      ],
      tradeoffs: [
        'Balanced competing stakeholder priorities by using data and user feedback to make scope and delivery tradeoffs explicit.',
        'Accepted more upfront product-definition work in exchange for less churn during implementation and cleaner validation after launch.',
      ],
      execution: [
        'Translated stakeholder asks into requirements, user stories, acceptance criteria, and release-ready scope for engineering teams.',
        'Maintained backlog priorities and delivery visibility across multiple product surfaces.',
        'Identified drop-off patterns in behavioral data and prioritized retention fixes in sprint planning.',
        'Managed sprint execution, dependency coordination, blocker removal, and release readiness across teams.',
      ],
      outcomes: [
        'The checkout redesign requirements and success measures contributed to a 12 percent first-week sales increase.',
        'Created a stronger operating loop between product definition, sprint execution, release coordination, and post-launch validation.',
      ],
      metrics: [
        '12 percent first-week sales lift tied to a checkout redesign and friction-reduction launch',
        'Conversion, retention, and behavioral data used to guide iteration and sprint priorities',
      ],
      lessons: [
        'Product ownership is strongest when ambiguous requests become clear scope, acceptance criteria, delivery sequence, and validation before engineering starts.',
        'Competing priorities are easier to resolve when tradeoffs are grounded in business impact, user behavior, and delivery constraints.',
      ],
      confidentialityNote:
        'Client names, internal dashboards, and detailed release mechanics are intentionally withheld.',
    },
  },
];

/* The one line a /notes row and the home page's wide tile print under the title. It is
   the `tagline` for every study that has one, which also opens its page; a
   study whose page opens without that line carries `deck` instead. */
export function getCaseStudyDeck(study) {
  return study.deck ?? study.tagline;
}

export function getCaseStudyBySlug(slug) {
  return caseStudies.find((study) => study.slug === slug);
}

/* What a study's home page tile prints: the short form where the study carries
   one, the full field where it does not. */
export function getCaseStudyTile(study) {
  return {
    company: study.tile?.company ?? study.company,
    role: study.tile?.role ?? study.role,
    title: study.tile?.title ?? study.title,
    line: study.tile?.line ?? study.featuredOutcome,
  };
}

/* The home page is a drawn layout: one study leads as the wide tile with a
   screenshot beside it, and the rest follow in the order they were drawn. A
   study missing from this list is appended, so a new case study shows up on
   the home page before anyone decides where it belongs. The one way to keep
   a study off the home page is `home: false` on its record; it stays on
   /notes and at its own URL. */
const HOME_ORDER = [
  'track-tuner-atomic-save',
  'diaz-deploy-gate',
  'oasis-multi-tenancy',
  'diaz-martial-arts-design',
  'firstmate-hook-prompt',
  'hsnba-automation-and-gis',
  'lambda-curry-scope-monitoring',
];

const onHomePage = caseStudies.filter((study) => study.home !== false);

export const homeCaseStudies = [
  ...HOME_ORDER.map((slug) => onHomePage.find((study) => study.slug === slug)).filter(Boolean),
  ...onHomePage.filter((study) => !HOME_ORDER.includes(study.slug)),
];
