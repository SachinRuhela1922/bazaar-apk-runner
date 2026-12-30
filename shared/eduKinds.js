// The learning apps: one engine each, their own words, colour and starting content. The five designs are the utility apps' ones.
// Run `node scripts/edu-dart.mjs` after changing this file.
export { TOOL_DESIGNS as EDU_DESIGNS } from './toolKinds.js';

// A unit is [title, about, group, pieces, more]. Pieces: L(title, text) is a lesson or chapter,
// Q(question, [a, b, c, d], right, why) a question, C(front, back) a flash card.
const unit = (title, about, group, pieces, more = {}) => ({ title, about, group, price: 0, minutes: 0, negative: 0, ...more, pieces });
const L = (title, body) => ({ type: 'L', title, body });
const Q = (title, [a, b, c, d], right, why = '') => ({ type: 'Q', title, a, b, c, d, right, why });
const C = (title, body) => ({ type: 'C', title, body });
const app = (id, engine, label, name, color, icon, design, words, noun, tagline, units = []) => ({ id, engine, label, name, color, icon, design, words, noun, tagline, units });

export const EDU_KINDS = [
  app('online', 'course', 'Online learning', 'LearnHub', '#4F46E5', 'book', 'aurora', 'online (learning|classes|education)|e-?learning|learning (app|platform)|lms', 'course', 'Learn something new today', [
    unit('Study skills that work', 'Remember more in less time', 'Skills', [
      L('Recall, do not reread', 'Close the book and write what you remember. Then check what you missed. This works far better than reading the same page again.'),
      L('Space it out', 'Revise after one day, after three days and after a week. Short and spread out beats one long night.'),
      Q('Which helps memory the most?', ['Rereading', 'Testing yourself', 'Highlighting', 'Copying'], 'b', 'Pulling an answer out of memory strengthens it.'),
    ]),
    unit('Money basics', 'Saving, budgets and interest', 'Finance', [
      L('Make a simple budget', 'Write what comes in and what goes out. Decide what to save first, then spend the rest.'),
      Q('10% of ₹5,000 is', ['₹50', '₹500', '₹1,500', '₹5'], 'b', '5,000 × 10 ÷ 100 = 500.'),
    ]),
    unit('Clear email writing', 'Short emails that get replies', 'Work', [
      L('One email, one ask', 'Put what you need in the first line. Keep the rest short.'),
      Q('The best subject line is', ['Hi', 'Urgent!!!', 'Invoice for May: please approve', 'Read this'], 'c'),
    ]),
  ]),
  app('quiz', 'quiz', 'Quiz', 'QuizArena', '#7C3AED', 'bolt', 'midnight', 'quiz(zes)?( app| game)?|trivia', 'quiz', 'Play, score and climb the board', [
    unit('Science sprint', 'Five quick science questions', 'Science', [
      Q('Water boils at sea level at', ['90°C', '100°C', '110°C', '120°C'], 'b'),
      Q('The red planet is', ['Venus', 'Jupiter', 'Mars', 'Mercury'], 'c'),
      Q('Plants take in which gas?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], 'c'),
      Q('The human heart has how many chambers?', ['Two', 'Three', 'Four', 'Five'], 'c'),
      Q('Unit of force is', ['Joule', 'Watt', 'Newton', 'Pascal'], 'c'),
    ], { minutes: 3 }),
    unit('World tour', 'Places and capitals', 'Geography', [
      Q('Capital of Japan', ['Osaka', 'Tokyo', 'Kyoto', 'Nagoya'], 'b'),
      Q('Largest ocean', ['Atlantic', 'Indian', 'Arctic', 'Pacific'], 'd'),
      Q('Capital of Australia', ['Sydney', 'Melbourne', 'Canberra', 'Perth'], 'c'),
    ], { minutes: 2 }),
    unit('Number fun', 'Quick mental maths', 'Maths', [
      Q('12 × 12', ['124', '144', '122', '154'], 'b'),
      Q('Half of 250', ['120', '115', '125', '150'], 'c'),
      Q('Next prime after 7', ['9', '10', '11', '13'], 'c'),
    ], { minutes: 2 }),
  ]),
  app('mock', 'quiz', 'Mock test', 'MockMaster', '#1D4ED8', 'clip', 'mono', 'mock ?tests?|test series|online (test|exam)', 'test', 'Timed papers with negative marking', [
    unit('Aptitude mock 1', 'Percentages, ratio and speed', 'Aptitude', [
      Q('25% of 640 is', ['150', '160', '170', '180'], 'b', '640 ÷ 4 = 160.'),
      Q('A train covers 180 km in 3 hours. Its speed is', ['50 km/h', '55 km/h', '60 km/h', '65 km/h'], 'c'),
      Q('Ratio 3:5 of 64: the smaller part is', ['24', '40', '32', '18'], 'a', '64 ÷ 8 × 3 = 24.'),
      Q('Simple interest on ₹1,000 at 10% for 2 years', ['₹100', '₹200', '₹210', '₹120'], 'b'),
    ], { minutes: 6, negative: 0.25 }),
    unit('Reasoning mock 1', 'Series and patterns', 'Reasoning', [
      Q('2, 4, 8, 16, ?', ['20', '24', '30', '32'], 'd'),
      Q('A, C, E, G, ?', ['H', 'I', 'J', 'K'], 'b'),
      Q('Odd one out', ['Apple', 'Mango', 'Potato', 'Banana'], 'c', 'Potato is a vegetable.'),
    ], { minutes: 4, negative: 0.25 }),
    unit('English mock 1', 'Grammar and usage', 'English', [
      Q('Choose the correct word: He ___ to school daily.', ['go', 'goes', 'going', 'gone'], 'b'),
      Q('Opposite of "ancient"', ['Old', 'Modern', 'Past', 'Early'], 'b'),
    ], { minutes: 3, negative: 0.25 }),
  ]),
  app('flash', 'cards', 'Flashcards', 'FlipCards', '#DB2777', 'cards', 'pop', 'flash ?cards?', 'deck', 'Tap to flip, remember for longer', [
    unit('Capitals', 'Countries and their capitals', 'Geography', [C('France', 'Paris'), C('Japan', 'Tokyo'), C('Canada', 'Ottawa'), C('Egypt', 'Cairo')]),
    unit('Chemical symbols', 'Elements by symbol', 'Science', [C('Na', 'Sodium'), C('Fe', 'Iron'), C('Au', 'Gold'), C('K', 'Potassium')]),
    unit('Maths formulas', 'Area and perimeter', 'Maths', [C('Area of a circle', 'π × r²'), C('Area of a triangle', '½ × base × height'), C('Perimeter of a rectangle', '2 × (length + breadth)')]),
  ]),
  app('vocab', 'cards', 'Vocabulary builder', 'WordWise', '#0F766E', 'spell', 'paper', 'vocab(ulary)?( builder)?|word (power|builder)', 'word list', 'A few good words every day', [
    unit('Words for work', 'Sound clear in the office', 'Work', [C('Concise', 'Short and clear.\n"Keep your report concise."'), C('Diligent', 'Careful and hard-working.\n"A diligent student."'), C('Feasible', 'Possible to do.\n"Is the plan feasible?"'), C('Prioritise', 'Do the most important first.')]),
    unit('Feelings', 'Say exactly how you feel', 'Daily', [C('Elated', 'Very happy.'), C('Anxious', 'Worried or nervous.'), C('Content', 'Quietly satisfied.')]),
    unit('Exam favourites', 'Often asked words', 'Exams', [C('Abundant', 'More than enough. Opposite: scarce.'), C('Benevolent', 'Kind and generous.'), C('Candid', 'Honest and direct.')]),
  ]),
  app('english', 'course', 'English learning', 'SpeakEasy', '#E11D48', 'chat', 'aurora', 'english (learning|speaking|course|app)|spoken english|learn english', 'lesson set', 'Speak English with confidence', [
    unit('Daily conversations', 'Greetings and small talk', 'Speaking', [
      L('Meeting someone', '"Hello, nice to meet you." → "Nice to meet you too."\nTo ask about work: "What do you do?"'),
      L('Asking politely', 'Say "Could you please help me?" instead of "Help me."'),
      Q('Reply to "How are you?"', ['I am fine, thank you', 'I fine', 'Yes, I am', 'Good morning to you fine'], 'a'),
    ]),
    unit('Tenses made easy', 'Past, present and future', 'Grammar', [
      L('Simple present', 'Use it for habits: "I drink tea every morning."\nWith he or she add -s: "She drinks tea."'),
      L('Simple past', 'Use it for finished actions: "I visited Jaipur last year."'),
      Q('Yesterday I ___ a film.', ['watch', 'watched', 'watching', 'watches'], 'b'),
    ]),
    unit('At the interview', 'Answers that sound natural', 'Career', [
      L('Tell me about yourself', 'Say your name, what you studied or do now, one strength with an example, and what you want next.'),
      Q('The correct sentence is', ['I am working here since 2022', 'I have been working here since 2022', 'I working here since 2022', 'I work here from 2022 years'], 'b'),
    ]),
  ]),
  app('kids', 'course', 'Kids learning', 'LittleStars', '#EA580C', 'star', 'pop', 'kids?( learning)?|children( learning)?|nursery|play ?school learning|kindergarten', 'topic', 'Play and learn', [
    unit('Alphabet', 'A is for Apple', 'Letters', [
      L('A B C', '🍎 A for Apple\n⚽ B for Ball\n🐱 C for Cat'),
      Q('🐘 starts with', ['E', 'A', 'P', 'T'], 'a'),
      Q('Which comes after C?', ['B', 'E', 'D', 'F'], 'c'),
    ]),
    unit('Numbers', 'Count with fruits', 'Numbers', [
      L('Count 1 to 5', '🍌\n🍌🍌\n🍌🍌🍌\n🍌🍌🍌🍌\n🍌🍌🍌🍌🍌'),
      Q('How many? ⭐⭐⭐', ['2', '3', '4', '5'], 'b'),
    ]),
    unit('Colours and shapes', 'See it and name it', 'World', [
      L('Shapes', '🔴 Circle\n🟦 Square\n🔺 Triangle'),
      Q('A ripe banana is', ['Blue', 'Yellow', 'Black', 'Pink'], 'b'),
    ]),
  ]),
  app('maths', 'course', 'Mathematics learning', 'MathMind', '#2563EB', 'calc', 'mono', 'math(s|ematics)?( learning| app| practice| course)', 'chapter', 'One idea, then practise it', [
    unit('Fractions', 'Parts of a whole', 'Arithmetic', [
      L('What a fraction means', '3/4 means three parts out of four equal parts.'),
      L('Adding fractions', 'Make the bottom numbers the same: 1/2 + 1/4 = 2/4 + 1/4 = 3/4.'),
      Q('1/3 + 1/3 =', ['1/6', '2/6', '2/3', '1/9'], 'c'),
    ]),
    unit('Algebra start', 'Find x', 'Algebra', [
      L('Balance both sides', 'x + 5 = 12. Take 5 from both sides: x = 7.'),
      Q('2x = 18, so x =', ['7', '8', '9', '16'], 'c'),
    ]),
    unit('Geometry', 'Angles and area', 'Geometry', [
      L('Triangle angles', 'The three angles of a triangle add to 180°.'),
      Q('Two angles are 60° and 70°. The third is', ['40°', '50°', '60°', '70°'], 'b'),
    ]),
  ]),
  app('coding', 'course', 'Coding learning', 'CodeCamp', '#16A34A', 'code', 'midnight', 'coding|programming|learn (to )?code', 'track', 'Write your first lines of code', [
    unit('Python basics', 'Variables and printing', 'Python', [
      L('Say hello', 'print("Hello")\nshows Hello on the screen.'),
      L('Variables', 'name = "Asha"\nprint(name)\nA variable keeps a value for later.'),
      Q('What does print(2 + 3) show?', ['23', '5', '2 + 3', 'Error'], 'b'),
    ]),
    unit('HTML basics', 'The skeleton of a web page', 'Web', [
      L('Tags', '<h1>Title</h1>\n<p>A paragraph.</p>\nMost tags open and close.'),
      Q('Which tag makes a link?', ['<link>', '<a>', '<href>', '<url>'], 'b'),
    ]),
    unit('JavaScript start', 'Make pages react', 'Web', [
      L('Variables', 'let score = 10;\nscore = score + 1;\nUse const for values that do not change.'),
      Q('typeof "42" is', ['number', 'string', 'boolean', 'object'], 'b'),
    ]),
  ]),
  app('affairs', 'quiz', 'Current affairs', 'DailyBrief', '#B91C1C', 'news', 'paper', 'current affairs|daily news quiz', 'daily set', 'Read the brief, then take the quiz', [
    unit('Sample brief: how laws are made', 'Replace this with today’s news', 'Polity', [
      L('Parliament in short', 'India’s Parliament has the President, the Lok Sabha and the Rajya Sabha. A bill passes both houses and gets the President’s assent to become law.'),
      Q('The upper house of Parliament is the', ['Lok Sabha', 'Rajya Sabha', 'Vidhan Sabha', 'Gram Sabha'], 'b'),
      Q('A bill becomes law after assent from the', ['Prime Minister', 'Speaker', 'President', 'Chief Justice'], 'c'),
    ]),
    unit('Sample brief: money and banks', 'Replace this with today’s news', 'Economy', [
      L('The central bank', 'The Reserve Bank of India issues currency notes and sets the repo rate.'),
      Q('Who sets the repo rate?', ['SEBI', 'RBI', 'NITI Aayog', 'Finance Commission'], 'b'),
    ]),
  ]),
  app('gk', 'quiz', 'General knowledge', 'KnowItAll', '#0891B2', 'globe', 'aurora', 'general knowledge|\\bgk\\b', 'topic', 'How much do you know?', [
    unit('India', 'Symbols and facts', 'India', [
      Q('National animal of India', ['Lion', 'Elephant', 'Tiger', 'Peacock'], 'c'),
      Q('Longest river within India', ['Yamuna', 'Ganga', 'Godavari', 'Narmada'], 'b'),
      Q('India became a republic in', ['1947', '1948', '1950', '1952'], 'c'),
    ]),
    unit('Space', 'Our solar system', 'Science', [
      Q('Closest planet to the Sun', ['Venus', 'Mercury', 'Earth', 'Mars'], 'b'),
      Q('Largest planet', ['Saturn', 'Neptune', 'Jupiter', 'Uranus'], 'c'),
    ]),
    unit('Inventions', 'Who made what', 'History', [
      Q('The telephone patent of 1876 went to', ['Edison', 'Bell', 'Tesla', 'Marconi'], 'b'),
      Q('The World Wide Web was proposed by', ['Bill Gates', 'Tim Berners-Lee', 'Steve Jobs', 'Alan Turing'], 'b'),
    ]),
  ]),
  app('exam', 'quiz', 'Exam preparation', 'ExamReady', '#9333EA', 'target', 'midnight', 'exam (prep(aration)?|practice)|(ssc|upsc|neet|jee|bank(ing)?) (exam|prep(aration)?|app)|competitive exam', 'paper', 'Practise every day, track your score', [
    unit('SSC style: quant', 'Arithmetic practice', 'Quant', [
      Q('Average of 10, 20 and 30', ['15', '20', '25', '30'], 'b'),
      Q('A ₹400 item at 15% off costs', ['₹340', '₹360', '₹385', '₹320'], 'a'),
      Q('If 5 pens cost ₹60, 8 pens cost', ['₹84', '₹90', '₹96', '₹100'], 'c'),
    ], { minutes: 5, negative: 0.5 }),
    unit('Banking: reasoning', 'Coding and direction', 'Reasoning', [
      Q('If CAT is coded DBU, DOG is', ['EPH', 'EPG', 'DPH', 'FQI'], 'a'),
      Q('You face north and turn right. You now face', ['West', 'South', 'East', 'North'], 'c'),
    ], { minutes: 4, negative: 0.25 }),
    unit('General science', 'Common exam facts', 'Science', [
      Q('Vitamin from sunlight', ['A', 'B12', 'C', 'D'], 'd'),
      Q('Chemical formula of salt', ['KCl', 'NaCl', 'CaCO₃', 'HCl'], 'b'),
    ], { minutes: 3 }),
  ]),
  app('library', 'books', 'Digital library', 'BookShelf', '#A16207', 'library', 'paper', 'digital library|library (app|management)|online library', 'book', 'Your whole library in one place', [
    unit('The Lamp Maker', 'A short story about patience', 'Stories', [
      L('The workshop', 'Every evening Meera watched her grandfather shape lamps from clay. He never hurried. "A lamp made in anger leaks," he said.'),
      L('The first lamp', 'Her first lamp cracked. So did her ninth. The tenth held oil all night, and she sat beside it until it was morning.'),
    ]),
    unit('A Walk Through the Water Cycle', 'Where rain comes from', 'Science', [
      L('Evaporation', 'The sun warms rivers and seas. Water turns into vapour and rises.'),
      L('Clouds and rain', 'High up the air is cold. Vapour becomes drops, the drops make clouds, and heavy drops fall as rain.'),
    ]),
    unit('Small Habits for Students', 'A short guide', 'Self help', [
      L('Start tiny', 'Read one page. Once you have begun, the second page is easy.'),
      L('Same time, same place', 'A fixed spot and a fixed hour save you from deciding every day.'),
    ]),
  ]),
  app('ebook', 'books', 'E-book reader', 'PageTurner', '#334155', 'glasses', 'mono', 'e-?book( reader)?|book reader|reading app', 'book', 'Read anywhere, keep your bookmark', [
    unit('The Night Train', 'A journey home', 'Fiction', [
      L('Platform four', 'The train was late, as it always was in the rains. Arjun held one bag and a box of sweets that was slowly going soft.'),
      L('The window seat', 'An old woman offered him half her blanket before she asked his name. By Kota they were arguing about cricket.'),
      L('Morning', 'He saw the water tower first, then his father, pretending he had not been waiting since four.'),
    ]),
    unit('Notes on Focus', 'Essays on attention', 'Essays', [
      L('One thing', 'Attention does not stretch. What you give to the phone you take from the page.'),
      L('Rest', 'A walk is not wasted time. Ideas often arrive on the way back.'),
    ]),
    unit('Poems for Evenings', 'Quiet verses', 'Poetry', [
      L('Dusk', 'The kettle sings, the sparrows fold,\nthe day lays down its borrowed gold.'),
      L('Lamp', 'One small flame, and all the room\nremembers it was never gloom.'),
    ]),
  ]),
  app('study', 'planner', 'Study planner', 'StudyFlow', '#0D9488', 'cal', 'aurora', 'study (planner|plan|schedule|tracker|timetable)', 'session', 'Plan the week, tick it off'),
  app('courses', 'course', 'Course selling', 'CourseKart', '#C026D3', 'cap', 'aurora', 'course (selling|sell|seller|store|marketplace)|sell(ing)? (my |online )?courses?|paid courses?', 'course', 'Courses that move you forward', [
    unit('Instagram growth', 'Content that gets saved', 'Marketing', [
      L('Know your one viewer', 'Write for one person. Name their problem in the first line.'),
      L('Hooks', 'Show the result first, then how you got it.'),
    ], { price: 499 }),
    unit('Excel for work', 'Formulas you use daily', 'Office', [
      L('SUM and AVERAGE', '=SUM(A1:A10) adds a column. =AVERAGE(A1:A10) finds the middle value.'),
      Q('Which adds cells?', ['=ADD', '=SUM', '=TOTAL', '=PLUS'], 'b'),
    ], { price: 299 }),
    unit('Free starter: time management', 'Try before you buy', 'Free', [
      L('Two lists', 'One list for today with three items. Everything else goes on the later list.'),
    ]),
  ]),
];

export const eduKindOf = (id) => EDU_KINDS.find((k) => k.id === id) || EDU_KINDS[0];
