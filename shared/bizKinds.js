// Rentals, project businesses, courier, visiting card, directory and marketplace: what each one looks like and sells.
// One row per app. `engine` decides how it works; everything else is its own look and content.

const pic = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=70&w=800`;

const LIGHT = { dark: false, surface: '#F7F8FA', card: '#FFFFFF', ink: '#111827', mut: '#6B7280', line: '#E7EAEF' };
const dark = (surface, card, line) => ({ dark: true, surface, card, line, ink: '#F6F5F2', mut: '#9A9AA2' });
const kind = (more) => ({ ...LIGHT, serif: false, on: '#FFFFFF', cats: [], flow: [], how: [], deposit: 0, staff: '', slots: [], ...more, tone: more.tone || more.color, photos: [] });

export const BIZ_KINDS = [
  kind({ id: 'carrental', engine: 'rent', label: 'Car rental', name: 'DriveEasy', words: 'car rentals?|car on rent|self drive|rent a car|gaadi kiraye', ...dark('#101012', '#1A1A1E', '#2C2C33'), color: '#FF5A36', soft: '#35201B',
    head: 'Self drive cars, ready when you are', tagline: 'Self drive car rental', action: 'Browse cars', icon: 'car', staff: 'Fleet staff', flow: ['Requested', 'Documents checked', 'Picked up', 'Returned'], deposit: 3000, cats: ['Hatchback', 'Sedan', 'SUV'],
    how: ['Pick a car and days', 'Show your licence', 'Drive away'],
    items: [['Maruti Swift', 'Manual, Petrol, 5 seats', 1499, 'Hatchback'], ['Honda City', 'Automatic, Petrol, 5 seats', 2299, 'Sedan'], ['Hyundai Creta', 'Automatic, Diesel, 5 seats', 2999, 'SUV'], ['Mahindra XUV700', 'Automatic, Diesel, 7 seats', 3999, 'SUV']] }),
  kind({ id: 'bikerental', engine: 'rent', label: 'Bike rental', name: 'RideOut', words: 'bike rentals?|bike on rent|scooter rentals?|scooty on rent|rent a bike|two wheeler rentals?', surface: '#FFFBF0', color: '#E5A100', soft: '#FFF0C7', on: '#1F1600', tone: '#8A6100',
    head: 'Two wheels, by the day', tagline: 'Bike and scooter rental', action: 'Browse bikes', icon: 'bike', staff: 'Fleet staff', flow: ['Requested', 'Documents checked', 'Picked up', 'Returned'], deposit: 1000, cats: ['Scooter', 'Cruiser', 'Sport'],
    how: ['Pick a bike and days', 'Show your licence', 'Ride away'],
    items: [['Honda Activa', '110 cc, Automatic, 2 helmets', 399, 'Scooter'], ['Royal Enfield Classic', '350 cc, Manual, Touring', 1199, 'Cruiser'], ['Yamaha R15', '155 cc, Manual, Sport', 899, 'Sport'], ['TVS Jupiter', '110 cc, Automatic, Storage', 349, 'Scooter']] }),
  kind({ id: 'interior', engine: 'project', label: 'Interior designer', name: 'Studio Nest', words: 'interior( design(er)?)?', surface: '#FAF7F1', line: '#E9E3D8', color: '#8A6A45', soft: '#EFE7DB', serif: true,
    head: 'Rooms that feel like you', tagline: 'Interior design studio', action: 'Plan my home', icon: 'sofa', staff: 'Designer', flow: ['Enquiry', 'Site visit', 'Design', 'Work on site', 'Handover'],
    how: ['Free site visit', 'A design you approve', 'We build, you track'],
    items: [['Modular kitchen', 'Layout, cabinets, hardware and fitting', 180000, '6 weeks'], ['Living room makeover', 'Ceiling, lighting, furniture and paint', 125000, '4 weeks'], ['Full 2 BHK', 'Design and execution of every room', 650000, '12 weeks']] }),
  kind({ id: 'event', engine: 'project', label: 'Event management', name: 'Spotlight Events', words: 'event (management|planner|company|booking)|events? app', ...dark('#0E0A17', '#191427', '#2D2644'), color: '#A855F7', soft: '#2B1B45',
    head: 'Events people talk about', tagline: 'Corporate and private events', action: 'Plan my event', icon: 'spark', staff: 'Event team', flow: ['Enquiry', 'Proposal', 'Confirmed', 'Event day', 'Closed'],
    how: ['Tell us the idea', 'Get a proposal', 'We run the show'],
    items: [['Birthday party', 'Decor, host, music and photos', 25000, '1 day'], ['Corporate offsite', 'Venue, stage, sound and food', 150000, '2 days'], ['Product launch', 'Stage, lights, screen and crew', 220000, '1 day']] }),
  kind({ id: 'wedding', engine: 'project', label: 'Wedding planner', name: 'Shaadi Story', words: 'wedding|shaadi|marriage planner', surface: '#FFF9F7', line: '#F0E2DF', color: '#9F1239', soft: '#FBE7EC', serif: true,
    head: 'Your big day, without the stress', tagline: 'Wedding planners', action: 'Plan our wedding', icon: 'heart', staff: 'Planner', flow: ['Enquiry', 'Meeting', 'Booked', 'Wedding week', 'Done'],
    how: ['Meet our planner', 'Lock venue and vendors', 'Enjoy your wedding'],
    items: [['Day planner', 'One function, full coordination', 60000, '1 day'], ['Decor and stage', 'Mandap, flowers and lights', 180000, 'Theme'], ['Full wedding', 'All functions, vendors and guests', 450000, '3 days']] }),
  kind({ id: 'photo', engine: 'project', label: 'Photography studio', name: 'Frame and Light', words: 'photo(graphy|grapher)? ?studio|photography|photographer', ...dark('#0C0C0B', '#171715', '#2C2B27'), color: '#E8E2D6', soft: '#2A2824', on: '#14130F', serif: true,
    head: 'Photos you will keep for life', tagline: 'Photography studio', action: 'Book a shoot', icon: 'camera', staff: 'Photographer', flow: ['Enquiry', 'Booked', 'Shoot done', 'Editing', 'Delivered'],
    how: ['Pick a package', 'We shoot', 'Get your photos'],
    items: [['Portrait session', '1 hour, 20 edited photos', 3500, '1 hour'], ['Pre-wedding shoot', 'Two locations, film and album', 25000, '1 day'], ['Wedding coverage', 'Photo and video team', 85000, '2 days']] }),
  kind({ id: 'travel', engine: 'project', label: 'Travel agency', name: 'Roam India', words: 'travel (agency|agent)|tour (and travels?|package|operator)|tours? and travels?|travels app', surface: '#F2F9FD', color: '#0369A1', soft: '#E0F0FA',
    head: 'Pack your bags, we do the rest', tagline: 'Holidays and tours', action: 'Plan a trip', icon: 'globe', staff: 'Trip manager', flow: ['Enquiry', 'Itinerary', 'Confirmed', 'Travelling', 'Back home'],
    how: ['Choose a tour', 'We plan stays and rides', 'Travel without worry'],
    items: [['Manali getaway', 'Hotel, cab and breakfast', 14999, '5D 4N'], ['Kerala backwaters', 'Stays and a houseboat night', 24999, '6D 5N'], ['Royal Rajasthan', 'Forts and a desert camp', 29999, '7D 6N']] }),
  kind({ id: 'appointment', engine: 'project', label: 'Appointment booking', name: 'BookEasy', words: 'appointments?( booking)?', surface: '#F6F7FF', color: '#4F46E5', soft: '#E8E9FD',
    head: 'Book your time in a minute', tagline: 'Appointment booking', action: 'Book an appointment', icon: 'cal', staff: 'Staff member', flow: ['Requested', 'Confirmed', 'In progress', 'Done'],
    how: ['Pick a service', 'Choose a day and time', 'Get it confirmed'], slots: ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
    items: [['Consultation', 'One to one, 30 minutes', 500, '30 min'], ['Full session', 'Detailed visit, 1 hour', 900, '1 hour'], ['Follow up', 'Short review, 15 minutes', 300, '15 min']] }),
  kind({ id: 'courier', engine: 'courier', label: 'Courier service', name: 'SwiftSend', words: 'courier|parcel (delivery|service)', surface: '#F5FAF6', color: '#15803D', soft: '#E4F5E9',
    head: 'Send anything across town today', tagline: 'Local parcel delivery', action: 'Book pickup', icon: 'box', staff: 'Delivery rider', flow: ['Booked', 'Picked up', 'Out for delivery', 'Delivered'],
    items: [['Up to 1 kg', 'Documents and small items', 60, '1 kg'], ['Up to 2 kg', 'A shoe box', 100, '2 kg'], ['Up to 5 kg', 'A carton', 220, '5 kg'], ['Up to 10 kg', 'A large carton', 420, '10 kg']] }),
  kind({ id: 'card', engine: 'card', label: 'Digital visiting card', name: 'My Card', words: '(digital |online )?(visiting|business) card', color: '#4338CA', soft: '#E9E8FB', serif: true,
    head: 'Hello, nice to meet you', tagline: 'Digital visiting card', action: 'Send a message', icon: 'user',
    items: [['Logo design', 'Starting price', 4999, ''], ['Shop branding', 'Starting price', 14999, ''], ['Website', 'Starting price', 9999, '']] }),
  kind({ id: 'directory', engine: 'listing', label: 'Business directory', name: 'City Guide', words: '(business |local )?directory', surface: '#F4F9F8', color: '#0F766E', soft: '#E0F2EF',
    head: 'Find shops and services near you', tagline: 'Local business directory', action: 'List my business', icon: 'pin', cats: ['Food', 'Health', 'Repair', 'Shopping'],
    items: [['Sample Sweets', 'Sweets and snacks', 0, 'Food'], ['Sample Dental Clinic', 'Teeth and gum care', 0, 'Health'], ['Sample Mobile Repair', 'Screens and batteries', 0, 'Repair'], ['Sample Boutique', 'Stitching and designer wear', 0, 'Shopping']] }),
  kind({ id: 'market', engine: 'listing', label: 'Local marketplace', name: 'Mohalla Bazaar', words: '(local |online )?market ?place|buy and sell|classifieds?|olx', surface: '#FFF9F5', color: '#C2410C', soft: '#FBE9E0',
    head: 'Buy and sell near you', tagline: 'Your neighbourhood market', action: 'Sell something', icon: 'tag', cats: ['Furniture', 'Mobiles', 'Appliances', 'Books'],
    items: [['Sample: Study table', 'Solid wood, lightly used', 2200, 'Furniture'], ['Sample: Phone, 1 year old', 'With box and charger', 7500, 'Mobiles'], ['Sample: Washing machine', 'Works well', 6000, 'Appliances'], ['Sample: Exam book set', 'No missing pages', 900, 'Books']] }),
];

const PHOTOS = {
  appointment: ['photo-1543325042-c67825847491', 'photo-1758448721205-8465cebc26af', 'photo-1643292710805-0c32e5ca2a2d', 'photo-1771918521550-13c68e5d2173'],
  carrental: ['photo-1722088386429-3c5a5afa77e5', 'photo-1722088386455-3f751625acdb', 'photo-1731142582229-e0ee70302c02', 'photo-1785922562360-615215fa62dc'],
  bikerental: ['photo-1711358876889-ed28e5594e2f', 'photo-1657821324132-eec6e5355104', 'photo-1626565244657-3f97cf7fa88a', 'photo-1559179818-0a4b2d630376'],
  interior: ['photo-1724582586529-62622e50c0b3', 'photo-1616137422495-1e9e46e2aa77', 'photo-1646987916641-1f3c8992daa2', 'photo-1647082550285-119acfd169f2'],
  event: ['photo-1599739291060-4578e77dac5d', 'photo-1657208431551-cbf415b8ef26', 'photo-1700514077430-3659e38eb5e7', 'photo-1727096857692-e9dadf2bc92e'],
  wedding: ['photo-1587271636175-90d58cdad458', 'photo-1587271407850-8d438ca9fdf2', 'photo-1772127822552-ce9ef537bdcf', 'photo-1647949940712-bfcf82015d9b'],
  photo: ['photo-1513031300226-c8fb12de9ade', 'photo-1520390138845-fd2d229dd553', 'photo-1499343245400-cddc78a01317', 'photo-1542992933-ce75d0187ec1'],
  travel: ['photo-1761423213844-1f95c693be95', 'photo-1761415451904-0a0a2c630ea9', 'photo-1765324149015-26ef84027bc5', 'photo-1797674920553-6d5427099702'],
  courier: ['photo-1617347454431-f49d7ff5c3b1', 'photo-1659353740953-c93814e4a2a5', 'photo-1572195577046-2f25894c06fc', 'photo-1526367790999-0150786686a2'],
  card: ['photo-1758599543230-652cc6831d69', 'photo-1758518727888-ffa196002e59', 'photo-1758599543147-86dc1512bd5b', 'photo-1758599543136-5977bf2dd922'],
  directory: ['photo-1649140041688-0f75446e707e', 'photo-1629909613654-28e377c37b09', 'photo-1611396000732-f8c9a933424f', 'photo-1441984904996-e0b6ba687e04'],
  market: ['photo-1679309981674-cef0e23a7864', 'photo-1585060544812-6b45742d762f', 'photo-1626806819282-2c1dc01a5e0c', 'photo-1610116306796-6fea9f4fae38'],
};

export const bizKindOf = (id) => BIZ_KINDS.find((k) => k.id === id) || BIZ_KINDS[0];
for (const k of BIZ_KINDS) k.photos = (PHOTOS[k.id] || []).map(pic);
