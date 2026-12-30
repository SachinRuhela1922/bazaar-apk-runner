// The fixed backend of the property app: listings, site visits, enquiries, owner posts and saved homes.
// What a buyer may see and change is decided here. Phone numbers of buyers are for staff only.

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const need = { required: true };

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
const items = [done('', { items: 'items' })];
const listed = (table, conds = [], more = {}) => [find(table, 'items', conds, more), ...items];
const newest = { sort: { field: 'createdAt', dir: 'desc' } };

export const PROP_ROLES = ['agent'];

export const PROP_TABLES = [
  { name: 'member', fields: [text('uid', need), text('name'), text('email'), text('role'), text('phone')] },
  { name: 'listing', fields: [text('title', need), text('deal'), text('type'), num('price', { required: true, min: 0 }), num('deposit', { min: 0 }), num('area', { min: 0 }), num('beds', { min: 0, max: 20 }), text('locality'), text('code'), text('floor'), text('facing'), long('about'), text('photo'), text('photo2'), text('status'), text('poster')] },
  { name: 'visit', fields: [text('guest'), text('name'), text('phone'), text('listing', need), text('title'), text('day', need), text('slot', need), text('note'), text('status')] },
  { name: 'lead', fields: [text('guest'), text('name', need), text('phone'), text('listing'), text('title'), long('message'), long('note'), text('status')] },
  { name: 'saved', fields: [text('guest', need), text('listing', need)] },
  { name: 'update', fields: [text('title', need), text('day'), long('text'), text('photo')] },
  { name: 'info', fields: [text('title', need), long('about'), long('address'), text('phone'), text('url'), text('rera'), text('photo'), num('progress', { min: 0, max: 100 })] },
];

const isOwner = 'user.role == "admin"';
const staff = 'user.role == "admin" || user.role == "agent"';
const staffOnly = when('!(' + staff + ')', [fail('Only the office team can do this')]);
const asMe = [one('member', 'me', [], { mine: true }), when('!me', [fail('Open the home screen once, then try again')])];
const theListing = [one('listing', 'l', [where('id', 'input.listing')]), when('!l', [fail('This property was removed')])];
const openNow = when('l.status != "Available" && l.status != ""', [fail('This property is no longer available')]);
const phoneOk = when('len(trim(input.phone)) < 10', [fail('Write your 10 digit phone number')]);

const me = flow('me', [], [
  one('member', 'me', [], { mine: true }),
  when('!me', [create('member', { uid: 'user.id', name: 'user.name', email: 'user.email', role: 'user.role' }, 'me')]),
  when('me.role != user.role', [update('member', 'me.id', { role: 'user.role' })]),
  done('ok', { me: 'me' }),
]);
const meSave = flow('me_save', [input('name', true), input('phone')], [...asMe, update('member', 'me.id', { name: 'trim(input.name)', phone: 'input.phone' }), done('Profile saved')]);
const memberList = flow('member_list', [], [when('!(' + isOwner + ')', [fail('Only the owner can see this')]), ...listed('member')]);

// Buyers see what is on sale or sold; a post still waiting for approval is for the office and its owner.
const listingList = flow('listing_list', [], [
  when(staff, listed('listing', [], newest)),
  ...listed('listing', [where('status', '"Waiting"', 'ne'), where('status', '"Rejected"', 'ne')], newest),
]);
const myPosts = flow('my_posts', [], listed('listing', [where('poster', 'user.id')], newest));
const waiting = flow('waiting_list', [], [staffOnly, ...listed('listing', [where('status', '"Waiting"')], newest)]);

const post = flow('post', [input('title', true), input('deal', true), input('type', true), input('price', true, 'number'), input('area', false, 'number'), input('locality', true), input('about'), input('photo'), input('phone', true)], [
  ...asMe,
  find('listing', 'pending', [where('poster', 'user.id'), where('status', '"Waiting"')]),
  when('len(pending) >= 5', [fail('You already have 5 posts waiting for approval')]),
  when('len(trim(input.title)) < 5', [fail('Write a title, like 2 BHK near City Centre')]),
  when('input.price <= 0', [fail('Write the price')]),
  phoneOk,
  create('listing', { poster: 'user.id', title: 'trim(input.title)', deal: 'input.deal', type: 'input.type', price: 'input.price', area: 'input.area', locality: 'input.locality', about: 'input.about', photo: 'input.photo', status: '"Waiting"' }, 'l'),
  create('lead', { guest: 'user.id', name: 'me.name', phone: 'trim(input.phone)', listing: 'l.id', title: 'l.title', message: '"Wants to list this property"', status: '"New"' }),
  done('Sent. It shows in the app once the office approves it'),
]);
const postStatus = flow('post_status', [input('id', true), input('status', true)], [
  staffOnly,
  one('listing', 'l', [where('id', 'input.id')]),
  when('!l || l.status != "Waiting"', [fail('This post was already handled')]),
  when('input.status != "Available" && input.status != "Rejected"', [fail('Unknown status')]),
  update('listing', 'l.id', { status: 'input.status' }),
  done('Saved'),
]);
const listingStatus = flow('listing_status', [input('id', true), input('status', true)], [
  staffOnly,
  one('listing', 'l', [where('id', 'input.id')]),
  when('!l', [fail('This property was removed')]),
  when('input.status != "Available" && input.status != "Sold"', [fail('Unknown status')]),
  update('listing', 'l.id', { status: 'input.status' }),
  done('Saved'),
]);

