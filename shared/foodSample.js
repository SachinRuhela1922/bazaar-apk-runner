// Sample restaurants, dishes, banners and coupons for a new food app, so it opens full instead of empty.
// Photos are Unsplash links; the owner replaces them with their own.
export const foodPhoto = (id, w = 600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

const PIC = {
  spread: '1504674900247-0877df9cc836', salad: '1512621776951-a57141f2eefd', pizza: '1628840042765-356cda07504e', pizza2: '1513104890138-7c749659a591',
  cake: '1617305855058-336d24456869', sweets: '1708782343574-b9d0dc6dd112', cupcake: '1576618148400-f54bed99fcfd', burger: '1568901346375-23c9450c58cd',
  burger2: '1550547660-d9450f859349', biryani: '1563379091339-03b21ab4a4f8', dosa: '1668236543090-82eba5ee5976', noodles: '1569718212165-3a8278d5f624',
  paneer: '1631452180519-c014fe946bc7', coffee: '1509042239860-f550ce710b93', icecream: '1563805042-7684c019e1cb', pasta: '1621996346565-e3dbc646d9a9',
  thali: '1546833999-b9f581a1996d', hall: '1517248135467-4c7edcad34c4', table: '1555396273-367ea4eb4db5', plate: '1414235077428-338989a2e8c0',
  sandwich: '1528735602780-2552fd46c7af', shake: '1572490122747-3968b75cc699', curry: '1585937421612-70a008356fbe',
};

const CATS = [['Pizza', PIC.pizza2], ['Burger', PIC.burger2], ['Biryani', PIC.biryani], ['North Indian', PIC.curry], ['South Indian', PIC.dosa], ['Chinese', PIC.noodles], ['Desserts', PIC.cake], ['Drinks', PIC.shake]];

// [name, cover, cuisines, minutes, cost for two, rating, ratings, offer, pure veg, featured]
const PLACES = [
  ['Biryani House', PIC.biryani, 'Biryani, North Indian', 32, 450, 4.5, 820, '20% off up to ₹100', false, true],
  ['Pizza Junction', PIC.pizza2, 'Pizza, Pasta', 28, 500, 4.3, 640, 'Free delivery above ₹499', false, true],
  ['Burger Barn', PIC.burger, 'Burger, Drinks', 22, 300, 4.2, 510, '', false, false],
  ['Dosa Corner', PIC.dosa, 'South Indian', 25, 250, 4.6, 930, 'Meals from ₹99', true, true],
  ['Wok Street', PIC.noodles, 'Chinese', 35, 400, 4.1, 300, '', false, false],
  ['Sweet Story', PIC.cupcake, 'Desserts, Drinks', 30, 350, 4.7, 450, '10% off on cakes', true, false],
];

// [restaurant, category, section, name, price, mrp, veg, bestseller, photo, large price, extra, extra price]
const DISHES = [
  [0, 'Biryani', 'Biryani', 'Hyderabadi chicken biryani', 249, 299, false, true, PIC.biryani, 399, 'Extra raita', 30],
  [0, 'Biryani', 'Biryani', 'Veg dum biryani', 199, 0, true, false, PIC.thali, 329, 'Extra raita', 30],
  [0, 'North Indian', 'Curries', 'Paneer butter masala', 229, 269, true, true, PIC.paneer, 0, 'Butter naan', 45],
  [0, 'North Indian', 'Curries', 'Butter chicken', 279, 0, false, false, PIC.curry, 0, 'Butter naan', 45],
  [0, 'Desserts', 'Sweets', 'Mithai box', 149, 180, true, false, PIC.sweets, 0, '', 0],
  [1, 'Pizza', 'Pizzas', 'Margherita pizza', 199, 249, true, true, PIC.pizza2, 329, 'Extra cheese', 60],
  [1, 'Pizza', 'Pizzas', 'Pepperoni pizza', 329, 399, false, true, PIC.pizza, 499, 'Extra cheese', 60],
  [1, 'North Indian', 'Pasta', 'Creamy tomato pasta', 219, 0, true, false, PIC.pasta, 0, 'Garlic bread', 79],
  [1, 'Drinks', 'Drinks', 'Cold coffee', 119, 0, true, false, PIC.coffee, 169, '', 0],
  [2, 'Burger', 'Burgers', 'Classic chicken burger', 149, 179, false, true, PIC.burger, 0, 'Cheese slice', 25],
  [2, 'Burger', 'Burgers', 'Crispy veg burger', 99, 129, true, true, PIC.burger2, 0, 'Cheese slice', 25],
  [2, 'Burger', 'Snacks', 'Grilled sandwich', 129, 0, true, false, PIC.sandwich, 0, 'Peri peri dip', 20],
  [2, 'Drinks', 'Drinks', 'Chocolate shake', 139, 0, true, false, PIC.shake, 189, '', 0],
  [3, 'South Indian', 'Dosa', 'Masala dosa', 120, 140, true, true, PIC.dosa, 0, 'Extra sambar', 20],
  [3, 'South Indian', 'Meals', 'South Indian thali', 180, 220, true, false, PIC.thali, 0, 'Filter coffee', 40],
  [3, 'Drinks', 'Drinks', 'Filter coffee', 50, 0, true, false, PIC.coffee, 0, '', 0],
  [4, 'Chinese', 'Noodles', 'Veg hakka noodles', 160, 190, true, true, PIC.noodles, 240, 'Manchurian', 70],
  [4, 'Chinese', 'Starters', 'Fresh garden salad', 140, 0, true, false, PIC.salad, 0, '', 0],
  [4, 'Chinese', 'Noodles', 'Chef special platter', 299, 360, false, false, PIC.spread, 0, '', 0],
  [5, 'Desserts', 'Cakes', 'Chocolate truffle cake', 449, 550, true, true, PIC.cake, 849, 'Candles', 20],
  [5, 'Desserts', 'Cakes', 'Cupcake box of 6', 299, 360, true, false, PIC.cupcake, 0, '', 0],
  [5, 'Desserts', 'Ice cream', 'Sundae cup', 159, 0, true, true, PIC.icecream, 239, 'Hot fudge', 30],
];

// One brand: [kitchen, cuisines, banner, sections: [category, photo], dishes: [category, name, price, mrp, veg, bestseller, photo, large price, extra, extra price]]
const BRANDS = {
  pizza: ['Our Pizza Kitchen', 'Pizza, Pasta', 'Buy two, save more', [['Pizza', PIC.pizza2], ['Pasta', PIC.pasta], ['Drinks', PIC.shake]], [
    ['Pizza', 'Margherita', 199, 249, true, true, PIC.pizza2, 329, 'Extra cheese', 60], ['Pizza', 'Pepperoni', 329, 399, false, true, PIC.pizza, 499, 'Extra cheese', 60],
    ['Pizza', 'Farmhouse', 299, 349, true, true, PIC.pizza2, 449, 'Extra cheese', 60], ['Pizza', 'Paneer tikka pizza', 349, 0, true, false, PIC.pizza, 499, 'Jalapenos', 30],
    ['Pasta', 'Creamy tomato pasta', 219, 0, true, false, PIC.pasta, 0, 'Garlic bread', 79], ['Drinks', 'Chocolate shake', 139, 0, true, false, PIC.shake, 189, '', 0],
    ['Drinks', 'Cold coffee', 119, 0, true, false, PIC.coffee, 169, '', 0],
  ]],
  tiffin: ['Our Home Kitchen', 'North Indian, Home food', 'Fresh home food for lunch and dinner', [['Thali', PIC.thali], ['Curries', PIC.paneer], ['Sweets', PIC.sweets]], [
    ['Thali', 'Veg thali', 120, 140, true, true, PIC.thali, 0, 'Extra roti', 10], ['Thali', 'Deluxe thali with sweet', 160, 190, true, true, PIC.thali, 0, 'Extra roti', 10],
    ['Thali', 'Mini lunch box', 80, 0, true, false, PIC.curry, 0, 'Curd', 20], ['Curries', 'Paneer sabzi with 4 roti', 140, 0, true, true, PIC.paneer, 0, 'Rice', 40],
    ['Curries', 'Dal and rice bowl', 90, 0, true, false, PIC.curry, 130, 'Papad', 10], ['Sweets', 'Sweet of the day', 40, 0, true, false, PIC.sweets, 0, '', 0],
  ]],
  cake: ['Our Bakery', 'Cakes, Desserts', 'Freshly baked, delivered to your door', [['Cakes', PIC.cake], ['Cupcakes', PIC.cupcake], ['Desserts', PIC.icecream]], [
    ['Cakes', 'Chocolate truffle cake', 449, 550, true, true, PIC.cake, 849, 'Candles', 20], ['Cakes', 'Red velvet cake', 499, 599, true, true, PIC.cupcake, 949, 'Candles', 20],
    ['Cupcakes', 'Cupcake box of 6', 299, 360, true, true, PIC.cupcake, 0, '', 0], ['Desserts', 'Sundae cup', 159, 0, true, false, PIC.icecream, 239, 'Hot fudge', 30],
    ['Desserts', 'Mithai box', 249, 299, true, false, PIC.sweets, 449, '', 0], ['Desserts', 'Chocolate shake', 139, 0, true, false, PIC.shake, 189, '', 0],
  ]],
  biryani: ['Our Biryani Kitchen', 'Biryani, North Indian', 'Dum biryani, packed hot', [['Biryani', PIC.biryani], ['Sides', PIC.curry], ['Sweets', PIC.sweets]], [
    ['Biryani', 'Chicken dum biryani', 249, 299, false, true, PIC.biryani, 399, 'Extra raita', 30], ['Biryani', 'Mutton biryani', 349, 399, false, true, PIC.biryani, 549, 'Extra raita', 30],
    ['Biryani', 'Veg handi biryani', 199, 0, true, true, PIC.thali, 329, 'Extra raita', 30], ['Sides', 'Butter chicken', 279, 0, false, false, PIC.curry, 0, 'Butter naan', 45],
    ['Sides', 'Paneer butter masala', 229, 269, true, false, PIC.paneer, 0, 'Butter naan', 45], ['Sweets', 'Mithai box', 149, 180, true, false, PIC.sweets, 0, '', 0],
  ]],
};

/** The starting data of one brand's app: a single kitchen with its own menu. */
function brandSample(kind, brand, usual) {
  const [kitchen, cuisines, offer, sections, dishes] = BRANDS[kind];
  return {
    categories: sections.map(([name, id]) => ({ name, image: foodPhoto(id, 240) })),
    restaurants: [{ name: brand ? `${brand} Kitchen` : kitchen, image: foodPhoto(sections[0][1], 700), cuisines, time_min: 35, cost_for_two: 400, rating: 0, rating_count: 0, offer: '', veg_only: dishes.every((d) => d[4]), featured: true, closed: false, address: 'Main market', min_order: 99, delivery_fee: 30 }],
    dishes: dishes.map(([category, name, price, mrp, veg, bestseller, id, large_price, extra1, extra1_price]) => ({ place: 0, category, section: category, name, price, mrp, veg, bestseller, image: foodPhoto(id, 400), large_price, extra1, extra1_price, extra2: '', extra2_price: 0, description: '', sold_out: false })),
    banners: [{ title: offer, image: foodPhoto(sections[0][1], 900) }],
    coupons: usual.coupons,
  };
}

export function foodSample(brand = '', kind = '') {
  return BRANDS[kind] ? brandSample(kind, brand, usualSample(brand)) : usualSample(brand);
}

function usualSample(brand) {
  return {
    categories: CATS.map(([name, id]) => ({ name, image: foodPhoto(id, 240) })),
    restaurants: PLACES.map(([name, id, cuisines, time_min, cost_for_two, rating, rating_count, offer, veg_only, featured], i) => ({
      name: i === 0 && brand ? `${brand} Kitchen` : name, image: foodPhoto(id, 700), cuisines, time_min, cost_for_two, rating, rating_count, offer, veg_only, featured,
      closed: false, address: 'Main market', min_order: 99, delivery_fee: 30,
    })),
    dishes: DISHES.map(([place, category, section, name, price, mrp, veg, bestseller, id, large_price, extra1, extra1_price], i) => ({
      place, category, section, name, price, mrp, veg, bestseller, image: foodPhoto(id, 400), large_price, extra1, extra1_price,
      extra2: '', extra2_price: 0, sold_out: false, sold: (DISHES.length - i) * 3,
      description: `Made fresh when you order. ${veg ? 'Pure veg.' : 'Contains non-veg.'}`,
    })),
    banners: [
      { title: 'Hot food in 30 minutes', image: foodPhoto(PIC.table, 800) },
      { title: 'Flat 20% off with TASTY20', image: foodPhoto(PIC.plate, 800) },
      { title: 'Order from your favourites', image: foodPhoto(PIC.hall, 800) },
    ],
    coupons: [{ code: 'TASTY20', percent: 20, max_off: 100, min_total: 199, active: true }, { code: 'WELCOME50', percent: 50, max_off: 75, min_total: 149, active: true }],
  };
}
