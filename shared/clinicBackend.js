// The fixed backend of the clinic / doctor appointment app. Fee, token and double booking are decided here.
// Medical rows (prescriptions, vitals, lab reports) reach only the patient, a doctor or the owner: never reception.

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const need = { required: true };

export const CLINIC_ROLES = ['doctor', 'reception'];

export const CLINIC_TABLES = [
  { name: 'member', fields: [text('uid', need), text('name'), text('email'), text('role'), text('phone'), text('blood'), text('dob'), text('allergies')] },
  { name: 'doctor', fields: [text('name', need), text('speciality'), text('email'), text('experience'), num('fee', { min: 0 }), text('rating'), text('timing'), long('about'), text('status')] },
  { name: 'appt', fields: [text('patient'), text('name'), text('phone'), text('forwhom'), text('doctor', need), text('doctorname'), text('day', need), text('slot'), long('problem'), num('fee'), text('token'), text('status'), text('ticket')] },
  // What everyone may see of an appointment: the time and the token, no name or problem.
  { name: 'ticket', fields: [text('day', need), text('slot'), text('doctor'), text('doctorname'), text('token'), text('status')] },
  { name: 'rx', fields: [text('appt'), text('patient'), text('name'), text('doctorname'), text('day'), text('diagnosis', need), long('medicines'), long('advice'), text('follow')] },
  { name: 'vital', fields: [text('patient', need), text('day'), text('bp'), num('sugar', { min: 0, max: 900 }), num('weight', { min: 0, max: 400 }), num('temp', { min: 0, max: 115 })] },
  { name: 'family', fields: [text('patient', need), text('name', need), text('relation'), text('age'), text('blood')] },
  { name: 'labtest', fields: [text('name', need), num('price', { min: 0 }), text('about')] },
  { name: 'laborder', fields: [text('patient', need), text('name'), text('test'), text('day'), text('slot'), text('status'), long('result'), text('url')] },
  { name: 'bill', fields: [text('patient'), text('name'), text('title', need), num('amount', { required: true, min: 0 }), num('discount', { min: 0 }), num('total'), text('status'), text('pay'), text('day')] },
  { name: 'stock', fields: [text('title', need), num('qty', { min: 0 }), num('low', { min: 0 })] },
  { name: 'review', fields: [text('appt', need), text('name'), text('doctorname'), num('stars', { min: 1, max: 5 }), long('text')] },
  { name: 'info', fields: [text('title', need), long('address'), text('phone'), text('timing'), text('url')] },
];

const api = (name, table, op, access, more = {}) => ({ name, table, op, access, ...more });
const flow = (name, inputs, steps, access = 'user') => ({ name, op: 'flow', access, inputs, steps });
const input = (name, required = false, type = 'text') => ({ name, type, required });
const where = (field, value, cmp = 'eq') => ({ field, cmp, value });
const find = (table, as, conds = [], more = {}) => ({ type: 'find', table, as, where: conds, limit: 200, ...more });
const one = (table, as, conds = [], more = {}) => find(table, as, conds, { first: true, ...more });
const pairs = (values) => Object.entries(values).map(([field, value]) => ({ field, value }));
const create = (table, values, as = '') => ({ type: 'create', table, values: pairs(values), as });
const update = (table, id, values) => ({ type: 'update', table, id, values: pairs(values) });
const set = (name, value) => ({ type: 'set', name, value });
const when = (cond, then, other) => ({ type: 'if', cond, then, ...(other ? { else: other } : {}) });
const fail = (message) => ({ type: 'fail', message: `"${message}"` });
const done = (message, data = {}) => ({ type: 'return', message: `"${message}"`, data: Object.entries(data).map(([key, value]) => ({ key, value })) });

const owner = 'user.role == "admin"';
const desk = 'user.role == "admin" || user.role == "reception"';
const medical = 'user.role == "admin" || user.role == "doctor"';
// An API takes one role at most, so "doctor or reception" is checked as the first step.
const staffOnly = when('user.role != "admin" && user.role != "doctor" && user.role != "reception"', [fail('Only clinic staff can do this')]);
const asMe = [one('member', 'me', [], { mine: true }), when('!me', [fail('Open the home screen once, then try again')])];

const me = flow('me', [], [
  one('member', 'me', [], { mine: true }),
  when('!me', [create('member', { uid: 'user.id', name: 'user.name', email: 'user.email', role: 'user.role' }, 'me')]),
  when('me.role != user.role', [update('member', 'me.id', { role: 'user.role' })]),
  done('ok', { me: 'me' }),
]);
const meSave = flow('me_save', [input('name', true), input('phone'), input('blood'), input('dob'), input('allergies')], [
  ...asMe,
  update('member', 'me.id', { name: 'trim(input.name)', phone: 'input.phone', blood: 'input.blood', dob: 'input.dob', allergies: 'input.allergies' }),
  done('Profile saved'),
]);

