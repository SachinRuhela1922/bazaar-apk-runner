// The fixed backend of the e-commerce app (Cash on Delivery only). Every shop design uses exactly this;
// designs and AI may change screens and looks, never these tables or rules.
// Money is always worked out on the server from the product rows: the app only says which product and how many.

const text = (name, more = {}) => ({ name, type: 'text', ...more });
const long = (name, more = {}) => ({ name, type: 'long', ...more });
const num = (name, more = {}) => ({ name, type: 'number', ...more });
const link = (name, table) => ({ name, type: 'link', table, required: true });

export const SHOP_STATUSES = ['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled', 'Return requested', 'Returned', 'Replacement requested', 'Replaced'];
export const DELIVERY_CHARGE = 40;
export const FREE_DELIVERY_FROM = 499;

export const SHOP_TABLES = [
  { name: 'category', fields: [text('name', { required: true }), { name: 'image', type: 'image' }] },
  {
    name: 'product',
    fields: [
      text('name', { required: true }), num('price', { required: true, min: 0 }), num('mrp', { min: 0 }),
      { name: 'image', type: 'image' }, { name: 'image2', type: 'image' }, { name: 'image3', type: 'image' },
      link('category', 'category'), text('brand'), long('description'), text('video'), text('sizes'), text('colors'),
      num('stock', { required: true, min: 0 }), { name: 'featured', type: 'bool' }, num('sold', { min: 0, locked: true }),
      // Worked out from reviews by the add_review logic.
      num('rating', { min: 0, max: 5, locked: true }), num('rating_count', { min: 0, locked: true }),
    ],
  },
  { name: 'banner', fields: [text('title', { required: true }), { name: 'image', type: 'image' }] },
  { name: 'cart', fields: [link('product', 'product'), num('qty', { required: true, min: 1, max: 20 }), text('size'), text('color')] },
  { name: 'wishlist', fields: [link('product', 'product')] },
  {
    name: 'address',
    fields: [
      text('name', { required: true }), { name: 'phone', type: 'phone', required: true }, long('street', { required: true }),
      text('city', { required: true }), text('state'), text('pincode', { required: true, pattern: '^[1-9][0-9]{5}$', patternMessage: 'Write a 6 digit pincode' }),
    ],
  },
  {
    name: 'orders',
    fields: [
      { name: 'status', type: 'choice', options: SHOP_STATUSES }, num('items_total'), num('delivery'), num('total'),
      text('payment'), long('items'), long('deliver_to'), num('discount'), text('coupon'), { name: 'image', type: 'image' },
      text('note'), text('refund'), num('points_used'), text('gift_code'), num('gift_used'), text('ref_code'),
    ],
  },
  { name: 'order_item', fields: [link('order_ref', 'orders'), text('product_id'), text('name'), num('price'), num('qty'), text('size'), text('color'), { name: 'image', type: 'image' }] },
  { name: 'review', fields: [link('product', 'product'), num('stars', { required: true, min: 1, max: 5 }), long('comment'), text('author')] },
  {
    name: 'coupon',
    fields: [
      text('code', { required: true, unique: true, pattern: '^[A-Z0-9]{3,20}$', patternMessage: 'Use 3 to 20 capital letters and numbers' }), num('percent', { required: true, min: 1, max: 90 }), num('max_off', { min: 0 }),
      num('min_total', { min: 0 }), { name: 'active', type: 'bool' },
    ],
  },
  // The customer's question and the shop's answer.
  { name: 'ticket', fields: [text('subject', { required: true }), long('message', { required: true }), long('reply'), text('status')] },
  { name: 'notice', fields: [text('title', { required: true }), long('message')] },
  { name: 'setting', fields: [{ name: 'phone', type: 'phone' }, { name: 'whatsapp', type: 'phone' }, text('email'), long('address'), num('usd_rate', { min: 0 })] },
  // Where the shop delivers: the first digits of a pincode (or all six). No rows means everywhere.
  { name: 'area', fields: [text('prefix', { required: true, pattern: '^[0-9]{1,6}$', patternMessage: 'Write the first digits of the pincode' }), num('days', { min: 0 }), num('charge', { min: 0 })] },
  { name: 'giftcard', fields: [text('code', { required: true, unique: true, pattern: '^[A-Z0-9]{6,20}$', patternMessage: 'Use 6 to 20 capital letters and numbers' }), num('amount', { required: true, min: 0 }), { name: 'active', type: 'bool' }] },
  { name: 'referral_code', fields: [text('code', { required: true, unique: true })] },
  { name: 'profile', fields: [text('name'), { name: 'phone', type: 'phone' }] },
  // "Remind me to order this again every N days". Nothing is ordered or charged by itself.
  { name: 'subscription', fields: [link('product', 'product'), num('qty', { required: true, min: 1, max: 20 }), num('every', { required: true, min: 1, max: 365 }), text('next_date')] },
];

