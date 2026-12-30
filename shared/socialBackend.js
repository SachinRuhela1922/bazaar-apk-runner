import { kindLook } from './kinds.js';
// The fixed backend of the social and chat app. Screens may change; these tables and rules do not.
// Who wrote a post or a message is always worked out on the server, never taken from the app.
// Chat messages have no list API: they are only read through logic that checks you are in the chat.

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const count = (name) => ({ name, type: 'number', min: 0, locked: true });
const pic = (name) => ({ name, type: 'image' });
const link = (name, table) => ({ name, type: 'link', table, required: true });

export const SOCIAL_TABLES = [
  { name: 'profile', fields: [text('name', { required: true }), long('bio'), pic('photo'), count('followers'), count('following'), count('posts'), { name: 'banned', type: 'bool', locked: true }] },
  { name: 'post', fields: [link('author', 'profile'), long('text'), pic('image'), count('likes'), count('comments')] },
  { name: 'comment', fields: [link('post', 'post'), link('author', 'profile'), long('text', { required: true })] },
  { name: 'post_like', fields: [link('post', 'post')] },
  { name: 'saved', fields: [link('post', 'post')] },
  { name: 'follow', fields: [link('target', 'profile'), text('follower', { required: true })] },
  { name: 'block', fields: [link('target', 'profile'), text('blocker', { required: true })] },
  { name: 'chat', fields: [text('a', { required: true }), text('b', { required: true }), text('last'), text('last_by'), text('last_at')] },
  { name: 'message', fields: [link('chat', 'chat'), text('sender', { required: true }), long('text'), pic('image')] },
  { name: 'alert', fields: [text('target', { required: true }), link('actor', 'profile'), text('kind'), text('post_id')] },
  { name: 'report', fields: [text('post_id'), text('profile_id'), long('reason', { required: true }), text('by'), text('excerpt')] },
];

const api = (name, table, op, access, more = {}) => ({ name, table, op, access, ...more });
const flow = (name, inputs, steps, access = 'user') => ({ name, op: 'flow', access, inputs, steps });
const input = (name, required = false) => ({ name, type: 'text', required });

const where = (field, value, cmp = 'eq') => ({ field, cmp, value });
const find = (table, as, conds = [], more = {}) => ({ type: 'find', table, as, where: conds, ...more });
const one = (table, as, conds = [], more = {}) => find(table, as, conds, { first: true, ...more });
const set = (field, value) => ({ field, value });
const create = (table, values, as = '') => ({ type: 'create', table, values: Object.entries(values).map(([k, v]) => set(k, v)), as });
const update = (table, id, values) => ({ type: 'update', table, id, values: Object.entries(values).map(([k, v]) => set(k, v)) });
const remove = (table, id) => ({ type: 'delete', table, id });
const when = (cond, then, other) => ({ type: 'if', cond, then, ...(other ? { else: other } : {}) });
const each = (list, as, steps) => ({ type: 'each', list, as, steps });
const fail = (message) => ({ type: 'fail', message: `"${message}"` });
const done = (message, data = {}) => ({ type: 'return', message: `"${message}"`, data: Object.entries(data).map(([key, value]) => ({ key, value })) });

/** Every write starts here: "me" is the caller's own profile. */
const asMe = [
  one('profile', 'me', [], { mine: true }),
  when('!me', [fail('Open your profile once, then try again')]),
  when('me.banned', [fail('Your account is blocked by the admin')]),
];
/** Stops two people from reaching each other when either has blocked the other. */
const notBlocked = (other) => [
  one('block', 'b1', [where('blocker', 'me.id'), where('target', other)]),
  one('block', 'b2', [where('blocker', other), where('target', 'me.id')]),
  when('b1 || b2', [fail('You cannot do this with this person')]),
];
const thePost = [one('post', 'p', [where('id', 'input.post')]), when('!p', [fail('This post was removed')])];
const inChat = [
  one('chat', 'c', [where('id', 'input.chat')]),
  when('!c || (c.a != me.id && c.b != me.id)', [fail('Chat not found')]),
];

const me = flow('me', [], [
  one('profile', 'me', [], { mine: true }),
  when('!me', [
    { type: 'set', name: 'called', value: 'trim(user.name)' },
    when('called == ""', [{ type: 'set', name: 'called', value: '"Member " + random(1000, 9999)' }]),
    create('profile', { name: 'called' }, 'me'),
  ]),
  done('ok', { profile: 'me' }),
]);

