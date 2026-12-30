import { kindSample } from './kinds.js';

// What a new hotel starts with. The owner changes it in the app. Photos are from Unsplash.
export const HOTEL_PHOTOS = {
  front: 'https://images.unsplash.com/photo-1695956353120-54ce5e91632b?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8MXx8dWRhaXB1ciUyMHBhbGFjZSUyMGhvdGVsJTIwbGFrZXxlbnwxfHx8fDE3OTg2MDg3MjV8MA&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
  arch: 'https://images.unsplash.com/photo-1786905831803-ad91e474c77f?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Mnx8cmFqYXN0aGFuJTIwaGF2ZWxpJTIwYXJjaGVzJTIwY291cnR5YXJkfGVufDF8fHx8MTc5ODYwODcyNXww&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
  deluxe: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8MXx8bHV4dXJ5JTIwaG90ZWwlMjByb29tJTIwYmVkfGVufDF8fHx8MTc5ODYwODcyNnww&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
  lake: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8NHx8bHV4dXJ5JTIwaG90ZWwlMjByb29tJTIwYmVkfGVufDF8fHx8MTc5ODYwODcyNnww&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
  suite: 'https://images.unsplash.com/photo-1797397170665-51175fd2aea7?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Mnx8aGVyaXRhZ2UlMjBob3RlbCUyMHN1aXRlfGVufDF8fHx8MTc5ODYwODcyNnww&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
  bath: 'https://images.unsplash.com/photo-1776525433347-13ffc965601a?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8MXx8bHV4dXJ5JTIwaG90ZWwlMjBiYXRocm9vbXxlbnwxfHx8fDE3OTg2MDg3Mjd8MA&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
  room: 'https://images.unsplash.com/photo-1711059985570-4c32ed12a12c?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8M3x8bHV4dXJ5JTIwaG90ZWwlMjByb29tJTIwYmVkfGVufDF8fHx8MTc5ODYwODcyNnww&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
  pool: 'https://images.unsplash.com/photo-1572331165267-854da2b10ccc?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8MXx8aG90ZWwlMjBzd2ltbWluZyUyMHBvb2wlMjBzdW5zZXR8ZW58MXx8fHwxNzk4NjA4NzI3fDA&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
  thali: 'https://images.unsplash.com/photo-1794468506608-c3a94c2646e1?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8MXx8aW5kaWFuJTIwdGhhbGklMjByZXN0YXVyYW50fGVufDF8fHx8MTc5ODYwODcyOHww&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
  meal: 'https://images.unsplash.com/photo-1794468507075-7a1e7801c89e?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8Mnx8aW5kaWFuJTIwdGhhbGklMjByZXN0YXVyYW50fGVufDF8fHx8MTc5ODYwODcyOHww&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
  breakfast: 'https://images.unsplash.com/photo-1646473224733-780716f42c80?ixid=M3wxMTcwMTE0fDB8MXxzZWFyY2h8M3x8aG90ZWwlMjBicmVha2Zhc3QlMjB0cmF5fGVufDF8fHx8MTc5ODYwODcyOXww&ixlib=rb-4.1.0&w=900&q=75&fit=crop',
};

export function hotelSample(kind = '') {
  return kindSample('hotel', kind, usual());
}

function usual() {
  const k = (title, price, guests, bed, size, about, photo, photo2) => ({ title, price, guests, bed, size, about, photo: HOTEL_PHOTOS[photo], photo2: HOTEL_PHOTOS[photo2] });
  const dish = (title, category, price, about, photo) => ({ title, category, price, about, photo: HOTEL_PHOTOS[photo], status: 'Available' });
  const rooms = (kind, floor, numbers) => numbers.map((n) => ({ title: String(n), kind, floor, status: 'Free' }));
  return {
    kind: [
      k('Lake view room', 6800, 2, 'King bed', '32 m²', 'A king bed beside a wide window, with the morning light on the lake.', 'lake', 'bath'),
      k('Courtyard room', 4200, 3, 'Queen bed', '26 m²', 'On the quiet side of the house, opening to the courtyard.', 'deluxe', 'room'),
      k('Family suite', 11500, 5, 'King and twin beds', '58 m²', 'A sitting room and two sleeping spaces under a high ceiling.', 'suite', 'bath'),
    ],
    room: [...rooms('Courtyard room', 'First floor', [101, 102, 103, 104, 105, 106]), ...rooms('Lake view room', 'Second floor', [201, 202, 203, 204, 205, 206]), ...rooms('Family suite', 'Third floor', [301, 302, 303])],
    dish: [
      dish('Rajasthani thali', 'Lunch and dinner', 520, 'Dal baati, gatte, ker sangri and sweets', 'thali'),
      dish('Home thali', 'Lunch and dinner', 390, 'Two sabzi, dal, rice and roti', 'meal'),
      dish('Breakfast tray', 'Breakfast', 450, 'Poha, fruit, juice and coffee', 'breakfast'),
    ],
    extra: [{ title: 'Airport pickup', price: 900, about: 'A car waits at the airport' }, { title: 'Rooftop dinner', price: 1800, about: 'Thali for two under the sky' }, { title: 'Anniversary setup', price: 1500, about: 'Flowers and cake in the room' }],
    offer: [{ title: 'Winter stay', code: 'WINTER', percent: 10, nights: 2, status: 'Live' }],
  };
}