const api = (name, table, op, access, more = {}) => ({ name, table, op, access, ...more });
const byAdmin = (table) => [
  api(`${table}_add`, table, 'create', 'role:admin'),
  api(`${table}_edit`, table, 'update', 'role:admin'),
  api(`${table}_remove`, table, 'delete', 'role:admin'),
];
/** A person's own rows: only they can see or change them. */
const own = (table) => [
  api(`${table}_mine`, table, 'list', 'owner', { limit: 100 }),
  api(`${table}_add`, table, 'create', 'user'),
  api(`${table}_edit`, table, 'update', 'owner'),
  api(`${table}_remove`, table, 'delete', 'owner'),
];
const products = (name, sort, more = {}) => api(name, 'product', 'list', 'public', { sort, search: ['name', 'brand'], limit: 100, ...more });

const set = (field, value) => ({ field, value });

/** Reads input.coupon and sets "off" from the sum of the cart. */
const couponSteps = [
  { type: 'set', name: 'off', value: '0' },
  { type: 'set', name: 'used', value: '""' },
  {
    type: 'if', cond: 'input.coupon != ""',
    then: [
      { type: 'find', table: 'coupon', as: 'deal', first: true, where: [{ field: 'code', cmp: 'eq', value: 'upper(input.coupon)' }] },
      { type: 'if', cond: '!deal || !deal.active', then: [{ type: 'fail', message: '"This coupon is not valid"' }] },
      { type: 'if', cond: 'sum < number(deal.min_total)', then: [{ type: 'fail', message: '"Add more items. This coupon needs ₹" + deal.min_total' }] },
      { type: 'set', name: 'off', value: 'floor(sum * deal.percent / 100)' },
      { type: 'if', cond: 'number(deal.max_off) > 0 && off > deal.max_off', then: [{ type: 'set', name: 'off', value: 'number(deal.max_off)' }] },
      { type: 'set', name: 'used', value: 'deal.code' },
    ],
  },
];

const checkCoupon = {
  name: 'check_coupon', op: 'flow', access: 'user', inputs: [{ name: 'coupon', type: 'text', required: true }],
  steps: [
    { type: 'find', table: 'cart', as: 'lines', mine: true, limit: 50 },
    { type: 'set', name: 'sum', value: '0' },
    {
      type: 'each', list: 'lines', as: 'line',
      steps: [
        { type: 'find', table: 'product', as: 'item', first: true, where: [{ field: 'id', cmp: 'eq', value: 'line.product' }] },
        { type: 'if', cond: 'item', then: [{ type: 'set', name: 'sum', value: 'sum + item.price * line.qty' }] },
      ],
    },
    ...couponSteps,
    { type: 'return', message: '"Coupon applied"', data: [{ key: 'discount', value: 'off' }, { key: 'code', value: 'used' }] },
  ],
};

