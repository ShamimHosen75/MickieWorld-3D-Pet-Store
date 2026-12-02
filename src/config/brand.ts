/** Brand tokens mirrored from src/styles/index.css for use inside Three.js materials. */
export const palette = {
  primary: '#173E2F',
  secondary: '#B74B2B',
  accent: '#D18757',
  cream: '#F3EFE3',
  sand: '#E8E0C9',
  muted: '#EDE6D6',
  sage: '#CECEAE',
  white: '#FFFFFF',
  textSecondary: '#52634D',
  border: '#D5CEBC',
  // Derived 3D-only shades (stay within the approved hue families).
  wall: '#EFE7D4',
  wallShade: '#E4D9BF',
  floor: '#F1EBDD',
  sageDeep: '#A9AE86',
  sageLight: '#DADBBF',
  clay: '#C9774A',
  clayDeep: '#A95C36',
  leaf: '#4F6B3A',
  leafLight: '#6E8A4E',
} as const;

export const brandCopy = {
  name: 'MickieWorld',
  wordmark: 'MickieWorld',
  tagline: 'Where Happy Pets Belong.',
  slogan: 'A Little World of Big Love.',
  headerSlogan: ['A little world.', 'Of big love.'],
  loading: 'A little world of happiness is coming to life.',
  closing: ['For pets.', 'For their people.', 'For every little moment.'],
} as const;
