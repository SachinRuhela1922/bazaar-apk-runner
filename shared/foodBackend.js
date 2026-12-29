// The fixed backend of the food delivery app (Cash on Delivery only). Every food design uses exactly this;
// designs may change screens and looks, never these tables or rules.
// Money is always worked out on the server from the dish rows: the app only says which dish and how many.

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const bool = (name) => ({ name, type: 'bool' });
const pic = (name) => ({ name, type: 'image' });
const link = (name, table) => ({ name, type: 'link', table, required: true });

export const FOOD_STATUSES = ['Placed', 'Accepted', 'Preparing', 'Ready', 'On the way', 'Delivered', 'Cancelled'];
export const FOOD_FEES = { delivery: 30, freeFrom: 499, platform: 5, tax: 5 };
/** Roles this app needs besides the usual ones. A rider delivers orders. */
export const FOOD_ROLES = ['rider'];

export const FOOD_TABLES = [
  {
    name: 'restaurant',
    fields: [
      text('name', { required: true }), pic('image'), text('cuisines'), text('address'), text('offer'),
      num('time_min', { min: 5, max: 180 }), num('cost_for_two', { min: 0 }), num('min_order', { min: 0 }), num('delivery_fee', { min: 0 }),
      bool('veg_only'), bool('closed'), bool('featured'),
      // Worked out from reviews by the add_review logic.
      num('rating', { min: 0, max: 5, locked: true }), num('rating_count', { min: 0, locked: true }),
    ],
  },
  { name: 'dishcat', fields: [text('name', { required: true }), pic('image')] },
  {
    name: 'dish',
    fields: [
      text('name', { required: true }), num('price', { required: true, min: 0 }), num('mrp', { min: 0 }), pic('image'),
      link('restaurant', 'restaurant'), link('category', 'dishcat'), text('section'), long('description'),
      bool('veg'), bool('bestseller'), bool('sold_out'),
      // A bigger portion and two paid extras, all optional.
      num('large_price', { min: 0 }), text('extra1'), num('extra1_price', { min: 0 }), text('extra2'), num('extra2_price', { min: 0 }),
      num('sold', { min: 0, locked: true }),
    ],
  },
  { name: 'banner', fields: [text('title', { required: true }), pic('image')] },
  { name: 'cart', fields: [link('dish', 'dish'), text('restaurant'), num('qty', { required: true, min: 1, max: 20 }), bool('large'), bool('extra1'), bool('extra2'), text('note')] },
  { name: 'favorite', fields: [link('restaurant', 'restaurant')] },
  {
    name: 'address',
    fields: [
      text('name', { required: true }), { name: 'phone', type: 'phone', required: true }, long('street', { required: true }), text('landmark'),
      text('city', { required: true }), text('pincode', { required: true, pattern: '^[1-9][0-9]{5}$', patternMessage: 'Write a 6 digit pincode' }),
    ],
  },
  {
    name: 'orders',
    fields: [
      { name: 'status', type: 'choice', options: FOOD_STATUSES }, num('items_total'), num('delivery'), num('platform'), num('tax'), num('tip'), num('discount'), num('total'),
      text('coupon'), text('payment'), long('items'), long('deliver_to'), text('phone'), text('note'),
      text('restaurant_id'), text('restaurant_name'), pic('image'),
      text('rider_id'), text('rider_name'), text('rider_phone'), text('reason'), bool('reviewed'),
    ],
  },
  // The delivery code of an order. Only the customer can read it; the rider has to be told it.
  { name: 'handover', fields: [text('order_ref', { required: true }), text('code', { required: true })] },
  { name: 'order_item', fields: [link('order_ref', 'orders'), text('dish_id'), text('name'), num('price'), num('qty'), text('choice'), bool('veg'), pic('image')] },
  { name: 'review', fields: [link('restaurant', 'restaurant'), num('stars', { required: true, min: 1, max: 5 }), long('comment'), text('author')] },
  {
    name: 'coupon',
    fields: [
      text('code', { required: true, unique: true, pattern: '^[A-Z0-9]{3,20}$', patternMessage: 'Use 3 to 20 capital letters and numbers' }), num('percent', { required: true, min: 1, max: 90 }), num('max_off', { min: 0 }),
      num('min_total', { min: 0 }), bool('active'),
    ],
  },
  { name: 'ticket', fields: [text('subject', { required: true }), long('message', { required: true }), long('reply'), text('status')] },
  { name: 'notice', fields: [text('title', { required: true }), long('message')] },
  { name: 'setting', fields: [{ name: 'phone', type: 'phone' }, { name: 'whatsapp', type: 'phone' }, text('email'), long('address')] },
  // Where you deliver: the first digits of a pincode (or all six). No rows means everywhere.
  { name: 'area', fields: [text('prefix', { required: true, pattern: '^[0-9]{1,6}$', patternMessage: 'Write the first digits of the pincode' })] },
  { name: 'profile', fields: [text('name'), { name: 'phone', type: 'phone' }] },
];

