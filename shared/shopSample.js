// Sample categories, products, banners and a coupon for a new shop, so it opens full instead of empty.
// Photos are Unsplash links; the shop owner replaces them with their own.
export const shopPhoto = (id, w = 600) => (id ? `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75` : '');

// kind: { hero: [photo ids], items: [[category, name, brand, price, mrp, rating, photo id, sizes]] }
const KINDS = {
  grocery: { hero: ['1542838132-92c53300491e', '1550989460-0adf9ea622e2'], items: [
    ['Vegetables', 'Fresh vegetable basket', 'Farm Fresh', 199, 249, 4.6, '1627989147125-a004d05946d3', ''],
    ['Fruits', 'Seasonal fruit box', 'Farm Fresh', 299, 360, 4.7, '1584559582128-b8be739912e1', '1 kg, 2 kg'],
    ['Staples', 'Premium dals', 'Sharma Mills', 160, 180, 4.4, '1615485290628-c5033c657a8c', '500 g, 1 kg'],
    ['Staples', 'Masala jar set', 'Desi Spice', 449, 599, 4.8, '1586585571612-bbc4176c9bf2', ''],
    ['Vegetables', 'Green leafy pack', 'Farm Fresh', 89, 110, 4.3, '1488459716781-31db52582fe9', ''],
    ['Fruits', 'Juicy fruit combo', 'Orchard', 249, 300, 4.5, '1597362925123-77861d3fbac7', ''],
  ] },
  fashion: { hero: ['1483985988355-763728e1935b', '1441984904996-e0b6ba687e04'], items: [
    ['Women', 'Summer dress', 'Studio', 1299, 1999, 4.6, '1567401893414-76b7b1e5a7a5', 'S, M, L, XL'],
    ['Men', 'Linen shirt', 'Everyday', 899, 1499, 4.7, '1594938291221-94f18cbb5660', 'S, M, L, XL'],
    ['Men', 'City jacket', 'Northside', 1999, 2999, 4.8, '1558769132-cb1aea458c5e', 'M, L, XL'],
    ['Women', 'Weekend top', 'Basics', 999, 1499, 4.3, '1595665593673-bf1ad72905c0', 'S, M, L'],
    ['Shoes', 'Street sneakers', 'Stride', 1499, 2199, 4.5, '1661336509673-910e946daf56', '6, 7, 8, 9, 10'],
    ['Women', 'Classic coat', 'Studio', 2499, 3999, 4.9, '1445205170230-053b83016050', 'S, M, L'],
  ] },
  electronics: { hero: ['1512486130939-2c4f79935e4f', '1511707171634-5f897ff02aa9'], items: [
    ['Mobiles', 'Smartphone 5G', 'Nova', 14999, 18999, 4.4, '1511707171634-5f897ff02aa9', '6/128 GB, 8/256 GB'],
    ['Audio', 'Wireless headphones', 'Echo', 1999, 3499, 4.5, '1638803782506-d975a6809f43', ''],
    ['Wearables', 'Smart watch', 'Pulse', 2499, 4999, 4.2, '1575311373937-040b8e1fd5b6', ''],
    ['Computers', 'Slim laptop', 'Nova', 42999, 52999, 4.6, '1512486130939-2c4f79935e4f', ''],
  ] },
  food: { hero: ['1504674900247-0877df9cc836', '1512621776951-a57141f2eefd'], items: [
    ['Cakes', 'Chocolate cake', 'Home Bakery', 549, 650, 4.8, '1617305855058-336d24456869', '500 g, 1 kg'],
    ['Pizza', 'Pepperoni pizza', 'Oven Story', 329, 399, 4.5, '1628840042765-356cda07504e', 'Medium, Large'],
    ['Sweets', 'Mithai box', 'Mishthan', 399, 450, 4.6, '1708782343574-b9d0dc6dd112', '250 g, 500 g'],
    ['Cakes', 'Cupcake set of 6', 'Home Bakery', 299, 360, 4.7, '1576618148400-f54bed99fcfd', ''],
  ] },
  beauty: { hero: ['1596462502278-27bfdc403348', '1594125311687-3b1b3eafa9f4'], items: [
    ['Skin care', 'Daily serum', 'Glow Co', 499, 699, 4.5, '1664216294580-079bc527ae49', '30 ml, 50 ml'],
    ['Makeup', 'Brush and blush set', 'Blush', 799, 999, 4.4, '1596462502278-27bfdc403348', ''],
    ['Fragrance', 'Eau de parfum', 'Mira', 1299, 1799, 4.6, '1594125311687-3b1b3eafa9f4', '50 ml, 100 ml'],
    ['Skin care', 'Soft face cream', 'Glow Co', 349, 449, 4.3, '1585945037805-5fd82c2e60b1', ''],
  ] },
  home: { hero: ['1691480152351-4b3f2c89ccff', '1629949009765-40fc74c9ec21'], items: [
    ['Furniture', 'Leather sofa', 'Casa', 24999, 32999, 4.6, '1691480152351-4b3f2c89ccff', ''],
    ['Lighting', 'Table lamp', 'Lumen', 1299, 1799, 4.4, '1580130281320-0ef0754f2bf7', ''],
    ['Decor', 'Indoor plant with pot', 'Green Nest', 449, 599, 4.7, '1634886153044-17aff58eb865', ''],
    ['Decor', 'Cushion set', 'Casa', 699, 999, 4.3, '1629949009765-40fc74c9ec21', ''],
  ] },
  general: { hero: ['1441986300917-64674bd600d8', '1445205170230-053b83016050'], items: [
    ['Gadgets', 'Wireless headphones', 'Echo', 1999, 3499, 4.5, '1638803782506-d975a6809f43', ''],
    ['Gadgets', 'Smart watch', 'Pulse', 2499, 4999, 4.3, '1575311373937-040b8e1fd5b6', ''],
    ['Fashion', 'Street sneakers', 'Stride', 1499, 2199, 4.6, '1661336509673-910e946daf56', '6, 7, 8, 9, 10'],
    ['Home', 'Indoor plant with pot', 'Green Nest', 449, 599, 4.7, '1634886153044-17aff58eb865', ''],
    ['Fashion', 'City jacket', 'Northside', 1999, 2999, 4.8, '1558769132-cb1aea458c5e', 'M, L, XL'],
    ['Home', 'Table lamp', 'Lumen', 1299, 1799, 4.4, '1580130281320-0ef0754f2bf7', ''],
    ['Fashion', 'Summer dress', 'Studio', 1299, 1999, 4.6, '1567401893414-76b7b1e5a7a5', 'S, M, L, XL'],
    ['Home', 'Cushion set', 'Casa', 699, 999, 4.3, '1629949009765-40fc74c9ec21', ''],
  ] },
};

export function shopSample(kind) {
  const found = KINDS[kind] || KINDS.general;
  const categories = [...new Set(found.items.map((i) => i[0]))].map((name) => ({ name, image: shopPhoto(found.items.find((i) => i[0] === name)[6], 200) }));
  const products = found.items.map(([category, name, brand, price, mrp, rating, id, sizes], n) => ({
    category, name, brand, price, mrp, rating, sizes, image: shopPhoto(id), stock: 20, featured: n % 2 === 0,
    description: `${name} from ${brand}. This is a sample product: change the details and photo in Shop admin.`,
  }));
  const banners = found.hero.map((id, n) => ({ title: n ? 'Free delivery from ₹499' : 'Welcome offer: use code WELCOME10', image: shopPhoto(id, 900) }));
  return { categories, products, banners, coupon: { code: 'WELCOME10', percent: 10, max_off: 100, min_total: 199, active: true } };
}
