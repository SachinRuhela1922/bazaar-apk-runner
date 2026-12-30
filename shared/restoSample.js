// What a new restaurant starts with. The owner changes it in the app.
// One starting menu for each kind of restaurant. Photos are Unsplash links; the owner changes them.
const pic = (id) => (id ? `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=70` : '');
const PIC = {
  paneer: '1631452180519-c014fe946bc7', curry: '1585937421612-70a008356fbe', thali: '1546833999-b9f581a1996d', biryani: '1563379091339-03b21ab4a4f8', dosa: '1668236543090-82eba5ee5976',
  coffee: '1509042239860-f550ce710b93', shake: '1572490122747-3968b75cc699', sandwich: '1528735602780-2552fd46c7af', cake: '1617305855058-336d24456869', cupcake: '1576618148400-f54bed99fcfd',
  sweets: '1708782343574-b9d0dc6dd112', salad: '1512621776951-a57141f2eefd', spread: '1504674900247-0877df9cc836', pasta: '1621996346565-e3dbc646d9a9', icecream: '1563805042-7684c019e1cb',
};
// [name, category, price, about, photo, tag, Veg or Non-veg]
const MENUS = {
  '': [
    ['Paneer Tikka', 'Starters', 320, 'Charred in the tandoor, with mint chutney', 'paneer', 'Bestseller'], ['Hara Bhara Kebab', 'Starters', 260, 'Spinach and green pea kebabs', 'salad'], ['Chicken Malai Tikka', 'Starters', 390, 'Cashew and cream marinade', 'spread', '', 'Non-veg'],
    ['Paneer Lababdar', 'Mains', 340, 'Creamy tomato gravy', 'curry', 'Chef special'], ['Dal Makhani', 'Mains', 290, 'Slow cooked overnight', 'thali', 'Bestseller'], ['Butter Chicken', 'Mains', 420, 'Classic, rich and smoky', 'curry', '', 'Non-veg'],
    ['Butter Naan', 'Breads', 70, 'Fresh from the clay oven', ''], ['Veg Dum Biryani', 'Rice', 330, 'Served with raita', 'biryani'], ['Gulab Jamun', 'Desserts', 120, 'Two pieces, served warm', 'sweets'], ['Sweet Lassi', 'Drinks', 110, 'Thick and chilled', 'shake'],
  ],
  fine: [
    ['Truffle Paneer', 'Starters', 620, 'Charcoal grilled, truffle butter', 'paneer', 'Chef special'], ['Garden Salad', 'Starters', 420, 'Seasonal greens, citrus dressing', 'salad'], ['Lamb Shank', 'Mains', 890, 'Slow braised for six hours', 'curry', 'Signature', 'Non-veg'],
    ['Sea Bass', 'Mains', 980, 'Lemon butter and greens', 'spread', '', 'Non-veg'], ['Wild Mushroom Pasta', 'Mains', 640, 'Fresh pasta, parmesan', 'pasta'], ['Dum Biryani', 'Mains', 720, 'Sealed handi, saffron rice', 'biryani', 'Bestseller'],
    ['Saffron Kulfi', 'Desserts', 340, 'Pistachio crumb', 'icecream'], ['Chocolate Torte', 'Desserts', 380, 'Dark chocolate, sea salt', 'cake'],
  ],
  cafe: [
    ['Flat White', 'Coffee', 180, 'Double shot, silky milk', 'coffee', 'Bestseller'], ['Cold Brew', 'Coffee', 210, 'Steeped for 18 hours', 'coffee'], ['Cold Coffee Shake', 'Coffee', 220, 'With ice cream', 'shake', 'Summer pick'],
    ['Grilled Sandwich', 'Bites', 240, 'Sourdough, cheese and greens', 'sandwich', 'Bestseller'], ['Creamy Pasta', 'Bites', 290, 'Tomato cream sauce', 'pasta'], ['Green Salad', 'Bites', 230, 'Light and fresh', 'salad'],
    ['Chocolate Cake', 'Bakery', 190, 'A rich slice', 'cake', 'Baked today'], ['Cupcake', 'Bakery', 120, 'Vanilla cream', 'cupcake'],
  ],
  dhaba: [
    ['Dal Tadka', 'Sabzi', 160, 'Desi ghee ka tadka', 'thali', 'Bestseller'], ['Kadhai Paneer', 'Sabzi', 240, 'Thick masala, full plate', 'paneer', 'Chef special'], ['Sarson Saag', 'Sabzi', 220, 'With white butter', 'curry'],
    ['Tandoori Chicken', 'Tandoor', 280, 'Half, with onion and chutney', 'spread', 'Bestseller', 'Non-veg'], ['Tandoori Roti', 'Tandoor', 20, 'Straight from the tandoor', ''], ['Butter Naan', 'Tandoor', 60, 'Soft and buttery', ''],
    ['Veg Biryani', 'Rice', 200, 'With raita', 'biryani'], ['Big Lassi', 'Drinks', 80, 'Kulhad wali', 'shake'],
  ],
  south: [
    ['Masala Dosa', 'Dosa', 120, 'With sambar and two chutneys', 'dosa', 'Bestseller'], ['Ghee Roast Dosa', 'Dosa', 150, 'Thin and crisp', 'dosa', 'Chef special'], ['Idli Vada', 'Tiffin', 90, 'Two idli and one vada', ''],
    ['Ghee Pongal', 'Tiffin', 110, 'Pepper and cashew', ''], ['South Meals', 'Meals', 180, 'Unlimited sambar and rasam', 'thali', 'Lunch favourite'], ['Lemon Rice', 'Meals', 100, 'With peanut and curry leaf', ''],
    ['Filter Coffee', 'Drinks', 50, 'Strong, in a tumbler', 'coffee', 'Must try'], ['Badam Milk', 'Drinks', 70, 'Served chilled', 'shake'],
  ],
  sweets: [
    ['Kaju Katli', 'Sweets', 480, '500 g box', 'sweets', 'Bestseller'], ['Motichoor Laddu', 'Sweets', 260, '500 g box', 'sweets', 'Festive'], ['Rasgulla', 'Sweets', 280, '1 kg tin', ''],
    ['Kulfi Falooda', 'Cold', 110, 'Rabri and rose', 'icecream', 'Must try'], ['Badam Shake', 'Cold', 120, 'Thick and chilled', 'shake'], ['Samosa', 'Snacks', 40, 'Two pieces with chutney', ''],
    ['Veg Sandwich', 'Snacks', 90, 'Grilled', 'sandwich'], ['Celebration Cake', 'Bakery', 550, 'Half kg', 'cake'],
  ],
};
const OFFERS = {
  '': ['Family Sunday', 'Free dessert on bills over ₹1,500'], fine: ['Weekend tasting', 'Five courses for two'], cafe: ['Happy hours', 'Second coffee at half price, 3 to 6 PM'],
  dhaba: ['Family thali', 'Free lassi with every family order'], south: ['Morning tiffin', 'Free filter coffee before 10 AM'], sweets: ['Festive box', '10% off on orders over 2 kg'],
};

export function restoSample(kind = '') {
  const key = Object.hasOwn(MENUS, kind) ? kind : '';
  return {
    dish: MENUS[key].map(([title, category, price, about, photo, tag = '', veg = 'Veg']) => ({ title, category, price, about, veg, tag, photo: pic(PIC[photo]), status: 'Available' })),
    seat: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ title: `Table ${n}`, seats: n % 3 === 0 ? 6 : 4 })),
    offer: [{ title: OFFERS[key][0], code: '', about: OFFERS[key][1] }],
  };
}