const api = (name, table, op, access, more = {}) => ({ name, table, op, access, ...more });
const byAdmin = (table, short = table) => [
  api(`${short}_add`, table, 'create', 'role:admin'),
  api(`${short}_edit`, table, 'update', 'role:admin'),
  api(`${short}_remove`, table, 'delete', 'role:admin'),
];
const own = (table) => [
  api(`${table}_mine`, table, 'list', 'owner', { limit: 100 }),
  api(`${table}_add`, table, 'create', 'user'),
  api(`${table}_edit`, table, 'update', 'owner'),
  api(`${table}_remove`, table, 'delete', 'owner'),
];

const where = (field, value, cmp = 'eq') => ({ field, cmp, value });
const find = (table, as, conds = [], more = {}) => ({ type: 'find', table, as, where: conds, ...more });
const one = (table, as, conds = [], more = {}) => find(table, as, conds, { first: true, ...more });
const set = (name, value) => ({ type: 'set', name, value });
const pairs = (values) => Object.entries(values).map(([field, value]) => ({ field, value }));
const create = (table, values, as = '') => ({ type: 'create', table, values: pairs(values), as });
const update = (table, id, values) => ({ type: 'update', table, id, values: pairs(values) });
const remove = (table, id) => ({ type: 'delete', table, id });
const when = (cond, then, other) => ({ type: 'if', cond, then, ...(other ? { else: other } : {}) });
const each = (list, as, steps) => ({ type: 'each', list, as, steps });
const fail = (message) => ({ type: 'fail', message: `"${message}"` });
const failIf = (cond, message) => when(cond, [fail(message)]);
const done = (message, data = {}) => ({ type: 'return', message: `"${message}"`, data: Object.entries(data).map(([key, value]) => ({ key, value })) });
const flow = (name, inputs, steps, access = 'user') => ({ name, op: 'flow', access, inputs, steps });
const input = (name, required = false, type = 'text') => ({ name, type, required });

/**
 * Puts a dish in the cart. A cart holds one restaurant only: with dishes of another one in it, the answer is
 * "conflict" and the app asks before it sends replace = yes.
 */
const cartPut = flow('cart_put', [input('dish', true), input('qty', true, 'number'), input('large'), input('extra1'), input('extra2'), input('note'), input('replace')], [
  one('dish', 'd', [where('id', 'input.dish')]),
  failIf('!d || d.sold_out', 'This dish is not available now'),
  one('restaurant', 'r', [where('id', 'd.restaurant')]),
  failIf('!r || r.closed', 'This restaurant is closed now'),
  failIf('input.qty < 1 || input.qty > 20 || input.qty != floor(input.qty)', 'Choose 1 to 20'),
  find('cart', 'lines', [], { mine: true, limit: 50 }),
  set('other', '0'),
  each('lines', 'l', [when('l.restaurant != d.restaurant', [set('other', '1')])]),
  when('other == 1 && input.replace != "yes"', [done('Your cart has dishes from another restaurant', { conflict: '1' })]),
  set('big', 'input.large == "yes" && number(d.large_price) > 0'),
  set('a', 'input.extra1 == "yes" && d.extra1 != ""'),
  set('b', 'input.extra2 == "yes" && d.extra2 != ""'),
  set('same', '""'),
  each('lines', 'l', [
    when('l.restaurant != d.restaurant', [remove('cart', 'l.id')], [
      when('l.dish == d.id && !l.large == !big && !l.extra1 == !a && !l.extra2 == !b', [set('same', 'l.id'), set('had', 'l.qty')]),
    ]),
  ]),
  when('same != ""', [update('cart', 'same', { qty: 'min(20, had + input.qty)' })], [
    create('cart', { dish: 'd.id', restaurant: 'd.restaurant', qty: 'input.qty', large: 'big', extra1: 'a', extra2: 'b', note: 'input.note' }),
  ]),
  done('Added to cart'),
]);

