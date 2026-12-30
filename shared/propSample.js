// What a new property app starts with, for each kind of business. The owner changes it in the app.
// Photos are from Unsplash.
const PHOTOS = {
 "modern apartment building": [
  "https://images.unsplash.com/photo-1515263487990-61b07816b324?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8MXx8bW9kZXJuJTIwYXBhcnRtZW50JTIwYnVpbGRpbmd8ZW58MXwwfHx8MTc5ODYxODY5N3ww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1624204386084-dd8c05e32226?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Mnx8bW9kZXJuJTIwYXBhcnRtZW50JTIwYnVpbGRpbmd8ZW58MXwwfHx8MTc5ODYxODY5N3ww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1460317442991-0ec209397118?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8M3x8bW9kZXJuJTIwYXBhcnRtZW50JTIwYnVpbGRpbmd8ZW58MXwwfHx8MTc5ODYxODY5N3ww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1543071293-d91175a68672?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NHx8bW9kZXJuJTIwYXBhcnRtZW50JTIwYnVpbGRpbmd8ZW58MXwwfHx8MTc5ODYxODY5N3ww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1534655610770-dd69616f05ff?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NXx8bW9kZXJuJTIwYXBhcnRtZW50JTIwYnVpbGRpbmd8ZW58MXwwfHx8MTc5ODYxODY5N3ww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1516501312919-d0cb0b7b60b8?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Nnx8bW9kZXJuJTIwYXBhcnRtZW50JTIwYnVpbGRpbmd8ZW58MXwwfHx8MTc5ODYxODY5N3ww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1774311237295-a65a4c1ff38a?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8N3x8bW9kZXJuJTIwYXBhcnRtZW50JTIwYnVpbGRpbmd8ZW58MXwwfHx8MTc5ODYxODY5N3ww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1525953776754-6c4b7ee655ab?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8OHx8bW9kZXJuJTIwYXBhcnRtZW50JTIwYnVpbGRpbmd8ZW58MXwwfHx8MTc5ODYxODY5N3ww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800"
 ],
 "apartment living room": [
  "https://images.unsplash.com/photo-1613575831056-0acd5da8f085?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8MXx8YXBhcnRtZW50JTIwbGl2aW5nJTIwcm9vbXxlbnwxfDB8fHwxNzk4NjE4Njk3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1630699144867-37acec97df5a?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Mnx8YXBhcnRtZW50JTIwbGl2aW5nJTIwcm9vbXxlbnwxfDB8fHwxNzk4NjE4Njk3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1665249934445-1de680641f50?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8M3x8YXBhcnRtZW50JTIwbGl2aW5nJTIwcm9vbXxlbnwxfDB8fHwxNzk4NjE4Njk3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1630699144919-681cf308ae82?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NHx8YXBhcnRtZW50JTIwbGl2aW5nJTIwcm9vbXxlbnwxfDB8fHwxNzk4NjE4Njk3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1612419299101-6c294dc2901d?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NXx8YXBhcnRtZW50JTIwbGl2aW5nJTIwcm9vbXxlbnwxfDB8fHwxNzk4NjE4Njk3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1630699375895-fe5996d163ee?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Nnx8YXBhcnRtZW50JTIwbGl2aW5nJTIwcm9vbXxlbnwxfDB8fHwxNzk4NjE4Njk3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1629042306558-7d1e15cc02fa?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8N3x8YXBhcnRtZW50JTIwbGl2aW5nJTIwcm9vbXxlbnwxfDB8fHwxNzk4NjE4Njk3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1560448076-957f79776e95?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8OHx8YXBhcnRtZW50JTIwbGl2aW5nJTIwcm9vbXxlbnwxfDB8fHwxNzk4NjE4Njk3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800"
 ],
 "modern office interior": [
  "https://images.unsplash.com/photo-1497366811353-6870744d04b2?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8MXx8bW9kZXJuJTIwb2ZmaWNlJTIwaW50ZXJpb3J8ZW58MXwwfHx8MTc5ODYxODY5OHww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1497366754035-f200968a6e72?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Mnx8bW9kZXJuJTIwb2ZmaWNlJTIwaW50ZXJpb3J8ZW58MXwwfHx8MTc5ODYxODY5OHww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1559136555-9303baea8ebd?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8M3x8bW9kZXJuJTIwb2ZmaWNlJTIwaW50ZXJpb3J8ZW58MXwwfHx8MTc5ODYxODY5OHww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1556761175-4b46a572b786?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NHx8bW9kZXJuJTIwb2ZmaWNlJTIwaW50ZXJpb3J8ZW58MXwwfHx8MTc5ODYxODY5OHww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1715593949273-09009558300a?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NXx8bW9kZXJuJTIwb2ZmaWNlJTIwaW50ZXJpb3J8ZW58MXwwfHx8MTc5ODYxODY5OHww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1524758631624-e2822e304c36?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Nnx8bW9kZXJuJTIwb2ZmaWNlJTIwaW50ZXJpb3J8ZW58MXwwfHx8MTc5ODYxODY5OHww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1706074797611-a02f9ed06439?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8N3x8bW9kZXJuJTIwb2ZmaWNlJTIwaW50ZXJpb3J8ZW58MXwwfHx8MTc5ODYxODY5OHww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1706074793638-da28b90ea8ae?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8OHx8bW9kZXJuJTIwb2ZmaWNlJTIwaW50ZXJpb3J8ZW58MXwwfHx8MTc5ODYxODY5OHww&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800"
 ],
 "villa house exterior": [
  "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8MXx8dmlsbGElMjBob3VzZSUyMGV4dGVyaW9yfGVufDF8MHx8fDE3OTg2MTg2OTh8MA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1688653802629-5360086bf632?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Mnx8dmlsbGElMjBob3VzZSUyMGV4dGVyaW9yfGVufDF8MHx8fDE3OTg2MTg2OTh8MA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8M3x8dmlsbGElMjBob3VzZSUyMGV4dGVyaW9yfGVufDF8MHx8fDE3OTg2MTg2OTh8MA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1706808849780-7a04fbac83ef?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NHx8dmlsbGElMjBob3VzZSUyMGV4dGVyaW9yfGVufDF8MHx8fDE3OTg2MTg2OTh8MA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1670589953882-b94c9cb380f5?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NXx8dmlsbGElMjBob3VzZSUyMGV4dGVyaW9yfGVufDF8MHx8fDE3OTg2MTg2OTh8MA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1723110994499-df46435aa4b3?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Nnx8dmlsbGElMjBob3VzZSUyMGV4dGVyaW9yfGVufDF8MHx8fDE3OTg2MTg2OTh8MA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1622015663319-e97e697503ee?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8N3x8dmlsbGElMjBob3VzZSUyMGV4dGVyaW9yfGVufDF8MHx8fDE3OTg2MTg2OTh8MA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1679364297777-1db77b6199be?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8OHx8dmlsbGElMjBob3VzZSUyMGV4dGVyaW9yfGVufDF8MHx8fDE3OTg2MTg2OTh8MA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800"
 ],
 "green farmland aerial": [
  "https://images.unsplash.com/photo-1514864151880-d1bef4892f29?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8MXx8Z3JlZW4lMjBmYXJtbGFuZCUyMGFlcmlhbHxlbnwxfDB8fHwxNzk4NjE4Njk5fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1516822277566-bb38424a2b77?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Mnx8Z3JlZW4lMjBmYXJtbGFuZCUyMGFlcmlhbHxlbnwxfDB8fHwxNzk4NjE4Njk5fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1580738204555-8686f3a2db43?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8M3x8Z3JlZW4lMjBmYXJtbGFuZCUyMGFlcmlhbHxlbnwxfDB8fHwxNzk4NjE4Njk5fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1603697237145-4a77a9ce810f?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NHx8Z3JlZW4lMjBmYXJtbGFuZCUyMGFlcmlhbHxlbnwxfDB8fHwxNzk4NjE4Njk5fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1511802269876-bf873cc7b2c5?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NXx8Z3JlZW4lMjBmYXJtbGFuZCUyMGFlcmlhbHxlbnwxfDB8fHwxNzk4NjE4Njk5fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1525858628969-2c3e8d8e1b42?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Nnx8Z3JlZW4lMjBmYXJtbGFuZCUyMGFlcmlhbHxlbnwxfDB8fHwxNzk4NjE4Njk5fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1422651355218-53453822ebb8?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8N3x8Z3JlZW4lMjBmYXJtbGFuZCUyMGFlcmlhbHxlbnwxfDB8fHwxNzk4NjE4Njk5fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800",
  "https://images.unsplash.com/photo-1488354028423-039ac1e23357?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8OHx8Z3JlZW4lMjBmYXJtbGFuZCUyMGFlcmlhbHxlbnwxfDB8fHwxNzk4NjE4Njk5fDA&ixlib=rb-4.1.0&auto=format&fit=crop&q=70&w=800"
 ]
};