const profileSave = flow('profile_save', [input('name', true), input('bio'), input('photo')], [
  ...asMe,
  when('len(trim(input.name)) < 2 || len(input.name) > 40', [fail('Write a name with 2 to 40 letters')]),
  when('len(input.bio) > 200', [fail('Keep the bio under 200 letters')]),
  update('profile', 'me.id', { name: 'trim(input.name)', bio: 'input.bio' }),
  when('input.photo != ""', [update('profile', 'me.id', { photo: 'input.photo' })]),
  done('Profile saved'),
]);

const postCreate = flow('post_create', [input('text'), input('image')], [
  ...asMe,
  when('trim(input.text) == "" && input.image == ""', [fail('Write something or add a photo')]),
  when('len(input.text) > 1000', [fail('Keep the post under 1000 letters')]),
  create('post', { author: 'me.id', text: 'trim(input.text)', image: 'input.image' }),
  update('profile', 'me.id', { posts: 'number(me.posts) + 1' }),
  done('Posted'),
]);

const dropPost = [
  find('comment', 'cs', [where('post', 'p.id')], { limit: 100 }), each('cs', 'x', [remove('comment', 'x.id')]),
  find('post_like', 'ls', [where('post', 'p.id')], { limit: 100 }), each('ls', 'x', [remove('post_like', 'x.id')]),
  find('saved', 'ss', [where('post', 'p.id')], { limit: 100 }), each('ss', 'x', [remove('saved', 'x.id')]),
  one('profile', 'writer', [where('id', 'p.author')]),
  when('writer', [update('profile', 'writer.id', { posts: 'max(0, number(writer.posts) - 1)' })]),
  remove('post', 'p.id'),
];
const postDelete = flow('post_delete', [input('post', true)], [...asMe, ...thePost, when('p.author != me.id', [fail('This is not your post')]), ...dropPost, done('Post deleted')]);
const adminRemovePost = flow('admin_remove_post', [input('post', true)], [...thePost, ...dropPost, done('Post removed')], 'role:admin');

const alert = (target, kind, postId) => when(`${target} != me.id`, [create('alert', { target, actor: 'me.id', kind: `"${kind}"`, post_id: postId })]);

const likeToggle = flow('like_toggle', [input('post', true)], [
  ...asMe, ...thePost, ...notBlocked('p.author'),
  one('post_like', 'old', [where('post', 'p.id')], { mine: true }),
  when('old', [remove('post_like', 'old.id'), update('post', 'p.id', { likes: 'max(0, number(p.likes) - 1)' })],
    [create('post_like', { post: 'p.id' }), update('post', 'p.id', { likes: 'number(p.likes) + 1' }), alert('p.author', 'like', 'p.id')]),
  done(''),
]);

const saveToggle = flow('save_toggle', [input('post', true)], [
  ...asMe, ...thePost,
  one('saved', 'old', [where('post', 'p.id')], { mine: true }),
  when('old', [remove('saved', 'old.id'), done('Removed from saved')]),
  create('saved', { post: 'p.id' }),
  done('Saved'),
]);

const commentAdd = flow('comment_add', [input('post', true), input('text', true)], [
  ...asMe, ...thePost, ...notBlocked('p.author'),
  when('trim(input.text) == "" || len(input.text) > 500', [fail('A comment has 1 to 500 letters')]),
  create('comment', { post: 'p.id', author: 'me.id', text: 'trim(input.text)' }),
  update('post', 'p.id', { comments: 'number(p.comments) + 1' }),
  alert('p.author', 'comment', 'p.id'),
  done(''),
]);

const theUser = [one('profile', 'u', [where('id', 'input.user')]), when('!u || u.id == me.id', [fail('Person not found')])];

const followToggle = flow('follow_toggle', [input('user', true)], [
  ...asMe, ...theUser, ...notBlocked('u.id'),
  one('follow', 'old', [where('target', 'u.id'), where('follower', 'me.id')]),
  when('old', [
    remove('follow', 'old.id'),
    update('profile', 'u.id', { followers: 'max(0, number(u.followers) - 1)' }),
    update('profile', 'me.id', { following: 'max(0, number(me.following) - 1)' }),
  ], [
    create('follow', { target: 'u.id', follower: 'me.id' }),
    update('profile', 'u.id', { followers: 'number(u.followers) + 1' }),
    update('profile', 'me.id', { following: 'number(me.following) + 1' }),
    alert('u.id', 'follow', '""'),
  ]),
  done(''),
]);

