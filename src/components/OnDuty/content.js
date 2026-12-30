import { AUTOBASE_PLANS } from '@site/src/autobasePlans.mjs';
import { SIGNATURE_LINE } from './lines.mjs';

// `first` is split into its lines. `second` is spoken by AB-1, in the accent color.
export const HEADLINE = { first: ['Don’t hire', 'another\u00a0DBA.'], second: 'Install one.' };

const freeClusters = AUTOBASE_PLANS.find((plan) => plan.price === 0).maxClusters;
const NUMBER_WORDS = { 2: 'two', 3: 'three', 4: 'four', 5: 'five' };

export const DESCRIPTION = ['Autobase for PostgreSQL', 'Managed experience. Self-hosted freedom.'];
export const FREE_NOTE = `Free for your first ${NUMBER_WORDS[freeClusters] ?? freeClusters} clusters.`;

// The drawers, in order. A drawer holds one sheet, or several `sheets` with a tab each.
// `title` is the heading of a sheet, a pair of sentences with the second one in the accent
// color, and `line` is what AB-1 says when it hands the sheet over. `formerHash` keeps
// links to a section of the previous homepage working.
const DRAWERS = [
  {
    id: 'how',
    hash: 'how-it-works',
    label: 'How it works',
    sheets: [
      { id: 'overview', hash: 'how-it-works', formerHash: 'automation', label: 'Overview', title: { first: 'Many databases.', second: 'One of me.' }, line: 'I brought a few.' },
      { id: 'failover', hash: 'failover', label: 'Failover', title: { first: 'It breaks.', second: 'I fix it.' }, line: 'One cluster. Break it if you like.' },
      { id: 'backups', hash: 'backups', label: 'Backups', title: { first: 'You drop it.', second: 'I catch it.' }, line: 'Go on. Everybody does it once.' },
      { id: 'upgrades', hash: 'upgrades', label: 'Upgrades', title: { first: 'You say when.', second: 'I do the rest.' }, line: 'A delivery for three nodes.' },
      { id: 'scaling', hash: 'scaling', label: 'Scaling', title: { first: 'You grow.', second: 'I make room.' }, line: 'I brought a spare.' },
    ],
  },
  { id: 'where', hash: 'where-it-runs', label: 'Where it runs', title: { first: 'Your data.', second: 'Your rules.' }, line: 'Wherever you say.' },
  { id: 'savings', hash: 'savings', formerHash: 'economics', label: 'Show savings', title: { first: 'Same Postgres.', second: 'Smaller bill.' }, line: 'I kept the receipts.' },
  { id: 'trust', hash: 'why-trust-us', label: 'Why trust us?', title: { first: 'Don’t trust us.', second: 'Check.' }, line: 'My references.' },
];

// A drawer without tabs is its own sheet.
export const TOPICS = DRAWERS.map((drawer) => ({ sheets: [drawer], ...drawer }));

// Said in turn when the visitor taps AB-1.
export const SMALL_TALK = [
  SIGNATURE_LINE,
  'Still nothing.',
  'Try a drawer. I’ll bring it over.',
  'I don’t sleep. You should.',
];