const B = 'modern apartment building', L = 'apartment living room', O = 'modern office interior', V = 'villa house exterior', F = 'green farmland aerial';
const pic = (q, i) => PHOTOS[q][i];

const row = (title, deal, type, price, area, locality, photo, more = {}) => ({ title, deal, type, price, area, locality, photo, status: 'Available', ...more });
const info = (title, about, address, photo, more = {}) => [{ title, about, address, phone: '98xxxxxx00', photo, ...more }];

const SAMPLES = {
  dealer: () => ({
    listing: [
      row('4 BHK villa, Sector 57', 'Sale', 'Villa', 23500000, 2850, 'Sector 57', pic(V, 1), { beds: 4, facing: 'East', photo2: pic(L, 0), about: 'Corner villa with a garden and two car parks, close to the metro road.' }),
      row('2 BHK, Palm Residency', 'Sale', 'Flat', 8600000, 1180, 'Sector 46', pic(B, 2), { beds: 2, facing: 'North', photo2: pic(L, 4), about: 'Seventh floor, lift and power backup, ready to move.' }),
      row('3 BHK builder floor', 'Sale', 'House', 14200000, 1640, 'DLF Phase 3', pic(B, 3), { beds: 3, facing: 'East', photo2: pic(L, 2), about: 'First floor with stilt parking in a gated lane.' }),
      row('Pool villa, Golf Course Ext.', 'Sale', 'Villa', 46000000, 4200, 'Sector 65', pic(V, 0), { beds: 5, facing: 'North East', photo2: pic(L, 7), about: 'Private pool, staff room and a terrace lounge.' }),
      row('2 BHK on rent, Sector 52', 'Rent', 'Flat', 28000, 1100, 'Sector 52', pic(L, 6), { beds: 2, deposit: 56000, about: 'Furnished, near the market.' }),
    ],
    info: info('Makaan Point', 'Flats, villas and floors, bought and sold.', 'Shop 12, Galleria Market, Gurugram', pic(V, 4)),
  }),
  rental: () => ({
    listing: [
      row('2 BHK, furnished', 'Rent', 'Flat', 24000, 1050, 'Sector 46', pic(L, 4), { beds: 2, deposit: 48000, about: 'Sofa, beds, fridge and washing machine. Family preferred.' }),
      row('1 BHK, semi furnished', 'Rent', 'Flat', 16500, 620, 'DLF Phase 3', pic(L, 2), { beds: 1, deposit: 33000, about: 'Sunny balcony, 8 minutes from the metro.' }),
      row('Single room PG with meals', 'Rent', 'PG', 8500, 150, 'Sector 14', pic(L, 0), { beds: 1, deposit: 8500, about: 'Three meals, wifi and laundry included.' }),
      row('Twin sharing PG', 'Rent', 'PG', 11000, 220, 'Sushant Lok', pic(L, 7), { beds: 1, deposit: 11000, about: 'Air conditioned, two to a room, housekeeping daily.' }),
      row('Room with kitchen', 'Rent', 'Room', 9500, 240, 'Sector 31', pic(L, 6), { beds: 1, deposit: 9500, about: 'Separate entry, water and power meter.' }),
    ],
    info: info('NestRent', 'Flats, rooms and PG on rent.', 'Near Huda City Centre, Gurugram', pic(B, 4)),
  }),
  builder: () => ({
    listing: [9, 8, 7, 6, 5, 4].flatMap((floor) => [1, 2, 3, 4].map((u) => row(`Flat ${floor}0${u}, Tower A`, 'Sale', 'Flat', (u < 3 ? 14200000 : 11800000) + (floor - 4) * 100000, u < 3 ? 1640 : 1320, 'Sector 92', pic(L, u < 3 ? 4 : 2), { beds: u < 3 ? 3 : 2, floor: String(floor), code: `${floor}0${u}`, facing: u % 2 ? 'East' : 'Park', status: (floor * 3 + u * 5) % 4 === 0 ? 'Sold' : 'Available', about: 'Two balconies, modular kitchen and one covered car park.' }))),
    info: info('Aravali Heights', '2 and 3 BHK homes facing the park.', 'Sector 92, Gurugram', pic(B, 0), { progress: 68 }),
    update: [{ title: 'Tower A: 9th floor slab done', text: 'Brickwork has started on floors 4 to 6.', photo: pic(B, 1) }, { title: 'Sample flat is open', text: 'Visit any day from 10 AM to 6 PM.', photo: pic(L, 4) }],
  }),
  commercial: () => ({
    listing: [
      row('Cyber Hub, 4th floor', 'Lease', 'Office', 180000, 2000, 'DLF Cyber City', pic(O, 0), { photo2: pic(O, 4), about: 'Fitted office with 24 seats, two meeting rooms and a pantry.' }),
      row('Golf Course Road suite', 'Lease', 'Office', 72000, 850, 'Golf Course Road', pic(O, 5), { about: 'Ten seats and one cabin, ready to use.' }),
      row('Udyog Vihar floor', 'Lease', 'Office', 210000, 3400, 'Udyog Vihar', pic(O, 3), { about: 'Open floor with cafeteria access.' }),
      row('Sector 29 market shop', 'Lease', 'Shop', 65000, 420, 'Sector 29', pic(O, 7), { about: 'Ground floor, road facing.' }),
      row('Manesar warehouse', 'Lease', 'Warehouse', 360000, 12000, 'IMT Manesar', pic(O, 1), { about: 'Loading dock and 30 ft height.' }),
    ],
    info: info('Deskline', 'Offices, shops and warehouses on lease and sale.', 'Udyog Vihar Phase 4, Gurugram', pic(O, 2)),
  }),
  plots: () => ({
    listing: Array.from({ length: 20 }, (_, i) => i + 1).map((no) => {
      const corner = [1, 5, 16, 20].includes(no);
      return row(`Plot ${no}`, 'Sale', 'Plot', corner ? 3200000 : 2700000, 150, 'Sohna Road', pic(F, no % 8), { code: String(no), facing: corner ? 'Corner, East' : no % 2 ? 'East' : 'West', status: [3, 4, 8, 12, 17].includes(no) ? 'Sold' : 'Available', about: '30 x 45 ft plot, size in gaj.' });
    }),
    info: info('Green Valley Enclave', 'A plotted colony with 9 m and 12 m roads.', 'Sohna Road, Gurugram', pic(F, 6)),
    update: [{ title: 'Road work finished', text: 'The 12 m road is ready. Street lights go in next.', photo: pic(F, 7) }],
  }),
};

export const propSample = (kind = '') => (SAMPLES[kind] || SAMPLES.dealer)();
