export const SCENES = [
  {
    id: 'universe',
    index: 0,
    label: 'The Unknown',
    shortLabel: '01',
    duration: 15, // seconds for gentle auto-advance
    ambientHue: 'cosmic',
  },
  {
    id: 'portal',
    index: 1,
    label: 'Energy Portal',
    shortLabel: '02',
    duration: 0, // waits for user click "ENTER THE FUTURE" (or Next)
    ambientHue: 'portal',
  },
  {
    id: 'memories',
    index: 2,
    label: 'Memories of 2026',
    shortLabel: '03',
    duration: 24,
    ambientHue: 'memory',
  },
  {
    id: 'countdown',
    index: 3,
    label: 'Final Countdown',
    shortLabel: '04',
    duration: 0, // stays live until midnight or user advances
    ambientHue: 'countdown',
  },
  {
    id: 'reveal',
    index: 4,
    label: '2027 Reveal',
    shortLabel: '05',
    duration: 20,
    ambientHue: 'reveal',
  },
  {
    id: 'newworld',
    index: 5,
    label: 'The New World',
    shortLabel: '06',
    duration: 22,
    ambientHue: 'dawn',
  },
  {
    id: 'finale',
    index: 6,
    label: 'Hello 2027',
    shortLabel: '07',
    duration: 0, // stays on celebration finale with replay button
    ambientHue: 'finale',
  },
];

export const TARGET_DATE_2027 = new Date(2027, 0, 1, 0, 0, 0, 0);

export const MEMORY_THEMES = [
  {
    id: 'friendship',
    title: 'FRIENDSHIP',
    caption: 'Laughter echoing across late nights',
    color: '#ffd97d',
    accent: '#ff8fab',
    position: [-3.4, 1.3, -10],
  },
  {
    id: 'happiness',
    title: 'HAPPINESS',
    caption: 'Golden light in the simplest hours',
    color: '#ffe885',
    accent: '#38e8ff',
    position: [3.2, -0.9, -20],
  },
  {
    id: 'achievements',
    title: 'ACHIEVEMENTS',
    caption: 'Every quiet step turned into a triumph',
    color: '#f7c948',
    accent: '#fff6d6',
    position: [-3.1, -1.2, -31],
  },
  {
    id: 'challenges',
    title: 'CHALLENGES',
    caption: 'Storms that revealed our hidden strength',
    color: '#9b6bff',
    accent: '#f7c948',
    position: [3.3, 1.4, -42],
  },
  {
    id: 'learning',
    title: 'LEARNING',
    caption: 'Curiosity opening doors to new skies',
    color: '#38e8ff',
    accent: '#6d9cff',
    position: [-2.9, 1.1, -53],
  },
  {
    id: 'growth',
    title: 'GROWTH',
    caption: 'Becoming more of who we dreamed to be',
    color: '#64f4c8',
    accent: '#f7c948',
    position: [2.8, -0.8, -64],
  },
  {
    id: 'dreams',
    title: 'DREAMS',
    caption: 'Seeds of tomorrow glowing in the dark',
    color: '#e678ff',
    accent: '#ffe494',
    position: [0.0, 1.7, -75],
  },
];

export const UNIVERSE_LINES = [
  { start: 0.08, end: 0.50, text: 'EVERY GREAT STORY BEGINS WITH A MOMENT...', sub: 'One year ends. A thousand dreams begin.' },
  { start: 0.52, end: 0.94, text: 'AND EVERY MOMENT BRINGS A NEW BEGINNING.', sub: 'Look closer into the infinite.' },
];

export const MEMORY_LINES = [
  { start: 0.02, end: 0.21, text: 'Some moments made us smile.' },
  { start: 0.22, end: 0.41, text: 'Some moments made us stronger.' },
  { start: 0.42, end: 0.61, text: 'Some moments changed our lives.' },
  { start: 0.62, end: 0.77, text: 'Every experience became a memory.' },
  { start: 0.79, end: 1.0, text: 'THANK YOU, 2026.', accent: true },
];

export const NEW_WORLD_LINES = [
  { start: 0.04, end: 0.20, text: 'THIS IS YOUR YEAR.' },
  { start: 0.21, end: 0.36, text: 'YOUR DREAMS MATTER.' },
  { start: 0.37, end: 0.52, text: 'YOUR JOURNEY STARTS NOW.' },
  { start: 0.54, end: 0.65, text: 'DREAM BIGGER.' },
  { start: 0.66, end: 0.77, text: 'WORK HARDER.' },
  { start: 0.78, end: 0.89, text: 'LOVE DEEPER.' },
  { start: 0.90, end: 1.0, text: 'LIVE EVERY MOMENT.' },
];
