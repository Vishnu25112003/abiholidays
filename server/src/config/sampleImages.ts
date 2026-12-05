// SAMPLE photos used until the client uploads real ones from the admin panel.
// Files live in client/public/samples (credits and licences in CREDITS.md there).
const s = (name: string) => `/samples/${name}.jpg`;

export const sampleImages = {
  hero: s('hero'),
  about: s('about'),
  packages: {
    'caucasus-grand-tour': [s('ananuri'), s('hero'), s('kazbegi-church')],
    'dubai-delight': [s('dubai-marina'), s('dubai-skyline'), s('desert-safari')],
    'bali-island-escape': [s('bali-rice-terraces'), s('bali-ulun-danu'), s('nusa-penida')],
    'singapore-malaysia-combo': [
      s('singapore-marina-bay'),
      s('singapore-supertrees'),
      s('singapore-artscience'),
    ],
  } as Record<string, string[]>,
  tours: {
    'desert-safari': s('desert-safari'),
    'nusa-penida-day-trip': s('nusa-penida'),
    'kazbegi-mountain-tour': s('hero'),
  } as Record<string, string>,
  vehicles: {
    sedan: s('vehicle-sedan'),
    'innova-crysta': s('vehicle-innova'),
    'tempo-traveller': s('vehicle-tempo'),
  } as Record<string, string>,
};
