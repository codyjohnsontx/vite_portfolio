/* The "Latest" block on the home page. Kept here with the rest of the
   content so the copy and its date can be updated without touching layout. */
export const latestSignal = {
  date: 'December 2026',
  title: 'Two forecasts, each tested against the guess a manager would make anyway',
  body:
    'Two forecasting studies shipped as dashboards this month, and both say where the simple guess wins. The dealership parts forecast backtests seven methods on real monthly sales of 2,509 car parts, 75% of whose part-months have no sale, and finds a plain 12-month average has the lowest error of any forecast that stocks anything, with TSB holding slightly less stock for the same service; its stocking and profit results come only from simulated shops and are labelled that way on every page. Shelter Flow forecasts how many animals Austin Animal Center will be caring for 2, 4 and 8 weeks ahead from the shelter’s own public records, with the method frozen on 2015 to 2019 and scored on 113 later dates it never saw: it beats every simple guess for cats at 2 and 4 weeks and for all animals at 2 weeks, and for dogs, or anything 8 weeks out, it says to keep the simple guess.',
  links: [
    { label: 'Read the parts forecast', to: '/products/parts-forecast' },
    { label: 'Read Shelter Flow', to: '/products/shelter-flow' },
  ],
};
