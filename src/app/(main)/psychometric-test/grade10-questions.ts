// Grade 10 question bank: 100 questions.
// Aptitude 30 (scored right/wrong), Personality 25 (Likert, 5 per Big Five trait, 2 reverse-keyed),
// Interests 24, Learning style 11, Values 10.
// Choice sections are balanced so no answer type is offered more often than another:
// every RIASEC code is offered 16 times and every value 4 times. Unequal offering is what
// skewed the old Grade 10 bank towards Humanities.
import type { Question, Section } from './data';

const LIKERT = ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'];
const likert = (id: number, trait: string, text: string, reverse = false): Question =>
  ({ id, text, options: LIKERT, correct: -1, trait, ...(reverse ? { reverse } : {}) });
const choice = (id: number, trait: string, text: string, options: [string, string][]): Question =>
  ({ id, text, options: options.map(([, o]) => o), option_types: options.map(([t]) => t), correct: -1, trait });

const APTITUDE: Question[] = [
  // Verbal (8)
  { id: 1, trait: 'verbal', text: 'Choose the word closest in meaning to "Meticulous":', options: ['Careless', 'Very careful and precise', 'Quick', 'Generous'], correct: 1 },
  { id: 2, trait: 'verbal', text: 'Choose the word opposite in meaning to "Scarce":', options: ['Rare', 'Hidden', 'Plentiful', 'Expensive'], correct: 2 },
  { id: 3, trait: 'verbal', text: 'Thermometer is to Temperature as Barometer is to ___', options: ['Air pressure', 'Humidity', 'Wind speed', 'Rainfall'], correct: 0 },
  { id: 4, trait: 'verbal', text: 'Which word does NOT belong with the others?', options: ['Hydrogen', 'Oxygen', 'Nitrogen', 'Mercury'], correct: 3 },
  { id: 5, trait: 'verbal', text: '"Each of the students ___ submitted the form." Choose the correct word.', options: ['have', 'has', 'are', 'were'], correct: 1 },
  { id: 6, trait: 'verbal', text: 'Which word is spelt correctly?', options: ['Accomodate', 'Acommodate', 'Acomodate', 'Accommodate'], correct: 3 },
  { id: 7, trait: 'verbal', text: '"Ravi checked the weather app, picked up his umbrella and left home early." What can you most reasonably conclude?', options: ['Ravi expected rain', 'Ravi owns a car', 'Ravi was late for school', 'Ravi dislikes his school'], correct: 0 },
  { id: 8, trait: 'verbal', text: 'What does the phrase "to break the ice" mean?', options: ['To damage something by accident', 'To start a conversation in an awkward situation', 'To end a friendship', 'To cool a drink quickly'], correct: 1 },
  // Numerical (8)
  { id: 9, trait: 'numerical', text: 'A shirt marked ₹1,200 is sold at a 25% discount. What is the selling price?', options: ['₹850', '₹900', '₹950', '₹1,000'], correct: 1 },
  { id: 10, trait: 'numerical', text: 'If 3x − 7 = 2x + 5, what is x?', options: ['2', '10', '12', '14'], correct: 2 },
  { id: 11, trait: 'numerical', text: 'What is the average of 12, 15, 18, 21 and 24?', options: ['16', '17', '19', '18'], correct: 3 },
  { id: 12, trait: 'numerical', text: 'What is the simple interest on ₹4,000 at 5% per year for 3 years?', options: ['₹600', '₹400', '₹500', '₹650'], correct: 0 },
  { id: 13, trait: 'numerical', text: 'A bag has 3 red balls and 5 blue balls. One ball is picked at random. What is the probability it is red?', options: ['3/5', '3/8', '5/8', '1/3'], correct: 1 },
  { id: 14, trait: 'numerical', text: 'In a class of 40, the ratio of boys to girls is 2 : 3. How many girls are there?', options: ['16', '20', '24', '28'], correct: 2 },
  { id: 15, trait: 'numerical', text: 'A cyclist covers 45 km in 2.5 hours. What is the average speed?', options: ['15 km/h', '20 km/h', '22.5 km/h', '18 km/h'], correct: 3 },
  { id: 16, trait: 'numerical', text: 'What is 15% of 240 plus 20% of 150?', options: ['66', '60', '64', '70'], correct: 0 },
  // Reasoning (8)
  { id: 17, trait: 'reasoning', text: 'What comes next? 2, 6, 12, 20, 30, ___', options: ['40', '42', '44', '48'], correct: 1 },
  { id: 18, trait: 'reasoning', text: 'If each letter is replaced by its position in the alphabet and added, CAT = 3 + 1 + 20 = 24. What is DOG?', options: ['24', '28', '26', '30'], correct: 2 },
  { id: 19, trait: 'reasoning', text: '"All roses are flowers. Some flowers fade quickly." Which statement must be true?', options: ['All roses fade quickly', 'Some roses fade quickly', 'No rose fades quickly', 'None of these can be concluded about roses'], correct: 3 },
  { id: 20, trait: 'reasoning', text: 'Pointing to a boy, Meera says, "He is the son of my grandfather\'s only son." How is the boy related to Meera?', options: ['Brother', 'Cousin', 'Uncle', 'Nephew'], correct: 0 },
  { id: 21, trait: 'reasoning', text: 'In a row of 30 students, Asha is 12th from the left. What is her position from the right?', options: ['18th', '19th', '20th', '17th'], correct: 1 },
  { id: 22, trait: 'reasoning', text: 'What comes next? B, E, H, K, ___', options: ['L', 'M', 'N', 'O'], correct: 2 },
  { id: 23, trait: 'reasoning', text: 'Which of these numbers is NOT a prime number?', options: ['3', '7', '11', '9'], correct: 3 },
  { id: 24, trait: 'reasoning', text: 'Today is Wednesday. What day of the week will it be 100 days from today?', options: ['Friday', 'Thursday', 'Saturday', 'Sunday'], correct: 0 },
  // Spatial (6)
  { id: 25, trait: 'spatial', text: 'Rohan walks 4 km north, turns right and walks 3 km, then turns right again and walks 4 km. How far is he from where he started?', options: ['4 km', '3 km', '5 km', '7 km'], correct: 1 },
  { id: 26, trait: 'spatial', text: 'A cube painted on all faces is cut into 27 equal smaller cubes. How many small cubes have paint on exactly two faces?', options: ['6', '8', '12', '18'], correct: 2 },
  { id: 27, trait: 'spatial', text: 'At exactly 4 o\'clock, what is the smaller angle between the hour hand and the minute hand?', options: ['90°', '100°', '150°', '120°'], correct: 3 },
  { id: 28, trait: 'spatial', text: 'Which capital letter looks exactly the same in a mirror placed beside it (left–right reflection)?', options: ['A', 'F', 'R', 'N'], correct: 0 },
  { id: 29, trait: 'spatial', text: 'A square sheet of paper is folded in half, then in half again. One hole is punched through all the layers. How many holes are there when it is unfolded?', options: ['2', '3', '4', '8'], correct: 2 },
  { id: 30, trait: 'spatial', text: 'On a standard die, opposite faces add up to 7. If 2 is on top, which number is on the bottom?', options: ['4', '5', '6', '1'], correct: 1 },
];