const blockToggle = flow('block_toggle', [input('user', true)], [
  ...asMe, ...theUser,
  one('block', 'old', [where('blocker', 'me.id'), where('target', 'u.id')]),
  when('old', [remove('block', 'old.id'), done('Unblocked')]),
  create('block', { target: 'u.id', blocker: 'me.id' }),
  done('Blocked. They cannot message you now.'),
]);

const reportIt = flow('report', [input('post'), input('user'), input('reason', true)], [
  ...asMe,
  when('input.post == "" && input.user == ""', [fail('Choose what to report')]),
  { type: 'set', name: 'bit', value: '""' },
  when('input.post != ""', [one('post', 'p', [where('id', 'input.post')]), when('p', [{ type: 'set', name: 'bit', value: 'p.text' }])]),
  create('report', { post_id: 'input.post', profile_id: 'input.user', reason: 'input.reason', by: 'me.name', excerpt: 'bit' }),
  done('Thank you. The admin will look at it.'),
]);

const chatOpen = flow('chat_open', [input('user', true)], [
  ...asMe, ...theUser, ...notBlocked('u.id'),
  one('chat', 'c', [where('a', 'me.id'), where('b', 'u.id')]),
  when('!c', [one('chat', 'c', [where('a', 'u.id'), where('b', 'me.id')])]),
  when('!c', [create('chat', { a: 'me.id', b: 'u.id', last_at: 'now()' }, 'c')]),
  done('', { chat: 'c' }),
]);

const chatList = flow('chat_list', [], [
  one('profile', 'me', [], { mine: true }),
  when('!me', [done('', { mine: '""', theirs: '""' })]),
  find('chat', 'x', [where('a', 'me.id')], { limit: 100 }),
  find('chat', 'y', [where('b', 'me.id')], { limit: 100 }),
  done('', { mine: 'x', theirs: 'y', me: 'me.id' }),
]);

const chatMessages = flow('chat_messages', [input('chat', true)], [
  ...asMe, ...inChat,
  find('message', 'list', [where('chat', 'c.id')], { limit: 100, sort: { field: 'createdAt', dir: 'desc' } }),
  done('', { messages: 'list', me: 'me.id', a: 'c.a', b: 'c.b' }),
]);

const chatSend = flow('chat_send', [input('chat', true), input('text'), input('image')], [
  ...asMe, ...inChat,
  { type: 'set', name: 'other', value: 'c.a' },
  when('c.a == me.id', [{ type: 'set', name: 'other', value: 'c.b' }]),
  ...notBlocked('other'),
  when('trim(input.text) == "" && input.image == ""', [fail('Write a message')]),
  when('len(input.text) > 1000', [fail('Keep the message under 1000 letters')]),
  create('message', { chat: 'c.id', sender: 'me.id', text: 'trim(input.text)', image: 'input.image' }),
  { type: 'set', name: 'shown', value: 'trim(input.text)' },
  when('shown == ""', [{ type: 'set', name: 'shown', value: '"Photo"' }]),
  update('chat', 'c.id', { last: 'shown', last_by: 'me.id', last_at: 'now()' }),
  done(''),
]);

const alerts = flow('alerts', [], [
  one('profile', 'me', [], { mine: true }),
  when('!me', [done('', { alerts: '""' })]),
  find('alert', 'list', [where('target', 'me.id')], { limit: 50, sort: { field: 'createdAt', dir: 'desc' } }),
  done('', { alerts: 'list' }),
]);

/** Removes what the person wrote before their login is deleted. */
const eraseMe = flow('erase_me', [], [
  one('profile', 'me', [], { mine: true }),
  when('!me', [done('Removed')]),
  find('post', 'mine', [where('author', 'me.id')], { limit: 50 }),
  each('mine', 'p', [remove('post', 'p.id')]),
  find('comment', 'cs', [where('author', 'me.id')], { limit: 100 }),
  each('cs', 'x', [remove('comment', 'x.id')]),
  update('profile', 'me.id', { name: '"Deleted member"', bio: '""', photo: '""', posts: '0' }),
  done('Removed'),
]);

const adminBan = flow('admin_ban', [input('user', true)], [
  one('profile', 'u', [where('id', 'input.user')]),
  when('!u', [fail('Person not found')]),
  when('u.banned', [update('profile', 'u.id', { banned: 'false' }), done('Allowed again')]),
  update('profile', 'u.id', { banned: 'true' }),
  done('This person can no longer post or chat'),
], 'role:admin');

