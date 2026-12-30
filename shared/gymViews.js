// The list screens of the gym app: what each shows, asks and does. Read by web/src/GymLeaves.jsx and,
// through template/lib/gym_views.dart (node scripts/gym-dart.mjs), by the phone app.
// Roles: admin (gym owner), trainer, user (member). `goto` opens a screen about that row.
const ALL = ['user', 'trainer', 'admin'];
const ADMIN = ['admin'];
const STAFF = ['trainer', 'admin'];
const USER = ['user'];
const f = (k, label, type = 'text', more = {}) => ({ k, label, type, ...more });
const remove = (api) => ({ label: 'Delete', roles: ADMIN, del: api });
const edit = (api, fields) => ({ label: 'Edit', roles: ADMIN, api, put: true, fill: true, ask: fields });
const crud = (table, fields, roles = ADMIN) => ({ form: { roles, api: `${table}_add`, fields }, actions: [edit(`${table}_edit`, fields), remove(`${table}_remove`)] });
const pay = f('pay', 'Paid by', 'choice', { options: ['Cash', 'UPI at counter', 'Card at counter'] });
const day = f('when', 'Which day', 'choice', { options: ['Today', 'Tomorrow', 'Day after'] });

const planFields = [f('title', 'Plan name'), f('price', 'Price', 'number'), f('days', 'Days it runs', 'number'), f('about', 'What it includes')];
const classFields = [f('title', 'Class name'), f('time', 'Time'), f('days', 'Which days'), f('spots', 'Spots', 'number'), f('coach', 'Coach'), f('about', 'About')];
const trainerFields = [f('name', 'Trainer name'), f('speciality', 'Speciality'), f('email', 'Login email, in small letters'), f('experience', 'Experience'), f('rating', 'Rating'), f('fee', 'Fee per session', 'number'), f('about', 'About'), f('status', 'Status', 'choice', { options: ['Available', 'Off'] })];
const productFields = [f('title', 'Item'), f('price', 'Price', 'number'), f('qty', 'In stock', 'number'), f('low', 'Warn me below', 'number')];
const leadFields = [f('name', 'Name'), f('phone', 'Phone'), f('interest', 'Wants'), f('status', 'Status', 'choice', { options: ['New', 'Follow up', 'Joined'] })];
const expenseFields = [f('title', 'Spent on'), f('amount', 'Amount', 'number'), f('day', 'Date', 'date')];
const noticeFields = [f('title', 'Title'), f('text', 'Message', 'long')];
const infoFields = [f('title', 'Gym name'), f('address', 'Address', 'long'), f('phone', 'Phone'), f('timing', 'Open timings'), f('url', 'Google Maps link')];

