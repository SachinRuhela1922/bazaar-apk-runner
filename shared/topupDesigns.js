// The five looks of the game top-up shop. The phone gets them through scripts/topup-dart.mjs.
// Colours are CSS hex. `list` is how the packs are laid out, `hero` how the top of the home looks.
export const TOPUP_DESIGNS = [
  { id: 'oltin', label: 'Black and gold', dark: true, list: 'rows', hero: 'crown', bg: '#0A0805', card: '#17130B', line: '#4A3C1C', ink: '#FBF4E2', mut: '#A99C7C', accent: '#E9B949', accent2: '#A9761B', on: '#1C1302' },
  { id: 'neon', label: 'Neon violet', dark: true, list: 'grid2', hero: 'split', bg: '#0B0717', card: '#171029', line: '#332458', ink: '#F4F0FF', mut: '#9C92BE', accent: '#B56BFF', accent2: '#22D3EE', on: '#140726' },
  { id: 'muz', label: 'Ice blue', dark: true, list: 'swipe', hero: 'wave', bg: '#06121E', card: '#0E2032', line: '#1F3D59', ink: '#EEF8FF', mut: '#8FAAC2', accent: '#38BDF8', accent2: '#1D4ED8', on: '#04121F' },
  { id: 'olov', label: 'Red fire', dark: true, list: 'grid3', hero: 'banner', bg: '#140705', card: '#24100C', line: '#52241A', ink: '#FFF2EC', mut: '#C09A8D', accent: '#FF5A2C', accent2: '#FFB020', on: '#220800' },
  { id: 'marmar', label: 'White and gold', dark: false, list: 'ticket', hero: 'frame', bg: '#F8F5EE', card: '#FFFFFF', line: '#E8DEC4', ink: '#231D10', mut: '#786F5A', accent: '#A87C1F', accent2: '#D9B45B', on: '#FFFFFF' },
];

export const topupDesign = (id) => TOPUP_DESIGNS.find((d) => d.id === id) || TOPUP_DESIGNS[0];

/** The kinds of pack on sale: [id, tab title]. */
export const PACK_KINDS = [['olmos', 'Olmoslar'], ['haftalik', 'Haftalik'], ['oylik', 'Oylik'], ['booyah', 'Booyah Pass']];

export const ORDER_STATES = ['Yangi', 'Jarayonda', 'Bajarildi', 'Bekor qilindi'];