/** Sets "balance": 1 point for every 100 rupees of a delivered order, 50 for a referral, minus points spent. */
const pointSteps = [
  { type: 'set', name: 'earned', value: '0' },
  { type: 'set', name: 'spent', value: '0' },
  { type: 'set', name: 'invited', value: '0' },
  { type: 'find', table: 'orders', as: 'past', mine: true, limit: 100 },
  {
    type: 'each', list: 'past', as: 'o',
    steps: [
      { type: 'if', cond: 'o.status == "Delivered" || o.status == "Replaced"', then: [
        { type: 'set', name: 'earned', value: 'earned + floor(number(o.total) / 100)' },
        { type: 'if', cond: 'o.ref_code != ""', then: [{ type: 'set', name: 'earned', value: 'earned + 50' }] },
      ] },
      { type: 'if', cond: 'o.status != "Cancelled" && o.status != "Returned"', then: [{ type: 'set', name: 'spent', value: 'spent + number(o.points_used)' }] },
    ],
  },
  { type: 'find', table: 'referral_code', as: 'me', first: true, mine: true },
  { type: 'if', cond: 'me', then: [
    { type: 'find', table: 'orders', as: 'friends', where: [{ field: 'ref_code', cmp: 'eq', value: 'me.code' }, { field: 'status', cmp: 'eq', value: '"Delivered"' }], limit: 50 },
    { type: 'set', name: 'invited', value: 'len(friends)' },
    { type: 'set', name: 'earned', value: 'earned + len(friends) * 50' },
  ] },
  { type: 'set', name: 'balance', value: 'max(0, earned - spent)' },
];

const myPoints = {
  name: 'my_points', op: 'flow', access: 'user',
  steps: [
    { type: 'find', table: 'referral_code', as: 'have', first: true, mine: true },
    { type: 'if', cond: '!have', then: [{ type: 'create', table: 'referral_code', values: [{ field: 'code', value: '"R" + random(1000000, 9999999)' }] }] },
    ...pointSteps,
    { type: 'return', message: '"ok"', data: [{ key: 'points', value: 'balance' }, { key: 'code', value: 'me.code' }, { key: 'invited', value: 'invited' }] },
  ],
};

