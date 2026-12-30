import { kindSample } from './kinds.js';

// What a new clinic starts with, so booking works on the first day. The owner changes it in the app.
export function clinicSample(kind = '') {
  return kindSample('clinic', kind, usual());
}

function usual() {
  const d = (name, speciality, experience, fee, rating) => ({ name, speciality, experience, fee, rating, email: '', timing: 'Mon to Sat, 10 AM to 8 PM', about: 'Listens patiently and explains in simple words.', status: 'Available' });
  return {
    doctors: [d('Dr. Ananya Rao', 'General physician', '12 years', 400, '4.9'), d('Dr. Vikram Sethi', 'Cardiologist', '18 years', 900, '4.8'), d('Dr. Meera Iyer', 'Paediatrician', '9 years', 500, '4.9'), d('Dr. Imran Qureshi', 'Orthopaedic', '15 years', 700, '4.7')],
    tests: [{ name: 'Complete blood count', price: 350, about: 'Report in 6 hours' }, { name: 'Sugar, fasting and PP', price: 180, about: 'Report same day' }, { name: 'Lipid profile', price: 600, about: 'Report next day' }, { name: 'Thyroid profile', price: 550, about: 'Report next day' }],
  };
}