/** Reads input.coupon and sets "off" from the sum of the cart. */
const couponSteps = [
  set('off', '0'),
  set('used', '""'),
  when('input.coupon != ""', [
    one('coupon', 'deal', [where('code', 'upper(input.coupon)')]),
    failIf('!deal || !deal.active', 'This coupon is not valid'),
    when('sum < number(deal.min_total)', [{ type: 'fail', message: '"This coupon needs an order of ₹" + deal.min_total' }]),
    set('off', 'floor(sum * deal.percent / 100)'),
    when('number(deal.max_off) > 0 && off > deal.max_off', [set('off', 'number(deal.max_off)')]),
    set('used', 'deal.code'),
  ]),
];

/** The price of one plate of a cart line, from the dish row. */
const unitSteps = [
  set('unit', 'number(item.price)'),
  set('choice', '""'),
  when('line.large && number(item.large_price) > 0', [set('unit', 'number(item.large_price)'), set('choice', '"Large "')]),
  when('line.extra1 && item.extra1 != ""', [set('unit', 'unit + number(item.extra1_price)'), set('choice', 'choice + "+ " + item.extra1 + " "')]),
  when('line.extra2 && item.extra2 != ""', [set('unit', 'unit + number(item.extra2_price)'), set('choice', 'choice + "+ " + item.extra2')]),
];

const checkCoupon = flow('check_coupon', [input('coupon', true)], [
  find('cart', 'lines', [], { mine: true, limit: 50 }),
  set('sum', '0'),
  each('lines', 'line', [
    one('dish', 'item', [where('id', 'line.dish')]),
    when('item', [...unitSteps, set('sum', 'sum + unit * line.qty')]),
  ]),
  ...couponSteps,
  done('Coupon applied', { discount: 'off', code: 'used' }),
]);

/** Cart to order, all or nothing. */
const placeOrder = flow('place_order', [input('address', true), input('coupon'), input('tip', false, 'number'), input('note')], [
  one('address', 'to', [where('id', 'input.address')], { mine: true }),
  failIf('!to', 'Choose a delivery address'),
  find('cart', 'lines', [], { mine: true, limit: 30 }),
  failIf('len(lines) == 0', 'Your cart is empty'),
  set('rid', 'first(pluck(lines, "restaurant"))'),
  one('restaurant', 'r', [where('id', 'rid')]),
  failIf('!r || r.closed', 'This restaurant is closed now'),
  find('area', 'areas', [], { limit: 100 }),
  set('served', '0'),
  each('areas', 'a', [when('startsWith(to.pincode, a.prefix)', [set('served', '1')])]),
  when('len(areas) > 0 && served == 0', [{ type: 'fail', message: '"We do not deliver to " + to.pincode + " yet"' }]),
  set('tip', 'number(input.tip)'),
  failIf('tip < 0 || tip > 500', 'A tip can be up to ₹500'),
  create('orders', { status: '"Placed"', payment: '"Cash on Delivery"', restaurant_id: 'r.id', restaurant_name: 'r.name', image: 'r.image', phone: 'to.phone', note: 'input.note', deliver_to: 'to.name + ", " + to.street + ", " + to.city + " " + to.pincode' }, 'order'),
  when('to.landmark != ""', [update('orders', 'order.id', { deliver_to: 'order.deliver_to + " (near " + to.landmark + ")"' })]),
  set('sum', '0'),
  set('summary', '""'),
  each('lines', 'line', [
    failIf('line.restaurant != r.id', 'Your cart has two restaurants. Clear it and add again.'),
    one('dish', 'item', [where('id', 'line.dish')]),
    failIf('!item || item.restaurant != r.id', 'A dish in your cart is no longer on the menu'),
    when('item.sold_out', [{ type: 'fail', message: 'item.name + " is sold out. Remove it and try again."' }]),
    failIf('line.qty < 1 || line.qty != floor(line.qty)', 'Check the quantity in your cart'),
    ...unitSteps,
    create('order_item', { order_ref: 'order.id', dish_id: 'item.id', name: 'item.name', price: 'unit', qty: 'line.qty', choice: 'trim(choice)', veg: 'item.veg', image: 'item.image' }),
    update('dish', 'item.id', { sold: 'number(item.sold) + line.qty' }),
    set('sum', 'sum + unit * line.qty'),
    set('summary', 'summary + line.qty + " x " + item.name + "; "'),
    remove('cart', 'line.id'),
  ]),
  when('sum < number(r.min_order)', [{ type: 'fail', message: '"The smallest order here is ₹" + r.min_order' }]),
  ...couponSteps,
  set('ship', String(FOOD_FEES.delivery)),
  when('number(r.delivery_fee) > 0', [set('ship', 'number(r.delivery_fee)')]),
  when(`sum >= ${FOOD_FEES.freeFrom}`, [set('ship', '0')]),
  set('gst', `round((sum - off) * ${FOOD_FEES.tax} / 100)`),
  set('due', `sum - off + ship + gst + ${FOOD_FEES.platform} + tip`),
  update('orders', 'order.id', { items_total: 'sum', items: 'summary', delivery: 'ship', tax: 'gst', platform: String(FOOD_FEES.platform), tip: 'tip', discount: 'off', coupon: 'used', total: 'due' }),
  create('handover', { order_ref: 'order.id', code: 'text(random(1000, 9999))' }),
  done('Order placed. Pay cash when it arrives.', { order_id: 'order.id', total: 'due' }),
]);

