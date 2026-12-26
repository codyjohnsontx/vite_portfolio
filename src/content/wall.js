/* Copy the home page and the product wall share that belongs to no single
   product or case study. */

/* The headline over the active builds: the wall's own h1, and the tile beside
   the three products on the home page. `more` is the wall's second sentence;
   the home tile is too narrow for it. */
export const workIntro = {
  kicker: 'Active builds',
  title: 'Products I own end to end.',
  /* The wall sets the headline at display size on two lines. */
  titleLines: ['Products I own', 'end to end.'],
  line: 'Each one is live code with a real scope decision behind it.',
  more: 'Open any tile for the build log, the decisions behind it, and what comes next.',
};

/* The dark tile on both pages. Three of the counts the resume and the
   repositories carry, each one a suite that runs in CI. */
export const testProof = {
  titleLines: ['Verified by tests,', 'all in CI'],
  figures: [
    {
      count: '1,082',
      note: 'TypeScript tests on the Oasis web app, 207 against a real Postgres',
    },
    { count: '339', note: 'xUnit tests on the rig agent' },
    { count: '33', note: 'RAG evaluation cases on every Trackday Tuner pull request' },
  ],
};

/* The plain list under the wall: every product with a page that is not
   featured, then the client engagement. */
export const olderWork = {
  title: 'Older work',
};

export const contactTile = {
  title: 'Get in touch',
};

export const experienceTile = {
  kicker: 'Experience',
  title: 'Where the reps came from.',
};
