import { getCaseStudyBySlug } from './caseStudies';

/* Client engagements: work with no live app, no update feed and no product page,
   so they are not products. ProductsPage lists them in the Older work list under
   the wall, and writing.js resolves their slugs as subjects.

   Everything a row needs is already written down in the case study, so nothing
   here restates it. A seed carries the slug writing points at and the study the
   row opens.

   HSNBA used to be the second seed here. It is a featured product in
   projects.js now, on the `hsnba` slug its case study and note already point
   at, so the slug must not come back here: writing.js assumes the product and
   engagement namespaces never overlap. */
const ENGAGEMENT_SEED = [
  {
    slug: 'lambda-curry',
    caseStudySlug: 'lambda-curry-scope-monitoring',
  },
];

export const engagements = ENGAGEMENT_SEED.map(({ slug, caseStudySlug }) => {
  const study = getCaseStudyBySlug(caseStudySlug);

  return {
    slug,
    tier: 'engagement',
    name: study.company,
    year: study.timeframe,
    role: study.role,
    oneLiner: study.tagline,
    problem: study.challenge,
    audience: study.team,
    /* An engagement has no product page of its own: the row opens the case
       study, which is the whole record of the work. */
    href: `/case-studies/${study.slug}`,
  };
});

export function getEngagementBySlug(slug) {
  return engagements.find((engagement) => engagement.slug === slug);
}
