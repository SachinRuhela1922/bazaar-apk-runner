// The list screens of the clinic app: what each shows, asks and does. Read by web/src/ClinicLeaves.jsx and,
// through template/lib/clinic_views.dart (node scripts/clinic-dart.mjs), by the phone app.
// Roles: admin (clinic owner), doctor, reception, user (patient). `icon` names a line icon drawn by the app.
const ALL = ['user', 'doctor', 'reception', 'admin'];
const DESK = ['reception', 'admin'];
const MED = ['doctor', 'admin'];
const STAFF = ['doctor', 'reception', 'admin'];
const ADMIN = ['admin'];
const f = (k, label, type = 'text', more = {}) => ({ k, label, type, ...more });
const remove = (api, roles = ADMIN) => ({ label: 'Delete', roles, del: api });
const edit = (api, fields, roles = ADMIN) => ({ label: 'Edit', roles, api, put: true, fill: true, ask: fields });
const pay = f('pay', 'Paid by', 'choice', { options: ['Cash', 'UPI at counter', 'Card at counter'] });

const doctorFields = [f('name', 'Doctor name'), f('speciality', 'Speciality'), f('email', 'Login email, in small letters'), f('experience', 'Experience'), f('fee', 'Fee', 'number'), f('rating', 'Rating'), f('timing', 'Timings'), f('about', 'About', 'long'), f('status', 'Status', 'choice', { options: ['Available', 'On leave'] })];
const testFields = [f('name', 'Test name'), f('price', 'Price', 'number'), f('about', 'When the report comes')];
const stockFields = [f('title', 'Medicine'), f('qty', 'In stock', 'number'), f('low', 'Warn me below', 'number')];
const infoFields = [f('title', 'Clinic name'), f('address', 'Address', 'long'), f('phone', 'Phone'), f('timing', 'Open timings'), f('url', 'Google Maps link')];