const byId = [input('id', true)];
const findOrder = (mine = false) => [one('orders', 'order', [where('id', 'input.id')], { mine }), failIf('!order', 'Order not found')];

const cancelMine = flow('cancel_my_order', byId, [
  ...findOrder(true),
  failIf('order.status != "Placed"', 'The restaurant has accepted it, so it can no longer be cancelled'),
  update('orders', 'order.id', { status: '"Cancelled"', reason: '"Cancelled by you"' }),
  done('Order cancelled'),
]);

const cancelAny = flow('cancel_order', [...byId, input('reason')], [
  ...findOrder(),
  failIf('order.status == "Delivered" || order.status == "Cancelled"', 'This order can no longer be cancelled'),
  update('orders', 'order.id', { status: '"Cancelled"', reason: 'input.reason' }),
  done('Order cancelled'),
], 'role:admin');

const orderStatus = flow('order_status', [...byId, input('status', true)], [
  ...findOrder(),
  failIf('order.status == "Delivered" || order.status == "Cancelled"', 'This order is finished'),
  failIf('input.status != "Accepted" && input.status != "Preparing" && input.status != "Ready" && input.status != "On the way" && input.status != "Delivered"', 'Choose the next step'),
  update('orders', 'order.id', { status: 'input.status' }),
  done('Status updated'),
], 'role:admin');

/** What a rider sees: orders waiting for a rider, and their own. */
const riderBoard = flow('rider_board', [], [
  find('orders', 'ready', [where('status', '"Ready"'), where('rider_id', '""')], { limit: 30 }),
  find('orders', 'mine', [where('rider_id', 'user.id')], { limit: 30 }),
  done('ok', { ready: 'ready', mine: 'mine' }),
], 'role:rider');

const riderTake = flow('rider_take', [...byId, input('phone', true)], [
  ...findOrder(),
  failIf('order.status != "Ready" || order.rider_id != ""', 'Another rider took this order'),
  update('orders', 'order.id', { rider_id: 'user.id', rider_name: 'user.name', rider_phone: 'input.phone' }),
  done('This delivery is yours'),
], 'role:rider');

const riderPick = flow('rider_pick', byId, [
  ...findOrder(),
  failIf('order.rider_id != user.id || order.status != "Ready"', 'This order is not waiting for you'),
  update('orders', 'order.id', { status: '"On the way"' }),
  done('Picked up. Ride safe!'),
], 'role:rider');

const riderDeliver = flow('rider_deliver', [...byId, input('code', true)], [
  ...findOrder(),
  failIf('order.rider_id != user.id || order.status != "On the way"', 'This order is not out with you'),
  one('handover', 'h', [where('order_ref', 'order.id')]),
  failIf('!h || h.code != input.code', 'Wrong code. Ask the customer for the 4 digit code.'),
  update('orders', 'order.id', { status: '"Delivered"' }),
  done('Delivered. Collect the cash.'),
], 'role:rider');

