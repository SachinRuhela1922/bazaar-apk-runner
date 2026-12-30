import { kindSample } from './kinds.js';

// The menu a new salon starts with, so booking works on the first day. The owner changes it in the app.
export function salonSample(kind = '') {
  return kindSample('salon', kind, usual());
}

function usual() {
  const s = (name, category, minutes, price, icon) => ({ name, category, minutes, price, icon, details: 'Consultation, the service by a trained expert and a finishing touch.' });
  return {
    services: [
      s('Signature haircut', 'Hair', 45, 499, '✂️'), s('Hair spa and massage', 'Hair', 60, 899, '💆'), s('Global hair colour', 'Colour', 120, 2499, '🎨'),
      s('Keratin smoothing', 'Colour', 150, 3999, '✨'), s('Gold facial', 'Skin', 60, 1299, '🧖'), s('Manicure and pedicure', 'Nails', 75, 999, '💅'),
      s('Party makeup', 'Makeup', 90, 2999, '💄'), s('Bridal package', 'Bridal', 300, 14999, '👰'), s('Full body massage', 'Spa', 60, 1799, '🌿'), s('Beard styling', 'Men', 20, 199, '🧔'),
    ],
    stylists: [
      { name: 'Riya Kapoor', title: 'Senior hair stylist', rating: '4.9', email: '', status: 'Available' },
      { name: 'Aman Verma', title: 'Colour specialist', rating: '4.8', email: '', status: 'Available' },
      { name: 'Neha Sharma', title: 'Skin and makeup', rating: '4.9', email: '', status: 'Available' },
    ],
    offers: [{ title: 'Welcome offer', code: 'GLOW10', percent: 10, till: '' }],
    plans: [
      { title: 'Silver', price: 2999, period: '6 months', details: '5 haircuts and 2 facials' },
      { title: 'Gold', price: 5999, period: '1 year', details: '12 haircuts, 6 spas and 10% off' },
    ],
    looks: [{ title: 'Butterfly cut', category: 'Hair', icon: '💇‍♀️' }, { title: 'Copper gloss', category: 'Hair', icon: '👩‍🦰' }, { title: 'Soft bridal', category: 'Makeup', icon: '👰' }, { title: 'Chrome nails', category: 'Nails', icon: '💅' }],
  };
}