export const CLINIC_VIEWS = {
  appts: {
    title: 'Appointments', icon: 'cal', roles: ALL, api: 'appt_list', head: '{doctorname} · token {token}', sub: '{name} · {forwhom}\n{day} · {slot}\n{problem}', badge: 'status', empty: 'No appointments yet', chips: { field: 'status', values: ['Waiting', 'With doctor', 'Done', 'Cancelled'] },
    actions: [
      { label: 'Call in', roles: STAFF, api: 'appt_status', only: { status: 'Waiting' }, send: { id: '{id}', status: 'With doctor' } },
      { label: 'Write prescription', roles: MED, write: true, unless: { status: 'Cancelled' } },
      { label: 'Make bill', roles: DESK, api: 'bill_add', send: { appt: '{id}', title: 'Consultation', amount: '{fee}' }, ask: [f('discount', 'Discount', 'number')], unless: { status: 'Cancelled' } },
      { label: 'Cancel', roles: STAFF, api: 'appt_status', only: { status: 'Waiting' }, send: { id: '{id}', status: 'Cancelled' } },
      { label: 'Cancel', roles: ['user'], api: 'appt_cancel', only: { status: 'Waiting' }, send: { id: '{id}' } },
      { label: 'Rate visit', roles: ['user'], api: 'review_add', only: { status: 'Done' }, send: { appt: '{id}' }, ask: [f('stars', 'Stars', 'choice', { options: ['5', '4', '3', '2', '1'] }), f('text', 'Your words', 'long')] },
    ],
  },
  bills: {
    title: 'Bills', icon: 'bill', roles: ['user', 'reception', 'admin'], api: 'bill_list', head: '{title} · ₹{total}', sub: '{name}\n{day} · {pay}', badge: 'status', empty: 'No bills yet', chips: { field: 'status', values: ['Unpaid', 'Paid'] },
    form: { roles: DESK, api: 'bill_add', fields: [f('name', 'Patient name'), f('title', 'For'), f('amount', 'Amount', 'number'), f('discount', 'Discount', 'number')] },
    actions: [{ label: 'Mark paid', roles: DESK, api: 'bill_edit', put: true, send: { status: 'Paid' }, ask: [pay], unless: { status: 'Paid' } }],
  },
  labs: {
    title: 'Lab tests', icon: 'flask', roles: ALL, api: 'labtest_list', head: '{name} · ₹{price}', sub: '{about}', empty: 'No lab tests added',
    form: { roles: ADMIN, api: 'labtest_add', fields: testFields },
    actions: [{ label: 'Book test', roles: ['user'], api: 'lab_book', send: { test: '{name}' }, ask: [f('day', 'Date', 'date'), f('slot', 'Time')] }, edit('labtest_edit', testFields), remove('labtest_remove')],
  },
  laborders: {
    title: 'Lab reports', icon: 'file', roles: ['user', 'doctor', 'admin'], api: 'laborder_list', head: '{test}', sub: '{name}\n{day} · {slot}\n{result}', badge: 'status', empty: 'No lab tests booked',
    actions: [
      { label: 'Add report', roles: MED, api: 'laborder_edit', put: true, fill: true, send: { status: 'Report ready' }, ask: [f('result', 'Result, one value per line', 'long'), f('url', 'Link to the report file (optional)')] },
      { label: 'Open report', roles: ALL, open: 'url' },
    ],
  },
  patients: {
    title: 'Patients', icon: 'team', roles: STAFF, api: 'member_list', head: '{name}', sub: '{email} {phone}\n{blood} · {allergies}', badge: 'role', empty: 'Patients show here after they sign up', person: true,
  },
  doctors_admin: {
    title: 'Manage doctors', icon: 'steth', roles: ADMIN, api: 'doctor_list', head: '{name}', sub: '{speciality} · ₹{fee}\n{email}', badge: 'status', empty: 'Add your doctors',
    form: { roles: ADMIN, api: 'doctor_add', fields: doctorFields }, actions: [edit('doctor_edit', doctorFields), remove('doctor_remove')],
  },
  stock: {
    title: 'Pharmacy stock', icon: 'pill', roles: STAFF, api: 'stock_list', head: '{title}', sub: '{qty} in stock · warn below {low}', empty: 'No medicines added', low: true,
    form: { roles: DESK, api: 'stock_add', fields: stockFields }, actions: [edit('stock_edit', stockFields, DESK), remove('stock_remove', DESK)],
  },
  family: {
    title: 'Family', icon: 'team', roles: ['user'], api: 'family_list', head: '{name}', sub: '{relation} · {age} · {blood}', empty: 'Add your family to book for them',
    form: { roles: ['user'], api: 'family_add', fields: [f('name', 'Name'), f('relation', 'Relation'), f('age', 'Age'), f('blood', 'Blood group')] },
    actions: [{ label: 'Delete', roles: ['user'], del: 'family_remove', post: true }],
  },
  reviews: { title: 'Reviews', icon: 'star', roles: ALL, api: 'review_list', head: '{name} · {stars}★', sub: '{doctorname}\n{text}', empty: 'No reviews yet', actions: [remove('review_remove')] },
  clinic: {
    title: 'Our clinic', icon: 'phone', roles: ALL, api: 'info_list', head: '{title}', sub: '{address}\n{timing}\n{phone}', empty: 'The owner adds the address and timings here',
    form: { roles: ADMIN, api: 'info_add', fields: infoFields, single: true },
    actions: [{ label: 'Directions', roles: ALL, open: 'url' }, edit('info_edit', infoFields), remove('info_remove')],
  },
};

export const CLINIC_SCREENS = {
  doctors: { title: 'Doctors', icon: 'steth' }, queue: { title: 'Live queue', icon: 'clock' }, records: { title: 'Records', icon: 'file' },
  medicines: { title: 'Medicines', icon: 'pill' }, vitals: { title: 'Vitals', icon: 'heart' }, walkin: { title: 'Walk-in', icon: 'walk' }, reports: { title: 'Reports', icon: 'chart' },
};

/** The tiles on the home screen, per role. */
export const CLINIC_TILES = {
  user: ['doctors', 'queue', 'records', 'medicines', 'labs', 'vitals', 'bills', 'family', 'appts', 'laborders', 'reviews', 'clinic'],
  doctor: ['appts', 'queue', 'patients', 'records', 'laborders', 'walkin', 'reviews', 'clinic'],
  reception: ['walkin', 'queue', 'appts', 'bills', 'patients', 'stock', 'doctors', 'labs'],
  admin: ['appts', 'walkin', 'queue', 'reports', 'bills', 'doctors_admin', 'patients', 'records', 'labs', 'laborders', 'stock', 'reviews', 'clinic'],
};
