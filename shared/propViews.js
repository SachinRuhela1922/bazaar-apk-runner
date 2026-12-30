// The list screens of the property app. Read by web/src/PropLeaves.jsx and, through
// template/lib/prop_views.dart (node scripts/prop-dart.mjs), by the phone app.
// Roles: admin (owner of the business), agent, user (buyer or tenant).
const ALL = ['user', 'agent', 'admin'];
const STAFF = ['agent', 'admin'];
const ADMIN = ['admin'];
const f = (k, label, type = 'text', more = {}) => ({ k, label, type, ...more });
const remove = (api) => ({ label: 'Delete', roles: ADMIN, del: api });
const edit = (api, fields) => ({ label: 'Edit', roles: ADMIN, api, put: true, fill: true, ask: fields });
const crud = (table, fields) => ({ form: { roles: ADMIN, api: `${table}_add`, fields }, actions: [edit(`${table}_edit`, fields), remove(`${table}_remove`)] });
const move = (label, api, from, to, roles = STAFF) => ({ label, roles, api, send: { id: '{id}', status: to }, only: { status: from } });

const listingFields = [f('title', 'Title'), f('deal', 'For', 'choice', { options: ['Sale', 'Rent', 'Lease'] }), f('type', 'Type', 'choice', { options: ['Flat', 'Villa', 'House', 'PG', 'Room', 'Office', 'Shop', 'Warehouse', 'Plot'] }), f('price', 'Price or monthly rent', 'number'), f('deposit', 'Deposit', 'number'), f('area', 'Area, sq ft or gaj', 'number'), f('beds', 'Bedrooms', 'number'), f('locality', 'Locality'), f('code', 'Flat or plot number'), f('floor', 'Floor'), f('facing', 'Facing'), f('about', 'Description', 'long'), f('photo', 'Photo link'), f('photo2', 'Second photo link'), f('status', 'Status', 'choice', { options: ['Available', 'Sold'] })];
const updateFields = [f('title', 'Update'), f('day', 'Date', 'date'), f('text', 'Details', 'long'), f('photo', 'Photo link')];
const infoFields = [f('title', 'Business or project name'), f('about', 'About', 'long'), f('address', 'Address', 'long'), f('phone', 'Phone'), f('url', 'Google Maps link'), f('rera', 'RERA number, if registered'), f('photo', 'Cover photo link'), f('progress', 'Construction done, percent', 'number')];

export const PROP_VIEWS = {
  visits: {
    title: 'Site visits', icon: 'cal', roles: ALL, api: 'visit_list', head: '{title}', sub: '{day} · {slot}\n{name} · {phone}\n{note}', badge: 'status', empty: 'No visits yet', chips: { field: 'status', values: ['Requested', 'Confirmed', 'Done', 'Cancelled'] },
    actions: [move('Confirm', 'visit_status', 'Requested', 'Confirmed'), move('Visit done', 'visit_status', 'Confirmed', 'Done'), move('Cancel', 'visit_status', 'Requested', 'Cancelled', ALL), move('Cancel visit', 'visit_status', 'Confirmed', 'Cancelled', ALL)],
  },
  leads: {
    title: 'Leads', icon: 'chat', roles: STAFF, api: 'lead_list', head: '{name} · {title}', sub: '{phone}\n{message}\n{note}', badge: 'status', empty: 'Enquiries and visits show here', find: true, chips: { field: 'status', values: ['New', 'Visit set', 'Negotiating', 'Closed', 'Lost'] },
    form: { roles: STAFF, api: 'lead_add', fields: [f('name', 'Name'), f('phone', 'Phone'), f('title', 'Looking for'), f('message', 'Notes', 'long')] },
    actions: [{ label: 'Update', roles: STAFF, api: 'lead_save', send: { id: '{id}' }, fill: true, ask: [f('status', 'Stage', 'choice', { options: ['New', 'Visit set', 'Negotiating', 'Closed', 'Lost'] }), f('note', 'Your note', 'long')] }, remove('lead_remove')],
  },
  approvals: { title: 'Approvals', icon: 'check', roles: STAFF, api: 'waiting_list', head: '{title} · ₹{price}', sub: '{type} · {deal} · {locality}\n{area} sq ft\n{about}', empty: 'Nothing waiting for approval', actions: [move('Approve', 'post_status', 'Waiting', 'Available'), move('Reject', 'post_status', 'Waiting', 'Rejected')] },
  posts: { title: 'My properties', icon: 'file', roles: ALL, api: 'my_posts', head: '{title} · ₹{price}', sub: '{type} · {deal} · {locality}', badge: 'status', empty: 'Properties you post show here' },
  listings: { title: 'Manage listings', icon: 'home', roles: ADMIN, api: 'listing_list', head: '{title} · ₹{price}', sub: '{type} · {deal} · {locality}\n{area} sq ft', badge: 'status', empty: 'Add your first property', find: true, ...crud('listing', listingFields) },
  updates: { title: 'Updates', icon: 'bell', roles: ALL, api: 'update_list', head: '{title}', sub: '{day}\n{text}', empty: 'News and construction updates show here', ...crud('update', updateFields) },
  team: { title: 'People', icon: 'team', roles: ADMIN, api: 'member_list', head: '{name}', sub: '{email}\n{phone}', badge: 'role', empty: 'People show here after they sign up', person: true, find: true, userBadge: 'buyer' },
  about: {
    title: 'Contact us', icon: 'phone', roles: ALL, api: 'info_list', head: '{title}', sub: '{about}\n{address}\n{phone}\nRERA {rera}', empty: 'The owner adds the address and phone here',
    form: { roles: ADMIN, api: 'info_add', fields: infoFields, single: true },
    actions: [{ label: 'Directions', roles: ALL, open: 'url' }, edit('info_edit', infoFields), remove('info_remove')],
  },
};

export const PROP_SCREENS = {
  search: { title: 'Browse', icon: 'home' }, detail: { title: 'Property', icon: 'home' }, visit: { title: 'Book a visit', icon: 'cal' },
  post: { title: 'Post property', icon: 'file' }, saved: { title: 'Saved', icon: 'star' },
};

/** The quick links on the home screen, per role. */
export const PROP_TILES = {
  user: ['post', 'posts', 'updates', 'about'],
  agent: ['leads', 'visits', 'approvals', 'about'],
  admin: ['leads', 'visits', 'approvals', 'listings', 'updates', 'team', 'posts', 'about'],
};
