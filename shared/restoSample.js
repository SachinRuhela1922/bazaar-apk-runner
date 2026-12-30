// What a new restaurant starts with. The owner changes it in the app.
export function restoSample() {
  const d = (title, category, price, about, veg = 'Veg', tag = '') => ({ title, category, price, about, veg, tag, photo: '', status: 'Available' });
  return {
    dish: [
      d('Paneer Tikka', 'Starters', 320, 'Charred in the tandoor, with mint chutney', 'Veg', 'Bestseller'), d('Hara Bhara Kebab', 'Starters', 260, 'Spinach and green pea kebabs'), d('Chicken Malai Tikka', 'Starters', 390, 'Cashew and cream marinade', 'Non-veg'),
      d('Paneer Lababdar', 'Mains', 340, 'Creamy tomato gravy', 'Veg', 'Chef special'), d('Dal Makhani', 'Mains', 290, 'Slow cooked overnight', 'Veg', 'Bestseller'), d('Butter Chicken', 'Mains', 420, 'Classic, rich and smoky', 'Non-veg'),
      d('Butter Naan', 'Breads', 70, 'Fresh from the clay oven'), d('Veg Dum Biryani', 'Rice', 330, 'Served with raita'), d('Gulab Jamun', 'Desserts', 120, 'Two pieces, served warm'), d('Sweet Lassi', 'Drinks', 110, 'Thick and chilled'),
    ],
    seat: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ title: `Table ${n}`, seats: n % 3 === 0 ? 6 : 4 })),
    offer: [{ title: 'Family Sunday', code: '', about: 'Free dessert on bills over ₹1,500' }],
  };
}