/** The token is the next number of that doctor's day; the fee comes from the doctor's own row. */
const bookSteps = (who) => [
  one('doctor', 'd', [where('id', 'input.doctor')]),
  when('!d', [fail('Choose a doctor')]),
  when('d.status == "On leave"', [fail('This doctor is on leave')]),
  when('input.slot != ""', [
    one('ticket', 'busy', [where('day', 'input.day'), where('slot', 'input.slot'), where('doctor', 'd.id'), where('status', '"Cancelled"', 'ne')]),
    when('busy', [fail('That time was just taken. Pick another one')]),
  ]),
  find('ticket', 'sameDay', [where('day', 'input.day'), where('doctor', 'd.id')]),
  set('token', 'text(len(sameDay) + 1)'),
  create('ticket', { day: 'input.day', slot: 'input.slot', doctor: 'd.id', doctorname: 'd.name', token: 'token', status: '"Waiting"' }, 't'),
  create('appt', { ...who, doctor: 'd.id', doctorname: 'd.name', day: 'input.day', slot: 'input.slot', problem: 'input.problem', fee: 'd.fee', token: 'token', status: '"Waiting"', ticket: 't.id' }),
  done('Appointment booked', { token: 'token', fee: 'd.fee' }),
];
const book = flow('book', [input('doctor', true), input('day', true), input('slot', true), input('problem'), input('forwhom')], [
  ...asMe,
  when('input.day < today()', [fail('Pick a date from today')]),
  ...bookSteps({ patient: 'user.id', name: 'me.name', phone: 'me.phone', forwhom: 'input.forwhom' }),
]);
const walkin = flow('walkin', [input('name', true), input('phone'), input('doctor', true), input('day', true), input('slot'), input('problem')], bookSteps({ name: 'trim(input.name)', phone: 'input.phone' }));
walkin.steps.unshift(staffOnly);

const statusSteps = [
  when('input.status != "Waiting" && input.status != "With doctor" && input.status != "Done" && input.status != "Cancelled"', [fail('Unknown status')]),
  one('appt', 'a', [where('id', 'input.id')]),
  when('!a', [fail('This appointment was removed')]),
  update('appt', 'a.id', { status: 'input.status' }),
  when('a.ticket != ""', [update('ticket', 'a.ticket', { status: 'input.status' })]),
  done('Saved'),
];
const status = flow('appt_status', [input('id', true), input('status', true)], [staffOnly, ...statusSteps]);
const cancel = flow('appt_cancel', [input('id', true)], [
  one('appt', 'a', [where('id', 'input.id')]),
  when('!a || a.patient != user.id', [fail('This is not your appointment')]),
  when('a.status != "Waiting"', [fail('This visit can no longer be cancelled')]),
  update('appt', 'a.id', { status: '"Cancelled"' }),
  when('a.ticket != ""', [update('ticket', 'a.ticket', { status: '"Cancelled"' })]),
  done('Appointment cancelled'),
]);

/** Owner and reception: all. Doctor: their own patients of the day. Patient: their own. */
const apptList = flow('appt_list', [], [
  when(desk, [find('appt', 'items'), done('', { items: 'items' })]),
  when('user.role == "doctor"', [
    one('doctor', 'd', [where('email', 'lower(user.email)')]),
    set('chair', '"none"'),
    when('d', [set('chair', 'd.id')]),
    find('appt', 'items', [where('doctor', 'chair')]),
    done('', { items: 'items' }),
  ]),
  find('appt', 'items', [where('patient', 'user.id')]),
  done('', { items: 'items' }),
]);

/** One prescription per appointment; writing it finishes the visit. */
const rxAdd = flow('rx_add', [input('appt', true), input('diagnosis', true), input('medicines', false, 'long'), input('advice', false, 'long'), input('follow')], [
  one('appt', 'a', [where('id', 'input.appt')]),
  when('!a', [fail('This appointment was removed')]),
  one('rx', 'old', [where('appt', 'a.id')]),
  when('old',
    [update('rx', 'old.id', { diagnosis: 'input.diagnosis', medicines: 'input.medicines', advice: 'input.advice', follow: 'input.follow' })],
    [create('rx', { appt: 'a.id', patient: 'a.patient', name: 'a.name', doctorname: 'a.doctorname', day: 'a.day', diagnosis: 'input.diagnosis', medicines: 'input.medicines', advice: 'input.advice', follow: 'input.follow' })]),
  update('appt', 'a.id', { status: '"Done"' }),
  when('a.ticket != ""', [update('ticket', 'a.ticket', { status: '"Done"' })]),
  done('Prescription saved'),
], 'role:doctor');

