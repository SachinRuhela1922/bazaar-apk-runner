import { kindSample } from './kinds.js';

// What a new gym starts with. The owner changes it in the app.
export function gymSample(kind = '') {
  return kindSample('gym', kind, usual());
}

function usual() {
  const plan = (title, price, days, about) => ({ title, price, days, about });
  const trainer = (name, speciality, experience, fee, rating) => ({ name, speciality, experience, fee, rating, email: '', about: 'Builds a safe base first, then pushes you further.', status: 'Available' });
  const cls = (title, time, days, spots, coach) => ({ title, time, days, spots, coach, about: 'All levels. Bring a towel and a water bottle.' });
  return {
    plan: [plan('Monthly', 1500, 30, 'Gym floor access'), plan('Quarterly', 3900, 90, 'Gym and group classes'), plan('Half-yearly', 6900, 180, 'Gym, classes and diet plan'), plan('Yearly', 11999, 365, 'Everything, with 4 training sessions')],
    trainer: [trainer('Vikram Singh', 'Strength', '8 years', 500, '4.9'), trainer('Neha Kapoor', 'Yoga', '6 years', 400, '4.9'), trainer('Rahul Verma', 'CrossFit', '5 years', 450, '4.7')],
    gymclass: [cls('Power Yoga', '07:00', 'Mon Wed Fri', 20, 'Neha'), cls('HIIT', '09:00', 'Tue Thu', 20, 'Vikram'), cls('Zumba', '18:00', 'Daily', 30, 'Priya'), cls('CrossFit', '19:00', 'Mon to Sat', 15, 'Rahul')],
  };
}