export const SOCIAL_APIS = [
  api('posts', 'post', 'list', 'user', { sort: { field: 'createdAt', dir: 'desc' }, search: ['text'], limit: 100 }),
  api('profiles', 'profile', 'list', 'user', { sort: { field: 'followers', dir: 'desc' }, search: ['name'], limit: 200 }),
  api('comments', 'comment', 'list', 'user', { sort: { field: 'createdAt', dir: 'asc' }, filters: [{ field: 'post', cmp: 'eq', fromApp: true }], limit: 100 }),
  api('likes_mine', 'post_like', 'list', 'owner', { limit: 200 }),
  api('saved_mine', 'saved', 'list', 'owner', { limit: 200 }),
  api('follows', 'follow', 'list', 'user', { limit: 200 }),
  api('blocks_mine', 'block', 'list', 'owner', { limit: 100 }),
  api('report_all', 'report', 'list', 'role:admin', { limit: 100 }),
  api('report_dismiss', 'report', 'delete', 'role:admin'),
  me, profileSave, postCreate, postDelete, likeToggle, saveToggle, commentAdd, followToggle, blockToggle, reportIt,
  chatOpen, chatList, chatMessages, chatSend, alerts, eraseMe, adminBan, adminRemovePost,
];

// The first posts of one kind of community: [writer, words]. Their pictures are that kind's photos.
const OF_KIND = {
  college: [[1, 'Hack night on Friday in the lab block. Bring a laptop.'], [2, 'Cultural fest auditions are open this week.'], [3, 'Sharing my DBMS unit 3 notes. Ask if you want them.'], [1, 'Lost ID card near hostel 4. Please message me.']],
  fitness: [[1, '5 km at the park tomorrow, 6 AM. Who is in?'], [2, 'New personal best this morning. Slow and steady works.'], [3, 'Sunday ride, 40 km. Beginners welcome.'], [1, 'Day 30 of my streak. Keep going, everyone.']],
  creators: [[1, 'Finished a new watercolour series today.'], [2, 'Fourth batch of clay pots out of the kiln.'], [3, 'Trying linocut prints for the first time. Thoughts?'], [1, 'Looking for someone to photograph my work.']],
  society: [[0, 'Water supply will be off from 10 to 12 tomorrow.'], [1, 'Sofa for sale, B-204. Good condition.'], [2, 'Can anyone suggest a plumber?'], [3, 'Yoga in the park group, 7 AM daily.']],
};

/** A few posts so a new app does not open empty. */
export const socialSample = (kind = '') => {
  const usual = plainSample();
  if (!OF_KIND[kind]) return usual;
  const photos = kindLook('social', kind).photos;
  return {
    profiles: usual.profiles.map((p) => (p.name === 'Team' ? p : { ...p, bio: 'Member' })),
    posts: [usual.posts[0], ...OF_KIND[kind].map(([by, text], i) => ({ by, text, image: i < 3 ? photos[i] : '' })), usual.posts.at(-1)],
  };
};

const plainSample = () => {
  const art = (id, w = 700) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;
  const person = (name, bio, photo, posts) => ({ name, bio, photo: art(photo, 160), followers: 0, following: 0, posts });
  return {
    profiles: [
      person('Team', 'Official updates from this app', '1529156069898-49953e39b3ac', 2),
      person('Priya', 'Photos and small stories', '1501785888041-af3ef285b470', 2),
      person('Sana', 'Home food every day', '1504674900247-0877df9cc836', 1),
      person('Aman', 'Travel and trekking', '1507525428034-b723cf961d3e', 1),
    ],
    posts: [
      { by: 0, text: 'Welcome! Add your photo, follow people and say hello.', image: art('1529156069898-49953e39b3ac') },
      { by: 1, text: 'Morning walk. What did you see today?', image: art('1506905925346-21bda4d32df4') },
      { by: 2, text: 'Sunday lunch is ready. Who is coming?', image: art('1504674900247-0877df9cc836') },
      { by: 3, text: 'Found a quiet beach this weekend.', image: art('1507525428034-b723cf961d3e') },
      { by: 1, text: 'Flowers on the way home.', image: art('1490750967868-88aa4486c946') },
      { by: 0, text: 'Be kind. You can report or block anyone from their profile.', image: '' },
    ],
  };
};
