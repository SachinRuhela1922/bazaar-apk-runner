// The fixed backend of the coaching / school app. Who may read or write what is decided here, on the server:
// students see their own records, a parent their child's, teachers and the owner everyone's.

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });

export const COACHING_ROLES = ['teacher', 'parent'];

const need = { required: true };
export const COACHING_TABLES = [
  { name: 'member', fields: [text('uid', need), text('name'), text('email'), text('role'), text('batch'), text('child')] },
  { name: 'batch', fields: [text('name', need), text('teacher'), text('timing'), text('room')] },
  { name: 'lesson', fields: [text('title', need), text('subject'), text('batch'), text('kind'), text('url'), text('at')] },
  { name: 'notice', fields: [text('title', need), long('message'), text('batch')] },
  { name: 'homework', fields: [text('title', need), text('subject'), text('batch'), text('due'), long('details')] },
  { name: 'submission', fields: [text('homework', need), text('title'), text('student', need), text('name'), long('text'), text('url'), text('marks'), long('feedback')] },
  { name: 'attendance', fields: [text('student', need), text('name'), text('day', need), text('status')] },
  { name: 'test', fields: [text('title', need), text('subject'), text('batch'), num('minutes', { min: 1, max: 300 }), num('negative', { min: 0, max: 4 })] },
  { name: 'question', fields: [text('test', need), long('text', need), text('a', need), text('b', need), text('c'), text('d')] },
  // Kept apart from the question so a student is never sent the right option.
  { name: 'answer_key', fields: [text('test', need), text('question', need), text('right', need)] },
  { name: 'result', fields: [text('test', need), text('title'), text('student', need), text('name'), num('score'), num('total'), num('right'), num('wrong')] },
  { name: 'fee', fields: [text('student', need), text('name'), text('title', need), num('amount', { required: true, min: 1 }), text('due'), text('status')] },
  { name: 'doubt', fields: [text('student', need), text('name'), text('subject'), long('question', need), long('answer'), text('status')] },
  { name: 'leave', fields: [text('student', need), text('name'), text('from', need), text('to'), long('reason'), text('status')] },
  { name: 'book', fields: [text('title', need), text('student'), text('name'), text('due'), text('status')] },
  { name: 'route', fields: [text('name', need), long('stops'), text('driver'), text('phone')] },
  { name: 'event', fields: [text('title', need), text('day'), text('kind')] },
  { name: 'enquiry', fields: [text('name', need), text('phone'), text('course'), text('status')] },
];

const api = (name, table, op, access, more = {}) => ({ name, table, op, access, ...more });
const flow = (name, inputs, steps, access = 'user') => ({ name, op: 'flow', access, inputs, steps });
const input = (name, required = false) => ({ name, type: 'text', required });
const where = (field, value) => ({ field, cmp: 'eq', value });
const find = (table, as, conds = [], more = {}) => ({ type: 'find', table, as, where: conds, limit: 200, ...more });
const one = (table, as, conds = [], more = {}) => find(table, as, conds, { first: true, ...more });
const pairs = (values) => Object.entries(values).map(([field, value]) => ({ field, value }));
const create = (table, values, as = '') => ({ type: 'create', table, values: pairs(values), as });
const update = (table, id, values) => ({ type: 'update', table, id, values: pairs(values) });
const set = (name, value) => ({ type: 'set', name, value });
const when = (cond, then, other) => ({ type: 'if', cond, then, ...(other ? { else: other } : {}) });
const each = (list, as, steps) => ({ type: 'each', list, as, steps });
const fail = (message) => ({ type: 'fail', message: `"${message}"` });
const done = (message, data = {}) => ({ type: 'return', message: `"${message}"`, data: Object.entries(data).map(([key, value]) => ({ key, value })) });

const staff = 'user.role == "admin" || user.role == "teacher"';
const asMe = [one('member', 'me', [], { mine: true }), when('!me', [fail('Open the home screen once, then try again')])];

/** Makes the caller's own card, and keeps its role the same as the login's. */
const me = flow('me', [], [
  one('member', 'me', [], { mine: true }),
  when('!me', [create('member', { uid: 'user.id', name: 'user.name', email: 'user.email', role: 'user.role' }, 'me')]),
  when('me.role != user.role', [update('member', 'me.id', { role: 'user.role' })]),
  done('ok', { me: 'me' }),
]);

/** A list of private rows: staff get all, a student their own, a parent their linked child's. */
const scoped = (name, table) => flow(name, [], [
  when(staff, [find(table, 'items'), done('', { items: 'items' })]),
  set('who', 'user.id'),
  when('user.role == "parent"', [
    one('member', 'me', [], { mine: true }),
    one('member', 'kid', [where('email', 'lower(trim(me.child))')]),
    set('who', '"none"'),
    when('me.child != "" && kid', [set('who', 'kid.uid')]),
  ]),
  find(table, 'items', [where('student', 'who')]),
  done('', { items: 'items' }),
]);

