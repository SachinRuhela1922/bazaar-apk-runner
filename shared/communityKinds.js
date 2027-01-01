// Seven more community apps for the same engine as clubKinds.js: namaz, shayari, jobs, matrimony, milk/tiffin,
// place of worship and housing society. Besides what clubKinds uses, a part may have:
// forMember: the admin picks whom the row is for, and only that person and the admin see it.
// copy: Copy and WhatsApp buttons. sum: a total above the list. filter: buttons for one choice field.
// adult: a field that must be 18 or more. A kind may have times (prayer times and qibla), counter (tasbeeh),
// library (text inside the app, no account needed) and meter (this month's bill from a daily order).

const f = (key, label, type = 'text', options) => ({ key, label, type, ...(options ? { options } : {}) });
const part = (id, more) => ({ id, label: id, by: 'member', fields: [], need: ['title'], ...more });
const guide = (title, body) => ({ title, body });
const news = () => part('notice', { label: 'News', one: 'announcement', by: 'admin', fields: [f('title', 'Headline'), f('body', 'Details', 'long')] });

// --- prayer times ------------------------------------------------------------------------------------------
export const PRAYER_CITIES = [
  ['Delhi', 28.6139, 77.209], ['Mumbai', 19.076, 72.8777], ['Kolkata', 22.5726, 88.3639], ['Chennai', 13.0827, 80.2707], ['Hyderabad', 17.385, 78.4867], ['Bengaluru', 12.9716, 77.5946], ['Lucknow', 26.8467, 80.9462], ['Patna', 25.5941, 85.1376], ['Ahmedabad', 23.0225, 72.5714], ['Srinagar', 34.0837, 74.7973],
  ['Karachi', 24.8607, 67.0011], ['Lahore', 31.5204, 74.3587], ['Islamabad', 33.6844, 73.0479], ['Dhaka', 23.8103, 90.4125], ['Kabul', 34.5553, 69.2075], ['Kathmandu', 27.7172, 85.324], ['Colombo', 6.9271, 79.8612],
  ['Makkah', 21.4225, 39.8262], ['Madinah', 24.4672, 39.6111], ['Riyadh', 24.7136, 46.6753], ['Dubai', 25.2048, 55.2708], ['Doha', 25.2854, 51.531], ['Kuwait City', 29.3759, 47.9774], ['Muscat', 23.588, 58.3829], ['Baghdad', 33.3152, 44.3661], ['Amman', 31.9454, 35.9284],
  ['Istanbul', 41.0082, 28.9784], ['Cairo', 30.0444, 31.2357], ['Khartoum', 15.5007, 32.5599], ['Algiers', 36.7538, 3.0588], ['Casablanca', 33.5731, -7.5898], ['Tunis', 36.8065, 10.1815], ['Lagos', 6.5244, 3.3792],
  ['Jakarta', -6.2088, 106.8456], ['Kuala Lumpur', 3.139, 101.6869], ['London', 51.5074, -0.1278], ['Paris', 48.8566, 2.3522], ['New York', 40.7128, -74.006], ['Toronto', 43.6532, -79.3832],
];
// [name, dawn angle, night angle (0 = 90 minutes after sunset)]
export const PRAYER_METHODS = [['Karachi', 18, 18], ['Muslim World League', 18, 17], ['Umm al-Qura', 18.5, 0], ['Egypt', 19.5, 17.5], ['North America', 15, 15]];
export const PRAYER_NAMES = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

const rad = Math.PI / 180;
const turn = (x, n) => x - n * Math.floor(x / n);

/** The six times of a day in minutes after midnight (null where the sun never gets there). tz is in hours. */
export function prayerTimes(year, month, day, lat, lon, tz, method = 0, hanafi = true) {
  const days = Date.UTC(year, month - 1, day, 12) / 86400000 - 10957.5 - lon / 360;
  const g = turn(357.529 + 0.98560028 * days, 360) * rad;
  const q = turn(280.459 + 0.98564736 * days, 360);
  const l = turn(q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g), 360) * rad;
  const e = (23.439 - 0.00000036 * days) * rad;
  const ra = turn(Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)) / rad / 15, 24);
  const decl = Math.asin(Math.sin(e) * Math.sin(l));
  const eqt = turn(q / 15 - ra + 12, 24) - 12;
  const noon = 12 + tz - lon / 15 - eqt;
  const span = (altitude) => {
    const c = (Math.sin(altitude * rad) - Math.sin(decl) * Math.sin(lat * rad)) / (Math.cos(decl) * Math.cos(lat * rad));
    return c < -1 || c > 1 ? null : Math.acos(c) / rad / 15;
  };
  const [, dawn, night] = PRAYER_METHODS[method] || PRAYER_METHODS[0];
  const horizon = span(-0.833);
  const asr = span(Math.atan(1 / ((hanafi ? 2 : 1) + Math.tan(Math.abs(lat * rad - decl)))) / rad);
  const fajr = span(-dawn);
  const isha = night ? span(-night) : null;
  const min = (h) => (h === null ? null : Math.floor(turn(h, 24) * 60 + 0.5) % 1440);
  const at = (sign, s) => (s === null ? null : min(noon + sign * s));
  return [at(-1, fajr), at(-1, horizon), min(noon), at(1, asr), at(1, horizon), night ? at(1, isha) : horizon === null ? null : min(noon + horizon + 1.5)];
}

