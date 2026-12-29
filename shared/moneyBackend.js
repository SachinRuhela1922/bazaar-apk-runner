// The fixed backend of the money manager app (income, spending, budgets, goals, bills and udhaar).
// Every row belongs to the person who wrote it; nobody else, the owner of the app included, can read it here.
// It only keeps records. It never holds or moves real money.

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });

export const MONEY_KINDS = ['Cash', 'Bank', 'Wallet', 'Card'];

export const MONEY_TABLES = [
  { name: 'account', fields: [text('name', { required: true }), { name: 'kind', type: 'choice', options: MONEY_KINDS }, num('opening')] },
  // kind: out (spent), in (income) or move (between two of your accounts).
  { name: 'txn', fields: [text('kind', { required: true }), num('amount', { required: true, min: 0 }), text('category'), text('account', { required: true }), text('to_account'), text('note'), text('day', { required: true })] },
  { name: 'budget', fields: [text('category', { required: true }), num('monthly', { required: true, min: 1 })] },
  { name: 'goal', fields: [text('name', { required: true }), num('target', { required: true, min: 1 }), num('saved', { min: 0 }), text('by_day')] },
  // paid_month is the month (2026-12) the bill was last paid in.
  { name: 'bill', fields: [text('name', { required: true }), num('amount', { required: true, min: 1 }), num('due_day', { required: true, min: 1, max: 28 }), text('category'), text('paid_month')] },
  // Udhaar. side: given (they owe you) or taken (you owe them).
  { name: 'debt', fields: [text('person', { required: true }), { name: 'phone', type: 'phone' }, text('side', { required: true }), num('amount', { required: true, min: 1 }), num('paid', { min: 0 }), text('note')] },
  { name: 'profile', fields: [text('name'), num('monthly_income', { min: 0 })] },
  { name: 'ticket', fields: [text('subject', { required: true }), long('message', { required: true }), long('reply'), text('status')] },
  { name: 'notice', fields: [text('title', { required: true }), long('message')] },
];

const api = (name, table, op, access, more = {}) => ({ name, table, op, access, ...more });
const own = (table, limit = 200) => [
  api(`${table}_mine`, table, 'list', 'owner', { limit }),
  api(`${table}_add`, table, 'create', 'user'),
  api(`${table}_edit`, table, 'update', 'owner'),
  api(`${table}_remove`, table, 'delete', 'owner'),
];

const where = (field, value) => ({ field, cmp: 'eq', value });
const one = (table, as, conds) => ({ type: 'find', table, as, where: conds, first: true, mine: true });
const set = (name, value) => ({ type: 'set', name, value });
const pairs = (values) => Object.entries(values).map(([field, value]) => ({ field, value }));
const create = (table, values) => ({ type: 'create', table, values: pairs(values) });
const update = (table, id, values) => ({ type: 'update', table, id, values: pairs(values) });
const failIf = (cond, message) => ({ type: 'if', cond, then: [{ type: 'fail', message: `"${message}"` }] });
const done = (message) => ({ type: 'return', message: `"${message}"`, data: [] });
const flow = (name, inputs, steps) => ({ name, op: 'flow', access: 'user', inputs, steps });
const input = (name, required = false, type = 'text') => ({ name, type, required });
/** The account named in the input must be one of the caller's own. */
const myAccount = (as, value) => [one('account', as, [where('id', value)]), failIf(`!${as}`, 'Choose your account')];

const addTxn = flow('txn_add', [input('kind', true), input('amount', true, 'number'), input('account', true), input('to_account'), input('category'), input('note'), input('day', true)], [
  failIf('input.kind != "out" && input.kind != "in" && input.kind != "move"', 'Choose spent, income or transfer'),
  failIf('input.amount <= 0 || input.amount > 100000000', 'Write an amount more than 0'),
  ...myAccount('from', 'input.account'),
  { type: 'if', cond: 'input.kind == "move"', then: [...myAccount('to', 'input.to_account'), failIf('input.to_account == input.account', 'Choose two different accounts')] },
  create('txn', { kind: 'input.kind', amount: 'input.amount', account: 'input.account', to_account: 'input.to_account', category: 'input.category', note: 'input.note', day: 'input.day' }),
  done('Saved'),
]);

const goalSave = flow('goal_put', [input('id', true), input('amount', true, 'number')], [
  one('goal', 'g', [where('id', 'input.id')]),
  failIf('!g', 'Goal not found'),
  set('next', 'number(g.saved) + input.amount'),
  failIf('input.amount == 0 || next < 0', 'You cannot take out more than you saved'),
  update('goal', 'g.id', { saved: 'next' }),
  done('Goal updated'),
]);

/** Paying a bill writes the spending and marks this month, together. */
const billPay = flow('bill_pay', [input('id', true), input('account', true), input('day', true), input('month', true)], [
  one('bill', 'b', [where('id', 'input.id')]),
  failIf('!b', 'Bill not found'),
  failIf('b.paid_month == input.month', 'This bill is already paid this month'),
  ...myAccount('from', 'input.account'),
  create('txn', { kind: '"out"', amount: 'b.amount', account: 'input.account', category: 'b.category', note: 'b.name', day: 'input.day' }),
  update('bill', 'b.id', { paid_month: 'input.month' }),
  done('Bill paid'),
]);

const debtPay = flow('debt_pay', [input('id', true), input('amount', true, 'number')], [
  one('debt', 'd', [where('id', 'input.id')]),
  failIf('!d', 'Not found'),
  set('next', 'number(d.paid) + input.amount'),
  failIf('input.amount <= 0 || next > number(d.amount)', 'That is more than what is left'),
  update('debt', 'd.id', { paid: 'next' }),
  done('Updated'),
]);

export const MONEY_APIS = [
  ...own('account', 50),
  api('txn_mine', 'txn', 'list', 'owner', { limit: 500, sort: { field: 'day', dir: 'desc' } }),
  api('txn_remove', 'txn', 'delete', 'owner'),
  addTxn,
  ...own('budget', 50),
  ...own('goal', 50),
  goalSave,
  ...own('bill', 100),
  billPay,
  ...own('debt', 200),
  debtPay,
  ...own('profile', 1),
  api('ticket_mine', 'ticket', 'list', 'owner', { limit: 50 }),
  api('ticket_add', 'ticket', 'create', 'user'),
  api('ticket_all', 'ticket', 'list', 'role:admin', { limit: 100 }),
  api('ticket_edit', 'ticket', 'update', 'role:admin'),
  api('notice_list', 'notice', 'list', 'public', { limit: 30 }),
  api('notice_add', 'notice', 'create', 'role:admin'),
];