const submit = flow('sub_add', [input('homework', true), input('title'), input('text'), input('url')], [
  ...asMe,
  when('trim(input.text) == "" && trim(input.url) == ""', [fail('Write your answer or add a link')]),
  one('submission', 'old', [where('homework', 'input.homework'), where('student', 'user.id')]),
  when('old', [fail('You already submitted this')]),
  create('submission', { homework: 'input.homework', title: 'input.title', student: 'user.id', name: 'me.name', text: 'input.text', url: 'input.url' }),
  done('Submitted'),
]);
const doubtAdd = flow('doubt_add', [input('subject'), input('question', true)], [
  ...asMe,
  create('doubt', { student: 'user.id', name: 'me.name', subject: 'input.subject', question: 'trim(input.question)', status: '"Waiting"' }),
  done('Sent to your teacher'),
]);
const leaveAdd = flow('leave_add', [input('from', true), input('to'), input('reason')], [
  ...asMe,
  create('leave', { student: 'user.id', name: 'me.name', from: 'input.from', to: 'input.to', reason: 'input.reason', status: '"Waiting"' }),
  done('Request sent'),
]);
/** One mark per student per day: marking again changes it. */
const mark = flow('att_mark', [input('student', true), input('name'), input('day', true), input('status', true)], [
  when('input.status != "Present" && input.status != "Absent"', [fail('Choose present or absent')]),
  one('attendance', 'a', [where('student', 'input.student'), where('day', 'input.day')]),
  when('a', [update('attendance', 'a.id', { status: 'input.status' })], [create('attendance', { student: 'input.student', name: 'input.name', day: 'input.day', status: 'input.status' })]),
  done('Saved'),
], 'role:teacher');

const questionAdd = flow('question_add', [input('test', true), input('text', true), input('a', true), input('b', true), input('c'), input('d'), input('right', true)], [
  set('r', 'upper(trim(input.right))'),
  when('r != "A" && r != "B" && r != "C" && r != "D"', [fail('Choose the right option: A, B, C or D')]),
  create('question', { test: 'input.test', text: 'input.text', a: 'input.a', b: 'input.b', c: 'input.c', d: 'input.d' }, 'q'),
  create('answer_key', { test: 'input.test', question: 'q.id', right: 'r' }),
  done('Question added'),
], 'role:teacher');

/** answers is "|questionId:B|questionId:D|"; the marking happens here, never on the phone. */
const testSubmit = flow('test_submit', [input('test', true), input('answers')], [
  ...asMe,
  one('test', 't', [where('id', 'input.test')]),
  when('!t', [fail('This test was removed')]),
  one('result', 'old', [where('test', 't.id'), where('student', 'user.id')]),
  when('old', [fail('You already gave this test')]),
  find('answer_key', 'keys', [where('test', 't.id')]),
  when('len(keys) == 0', [fail('This test has no questions yet')]),
  set('right', '0'),
  set('wrong', '0'),
  each('keys', 'k', [
    when('contains(input.answers, "|" + k.question + ":" + k.right + "|")', [set('right', 'right + 1')], [
      when('contains(input.answers, "|" + k.question + ":")', [set('wrong', 'wrong + 1')]),
    ]),
  ]),
  set('score', 'right * 4 - wrong * number(t.negative)'),
  create('result', { test: 't.id', title: 't.title', student: 'user.id', name: 'me.name', score: 'score', total: 'len(keys) * 4', right: 'right', wrong: 'wrong' }),
  done('Test submitted', { score: 'score', total: 'len(keys) * 4' }),
]);

const list = (table, access = 'user', limit = 200) => api(`${table}_list`, table, 'list', access, { sort: { field: 'createdAt', dir: 'desc' }, limit });
const staffWrites = (table, by = 'role:teacher') => [api(`${table}_add`, table, 'create', by), api(`${table}_edit`, table, 'update', by), api(`${table}_remove`, table, 'delete', by)];

export const COACHING_APIS = [
  list('batch'), list('lesson'), list('notice'), list('homework'), list('test'), list('route'), list('event'),
  api('question_list', 'question', 'list', 'user', { sort: { field: 'createdAt', dir: 'asc' }, filters: [{ field: 'test', cmp: 'eq', fromApp: true }], limit: 100 }),
  list('member', 'role:teacher'), list('enquiry', 'role:admin'),
  ...staffWrites('lesson'), ...staffWrites('notice'), ...staffWrites('homework'), ...staffWrites('test'),
  ...staffWrites('batch', 'role:admin'), ...staffWrites('fee', 'role:admin'), ...staffWrites('book', 'role:admin'),
  ...staffWrites('route', 'role:admin'), ...staffWrites('event', 'role:admin'), ...staffWrites('enquiry', 'role:admin'),
  api('member_edit', 'member', 'update', 'role:admin'),
  api('sub_grade', 'submission', 'update', 'role:teacher'),
  api('doubt_answer', 'doubt', 'update', 'role:teacher'),
  api('leave_edit', 'leave', 'update', 'role:teacher'),
  me, submit, doubtAdd, leaveAdd, mark, questionAdd, testSubmit,
  scoped('sub_list', 'submission'), scoped('att_list', 'attendance'), scoped('result_list', 'result'),
  scoped('fee_list', 'fee'), scoped('doubt_list', 'doubt'), scoped('leave_list', 'leave'), scoped('book_list', 'book'),
];