/** Cart to order, all or nothing. Prices and stock come from the product rows. */
const placeOrder = {
  name: 'place_order', op: 'flow', access: 'user',
  inputs: [{ name: 'address', type: 'text', required: true }, { name: 'coupon', type: 'text' }, { name: 'gift', type: 'text' }, { name: 'points', type: 'text' }, { name: 'referral', type: 'text' }],
  steps: [
    { type: 'find', table: 'address', as: 'to', first: true, mine: true, where: [{ field: 'id', cmp: 'eq', value: 'input.address' }] },
    { type: 'if', cond: '!to', then: [{ type: 'fail', message: '"Choose a delivery address"' }] },
    { type: 'find', table: 'cart', as: 'lines', mine: true, limit: 50 },
    { type: 'if', cond: 'len(lines) == 0', then: [{ type: 'fail', message: '"Your cart is empty"' }] },
    { type: 'find', table: 'area', as: 'areas', limit: 100 },
    { type: 'set', name: 'served', value: '0' },
    { type: 'set', name: 'fee', value: String(DELIVERY_CHARGE) },
    { type: 'each', list: 'areas', as: 'a', steps: [
      { type: 'if', cond: 'startsWith(to.pincode, a.prefix)', then: [
        { type: 'set', name: 'served', value: '1' },
        { type: 'if', cond: 'number(a.charge) > 0', then: [{ type: 'set', name: 'fee', value: 'number(a.charge)' }] },
      ] },
    ] },
    { type: 'if', cond: 'len(areas) > 0 && served == 0', then: [{ type: 'fail', message: '"We do not deliver to " + to.pincode + " yet"' }] },
    ...pointSteps,
    {
      type: 'create', table: 'orders', as: 'order',
      values: [
        set('status', '"Placed"'), set('payment', '"Cash on Delivery"'),
        set('deliver_to', 'to.name + ", " + to.phone + ", " + to.street + ", " + to.city + " " + to.pincode'),
      ],
    },
    { type: 'set', name: 'sum', value: '0' },
    { type: 'set', name: 'summary', value: '""' },
    { type: 'set', name: 'cover', value: '""' },
    {
      type: 'each', list: 'lines', as: 'line',
      steps: [
        { type: 'find', table: 'product', as: 'item', first: true, where: [{ field: 'id', cmp: 'eq', value: 'line.product' }] },
        { type: 'if', cond: '!item', then: [{ type: 'fail', message: '"A product in your cart is no longer sold. Remove it and try again."' }] },
        { type: 'if', cond: 'line.qty < 1 || line.qty != floor(line.qty)', then: [{ type: 'fail', message: '"Check the quantity in your cart"' }] },
        // The same product may be in the cart twice (two sizes), so the stock is read again for every line.
        { type: 'if', cond: 'item.stock < line.qty', then: [{ type: 'fail', message: '"Only " + item.stock + " left of " + item.name' }] },
        {
          type: 'create', table: 'order_item',
          values: [
            set('order_ref', 'order.id'), set('product_id', 'item.id'), set('name', 'item.name'), set('price', 'item.price'),
            set('qty', 'line.qty'), set('size', 'line.size'), set('color', 'line.color'), set('image', 'item.image'),
          ],
        },
        { type: 'update', table: 'product', id: 'item.id', values: [set('stock', 'item.stock - line.qty'), set('sold', 'number(item.sold) + line.qty')] },
        { type: 'set', name: 'sum', value: 'sum + item.price * line.qty' },
        { type: 'if', cond: 'cover == ""', then: [{ type: 'set', name: 'cover', value: 'item.image' }] },
        { type: 'set', name: 'summary', value: 'summary + item.name + " x " + line.qty + "; "' },
        { type: 'delete', table: 'cart', id: 'line.id' },
      ],
    },
    ...couponSteps,
    { type: 'set', name: 'ship', value: '0' },
    { type: 'if', cond: `sum < ${FREE_DELIVERY_FROM}`, then: [{ type: 'set', name: 'ship', value: 'fee' }] },
    { type: 'set', name: 'due', value: 'sum - off + ship' },
    { type: 'set', name: 'gift', value: '0' },
    { type: 'set', name: 'card_code', value: '""' },
    { type: 'if', cond: 'input.gift != ""', then: [
      { type: 'find', table: 'giftcard', as: 'card', first: true, where: [{ field: 'code', cmp: 'eq', value: 'upper(input.gift)' }] },
      { type: 'if', cond: '!card || !card.active || number(card.amount) <= 0', then: [{ type: 'fail', message: '"This gift card is not valid or is used up"' }] },
      { type: 'set', name: 'gift', value: 'min(number(card.amount), due)' },
      { type: 'set', name: 'card_code', value: 'card.code' },
      { type: 'set', name: 'due', value: 'due - gift' },
      { type: 'update', table: 'giftcard', id: 'card.id', values: [set('amount', 'number(card.amount) - gift')] },
    ] },
    { type: 'set', name: 'pts', value: '0' },
    { type: 'if', cond: 'input.points == "yes"', then: [
      { type: 'set', name: 'pts', value: 'min(balance, due)' },
      { type: 'set', name: 'due', value: 'due - pts' },
    ] },
    { type: 'set', name: 'friend', value: '""' },
    { type: 'if', cond: 'input.referral != ""', then: [
      // the order made above is already in the list, so one means this is the first
      { type: 'find', table: 'orders', as: 'mine_now', mine: true, where: [{ field: 'status', cmp: 'ne', value: '"Cancelled"' }], limit: 5 },
      { type: 'if', cond: 'len(mine_now) > 1', then: [{ type: 'fail', message: '"A referral code works on your first order only"' }] },
      { type: 'find', table: 'referral_code', as: 'ref', first: true, where: [{ field: 'code', cmp: 'eq', value: 'upper(input.referral)' }] },
      { type: 'if', cond: '!ref || (me && ref.code == me.code)', then: [{ type: 'fail', message: '"This referral code is not valid"' }] },
      { type: 'set', name: 'friend', value: 'ref.code' },
    ] },
    { type: 'update', table: 'orders', id: 'order.id', values: [set('items_total', 'sum'), set('delivery', 'ship'), set('total', 'due'), set('points_used', 'pts'), set('gift_code', 'card_code'), set('gift_used', 'gift'), set('ref_code', 'friend'), set('items', 'summary'), set('discount', 'off'), set('coupon', 'used'), set('image', 'cover')] },
    { type: 'return', message: '"Order placed. Pay cash when it arrives."', data: [{ key: 'order_id', value: 'order.id' }, { key: 'total', value: 'due' }] },
  ],
};