const addReview = flow('add_review', [input('id', true), input('stars', true, 'number'), input('comment'), input('author')], [
  failIf('input.stars != 1 && input.stars != 2 && input.stars != 3 && input.stars != 4 && input.stars != 5', 'Choose 1 to 5 stars'),
  ...findOrder(true),
  failIf('order.status != "Delivered"', 'You can rate after the food is delivered'),
  failIf('order.reviewed', 'You already rated this order'),
  create('review', { restaurant: 'order.restaurant_id', stars: 'input.stars', comment: 'input.comment', author: 'input.author' }),
  update('orders', 'order.id', { reviewed: 'true' }),
  one('restaurant', 'r', [where('id', 'order.restaurant_id')]),
  when('r', [
    set('count', 'number(r.rating_count) + 1'),
    update('restaurant', 'r.id', { rating: 'round((number(r.rating) * number(r.rating_count) + input.stars) / count, 1)', rating_count: 'count' }),
  ]),
  done('Thank you for rating'),
]);

const replyTicket = flow('ticket_reply', [...byId, input('reply', true)], [
  one('ticket', 't', [where('id', 'input.id')]),
  failIf('!t', 'Question not found'),
  update('ticket', 't.id', { reply: 'input.reply', status: '"Answered"' }),
  done('Reply sent'),
], 'role:admin');

const restaurants = (name, sort, more = {}) => api(name, 'restaurant', 'list', 'public', { sort, search: ['name', 'cuisines'], limit: 100, ...more });

export const FOOD_APIS = [
  restaurants('restaurant_list', { field: 'createdAt', dir: 'desc' }),
  ...byAdmin('restaurant'),
  api('cat_list', 'dishcat', 'list', 'public', { sort: { field: 'name', dir: 'asc' }, limit: 50 }),
  ...byAdmin('dishcat', 'cat'),
  api('dishes', 'dish', 'list', 'public', { sort: { field: 'sold', dir: 'desc' }, search: ['name', 'description'], limit: 200 }),
  ...byAdmin('dish'),
  api('banner_list', 'banner', 'list', 'public', { limit: 10 }),
  ...byAdmin('banner'),
  api('cart_mine', 'cart', 'list', 'owner', { limit: 50 }),
  api('cart_edit', 'cart', 'update', 'owner'),
  api('cart_remove', 'cart', 'delete', 'owner'),
  cartPut,
  ...own('favorite'),
  ...own('address'),
  ...own('profile'),
  api('handover_mine', 'handover', 'list', 'owner', { limit: 100 }),
  api('my_orders', 'orders', 'list', 'owner', { limit: 50 }),
  api('all_orders', 'orders', 'list', 'role:admin', { limit: 200 }),
  api('order_items', 'order_item', 'list', 'owner', { filters: [{ field: 'order_ref', cmp: 'eq', fromApp: true }], limit: 50 }),
  api('all_order_items', 'order_item', 'list', 'role:admin', { filters: [{ field: 'order_ref', cmp: 'eq', fromApp: true }], limit: 50 }),
  placeOrder,
  checkCoupon,
  cancelMine,
  cancelAny,
  orderStatus,
  riderBoard,
  riderTake,
  riderPick,
  riderDeliver,
  addReview,
  replyTicket,
  api('reviews', 'review', 'list', 'public', { filters: [{ field: 'restaurant', cmp: 'eq', fromApp: true }], limit: 30 }),
  api('review_all', 'review', 'list', 'role:admin', { limit: 100 }),
  api('review_remove', 'review', 'delete', 'role:admin'),
  api('offers', 'coupon', 'list', 'public', { filters: [{ field: 'active', cmp: 'eq', value: 'true' }], limit: 20 }),
  api('coupon_list', 'coupon', 'list', 'role:admin', { limit: 100 }),
  ...byAdmin('coupon'),
  api('ticket_mine', 'ticket', 'list', 'owner', { limit: 50 }),
  api('ticket_add', 'ticket', 'create', 'user'),
  api('ticket_all', 'ticket', 'list', 'role:admin', { limit: 100 }),
  api('notice_list', 'notice', 'list', 'public', { limit: 30 }),
  ...byAdmin('notice'),
  api('food_info', 'setting', 'list', 'public', { limit: 1 }),
  ...byAdmin('setting'),
  api('area_list', 'area', 'list', 'public', { limit: 100 }),
  ...byAdmin('area'),
];