/** A patient's own rows; a doctor and the owner see everyone's. Reception gets only its own. */
const private_ = (name, table) => flow(name, [], [
  when(medical, [find(table, 'items'), done('', { items: 'items' })]),
  find(table, 'items', [where('patient', 'user.id')]),
  done('', { items: 'items' }),
]);
const vitalAdd = flow('vital_add', [input('bp'), input('sugar', false, 'number'), input('weight', false, 'number'), input('temp', false, 'number'), input('patient')], [
  set('who', 'user.id'),
  when(`input.patient != "" && (${medical})`, [set('who', 'input.patient')]),
  create('vital', { patient: 'who', day: 'today()', bp: 'input.bp', sugar: 'input.sugar', weight: 'input.weight', temp: 'input.temp' }),
  done('Reading saved'),
]);
const familyAdd = flow('family_add', [input('name', true), input('relation'), input('age'), input('blood')], [
  create('family', { patient: 'user.id', name: 'trim(input.name)', relation: 'input.relation', age: 'input.age', blood: 'input.blood' }),
  done('Member added'),
]);
const familyList = flow('family_list', [], [find('family', 'items', [where('patient', 'user.id')]), done('', { items: 'items' })]);
const familyRemove = flow('family_remove', [input('id', true)], [
  one('family', 'f', [where('id', 'input.id')]),
  when('!f || f.patient != user.id', [fail('This is not your family member')]),
  { type: 'delete', table: 'family', id: 'f.id' },
  done('Removed'),
]);
const labBook = flow('lab_book', [input('test', true), input('day', true), input('slot')], [
  ...asMe,
  when('input.day < today()', [fail('Pick a date from today')]),
  create('laborder', { patient: 'user.id', name: 'me.name', test: 'input.test', day: 'input.day', slot: 'input.slot', status: '"Booked"' }),
  done('Lab test booked'),
]);
/** The total is worked out here, and the patient is taken from the appointment. */
const billAdd = flow('bill_add', [input('appt'), input('name'), input('title', true), input('amount', true, 'number'), input('discount', false, 'number')], [
  set('who', '""'),
  set('person', 'trim(input.name)'),
  when('input.appt != ""', [
    one('appt', 'a', [where('id', 'input.appt')]),
    when('!a', [fail('This appointment was removed')]),
    set('who', 'a.patient'),
    set('person', 'a.name'),
  ]),
  create('bill', { patient: 'who', name: 'person', title: 'input.title', amount: 'input.amount', discount: 'input.discount', total: 'max(0, input.amount - number(input.discount))', status: '"Unpaid"', day: 'today()' }),
  done('Bill made'),
], 'role:reception');
const billList = flow('bill_list', [], [
  when(desk, [find('bill', 'items'), done('', { items: 'items' })]),
  find('bill', 'items', [where('patient', 'user.id')]),
  done('', { items: 'items' }),
]);
const reviewAdd = flow('review_add', [input('appt', true), input('stars', true, 'number'), input('text')], [
  ...asMe,
  one('appt', 'a', [where('id', 'input.appt')]),
  when('!a || a.patient != user.id', [fail('This is not your visit')]),
  when('a.status != "Done"', [fail('You can rate a visit after it is done')]),
  when('input.stars < 1 || input.stars > 5', [fail('Give 1 to 5 stars')]),
  one('review', 'old', [where('appt', 'a.id')]),
  when('old', [fail('You already rated this visit')]),
  create('review', { appt: 'a.id', name: 'me.name', doctorname: 'a.doctorname', stars: 'input.stars', text: 'input.text' }),
  done('Thank you for your review'),
]);

const staffList = (name, table) => flow(name, [], [staffOnly, find(table, 'items'), done('', { items: 'items' })]);

const list = (table, access = 'user') => api(`${table}_list`, table, 'list', access, { sort: { field: 'createdAt', dir: 'desc' }, limit: 200 });
const writes = (table, by = 'role:admin') => [api(`${table}_add`, table, 'create', by), api(`${table}_edit`, table, 'update', by), api(`${table}_remove`, table, 'delete', by)];

export const CLINIC_APIS = [
  list('doctor'), list('labtest'), list('review'), list('info'),
  api('ticket_list', 'ticket', 'list', 'user', { sort: { field: 'createdAt', dir: 'asc' }, filters: [{ field: 'day', cmp: 'eq', fromApp: true }], limit: 200 }),
  staffList('member_list', 'member'), staffList('stock_list', 'stock'),
  ...writes('doctor'), ...writes('labtest'), ...writes('info'), ...writes('stock', 'role:reception'),
  api('laborder_edit', 'laborder', 'update', 'role:doctor'),
  api('bill_edit', 'bill', 'update', 'role:reception'),
  api('review_remove', 'review', 'delete', 'role:admin'),
  me, meSave, book, walkin, status, cancel, apptList, rxAdd, private_('rx_list', 'rx'), private_('vital_list', 'vital'), private_('laborder_list', 'laborder'),
  vitalAdd, familyAdd, familyList, familyRemove, labBook, billAdd, billList, reviewAdd,
];