const giftBack = [
  { type: 'if', cond: 'order.gift_code != ""', then: [
    { type: 'find', table: 'giftcard', as: 'card', first: true, where: [{ field: 'code', cmp: 'eq', value: 'order.gift_code' }] },
    { type: 'if', cond: 'card', then: [{ type: 'update', table: 'giftcard', id: 'card.id', values: [set('amount', 'number(card.amount) + number(order.gift_used)')] }] },
  ] },
];

/** Stock goes back on the shelf. Used by the customer (only before packing) and by the shop. */
const cancelSteps = (mine) => [
  { type: 'find', table: 'orders', as: 'order', first: true, mine, where: [{ field: 'id', cmp: 'eq', value: 'input.id' }] },
  { type: 'if', cond: '!order', then: [{ type: 'fail', message: '"Order not found"' }] },
  {
    type: 'if',
    cond: mine ? 'order.status != "Placed"' : 'order.status != "Placed" && order.status != "Packed" && order.status != "Shipped"',
    then: [{ type: 'fail', message: '"This order can no longer be cancelled"' }],
  },
  { type: 'find', table: 'order_item', as: 'lines', where: [{ field: 'order_ref', cmp: 'eq', value: 'order.id' }], limit: 100 },
  {
    type: 'each', list: 'lines', as: 'line',
    steps: [
      { type: 'find', table: 'product', as: 'item', first: true, where: [{ field: 'id', cmp: 'eq', value: 'line.product_id' }] },
      { type: 'if', cond: 'item', then: [{ type: 'update', table: 'product', id: 'item.id', values: [set('stock', 'item.stock + line.qty'), set('sold', 'max(0, number(item.sold) - line.qty)')] }] },
    ],
  },
  ...giftBack,
  { type: 'update', table: 'orders', id: 'order.id', values: [set('status', '"Cancelled"')] },
  { type: 'return', message: '"Order cancelled"' },
];
const byId = [{ name: 'id', type: 'text', required: true }];

const setStatus = {
  name: 'order_status', op: 'flow', access: 'role:admin', inputs: [...byId, { name: 'status', type: 'text', required: true }],
  steps: [
    { type: 'find', table: 'orders', as: 'order', first: true, where: [{ field: 'id', cmp: 'eq', value: 'input.id' }] },
    { type: 'if', cond: '!order', then: [{ type: 'fail', message: '"Order not found"' }] },
    { type: 'if', cond: 'order.status == "Cancelled"', then: [{ type: 'fail', message: '"This order is cancelled"' }] },
    { type: 'if', cond: 'order.status != "Placed" && order.status != "Packed" && order.status != "Shipped" && order.status != "Delivered"', then: [{ type: 'fail', message: '"This order has a return. Use the return buttons."' }] },
    { type: 'if', cond: 'input.status != "Placed" && input.status != "Packed" && input.status != "Shipped" && input.status != "Delivered"', then: [{ type: 'fail', message: '"Choose Placed, Packed, Shipped or Delivered. To cancel, use Cancel order."' }] },
    { type: 'update', table: 'orders', id: 'order.id', values: [set('status', 'input.status')] },
    { type: 'return', message: '"Status updated"' },
  ],
};

