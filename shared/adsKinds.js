// The colours and five designs of the Arabic classified ads app (adsApp.js). No imports: components.js reads this.
export const NAVY = '#10152F';
export const NAVY2 = '#1B2345';
export const PURPLE = '#7138D8';
export const LILAC = '#A78BFA';

const light = { dark: false, surface: '#F4F3FA', card: '#FFFFFF', ink: '#10152F', mut: '#5E6485', line: '#E6E3F4', soft: '#EFE9FD', tone: '#7138D8' };
const dark = { dark: true, surface: '#10152F', card: '#1B2345', ink: '#FFFFFF', mut: '#AEB4D6', line: '#2D3764', soft: '#2B2358', tone: '#A78BFA' };

// head: how the home page opens. list: how ads are drawn. cats: how the categories are drawn.
export const ADS_DESIGNS = [
  { id: 'royal', label: 'كحلي ملكي', ...light, head: 'gradient', list: 'grid', cats: 'icons' },
  { id: 'midnight', label: 'ليلي', ...dark, head: 'flat', list: 'rows', cats: 'chips' },
  { id: 'violet', label: 'بنفسجي', ...light, head: 'hero', list: 'big', cats: 'chips' },
  { id: 'pearl', label: 'لؤلؤي', ...light, surface: '#FFFFFF', head: 'plain', list: 'rows', cats: 'tiles' },
  { id: 'mosaic', label: 'مربعات', ...light, head: 'gradient', list: 'overlay', cats: 'tiles' },
];
export const adsDesign = (id) => ADS_DESIGNS.find((d) => d.id === id) || ADS_DESIGNS[0];