const PERSONALITY: Question[] = [
  likert(31, 'openness', 'When a teacher gives an open-ended project, I enjoy coming up with an idea of my own.'),
  likert(32, 'openness', 'I like learning about things outside my syllabus, such as space, history or new technology.'),
  likert(33, 'openness', 'I prefer subjects with one correct answer over subjects where I have to interpret things.', true),
  likert(34, 'openness', 'In my free time I enjoy creative hobbies such as music, drawing, coding or writing.'),
  likert(35, 'openness', 'Discussions about big questions, like what makes something fair, bore me.', true),
  likert(36, 'conscientiousness', 'I keep track of assignments and exam dates and start studying well before the last night.'),
  likert(37, 'conscientiousness', 'My desk and school bag are usually messy and I often misplace things.', true),
  likert(38, 'conscientiousness', 'When I set myself a goal, such as a target mark, I keep working until I reach it.'),
  likert(39, 'conscientiousness', 'I tend to leave homework and chores until the last minute.', true),
  likert(40, 'conscientiousness', 'If I tell someone I will do something, they can count on me to do it.'),
  likert(41, 'extraversion', 'In class discussions I often raise my hand and share my opinion.'),
  likert(42, 'extraversion', 'Spending time with a big group of friends gives me energy.'),
  likert(43, 'extraversion', 'I am comfortable taking the lead in a group project.'),
  likert(44, 'extraversion', 'I would rather stay home with a book, game or film than go to a busy party.', true),
  likert(45, 'extraversion', 'I usually stay quiet when I meet a group of new people.', true),
  likert(46, 'agreeableness', 'If a classmate misses school, I offer to share my notes.'),
  likert(47, 'agreeableness', 'When friends disagree, I try to keep the peace.'),
  likert(48, 'agreeableness', 'If someone in a group is not doing their share, I tell them off bluntly.', true),
  likert(49, 'agreeableness', 'I believe most people mean well.'),
  likert(50, 'agreeableness', 'I find it hard to forgive a friend who has let me down.', true),
  likert(51, 'neuroticism', 'I get so anxious before important exams that it affects my sleep.'),
  likert(52, 'neuroticism', 'If I get a lower mark than expected, I bounce back quickly.', true),
  likert(53, 'neuroticism', 'Even when work piles up, I generally stay calm.', true),
  likert(54, 'neuroticism', 'A small problem, like an unkind comment, can spoil my whole day.'),
  likert(55, 'neuroticism', 'I often worry about things that might go wrong.'),
];