const failIf = (cond, message) => ({ type: 'if', cond, then: [{ type: 'fail', message: `"${message}"` }] });
const findOrder = (mine) => [
  { type: 'find', table: 'orders', as: 'order', first: true, mine, where: [{ field: 'id', cmp: 'eq', value: 'input.id' }] },
  failIf('!order', 'Order not found'),
];

const requestReturn = {
  name: 'request_return', op: 'flow', access: 'user',
  inputs: [...byId, { name: 'kind', type: 'text', required: true }, { name: 'reason', type: 'text', required: true }],
  steps: [
    ...findOrder(true),
    failIf('order.status != "Delivered"', 'Only a delivered order can be returned or replaced'),
    failIf('order.note != ""', 'This order already had a request'),
    { type: 'set', name: 'next', value: '"Return requested"' },
    { type: 'if', cond: 'input.kind == "replace"', then: [{ type: 'set', name: 'next', value: '"Replacement requested"' }] },
    { type: 'update', table: 'orders', id: 'order.id', values: [set('status', 'next'), set('note', 'input.reason')] },
    { type: 'return', message: '"Request sent to the shop"' },
  ],
};

/** The shop says yes or no. A returned order goes back into stock and waits for its refund. */
const returnDecision = {
  name: 'return_decision', op: 'flow', access: 'role:admin', inputs: [...byId, { name: 'approve', type: 'text', required: true }],
  steps: [
    ...findOrder(false),
    failIf('order.status != "Return requested" && order.status != "Replacement requested"', 'There is no request on this order'),
    {
      type: 'if', cond: 'input.approve != "yes"',
      then: [{ type: 'update', table: 'orders', id: 'order.id', values: [set('status', '"Delivered"')] }, { type: 'return', message: '"Request refused"' }],
    },
    { type: 'if', cond: 'order.status == "Replacement requested"', then: [{ type: 'update', table: 'orders', id: 'order.id', values: [set('status', '"Replaced"')] }, { type: 'return', message: '"Replacement approved. Send the new item."' }] },
    { type: 'find', table: 'order_item', as: 'lines', where: [{ field: 'order_ref', cmp: 'eq', value: 'order.id' }], limit: 100 },
    {
      type: 'each', list: 'lines', as: 'line',
      steps: [
        { type: 'find', table: 'product', as: 'item', first: true, where: [{ field: 'id', cmp: 'eq', value: 'line.product_id' }] },
        { type: 'if', cond: 'item', then: [{ type: 'update', table: 'product', id: 'item.id', values: [set('stock', 'item.stock + line.qty'), set('sold', 'max(0, number(item.sold) - line.qty)')] }] },
      ],
    },
    ...giftBack,
    { type: 'set', name: 'due', value: '"Refund pending"' },
    { type: 'if', cond: 'number(order.total) <= 0', then: [{ type: 'set', name: 'due', value: '""' }] },
    { type: 'update', table: 'orders', id: 'order.id', values: [set('status', '"Returned"'), set('refund', 'due')] },
    { type: 'return', message: '"Return approved. Pay the refund, then mark it paid."' },
  ],
};

const markRefunded = {
  name: 'mark_refunded', op: 'flow', access: 'role:admin', inputs: byId,
  steps: [
    ...findOrder(false),
    failIf('order.refund != "Refund pending"', 'No refund is waiting on this order'),
    { type: 'update', table: 'orders', id: 'order.id', values: [set('refund', '"Refunded"')] },
    { type: 'return', message: '"Marked as refunded"' },
  ],
};

