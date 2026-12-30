import { AUTOBASE_PLANS } from '@site/src/autobasePlans.mjs';

export const DEMO_URL = 'https://demo.autobase.tech';
export const START_PATH = '/docs#getting-started';

// `second` is spoken by AB-1, in the accent color.
export const HEADLINE = { first: 'Don’t hire another\u00a0DBA.', second: 'Install one.' };

const freeClusters = AUTOBASE_PLANS.find((plan) => plan.price === 0).maxClusters;
const NUMBER_WORDS = { 2: 'two', 3: 'three', 4: 'four', 5: 'five' };

export const DESCRIPTION = ['PostgreSQL on your own infrastructure.', 'Automated. Reliable. Yours.'];
export const FREE_NOTE = `Free for your first ${NUMBER_WORDS[freeClusters] ?? freeClusters} clusters.`;

// The drawers, in order. `line` is what AB-1 says when it hands the answer over,
// `title` is the heading of the board when it differs from the drawer: plain text
// or a pair of sentences, the second one in the accent color. `formerHash` keeps links
// to a section of the previous homepage working.
export const TOPICS = [
  { id: 'how', hash: 'how-it-works', formerHash: 'automation', label: 'How it works', title: { first: 'It breaks.', second: 'I fix it.' }, line: 'One cluster. Break it if you like.' },
  { id: 'where', hash: 'where-it-runs', label: 'Where it runs', title: { first: 'Your data.', second: 'Your rules.' }, line: 'Wherever you say.' },
  { id: 'savings', hash: 'savings', formerHash: 'economics', label: 'Show savings', title: { first: 'Same Postgres.', second: 'Smaller bill.' }, line: 'I kept the receipts.' },
  { id: 'trust', hash: 'why-trust-us', label: 'Why trust us?', title: { first: 'Don’t trust us.', second: 'Check.' }, line: 'My references.' },
];

// AB-1's signature: the first thing it says, and its whole report on an incident.
export const SIGNATURE_LINE = 'Nothing happened. You’re welcome.';

// Said in turn when the visitor taps AB-1.
export const SMALL_TALK = [
  SIGNATURE_LINE,
  'Still nothing.',
  'Try a drawer. I’ll bring it over.',
  'I don’t sleep. You should.',
];

export const RECOVERY_LINE = 'Go back to your coffee. I’ve got this.';