export const GYM_VIEWS = {
  plans: {
    title: 'Plans', icon: 'card', roles: ALL, api: 'plan_list', head: '{title} · ₹{price}', sub: '{days} days\n{about}', empty: 'The owner adds plans here',
    form: { roles: ADMIN, api: 'plan_add', fields: planFields },
    actions: [{ label: 'Choose plan', roles: USER, api: 'join', send: { plan: '{id}' } }, edit('plan_edit', planFields), remove('plan_remove')],
  },
  payments: {
    title: 'Payments', icon: 'bill', roles: ['user', 'admin'], api: 'payment_list', head: '{planname} · ₹{total}', sub: '{name}\n{day} · {pay}', badge: 'status', empty: 'No payments yet', chips: { field: 'status', values: ['Requested', 'Paid'] },
    actions: [{ label: 'Mark paid', roles: ADMIN, api: 'pay_mark', only: { status: 'Requested' }, send: { id: '{id}' }, ask: [pay] }],
  },
  members: {
    title: 'Members', icon: 'team', roles: STAFF, api: 'member_list', head: '{name}', sub: '{planname} · till {end}\n{phone} {email}\n{trainername}', badge: 'role', empty: 'Members show here after they sign up', person: true, find: true, userBadge: 'member',
    actions: [{ label: 'Open', roles: STAFF, goto: 'member' }],
  },
  classes: {
    title: 'Classes', icon: 'flame', roles: ALL, api: 'gymclass_list', head: '{time} · {title}', sub: '{coach} · {days}\n{spots} spots\n{about}', empty: 'No classes added',
    form: { roles: ADMIN, api: 'gymclass_add', fields: classFields },
    actions: [{ label: 'Book', roles: USER, api: 'class_book', send: { cls: '{id}' }, ask: [day] }, edit('gymclass_edit', classFields), remove('gymclass_remove')],
  },
  bookings: {
    title: 'Bookings', icon: 'cal', roles: ALL, api: 'booking_list', head: '{title}', sub: '{day} · {time}\n{name}', empty: 'No classes booked',
    actions: [{ label: 'Cancel booking', roles: USER, api: 'booking_cancel', send: { id: '{id}' } }],
  },
  trainers: {
    title: 'Trainers', icon: 'team', roles: ALL, api: 'trainer_list', head: '{name}', sub: '{speciality} · {experience}\n★ {rating} · ₹{fee} a session\n{about}', badge: 'status', empty: 'Add your trainers', person: true,
    form: { roles: ADMIN, api: 'trainer_add', fields: trainerFields },
    actions: [{ label: 'Book session', roles: USER, api: 'pt_book', send: { trainer: '{id}' }, ask: [day, f('time', 'Time', 'choice', { options: ['06:00', '07:00', '08:00', '09:00', '17:00', '18:00', '19:00', '20:00'] })] }, edit('trainer_edit', trainerFields), remove('trainer_remove')],
  },
  sessions: {
    title: 'Schedule', icon: 'clock', roles: ALL, api: 'session_list', head: '{time} · {name}', sub: '{day}\nwith {trainername}', badge: 'status', empty: 'No sessions booked',
    actions: [
      { label: 'Mark done', roles: STAFF, api: 'session_status', only: { status: 'Booked' }, send: { id: '{id}', status: 'Done' } },
      { label: 'Cancel', roles: ALL, api: 'session_status', only: { status: 'Booked' }, send: { id: '{id}', status: 'Cancelled' } },
    ],
  },
  store: { title: 'Store', icon: 'box', roles: ALL, api: 'product_list', head: '{title} · ₹{price}', sub: '{qty} in stock · buy at the desk', empty: 'No items yet', low: true, ...crud('product', productFields) },
  leads: { title: 'Enquiries', icon: 'phone', roles: ADMIN, api: 'lead_list', head: '{name}', sub: '{phone}\n{interest}', badge: 'status', empty: 'Note people who ask about joining', ...crud('lead', leadFields) },
  expenses: { title: 'Expenses', icon: 'bill', roles: ADMIN, api: 'expense_list', head: '{title} · ₹{amount}', sub: '{day}', empty: 'No expenses noted', ...crud('expense', expenseFields) },
  notices: { title: 'Notices', icon: 'bell', roles: ALL, api: 'notice_list', head: '{title}', sub: '{text}', empty: 'No notices', ...crud('notice', noticeFields) },
  reviews: {
    title: 'Feedback', icon: 'star', roles: ALL, api: 'review_list', head: '{name} · {stars}★', sub: '{text}', empty: 'No feedback yet',
    form: { roles: USER, api: 'review_add', fields: [f('stars', 'Stars', 'choice', { options: ['5', '4', '3', '2', '1'] }), f('text', 'Your words', 'long')] },
    actions: [remove('review_remove')],
  },
  about: {
    title: 'About gym', icon: 'phone', roles: ALL, api: 'info_list', head: '{title}', sub: '{address}\n{timing}\n{phone}', empty: 'The owner adds the address and timings here',
    form: { roles: ADMIN, api: 'info_add', fields: infoFields, single: true },
    actions: [{ label: 'Directions', roles: ALL, open: 'url' }, edit('info_edit', infoFields), remove('info_remove')],
  },
};

export const GYM_SCREENS = {
  pass: { title: 'Check in', icon: 'qr' }, workout: { title: 'Workout', icon: 'dumb' }, diet: { title: 'Diet', icon: 'food' }, progress: { title: 'Progress', icon: 'chart' },
  attendance: { title: 'Attendance', icon: 'cal' }, water: { title: 'Water', icon: 'drop' }, chat: { title: 'Chat', icon: 'chat' }, member: { title: 'Member', icon: 'user' },
  collect: { title: 'Collect fee', icon: 'card' }, dues: { title: 'Fees due', icon: 'bill' }, reports: { title: 'Reports', icon: 'chart' },
};

/** The tiles on the home screen, per role. */
export const GYM_TILES = {
  user: ['pass', 'diet', 'classes', 'progress', 'trainers', 'plans', 'water', 'store', 'attendance', 'chat', 'payments', 'about'],
  trainer: ['members', 'sessions', 'bookings', 'classes', 'attendance', 'notices', 'reviews', 'about'],
  admin: ['members', 'collect', 'dues', 'payments', 'plans', 'trainers', 'classes', 'store', 'leads', 'expenses', 'reports', 'notices'],
};