// Each question leaves out two of the six codes. The left-out pairs follow a round-robin
// schedule, so every code is offered 16 times in 24 questions.
const INTERESTS: Question[] = [
  choice(56, 'riasec', 'Which school activity would you most like to sign up for?', [['I', 'A science project testing the quality of local water'], ['A', 'Designing the set for the annual play'], ['S', 'Tutoring younger students'], ['E', 'Running a student council election campaign']]),
  choice(57, 'riasec', 'Which job at the school fair would you choose?', [['R', 'Setting up the stalls, wiring and lights'], ['A', 'Designing the posters and decorations'], ['S', 'Helping visitors and looking after younger children'], ['C', 'Keeping the accounts and tracking ticket sales']]),
  choice(58, 'riasec', 'Which weekend task sounds the most satisfying?', [['R', 'Repairing a bicycle or a broken gadget'], ['I', 'Working out why an experiment gave an unexpected result'], ['E', 'Persuading local shops to sponsor a club event'], ['C', 'Sorting a messy pile of papers into a clear filing system']]),
  choice(59, 'riasec', 'Which summer workshop would you join?', [['R', 'Carpentry or electronics'], ['A', 'Photography or film-making'], ['S', 'First aid and community care'], ['E', 'Starting a business and pitching ideas']]),
  choice(60, 'riasec', 'In a group project, which part would you take on?', [['I', 'Researching the facts and checking sources'], ['S', 'Making sure everyone is heard and supported'], ['E', 'Presenting and persuading the judges'], ['C', 'Keeping the schedule and checking every detail']]),
  choice(61, 'riasec', 'How would you most enjoy spending an afternoon?', [['R', 'Building a model bridge that can hold weight'], ['I', 'Solving a tricky logic or maths puzzle'], ['A', 'Writing a short story or a song'], ['C', 'Making a neat spreadsheet of a club\'s expenses']]),
  choice(62, 'riasec', 'Which volunteer role appeals to you most?', [['R', 'Planting trees and building garden beds'], ['I', 'Testing soil and water samples for a survey'], ['S', 'Teaching children to read at a community centre'], ['E', 'Leading a team that raises funds for a cause']]),
  choice(63, 'riasec', 'Which part-time job would you pick?', [['R', 'Helping at a bicycle repair shop'], ['A', 'Designing social media graphics for a café'], ['E', 'Selling products at a busy store'], ['C', 'Keeping the stock records for a shop']]),
  choice(64, 'riasec', 'Which kind of schoolwork do you enjoy most?', [['I', 'Understanding how and why a chemical reaction happens'], ['A', 'Expressing ideas through art or creative writing'], ['S', 'Helping classmates understand a difficult topic'], ['C', 'Following a clear method and getting every step right']]),
  choice(65, 'riasec', 'Which YouTube channel would you subscribe to?', [['R', 'DIY builds and repairs'], ['I', 'Science explainers and experiments'], ['A', 'Art, music or film-making tutorials'], ['E', 'Interviews with founders and business leaders']]),
  choice(66, 'riasec', 'Which internship sounds the most interesting?', [['R', 'In a workshop that builds drones'], ['I', 'In a laboratory that tests new medicines'], ['S', 'In a school counselling office'], ['C', 'In a bank\'s accounts department']]),
  choice(67, 'riasec', 'Which club role would you volunteer for?', [['A', 'Editor of the school magazine'], ['S', 'Buddy for students who are new to the school'], ['E', 'Captain who leads the team and speaks for it'], ['C', 'Secretary who keeps the minutes and records']]),
  choice(68, 'riasec', 'What would you most like to learn this year?', [['R', 'How to use tools to build or fix things'], ['I', 'How scientists design experiments'], ['A', 'How to draw, design or compose music'], ['S', 'How to listen well and help a friend in trouble']]),
  choice(69, 'riasec', 'Which competition would you enter?', [['I', 'A science olympiad'], ['A', 'A poetry or design contest'], ['E', 'A business plan challenge'], ['C', 'A data-accuracy and spreadsheet challenge']]),
  choice(70, 'riasec', 'On a class trip, which responsibility would you take?', [['R', 'Carrying and setting up the equipment'], ['S', 'Looking after classmates who feel unwell'], ['E', 'Negotiating a group discount on tickets'], ['C', 'Keeping the attendance list and the timetable']]),
  choice(71, 'riasec', 'Which future workplace sounds best?', [['I', 'A research laboratory'], ['A', 'A design or film studio'], ['S', 'A school or a hospital'], ['E', 'A fast-growing startup']]),
  choice(72, 'riasec', 'Which household job do you not mind doing?', [['R', 'Fixing a leaking tap or a loose hinge'], ['A', 'Rearranging and decorating a room'], ['S', 'Helping a younger sibling with homework'], ['C', 'Keeping track of the monthly bills']]),
  choice(73, 'riasec', 'Which book would you pick from the library?', [['R', 'A guide to building machines and robots'], ['I', 'A book on how the universe began'], ['E', 'The story of how a famous company was built'], ['C', 'A guide to managing money and records']]),
  choice(74, 'riasec', 'How would you like to spend a free period?', [['R', 'In the workshop or on the sports field'], ['A', 'In the art or music room'], ['S', 'Helping a teacher with a junior class'], ['E', 'Planning a club event and recruiting members']]),
  choice(75, 'riasec', 'Which problem would you most like to work on?', [['I', 'Finding out why a local bird species is disappearing'], ['S', 'Helping students who feel lonely at school'], ['E', 'Getting more people to buy from local businesses'], ['C', 'Making the canteen\'s billing quick and error-free']]),
  choice(76, 'riasec', 'Which skill would you like to master?', [['R', 'Operating and repairing machines'], ['I', 'Analysing data to test an idea'], ['A', 'Graphic design or animation'], ['C', 'Bookkeeping and keeping accurate records']]),
  choice(77, 'riasec', 'At a science fair, which job would you choose?', [['R', 'Building the working model'], ['I', 'Running the experiment and recording the results'], ['S', 'Explaining the project to younger visitors'], ['E', 'Pitching the project to the judges']]),
  choice(78, 'riasec', 'Your school is planning a new garden. Which task would you take?', [['R', 'Digging, building the beds and laying the pipes'], ['A', 'Designing the layout and choosing the colours'], ['E', 'Persuading parents and shops to donate'], ['C', 'Keeping the budget and the list of plants bought']]),
  choice(79, 'riasec', 'Which compliment would you most like to hear?', [['I', '"You ask really sharp questions."'], ['A', '"Your ideas are so original."'], ['S', '"You always make people feel better."'], ['C', '"Your work is always accurate and well organised."']]),
];