/** Only someone who received the product can review it; reviewing again changes the old review. */
const addReview = {
  name: 'add_review', op: 'flow', access: 'user',
  inputs: [{ name: 'product', type: 'text', required: true }, { name: 'stars', type: 'number', required: true }, { name: 'comment', type: 'text' }, { name: 'author', type: 'text' }],
  steps: [
    failIf('number(input.stars) != 1 && number(input.stars) != 2 && number(input.stars) != 3 && number(input.stars) != 4 && number(input.stars) != 5', 'Choose 1 to 5 stars'),
    { type: 'find', table: 'orders', as: 'done', mine: true, where: [{ field: 'status', cmp: 'eq', value: '"Delivered"' }], limit: 30 },
    { type: 'set', name: 'bought', value: '0' },
    {
      type: 'each', list: 'done', as: 'o',
      steps: [
        { type: 'find', table: 'order_item', as: 'hit', first: true, mine: true, where: [{ field: 'order_ref', cmp: 'eq', value: 'o.id' }, { field: 'product_id', cmp: 'eq', value: 'input.product' }] },
        { type: 'if', cond: 'hit', then: [{ type: 'set', name: 'bought', value: '1' }] },
      ],
    },
    failIf('bought == 0', 'You can review a product after it is delivered to you'),
    { type: 'find', table: 'review', as: 'old', first: true, mine: true, where: [{ field: 'product', cmp: 'eq', value: 'input.product' }] },
    {
      type: 'if', cond: 'old',
      then: [{ type: 'update', table: 'review', id: 'old.id', values: [set('stars', 'input.stars'), set('comment', 'input.comment')] }],
      else: [{ type: 'create', table: 'review', values: [set('product', 'input.product'), set('stars', 'input.stars'), set('comment', 'input.comment'), set('author', 'input.author')] }],
    },
    { type: 'find', table: 'review', as: 'all', where: [{ field: 'product', cmp: 'eq', value: 'input.product' }], limit: 200 },
    { type: 'update', table: 'product', id: 'input.product', values: [set('rating', 'round(sum(pluck(all, "stars")) * 10 / len(all)) / 10'), set('rating_count', 'len(all)')] },
    { type: 'return', message: '"Thank you for your review"' },
  ],
};

const replyTicket = {
  name: 'ticket_reply', op: 'flow', access: 'role:admin', inputs: [...byId, { name: 'reply', type: 'text', required: true }],
  steps: [
    { type: 'find', table: 'ticket', as: 't', first: true, where: [{ field: 'id', cmp: 'eq', value: 'input.id' }] },
    failIf('!t', 'Question not found'),
    { type: 'update', table: 'ticket', id: 't.id', values: [set('reply', 'input.reply'), set('status', '"Answered"')] },
    { type: 'return', message: '"Reply sent"' },
  ],
};

const removeReview = {
  name: 'remove_review', op: 'flow', access: 'role:admin', inputs: byId,
  steps: [
    { type: 'find', table: 'review', as: 'r', first: true, where: [{ field: 'id', cmp: 'eq', value: 'input.id' }] },
    failIf('!r', 'Review not found'),
    { type: 'find', table: 'review', as: 'all', where: [{ field: 'product', cmp: 'eq', value: 'r.product' }], limit: 200 },
    { type: 'set', name: 'count', value: 'len(all) - 1' },
    { type: 'set', name: 'avg', value: '0' },
    { type: 'if', cond: 'count > 0', then: [{ type: 'set', name: 'avg', value: 'round((sum(pluck(all, "stars")) - r.stars) * 10 / count) / 10' }] },
    { type: 'find', table: 'product', as: 'item', first: true, where: [{ field: 'id', cmp: 'eq', value: 'r.product' }] },
    { type: 'if', cond: 'item', then: [{ type: 'update', table: 'product', id: 'item.id', values: [set('rating', 'avg'), set('rating_count', 'count')] }] },
    { type: 'delete', table: 'review', id: 'r.id' },
    { type: 'return', message: '"Review removed"' },
  ],
};

