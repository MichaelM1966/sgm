/** Profilsymbole: 8 frei wählbare, weitere über den Saison-Pass (siehe content/cosmetics.json). */
export const AVATARS = [
  ['ball', '⚽'], ['blitz', '⚡'], ['stern', '⭐'], ['rakete', '🚀'],
  ['feuer', '🔥'], ['loewe', '🦁'], ['adler', '🦅'], ['wolf', '🐺'],
];
export const SEASON_AVATARS = [
  ['symbol-tiger', '🐯'], ['symbol-hai', '🦈'], ['symbol-drache', '🐉'], ['symbol-ninja', '🥷'], ['symbol-krone', '👑'],
  ['symbol-komet', '☄️'], ['symbol-diamant', '💎'], ['symbol-goat', '🐐'],
];
const ALL = [...AVATARS, ...SEASON_AVATARS];
export const avatarSymbol = (key) => (ALL.find(([k]) => k === key) || AVATARS[0])[1];