const vark = (id: number, text: string, v: string, a: string, r: string, k: string) =>
  choice(id, 'vark', text, [['V', v], ['A', a], ['R', r], ['K', k]]);

const LEARNING: Question[] = [
  vark(80, 'When a teacher explains a hard concept, you understand it best when they:', 'Draw a clear diagram on the board', 'Explain it with a real-life story', 'Give you a well-written explanation to read', 'Let you try it out in the lab'),
  vark(81, 'To find a new place in your city, you prefer to:', 'Look at the route on a map', 'Ask someone for spoken directions', 'Read the written address and directions', 'Start walking and work it out on the way'),
  vark(82, 'You get a new gadget. How do you learn to use it?', 'Look at the picture guide', 'Watch or listen to someone explain it', 'Read the manual', 'Press the buttons and figure it out'),
  vark(83, 'When you are stuck on a maths problem, what helps most?', 'Drawing a figure or a graph', 'Talking through the steps with a friend', 'Reading a solved example in the book', 'Trying different methods on rough paper'),
  vark(84, 'To memorise the parts of the digestive system, you would:', 'Draw the organs and colour-code them', 'Make up a rhyme and say it aloud', 'Write out each organ and its function', 'Use a 3D model you can handle'),
  vark(85, 'For a history project, you would rather:', 'Make a slide show full of images and maps', 'Give a spoken presentation', 'Write a detailed report', 'Build a model of a historical site'),
  vark(86, 'Which kind of assignment do you usually do best on?', 'Posters, charts and infographics', 'Debates and oral presentations', 'Essays and written answers', 'Lab practicals and hands-on work'),
  vark(87, 'When learning a new sport, you prefer to:', 'Watch an expert and copy them', 'Listen to the coach explain the technique', 'Read about the rules and techniques', 'Start playing and learn by doing'),
  vark(88, 'When explaining a game to a friend, you:', 'Sketch how it works', 'Explain the rules out loud', 'Send them the written rules', 'Play a practice round with them'),
  vark(89, 'In an exam, when you forget an answer, you try to:', 'Picture the page of notes where it was', 'Hear the teacher explaining it in your head', 'Recall the exact words you read', 'Remember the activity you did when you learnt it'),
  vark(90, 'Putting together new furniture, you:', 'Follow the pictures in the instructions', 'Have someone read the steps aloud', 'Read the written steps first', 'Start fitting pieces together'),
];