/** How much is left on a gift card, to show the bill before ordering. */
const checkGift = {
  name: 'check_gift', op: 'flow', access: 'user', inputs: [{ name: 'gift', type: 'text', required: true }],
  steps: [
    { type: 'find', table: 'giftcard', as: 'card', first: true, where: [{ field: 'code', cmp: 'eq', value: 'upper(input.gift)' }] },
    failIf('!card || !card.active || number(card.amount) <= 0', 'This gift card is not valid or is used up'),
    { type: 'return', message: '"Gift card added"', data: [{ key: 'amount', value: 'number(card.amount)' }, { key: 'code', value: 'card.code' }] },
  ],
};

export const SHOP_APIS = [
  api('category_list', 'category', 'list', 'public', { sort: { field: 'name', dir: 'asc' }, limit: 50 }),
  ...byAdmin('category'),
  api('banner_list', 'banner', 'list', 'public', { limit: 10 }),
  ...byAdmin('banner'),
  products('products', { field: 'createdAt', dir: 'desc' }),
  products('products_popular', { field: 'sold', dir: 'desc' }),
  products('products_cheapest', { field: 'price', dir: 'asc' }),
  products('products_costliest', { field: 'price', dir: 'desc' }),
  products('products_featured', { field: 'createdAt', dir: 'desc' }, { filters: [{ field: 'featured', cmp: 'eq', value: 'true' }] }),
  products('products_in_category', { field: 'createdAt', dir: 'desc' }, { filters: [{ field: 'category', cmp: 'eq', fromApp: true }] }),
  ...byAdmin('product'),
  ...own('cart'),
  ...own('wishlist'),
  ...own('address'),
  api('my_orders', 'orders', 'list', 'owner', { limit: 50 }),
  api('all_orders', 'orders', 'list', 'role:admin', { limit: 100 }),
  api('order_items', 'order_item', 'list', 'owner', { filters: [{ field: 'order_ref', cmp: 'eq', fromApp: true }], limit: 100 }),
  api('all_order_items', 'order_item', 'list', 'role:admin', { filters: [{ field: 'order_ref', cmp: 'eq', fromApp: true }], limit: 100 }),
  // Status only moves through logic, so a cancelled order stays cancelled and stock stays right.
  setStatus,
  placeOrder,
  checkCoupon,
  checkGift,
  requestReturn,
  returnDecision,
  markRefunded,
  addReview,
  replyTicket,
  api('reviews', 'review', 'list', 'public', { filters: [{ field: 'product', cmp: 'eq', fromApp: true }], limit: 50 }),
  api('offers', 'coupon', 'list', 'public', { filters: [{ field: 'active', cmp: 'eq', value: 'true' }], limit: 20 }),
  api('coupon_list', 'coupon', 'list', 'role:admin', { limit: 100 }),
  ...byAdmin('coupon'),
  api('ticket_mine', 'ticket', 'list', 'owner', { limit: 50 }),
  api('ticket_add', 'ticket', 'create', 'user'),
  api('ticket_all', 'ticket', 'list', 'role:admin', { limit: 100 }),
  api('notice_list', 'notice', 'list', 'public', { limit: 30 }),
  ...byAdmin('notice'),
  api('shop_info', 'setting', 'list', 'public', { limit: 1 }),
  myPoints,
  removeReview,
  api('review_all', 'review', 'list', 'role:admin', { limit: 100 }),
  api('area_list', 'area', 'list', 'public', { limit: 100 }),
  ...byAdmin('area'),
  api('gift_list', 'giftcard', 'list', 'role:admin', { limit: 100 }),
  ...byAdmin('giftcard').map((a) => ({ ...a, name: a.name.replace('giftcard', 'gift') })),
  api('all_carts', 'cart', 'list', 'role:admin', { limit: 100 }),
  ...own('profile'),
  ...own('subscription'),
  api('subscription_all', 'subscription', 'list', 'role:admin', { limit: 100 }),
  ...byAdmin('setting'),
  { name: 'cancel_my_order', op: 'flow', access: 'user', inputs: byId, steps: cancelSteps(true) },
  { name: 'cancel_order', op: 'flow', access: 'role:admin', inputs: byId, steps: cancelSteps(false) },
];
