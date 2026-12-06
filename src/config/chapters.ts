import type { ChapterId } from '../types';

export interface ChapterContent {
  id: ChapterId;
  index: number;
  marker: string;
  short: string;
  headline: [string, string];
  body: string;
  aside?: { kicker: string; line: string };
}

export const chapters: ChapterContent[] = [
  {
    id: 'arrival',
    index: 1,
    marker: 'The Arrival',
    short: 'The arrival',
    headline: ['A little world of', 'big love.'],
    body: 'For the companions who make every ordinary day a little more extraordinary.',
    aside: { kicker: 'The little welcoming committee', line: 'Always happy to see you.' },
  },
  {
    id: 'companions',
    index: 2,
    marker: 'The Companions',
    short: 'The companions',
    headline: ['Every little soul.', 'A world of character.'],
    body: 'Different personalities, different little adventures, and the same wonderful kind of love.',
    aside: { kicker: 'Meet the residents', line: 'They make the rules here.' },
  },
  {
    id: 'collection',
    index: 3,
    marker: 'The Collection',
    short: 'The collection',
    headline: ['Little rituals.', 'Wonderful things.'],
    body: 'Thoughtfully selected essentials for the companions you love most.',
    aside: { kicker: 'Everyday essentials', line: 'Chosen with a little extra love.' },
  },
  {
    id: 'philosophy',
    index: 4,
    marker: 'Our Philosophy',
    short: 'Our philosophy',
    headline: ['A little care.', 'A lot of love.'],
    body:
      'At MickieWorld, we believe pets are more than companions. They are the little moments of joy that make our homes feel complete.',
    aside: { kicker: 'Room for the good stuff', line: 'Nothing more. Plenty of love.' },
  },
  {
    id: 'world',
    index: 5,
    marker: 'Their World',
    short: 'Their world',
    headline: ['Their little world.', 'And yours.'],
    body: 'Our world brings together everyday essentials, thoughtful products, and a little extra love for every kind of pet.',
    aside: { kicker: 'Come on in', line: 'Glad you’re here.' },
  },
];

export const philosophyThemes = [
  { title: 'Companionship', text: 'Pets are family — the little moments shared make a home.' },
  { title: 'Everyday care', text: 'Simple daily rituals, done with patience and attention.' },
  { title: 'Thoughtful essentials', text: 'Only the things that genuinely belong in their day.' },
  { title: 'A happier pet lifestyle', text: 'More play, more comfort, more reasons to come home.' },
];