// Values are ordered creativity, helping, financial, leadership, independence, teamwork,
// stability, status, adventure, impact. Question q offers values q, q+1, q+3 and q+7 (mod 10),
// so each value appears 4 times.
const VALUES: Question[] = [
  choice(91, 'values', 'Ten years from now, what would you most want from your work?', [['creativity', 'Making new things that did not exist before'], ['helping', 'Directly helping people who need it'], ['leadership', 'Leading a team and making the big decisions'], ['status', 'Being respected and well known in my field']]),
  choice(92, 'values', 'You have four job offers. Which would you accept?', [['helping', 'One where I care for patients or students every day'], ['financial', 'The one with the highest salary'], ['independence', 'One where I choose my own hours and projects'], ['adventure', 'One with lots of travel to new places']]),
  choice(93, 'values', 'What would make a job feel worth doing?', [['financial', 'Earning enough to be comfortable and secure'], ['leadership', 'Being in charge of how things are run'], ['teamwork', 'Working closely with a team I like'], ['impact', 'Knowing my work improves society on a large scale']]),
  choice(94, 'values', 'In a long project, which role would you choose?', [['leadership', 'Leading the whole project'], ['independence', 'Working on my own part, my own way'], ['stability', 'A role with a clear plan and no surprises'], ['creativity', 'Coming up with the original idea']]),
  choice(95, 'values', 'What would matter most to you in your first job?', [['independence', 'Being trusted to work without someone checking every step'], ['teamwork', 'Friendly colleagues who work as a team'], ['status', 'A well-known, respected employer'], ['helping', 'A chance to make a difference to individual people']]),
  choice(96, 'values', 'Which workplace would suit you best?', [['teamwork', 'A team that shares every success'], ['stability', 'A secure job with a steady routine'], ['adventure', 'Work that changes every week, often outdoors or travelling'], ['financial', 'A company that pays big bonuses for results']]),
  choice(97, 'values', 'Which reward would mean the most to you?', [['stability', 'A permanent job you never have to worry about'], ['status', 'A title or award that people recognise'], ['impact', 'Seeing a problem in your city solved because of your work'], ['leadership', 'Being promoted to lead a department']]),
  choice(98, 'values', 'Which description of your future self do you like most?', [['status', 'Admired by many people'], ['adventure', 'Always exploring something new'], ['creativity', 'Known for original ideas'], ['independence', 'My own boss']]),
  choice(99, 'values', 'How would you most like to spend a gap year?', [['adventure', 'Travelling and taking on new challenges'], ['impact', 'Working on a project that tackles climate change or poverty'], ['helping', 'Volunteering to care for people in need'], ['teamwork', 'Working with friends on a shared project']]),
  choice(100, 'values', 'Which legacy would you most like to leave?', [['impact', 'I changed how things work for many people'], ['creativity', 'I created work people still enjoy'], ['financial', 'I built wealth that secures my family\'s future'], ['stability', 'I lived a steady, balanced life without big risks']]),
];

export const FBQ_GRADE10: { sections: Section[] } = {
  sections: [
    { id: 1, name: 'Aptitude Assessment', icon: '🧠', color: '#2563EB', type: 'mcq', description: 'Verbal, numerical, reasoning and spatial questions. Each has one correct answer.', questions: APTITUDE },
    { id: 2, name: 'Personality Profile', icon: '🌟', color: '#7E3AF2', type: 'likert', description: 'How much you agree with statements about how you usually think and act.', questions: PERSONALITY },
    { id: 3, name: 'Interest Inventory', icon: '🎯', color: '#057A55', type: 'choice', description: 'Pick the activity you would enjoy most. There are no right answers.', questions: INTERESTS },
    { id: 4, name: 'Learning Style Analysis', icon: '📚', color: '#C9A55D', type: 'choice', description: 'How you prefer to take in and remember new information.', questions: LEARNING },
    { id: 5, name: 'Career Values Explorer', icon: '💼', color: '#0694A2', type: 'choice', description: 'What matters most to you in future work.', questions: VALUES },
  ],
};