const visitBook = flow('visit_book', [input('listing', true), input('day', true), input('slot', true), input('phone', true), input('note')], [
  ...asMe,
  ...theListing,
  openNow,
  when('len(input.day) != 10 || input.day < indiaToday()', [fail('Choose a day from today')]),
  phoneOk,
  find('visit', 'mine', [where('guest', 'user.id'), where('listing', 'l.id'), where('status', '"Cancelled"', 'ne'), where('status', '"Done"', 'ne')]),
  when('len(mine) > 0', [fail('You already have a visit for this property')]),
  find('visit', 'waitingNow', [where('guest', 'user.id'), where('status', '"Requested"')]),
  when('len(waitingNow) >= 5', [fail('You already have 5 visits waiting. Please call the office')]),
  find('visit', 'taken', [where('listing', 'l.id'), where('day', 'input.day'), where('slot', 'input.slot'), where('status', '"Cancelled"', 'ne')]),
  when('len(taken) > 0', [fail('This time is taken. Choose another')]),
  update('member', 'me.id', { phone: 'trim(input.phone)' }),
  create('visit', { guest: 'user.id', name: 'me.name', phone: 'trim(input.phone)', listing: 'l.id', title: 'l.title', day: 'input.day', slot: 'input.slot', note: 'input.note', status: '"Requested"' }),
  create('lead', { guest: 'user.id', name: 'me.name', phone: 'trim(input.phone)', listing: 'l.id', title: 'l.title', message: '"Asked for a site visit"', status: '"Visit set"' }),
  done('Visit requested. The office will confirm it'),
]);
const visitList = flow('visit_list', [], [when(staff, listed('visit', [], newest)), ...listed('visit', [where('guest', 'user.id')], newest)]);
const visitStatus = flow('visit_status', [input('id', true), input('status', true)], [
  one('visit', 'v', [where('id', 'input.id')]),
  when('!v || v.status == "Done" || v.status == "Cancelled"', [fail('This visit is already closed')]),
  when('input.status != "Confirmed" && input.status != "Done" && input.status != "Cancelled"', [fail('Unknown status')]),
  when('!(' + staff + ') && (v.guest != user.id || input.status != "Cancelled")', [fail('You can only cancel your own visit')]),
  update('visit', 'v.id', { status: 'input.status' }),
  done('Saved'),
]);

const enquire = flow('enquire', [input('listing', true), input('phone', true), input('message')], [
  ...asMe,
  ...theListing,
  phoneOk,
  find('lead', 'open', [where('guest', 'user.id'), where('listing', 'l.id'), where('status', '"New"')]),
  when('len(open) > 0', [fail('Your enquiry is already with the office')]),
  find('lead', 'fresh', [where('guest', 'user.id'), where('status', '"New"')]),
  when('len(fresh) >= 10', [fail('Please wait for the office to call you')]),
  update('member', 'me.id', { phone: 'trim(input.phone)' }),
  create('lead', { guest: 'user.id', name: 'me.name', phone: 'trim(input.phone)', listing: 'l.id', title: 'l.title', message: 'input.message', status: '"New"' }),
  done('Enquiry sent. The office will call you'),
]);
const leadList = flow('lead_list', [], [staffOnly, ...listed('lead', [], newest)]);
const leadAdd = flow('lead_add', [input('name', true), input('phone'), input('title'), input('message')], [
  staffOnly,
  create('lead', { guest: '""', name: 'trim(input.name)', phone: 'input.phone', title: 'input.title', message: 'input.message', status: '"New"' }),
  done('Lead added'),
]);
const leadSave = flow('lead_save', [input('id', true), input('status', true), input('note')], [
  staffOnly,
  one('lead', 'x', [where('id', 'input.id')]),
  when('!x', [fail('This lead was removed')]),
  update('lead', 'x.id', { status: 'input.status', note: 'input.note' }),
  done('Saved'),
]);

const saveToggle = flow('save_toggle', [input('listing', true)], [
  ...theListing,
  one('saved', 'old', [where('guest', 'user.id'), where('listing', 'l.id')]),
  when('old', [{ type: 'delete', table: 'saved', id: 'old.id' }, done('Removed from saved')]),
  create('saved', { guest: 'user.id', listing: 'l.id' }),
  done('Saved'),
]);
const savedList = flow('saved_list', [], listed('saved', [where('guest', 'user.id')]));

const list = (table) => api(`${table}_list`, table, 'list', 'user', { sort: { field: 'createdAt', dir: 'desc' }, limit: 200 });
const writes = (table) => [api(`${table}_add`, table, 'create', 'role:admin'), api(`${table}_edit`, table, 'update', 'role:admin'), api(`${table}_remove`, table, 'delete', 'role:admin')];

export const PROP_APIS = [
  list('update'), list('info'),
  ...['listing', 'update', 'info'].flatMap(writes),
  api('lead_remove', 'lead', 'delete', 'role:admin'),
  me, meSave, memberList, listingList, myPosts, waiting, post, postStatus, listingStatus, visitBook, visitList, visitStatus, enquire, leadList, leadAdd, leadSave, saveToggle, savedList,
];