/** Which way the Kaaba is, in degrees clockwise from north. */
export function qibla(lat, lon) {
  const d = (39.8262 - lon) * rad;
  return Math.round(turn(Math.atan2(Math.sin(d), Math.cos(lat * rad) * Math.tan(21.4225 * rad) - Math.sin(lat * rad) * Math.cos(d)) / rad, 360));
}

const DUAS = [
  ['Daily', 'بِسْمِ اللَّهِ', 'Before you begin: In the name of Allah'],
  ['Sleep', 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', 'Before sleeping'],
  ['Sleep', 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ', 'On waking up'],
  ['Daily', 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ', 'After eating'],
  ['Travel', 'بِسْمِ اللَّهِ تَوَكَّلْتُ عَلَى اللَّهِ وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'When leaving home'],
  ['Travel', 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنْقَلِبُونَ', 'When setting off on a journey'],
  ['Quran', 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', 'Good in this life and the next (2:201)'],
  ['Quran', 'رَبِّ زِدْنِي عِلْمًا', 'For more knowledge (20:114)'],
  ['Quran', 'رَبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا', 'For your parents (17:24)'],
  ['Mosque', 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ', 'Entering the mosque'],
  ['Mosque', 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ', 'Leaving the mosque'],
];

const LINES = [
  ['Dosti', 'Waqt badal jaata hai, raaste bhi mud jaate hain,\nsacche dost wahi jo bina bulaye jud jaate hain.'],
  ['Dosti', 'Na roz ki baatein, na har din mulaqat,\nphir bhi dil kehta hai, tu hai to kya baat.'],
  ['Dosti', 'Hisaab rakhne wale rishtey thak jaate hain,\ndosti wali kitaab mein panne khaali hi acche.'],
  ['Pyaar', 'Tumhari ek muskaan ka itna sa asar hai,\nthaka hua din bhi lagta ab ek safar hai.'],
  ['Pyaar', 'Chai ki pyaali aur tumhari baat,\ndono ke bina adhoori meri har raat.'],
  ['Pyaar', 'Shabd kam pad jaayein to aankhein padh lena,\njo keh na sake hum, wo khud hi samajh lena.'],
  ['Himmat', 'Girna bura nahi, ruk jaana bura hai,\nchalta rahe jo, usi ka savera hai.'],
  ['Himmat', 'Aaj mehnat chupchaap kar lene do,\nkal naam khud apni awaaz banayega.'],
  ['Himmat', 'Andhera kitna bhi ghana ho jaaye,\nek diya kaafi hai raah dikhane ke liye.'],
  ['Subah', 'Nayi subah, naya panna, kalam tumhare haath,\njo likhna hai likh do, waqt hai tumhare saath.'],
  ['Subah', 'Dhoop ki pehli kiran ka bas itna paigaam,\nmuskura kar shuru karo aaj ka har kaam.'],
  ['Janamdin', 'Umar ki ginti badhti rahe, hausla bhi saath,\nhar saal thoda aur khoobsurat ho har baat.'],
  ['Janamdin', 'Duaon ka ek tohfa, bina kisi kaagaz ke,\nkhush rehna tum hamesha, apne hi andaaz se.'],
];

export const COMMUNITY_KINDS = [
  {
    id: 'namaz', wait: false, head: 'Pray on time.', about: 'Prayer times, qibla, tasbeeh, duas and news from your mosque.',
    times: true, counter: true, library: { label: 'Duas', items: DUAS },
    parts: [
      part('jamaat', { label: 'Jamaat', one: 'jamaat time', by: 'admin', need: ['title', 'extra'], fields: [f('title', 'Prayer', 'choice', ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Jumuah']), f('extra', 'Jamaat time, like 1:30 PM'), f('body', 'Note', 'long')] }),
      news(),
    ],
    guides: [guide('Setting your times', 'Choose your city on the Times screen. The times are worked out for the clock of this phone. Match them once with your local mosque and change the method or Asr rule if needed.'), guide('Finding the qibla', 'The Times screen shows the qibla in degrees from north. Open any compass app, turn until it shows that number, and you face the qibla.')],
    sample: [['jamaat', 'Fajr', { extra: '6:15 AM' }], ['jamaat', 'Dhuhr', { extra: '1:30 PM' }], ['notice', 'Jumuah khutbah starts at 1 PM', {}]],
  },
  {
    id: 'status', wait: false, head: 'Say it beautifully.', about: 'Shayari and status to copy, share and write.',
    library: { label: 'Shayari', items: LINES },
    parts: [
      part('post', { label: 'From members', one: 'shayari', review: true, copy: true, filter: 'extra', need: ['body'], mark: 'Like', fields: [f('body', 'Your shayari or status', 'long'), f('extra', 'Category', 'choice', ['Dosti', 'Pyaar', 'Himmat', 'Subah', 'Janamdin', 'Other'])] }),
      news(),
    ],
    guides: [guide('Posting your own', 'Write only lines you wrote or may use. The admin reads every post before others see it. Keep it kind: no abuse, no targeting anyone.'), guide('Making it a status', 'Tap Copy, open WhatsApp, go to Status, choose the pencil and paste. Or tap WhatsApp to send it straight to someone.')],
    sample: [['post', '', { body: 'Sapne wahi jo neend uda dein,\nraaste wahi jo khud se mila dein.', extra: 'Himmat', likes: 12, who: 'Neha' }]],
  },
  {
    id: 'jobs', wait: false, head: 'Work near you.', about: 'Find a job, apply, or post an opening.',
    parts: [
      part('job', { label: 'Jobs', one: 'job', review: true, need: ['title', 'link'], filter: 'extra', mark: 'Save', fields: [f('title', 'Job title'), f('extra', 'Type', 'choice', ['Full time', 'Part time', 'Internship', 'Work from home', 'Daily wage']), f('link', 'Company and place'), f('num', 'Salary a month (₹)', 'number'), f('num2', 'Phone to call', 'phone'), f('body', 'What the work is', 'long')] }),
      part('apply', { label: 'Applications', one: 'application', parent: 'job', own: true, need: ['title', 'extra'], fields: [f('title', 'Your name'), f('extra', 'Your phone', 'phone'), f('body', 'Experience and skills', 'long')] }),
      news(),
    ],
    guides: [guide('Stay safe', 'Never pay to get a job. Do not share bank details, OTPs or original documents before joining. Visit the workplace or check the company first.'), guide('Write a good application', 'Your real name and phone, two lines about work you have done, and when you can start.'), guide('Posting a job', 'Say the work, hours, place and pay honestly. The admin approves every job before it appears.')],
    sample: [['job', 'Shop assistant', { extra: 'Full time', link: 'Sharma Stores, Karol Bagh', num: '12000', num2: '9800000000' }], ['job', 'Delivery rider', { extra: 'Part time', link: 'Quick Meals, Noida', num: '9000' }]],
  },
  {
    id: 'matri', wait: true, head: 'Find the right family.', about: 'Approved members only. Phone numbers stay with the admin.',
    parts: [
      part('profile', { label: 'Profiles', one: 'profile', review: true, adult: 'num', filter: 'extra', mark: 'Shortlist', need: ['title', 'num', 'extra'], fields: [f('title', 'Name'), f('num', 'Age (18 or older)', 'number'), f('extra', 'Looking to marry as', 'choice', ['Bride', 'Groom']), f('link', 'City'), f('photo', 'Photo link', 'link'), f('body', 'Education, work, family and what you look for', 'long')] }),
      part('interest', { label: 'Interests', one: 'interest', parent: 'profile', own: true, need: ['title', 'extra'], fields: [f('title', 'Your name'), f('extra', 'Your phone (only the admin sees it)', 'phone'), f('body', 'Message', 'long')] }),
      news(),
    ],
    guides: [guide('How it works', 'Your account and your profile are approved by the admin. Send interest on a profile; the admin speaks to both families and shares contacts only when both agree.'), guide('Stay safe', 'Never send money to anyone you met here. Meet with family present, in a public place. Check education and work yourself. Report anything that feels wrong to the admin.'), guide('Adults only', 'Profiles are only for people aged 18 or older who want to be listed. Do not add someone without their permission.')],
    sample: [['profile', 'Ayesha', { num: '26', extra: 'Bride', link: 'Lucknow', body: 'Teacher, B.Ed.' }], ['profile', 'Rohit', { num: '29', extra: 'Groom', link: 'Jaipur', body: 'Software engineer.' }]],
  },
  {
    id: 'milk', wait: true, head: 'Fresh, every day.', about: 'Daily milk or tiffin: your order, days off and monthly bill.',
    meter: { plan: 'plan', skip: 'skip' },
    parts: [
      part('plan', { label: 'Daily order', one: 'daily order', by: 'admin', own: true, forMember: true, need: ['title', 'num', 'num2'], fields: [f('title', 'What is delivered (milk, tiffin)'), f('num', 'Quantity each day', 'number'), f('num2', 'Price for one (₹)', 'number'), f('day', 'Delivery starts', 'date')] }),
      part('skip', { label: 'Days off', one: 'day off', own: true, need: ['day'], fields: [f('day', 'No delivery on', 'date'), f('title', 'Reason')] }),
      part('bill', { label: 'Bills', one: 'bill', by: 'admin', own: true, forMember: true, need: ['title', 'num'], sum: { label: 'To pay', key: 'num', unless: 'Paid' }, fields: [f('title', 'Month, like January 2027'), f('num', 'Amount (₹)', 'number'), f('extra', 'Status', 'choice', ['Unpaid', 'Paid']), f('body', 'Note', 'long')] }),
      news(),
    ],
    guides: [guide('For customers', 'Make an account and wait for approval. Your daily order is added by the seller. Add a day off before the delivery time and it is not counted.'), guide('For the seller', 'Approve new customers under Members. Add each one a daily order. At the end of the month open Daily order to see the amount, then add the bill.')],
    sample: [['plan', 'Cow milk, litres', { num: '2', num2: '62', day: '2027-01-01' }], ['skip', 'Out of town', { day: '2027-01-02' }], ['bill', 'December 2026', { num: '3720', extra: 'Unpaid' }]],
  },
  {
    id: 'mandir', wait: false, head: 'Come together.', about: 'Timings, events and donations of your mandir, masjid, gurudwara or church.',
    parts: [
      part('timing', { label: 'Timings', one: 'timing', by: 'admin', need: ['title', 'extra'], fields: [f('title', 'Prayer, aarti or service'), f('extra', 'Time'), f('body', 'Note', 'long')] }),
      part('event', { label: 'Events', one: 'event', by: 'admin', mark: 'I am coming', fields: [f('title', 'Event'), f('day', 'Date', 'date'), f('extra', 'Time and place'), f('body', 'Details', 'long')] }),
      part('donation', { label: 'Donations', one: 'donation entry', by: 'admin', need: ['title', 'num'], sum: { label: 'Collected', key: 'num' }, fields: [f('title', 'Given by'), f('num', 'Amount (₹)', 'number'), f('extra', 'For what'), f('day', 'Date', 'date')] }),
      part('pay', { label: 'How to give', one: 'way to give', by: 'admin', copy: true, need: ['title', 'body'], fields: [f('title', 'Name, like UPI or bank'), f('body', 'UPI id or account details', 'long')] }),
      news(),
    ],
    guides: [guide('For the committee', 'One account is the admin. Add the daily timings once, events as they are planned, and every donation with the date, so the total is open to all.'), guide('Giving safely', 'Pay only to the UPI id shown under How to give, check the name on your payment app, and keep the receipt.')],
    sample: [['timing', 'Morning prayer', { extra: '6:30 AM' }], ['event', 'Community meal', { day: '2027-01-14', extra: '12 noon, main hall' }], ['donation', 'A well wisher', { num: '1100', extra: 'Roof repair' }], ['pay', 'UPI', { body: 'yourtrust@bank' }]],
  },
  {
    id: 'society', wait: true, head: 'Your building, sorted.', about: 'Notices, complaints, maintenance bills and useful numbers.',
    parts: [
      news(),
      part('complaint', { label: 'Complaints', one: 'complaint', own: true, fields: [f('title', 'What is wrong'), f('link', 'Flat number'), f('body', 'Details', 'long')] }),
      part('bill', { label: 'Maintenance', one: 'bill', by: 'admin', own: true, forMember: true, need: ['title', 'num'], sum: { label: 'To pay', key: 'num', unless: 'Paid' }, fields: [f('title', 'Month, like January 2027'), f('num', 'Amount (₹)', 'number'), f('extra', 'Status', 'choice', ['Unpaid', 'Paid']), f('body', 'Note', 'long')] }),
      part('contact', { label: 'Contacts', one: 'contact', by: 'admin', need: ['title', 'num2'], fields: [f('title', 'Name'), f('extra', 'Job, like guard or plumber'), f('num2', 'Phone', 'phone')] }),
    ],
    guides: [guide('Joining', 'Make an account with your name and flat number. The admin approves residents only.'), guide('Complaints', 'One problem in one complaint. Your complaints are seen by you and the admin.'), guide('For the committee', 'Approve residents under Members, add each flat its bill, and mark it Paid when the money comes in.')],
    sample: [['notice', 'Water off on Sunday, 10 to 1', {}], ['complaint', 'Lift not working', { link: 'B-204' }], ['bill', 'January 2027', { num: '1500', extra: 'Unpaid' }], ['contact', 'Ramesh', { extra: 'Guard', num2: '9800000000' }]],
  },
];
