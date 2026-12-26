import type { DataTable, Plot, Question } from '../types';

/** Full-length GMAT: 21 quantitative, 23 verbal and 20 data insights questions. All original. */

export const SUFFICIENCY = [
  'Statement (1) alone is sufficient, but statement (2) alone is not.',
  'Statement (2) alone is sufficient, but statement (1) alone is not.',
  'Both statements together are sufficient, but neither alone is.',
  'Each statement alone is sufficient.',
  'The statements together are not sufficient.',
];

const ps = (n: number, topic: string, stem: string, options: string[], answer: number, explain: string): Question =>
  ({ id: `gfq${n}`, kind: 'single', topic, stem, options, answer: String(answer), explain });

export const GMAT_FULL_QUANT: Question[] = [
  ps(1, 'Percents', 'A firm has 240 employees, and 45 percent of them work remotely. Of the remote employees, 25 percent are managers. If 20 percent of all employees are managers, how many managers do not work remotely?',
    ['18', '21', '24', '27', '30'], 1,
    'Remote employees: 0.45 × 240 = 108. Remote managers: 108 ÷ 4 = 27.\nAll managers: 0.20 × 240 = 48.\nManagers who are not remote: 48 − 27 = 21. The trap is 27, the number who are remote.'),
  ps(2, 'Exponents', 'If 2²ˣ⁺¹ × 4ʸ = 128 and 9ˣ ÷ 3ʸ = 27, what is the value of y − x?',
    ['−3', '−2', '−1', '0', '1'], 2,
    'Use base 2: 2x + 1 + 2y = 7, so x + y = 3.\nUse base 3: 2x − y = 3.\nAdd the two: 3x = 6, so x = 2 and y = 1. Then y − x = −1.'),
  ps(3, 'Rates', 'Maya cycled from home to a lake at 12 kilometres per hour, rested there for 30 minutes, and cycled back by the same route at 20 kilometres per hour. If the whole outing took 4.5 hours, how many kilometres is it from her home to the lake?',
    ['24', '28', '30', '32', '36'], 2,
    'Riding time is 4.5 − 0.5 = 4 hours.\nd/12 + d/20 = 4. Multiply by 60: 5d + 3d = 240, so d = 30.\nUsing the simple average speed of 16 gives 32, which is the trap.'),
  ps(4, 'Remainders', 'When the positive integer n is divided by 12, the remainder is 7. What is the remainder when 5n + 4 is divided by 12?',
    ['3', '5', '7', '9', '11'], 0,
    'Only the remainder matters: 5 × 7 + 4 = 39.\n39 = 3 × 12 + 3, so the remainder is 3.'),
  ps(5, 'Mixtures', 'A tank holds 40 litres of a solution that is 15 percent acid by volume. How many litres of water must evaporate for the solution to be 25 percent acid?',
    ['8', '10', '12', '16', '24'], 3,
    'The acid does not change: 0.15 × 40 = 6 litres.\nIf 6 litres is 25 percent, the new total is 24 litres.\nThe water lost is 40 − 24 = 16 litres. The trap is 24, the new total.'),
  ps(6, 'Inequalities', 'For how many integers x are both |2x − 5| < 9 and x² > 4 true?',
    ['4', '5', '6', '7', '8'], 0,
    '|2x − 5| < 9 means −9 < 2x − 5 < 9, so −2 < x < 7. The integers are −1 to 6.\nx² > 4 needs x > 2 or x < −2. Only 3, 4, 5 and 6 remain, which is 4 integers.'),
  ps(7, 'Statistics', 'A list of 7 different positive integers has an average (arithmetic mean) of 12 and a median of 10. What is the greatest possible value of the largest integer in the list?',
    ['42', '45', '48', '51', '54'], 1,
    'The sum is 7 × 12 = 84. To make the largest as big as possible, make the others as small as possible.\nBelow the median: 1, 2, 3. The median: 10. Above it, two different integers: 11 and 12.\nThese six add up to 39, so the largest is 84 − 39 = 45.'),
  ps(8, 'Counting', 'A project team of 4 people will be chosen from 5 engineers and 4 designers. The team must have at least 2 engineers and at least 1 designer. How many different teams are possible?',
    ['40', '60', '84', '100', '126'], 3,
    'Two cases fit.\n2 engineers and 2 designers: 10 × 6 = 60.\n3 engineers and 1 designer: 10 × 4 = 40.\nThe total is 100.'),
  ps(9, 'Probability', 'A bag holds 4 red, 5 blue and 3 green marbles. Two marbles are drawn at random without replacement. What is the probability that they are the same colour?',
    ['1/4', '3/11', '19/66', '1/3', '47/66'], 2,
    'All pairs: 12 × 11 ÷ 2 = 66.\nSame colour: red 6, blue 10, green 3, which is 19 pairs.\nThe probability is 19/66. The value 47/66 is the chance that the colours differ.'),
  ps(10, 'Work and rate', 'Pipe A alone fills a tank in 6 hours and pipe B alone fills it in 9 hours. An open drain alone empties the full tank in 12 hours. Starting with an empty tank, both pipes and the drain are open for 2 hours. The drain is then closed. How much longer do the two pipes need to fill the tank?',
    ['1 h 48 min', '2 h', '2 h 12 min', '2 h 24 min', '2 h 36 min'], 2,
    'Work in 36ths of a tank per hour: A adds 6, B adds 4, the drain removes 3.\nIn 2 hours: 2 × 7 = 14. That leaves 22.\nWith the drain closed the rate is 10, so 22 ÷ 10 = 2.2 hours, or 2 h 12 min.'),
  ps(11, 'Quadratics', 'If r and s are the two solutions of x² − 7x + 3 = 0, what is the value of r² + s²?',
    ['43', '46', '49', '52', '55'], 0,
    'For this equation r + s = 7 and rs = 3.\nr² + s² = (r + s)² − 2rs = 49 − 6 = 43. There is no need to solve for r and s.'),
  ps(12, 'Sequences', 'In a sequence, the first term is 3. For every n greater than 1, the nth term equals the term before it plus 2n − 1. What is the 20th term?',
    ['398', '399', '400', '401', '402'], 4,
    'Write out a few terms: 3, 6, 11, 18. Each is n² + 2.\nThe 20th term is 400 + 2 = 402.'),
  ps(13, 'Profit', 'A dealer bought 60 identical chairs for $4,800. She sold 45 of them at 30 percent above cost and the rest at 10 percent below cost. Her total profit was what percent of the total cost?',
    ['17.5', '20', '21', '22.5', '25'], 1,
    'Weight each result by its share of the chairs. Three quarters earned 30 percent and one quarter lost 10 percent.\n0.75 × 30 − 0.25 × 10 = 22.5 − 2.5 = 20 percent.'),
  ps(14, 'Factors', 'What is the smallest positive integer k for which 360k is the cube of an integer?',
    ['15', '25', '45', '75', '150'], 3,
    '360 = 2³ × 3² × 5. In a cube, every exponent is a multiple of 3.\nThat needs one more 3 and two more 5s: k = 3 × 25 = 75.'),
  ps(15, 'Ratios', 'The ratio of A to B is 3 to 5, and the ratio of B to C is 4 to 7. If A + B + C = 201, what is C − A?',
    ['45', '51', '57', '63', '69'], 4,
    'Make B match in both ratios: A : B : C = 12 : 20 : 35.\nThe parts add up to 67, so each part is 201 ÷ 67 = 3.\nC − A = (35 − 12) × 3 = 69.'),
  ps(16, 'Overlapping sets', 'Of 120 students, 70 take economics, 65 take statistics and 50 take philosophy. Economics and statistics have 30 students in common, statistics and philosophy 25, and economics and philosophy 20. If 5 students take none of the three, how many take exactly two of them?',
    ['45', '50', '55', '60', '65'], 3,
    '120 − 5 = 115 take at least one. Let t take all three.\n115 = 70 + 65 + 50 − (30 + 25 + 20) + t, so t = 5.\nEach pair total counts those 5 as well: exactly two = 75 − 3 × 5 = 60.'),
  ps(17, 'Functions', 'If f(x) = (2x + 1)/(x − 2) for all x other than 2, what is f(f(7))?',
    ['1', '3', '5', '7', '15'], 3,
    'f(7) = 15/5 = 3. Then f(3) = 7/1 = 7.\nThe trap is stopping at 3, which is only f(7).'),
  ps(18, 'Number properties', 'For how many pairs of positive integers (a, b) is a² − b² = 45?',
    ['1', '2', '3', '4', '6'], 2,
    'Factor: (a + b)(a − b) = 45. The factor pairs are 45 × 1, 15 × 3 and 9 × 5.\nEach pair gives whole numbers: (23, 22), (9, 6) and (7, 2). That is 3 pairs.'),
  ps(19, 'Interest', 'An investor puts $12,000 into two bonds, one paying 4 percent simple annual interest and the other paying 7 percent. If the total interest after one year is $690, how much was put into the bond that pays 4 percent?',
    ['$5,000', '$5,500', '$6,000', '$6,500', '$7,000'], 0,
    'If all of it earned 7 percent, the interest would be $840. The shortfall is $150.\nEach dollar in the 4 percent bond costs 3 cents, so 150 ÷ 0.03 = $5,000. The trap is $7,000, the amount in the other bond.'),
  ps(20, 'Factors', 'If n is a positive integer and n² is divisible by 72, what is the largest positive integer that must divide n?',
    ['6', '8', '12', '24', '36'], 2,
    '72 = 2³ × 3². In n², every exponent is even, so n² has at least 2⁴ × 3².\nThen n has at least 2² × 3 = 12. When n = 12, n² = 144 = 2 × 72, so nothing larger is certain.'),
  ps(21, 'Counting', 'How many different arrangements of the five letters in LEVEL have the two Es apart from each other?',
    ['12', '18', '20', '24', '30'], 1,
    'All arrangements: 5! ÷ (2! × 2!) = 30, because L and E each appear twice.\nWith the Es joined as one block there are 4 items, two of them L: 4! ÷ 2! = 12.\nApart: 30 − 12 = 18.'),
];

const SUPPLIERS = [
  'Economists long treated the choice between buying a component from an outside supplier and making it in-house as a question of price. If the market offered the part more cheaply than the firm could produce it, the firm should buy. What this account left out was the cost of the relationship itself. A supplier that builds machinery to serve one customer becomes dependent on that customer, and a customer that redesigns its product around one supplier becomes dependent in turn. Each can then press the other for better terms once the money has been spent.',
  'Long contracts are the usual remedy, but contracts can cover only what the parties foresee. Some firms have therefore relied on something looser. They keep a small group of suppliers, share cost data with them openly, and make it understood that good conduct will be repaid with future orders. The arrangement works because the promise of later business is worth more to each side than any single advantage it could seize today.',
  'That same feature is also its weakness. When a market is shrinking, future orders lose their value and with them the reason for restraint. Studies that praise close supplier ties have mostly examined firms in growing industries, and it would be unwise to assume that the results carry over.',
];
const MOTHS = [
  'Moths that fly toward street lamps have often been described as mistaking the lamps for the moon. On this view an insect holds a distant light at a constant angle to fly in a straight line, and a nearby lamp turns that sensible rule into a spiral. The explanation is tidy, but high-speed recordings of moths near lamps do not fit it. The insects seldom spiral inward. Instead they tilt their backs toward the light, whatever its direction, and so end up circling, climbing and stalling around it.',
  'The recordings suggest a different rule. For an insect in the open at night, the brightest part of the scene is almost always the sky, and keeping its back to the brightness keeps it upright. A lamp placed to the side or below makes the same reflex tip the animal over. If this is right, lamps do not attract moths from afar so much as trap those that happen to pass close by.',
  'The distinction matters to anyone who wants to reduce the harm. A lamp that lured insects from great distances would need to be dimmed or removed. A lamp that captures passers-by might do much less damage if it were merely shielded so that no light escaped sideways or upward.',
];
const CLOCKS = [
  'Before the railways, most British towns kept their own time, set by the sun, and a town in the west might run many minutes behind London. Travellers by coach hardly noticed. Railway companies did, since a timetable that mixed local times invited confusion and, on single tracks, collisions. During the 1840s company after company adopted London time along its whole line.',
  'It is tempting to describe what followed as the simple victory of efficiency over custom. Yet many towns resisted for years, and some public clocks were fitted with two minute hands, one for local time and one for the railway. The objection was seldom that London time was impractical. It was that a private company had no business deciding when the town’s day began. Parliament made a single time the legal standard only in 1880, long after most people had come to live by it.',
];
const REPAIR = [
  'Laws that oblige manufacturers to supply spare parts and repair manuals are usually defended as a way to cut waste. If broken appliances can be fixed cheaply, the argument runs, fewer will be thrown away. One recent model of the market reaches a less comfortable conclusion. A manufacturer that expects to lose sales to repair shops has reason to change its prices. For cheap products it may lower the price of new units until repair is no longer worth the trouble, in which case more units are made and discarded than before. For expensive products it may do the opposite, raising the initial price because buyers will now pay for an item they can keep in use for longer.',
  'The model does not show that such laws are mistaken. It assumes a single seller, and competition would limit how freely prices could move. What it does show is that the effect of a repair law cannot be read off from the cost of repair alone.',
];

const rc = (n: number, passage: string[], stem: string, options: string[], answer: number, explain: string): Question =>
  ({ id: `gfv${n}`, kind: 'single', topic: 'Reading comprehension', passage, stem, options, answer: String(answer), explain });
const cr = (n: number, stem: string, options: string[], answer: number, explain: string): Question =>
  ({ id: `gfv${n}`, kind: 'single', topic: 'Critical reasoning', stem, options, answer: String(answer), explain });

export const GMAT_FULL_VERBAL: Question[] = [
  rc(1, SUPPLIERS, 'The primary purpose of the passage is to', [
    'argue that firms should make components in-house whenever they can',
    'explain why informal supplier relationships can work, and mark the limits of the evidence for them',
    'compare the prices charged by outside suppliers with the cost of production in-house',
    'show that long contracts, although costly to negotiate, are the most reliable protection for both of the parties',
    'criticise suppliers that take advantage of dependent customers',
  ], 1, 'The passage moves from the problem (mutual dependence) to a looser solution and why it works, then warns that it may fail in shrinking markets and that most studies cover growing ones. The other options pick up one detail or reverse the author’s view.'),
  rc(2, SUPPLIERS, 'According to the passage, contracts are an incomplete remedy because they', [
    'are too expensive for small suppliers to negotiate',
    'reveal cost data that suppliers would prefer to keep private',
    'encourage customers to redesign their products more often than is sensible',
    'can deal only with situations that the parties anticipate',
    'lose their legal force when a market begins to shrink',
  ], 3, 'Paragraph 2 says “contracts can cover only what the parties foresee”. This option restates it. Shrinking markets are linked to informal ties, not to contracts.'),
  rc(3, SUPPLIERS, 'It can be inferred from the passage that a supplier in an informal relationship is most likely to press for better terms when', [
    'its customer shares cost data openly with several suppliers',
    'its customer has a small group of suppliers',
    'it expects few further orders from the customer',
    'it has not yet invested in machinery for the customer',
    'the industry is growing faster than expected',
  ], 2, 'Restraint depends on the value of later business. When few orders are expected, that value falls and so does the reason to hold back.'),
  rc(4, SUPPLIERS, 'The author mentions studies of “firms in growing industries” in order to', [
    'suggest that favourable findings about close ties may not apply everywhere',
    'show that firms in growing industries usually treat their suppliers better than other firms do',
    'support the claim that price is the main reason to use outside suppliers',
    'explain why so few firms share cost data',
    'propose that shrinking industries should adopt longer contracts',
  ], 0, 'The next words are “it would be unwise to assume that the results carry over”. The author is limiting how far the findings reach.'),
  cr(5, 'A hotel group replaced the printed breakfast menus in half of its hotels with menus on a screen at each table. Over the next three months, average breakfast spending rose 9 percent in those hotels. The group’s director concluded that the screens caused guests to order more.\n\nWhich of the following, if true, most seriously weakens the director’s conclusion?', [
    'Some guests said that they found the screens harder to read than the printed menus.',
    'The screens cost more to install than the director had expected.',
    'Average breakfast spending rose by about 9 percent in the hotels that kept printed menus.',
    'The hotels with screens were chosen at random.',
    'Guests at the group’s hotels rarely stay for more than two nights.',
  ], 2, 'If spending rose just as much where nothing changed, something else explains the rise. Random selection would strengthen the conclusion, not weaken it.'),
  cr(6, 'A city’s bicycle theft reports fell by 40 percent in the year after it opened guarded bicycle parks. City officials claim that the parks reduced theft. Critics reply that residents have simply stopped reporting thefts because the police rarely recover bicycles.\n\nWhich of the following, if true, gives the best reason to reject the critics’ explanation?', [
    'The guarded parks are free to use.',
    'Insurers pay for a stolen bicycle only after a police report, and their claims for bicycles fell by a similar share.',
    'Police recover bicycles slightly more often than they recover stolen phones.',
    'Other kinds of theft in the city, including theft from cars, fell by a small amount in the same year as bicycle theft did.',
    'Many residents say that they support the building of more guarded parks.',
  ], 1, 'The critics say thefts continue but go unreported. Insured owners still have a strong reason to report, so if their claims fell as well, theft itself probably fell.'),
  cr(7, 'Editor: Our newspaper lost subscribers last year even though its investigative reporting won three national prizes. Readers therefore do not value investigative reporting.\n\nThe editor’s reasoning is most vulnerable to the criticism that it', [
    'treats a prize as evidence that the reporting was of high quality',
    'does not say how many subscribers the newspaper has',
    'assumes that other newspapers also lost subscribers',
    'ignores the possibility that even more subscribers would have left without that reporting',
    'confuses the opinions of the newspaper’s readers with those of the people who award national prizes',
  ], 3, 'Losing subscribers overall does not show that this feature was unwanted. The loss may have had other causes, and the reporting may have kept some readers.'),
  rc(8, MOTHS, 'The passage is mainly concerned with', [
    'describing how high-speed cameras are used to record insects',
    'proving that street lamps are the main cause of the fall in moth numbers in many towns',
    'presenting a new account of how moths behave near lamps and why it matters',
    'defending the view that moths steer by the moon',
    'comparing the behaviour of moths with that of other night-flying insects',
  ], 2, 'Paragraph 1 rejects the old account, paragraph 2 gives the new one, and paragraph 3 says what follows for reducing harm.'),
  rc(9, MOTHS, 'According to the passage, high-speed recordings show that moths near a lamp', [
    'fly toward it in an inward spiral',
    'turn their backs toward it',
    'keep it at a constant angle',
    'avoid it when the moon is visible',
    'approach it from great distances',
  ], 1, 'The passage says they “tilt their backs toward the light, whatever its direction”. The spiral and the constant angle belong to the account that the recordings contradict.'),
  rc(10, MOTHS, 'The author’s recommendation about shielding lamps would be most weakened if it were shown that', [
    'shielded lamps use as much electricity as unshielded ones',
    'some moths fly close to the ground',
    'the night sky above most cities is a good deal brighter than the sky above open fields',
    'moths are less active on cold nights',
    'light from a shielded lamp draws moths from hundreds of metres away',
  ], 4, 'Shielding is suggested because lamps are thought to trap only passers-by. If a shielded lamp still drew moths from far away, that reason would fail.'),
  cr(11, 'Company policy requires a second inspection of any batch in which more than 2 percent of the units are faulty. Last month, no batch from the Halden plant had a second inspection. The Halden plant therefore produced no batch last month in which more than 2 percent of the units were faulty.\n\nThe argument depends on assuming that', [
    'other plants produced batches that needed a second inspection',
    'fewer than 2 percent of all units from the Halden plant were faulty',
    'the policy was followed at the Halden plant last month',
    'a second inspection always finds more faults than the first',
    'the Halden plant produced fewer batches last month than it had in earlier months',
  ], 2, 'The step from “no second inspection” to “no bad batch” works only if a bad batch would in fact have been inspected again. If the policy was ignored, the conclusion does not follow.'),
  cr(12, 'Researchers found that people who eat breakfast daily have, on average, lower blood pressure than people who skip it. A health campaign therefore urges people who skip breakfast to start eating it so as to lower their blood pressure.\n\nWhich of the following would it be most useful to know in order to evaluate the campaign’s advice?', [
    'Whether people who eat breakfast daily also exercise more than others',
    'Whether most people know their own blood pressure',
    'Whether breakfast is usually eaten at home or at work',
    'Whether the campaign has been run in other countries',
    'Whether people who skip breakfast tend to eat their lunch earlier in the day than others',
  ], 0, 'If breakfast eaters differ in other healthy habits, those habits may explain the lower blood pressure, and starting to eat breakfast might change nothing. The answer either way affects the advice.'),
  cr(13, 'A coastal town banned plastic bags in shops two years ago. Since then, the number of plastic bags found in its annual beach clean-up has not fallen.\n\nWhich of the following, if true, most helps to explain why the ban has had no visible effect on the beach?', [
    'Shops in the town now sell reusable bags at a price that most of their customers consider low.',
    'Volunteers at the clean-up record every item they collect.',
    'Most residents of the town say they support the ban.',
    'The clean-up takes place in the same week each year.',
    'Most of the bags are carried there by currents from cities that have no ban.',
  ], 4, 'If the bags come from elsewhere, a local ban could work perfectly in the town’s shops and still leave the beach count unchanged.'),
  rc(14, CLOCKS, 'The author’s main point about the adoption of a single time is that', [
    'it happened faster than most people had expected',
    'it was delayed mainly because public clocks and timetables were expensive to alter',
    'it was completed as soon as Parliament passed a law',
    'opposition to it was largely about who had the right to set the time',
    'it made travel by coach less convenient',
  ], 3, 'The author rejects the “simple victory of efficiency” story and says the objection was “that a private company had no business deciding when the town’s day began”.'),
  rc(15, CLOCKS, 'The author mentions public clocks with two minute hands most likely in order to', [
    'illustrate that local time and railway time were used side by side for a period',
    'show that clockmakers profited from the change',
    'explain how railway collisions were avoided',
    'suggest that few townspeople could read the time correctly from the clocks they had in public places',
    'prove that London time was more accurate than local time',
  ], 0, 'The clocks are an example of the resistance described in the same sentence. Towns showed the railway’s time without giving up their own.'),
  rc(16, CLOCKS, 'The passage suggests that the law of 1880', [
    'was opposed by the railway companies',
    'forced most people to change their daily habits',
    'largely confirmed a practice that was already widespread',
    'applied only to towns with a railway station',
    'allowed towns to keep local time on public clocks',
  ], 2, 'The law came “long after most people had come to live by” a single time, so it mostly confirmed what people already did.'),
  cr(17, 'A software firm found that employees who attended its optional writing course were promoted within two years at twice the rate of employees who did not. The firm concluded that the course improves employees’ chances of promotion and made it compulsory.\n\nWhich of the following, if true, most strongly supports the firm’s conclusion?', [
    'Employees who attended the course said that they enjoyed it.',
    'The course was taught by an experienced editor.',
    'Employees who were turned away for lack of places were promoted no more often than those who never applied.',
    'Most of the firm’s managers write several long reports each month and say that clear writing is important in their work.',
    'Promotion at the firm usually comes with a rise in pay.',
  ], 2, 'The obvious doubt is that ambitious people chose the course. Applicants who were turned away were just as keen, yet were not promoted more often, so the course itself seems to matter.'),
  cr(18, 'Mayor: We should not extend the tram line to Westfield. When the line was extended to Northgate, the project cost twice the original estimate.\n\nWhich of the following, if true, most weakens the mayor’s argument?', [
    'The Northgate extension carries fewer passengers than the city centre section.',
    'Westfield has more residents than Northgate.',
    'The estimate for Westfield was prepared by the same city department that had prepared the one for Northgate.',
    'The extra cost at Northgate came from moving a gas main, and none lies on the Westfield route.',
    'Some Westfield residents would prefer an extra bus service.',
  ], 3, 'The mayor assumes that what happened at Northgate would happen again. If the cause was specific to Northgate, the comparison fails.'),
  rc(19, REPAIR, 'The passage as a whole is best described as', [
    'an attack on laws that require manufacturers to support repair',
    'a report of a model that complicates a common argument, with a caution about it',
    'a description of how repair shops compete with manufacturers',
    'a history of attempts by lawmakers to reduce the waste that comes from household appliances',
    'a comparison of two opposing models of the same market',
  ], 1, 'It states the usual defence, reports a model that upsets it, then notes the model’s limiting assumption. Only one model is discussed, and the author says it “does not show that such laws are mistaken”.'),
  rc(20, REPAIR, 'According to the model described, how might a manufacturer of cheap products respond to a repair law?', [
    'By raising the price of new units',
    'By refusing to supply spare parts and manuals to independent repair shops',
    'By buying up independent repair shops',
    'By making new units last longer',
    'By cutting the price of new units so that repair is not worthwhile',
  ], 4, 'For cheap products “it may lower the price of new units until repair is no longer worth the trouble”. Raising the price is the response for expensive products.'),
  rc(21, REPAIR, 'The author notes that the model “assumes a single seller” in order to', [
    'explain why repair laws are difficult to enforce',
    'show that the main conclusions of the model have already been disproved by experience',
    'suggest that the price changes it predicts could be smaller in a real market',
    'argue that competition increases waste',
    'recommend that manufacturers be broken up',
  ], 2, 'The same sentence adds that “competition would limit how freely prices could move”. This is a limit on the result, not proof that it is wrong.'),
  cr(22, 'All of the paintings in the Marlow collection that were cleaned last year had been damaged by smoke. None of the paintings by Arendt in the collection has ever been damaged by smoke. Several of the collection’s most valuable paintings were cleaned last year.\n\nIf the statements above are true, which of the following must also be true?', [
    'Some of the most valuable paintings in the collection are not by Arendt.',
    'All of the paintings damaged by smoke were cleaned last year.',
    'No painting by Arendt is among the most valuable in the collection.',
    'Most of the paintings in the collection have at some time been damaged by smoke.',
    'Paintings by Arendt will not need cleaning in future.',
  ], 0, 'The valuable paintings that were cleaned had smoke damage. Arendt’s have none, so those valuable paintings are not by Arendt. Other valuable paintings could still be by Arendt, which rules out the third option.'),
  cr(23, 'To shorten queues, an airport plans to replace half of its staffed check-in desks with self-service machines. Each machine takes about as long per passenger as a staffed desk does, but three machines fit in the space of one desk.\n\nWhich of the following, if true, casts the most serious doubt on whether the plan will shorten queues?', [
    'The machines must be cleaned at the end of each day.',
    'Staff from the desks that are replaced will be trained and then moved to other jobs elsewhere in the airport.',
    'Some airlines already allow passengers to check in by phone.',
    'Most passengers must have a document checked at a staffed desk, even if they use a machine first.',
    'The machines can be used in twelve languages.',
  ], 3, 'If most passengers still need a staffed desk, halving the number of desks creates a tighter bottleneck, however many machines there are.'),
];

const ds = (n: number, stem: string, answer: number, explain: string): Question =>
  ({ id: `gfd${n}`, kind: 'single', topic: 'Data sufficiency', stem, options: SUFFICIENCY, answer: String(answer), explain });
const yesNo = (n: number, topic: string, source: Partial<Question>, stem: string, statements: string[], answer: string, explain: string): Question =>
  ({ id: `gfd${n}`, kind: 'parts', topic, ...source, stem, parts: statements.map((label) => ({ label, options: ['Yes', 'No'] })), answer, explain } as Question);

const AIRPORTS: DataTable = {
  sortable: true,
  caption: 'Eight regional airports, 2024',
  head: ['Airport', 'Passengers (thousands)', 'Change from 2023 (%)', 'Flights on time (%)', 'Destinations'],
  rows: [
    ['Alder', '4,210', '6.2', '81', '62'], ['Brevik', '2,980', '−1.4', '88', '41'], ['Corran', '6,150', '3.8', '74', '95'], ['Dunmore', '1,240', '11.5', '90', '18'],
    ['Eastlea', '3,675', '0.9', '79', '55'], ['Fenwick', '5,320', '−2.6', '72', '84'], ['Garrow', '2,115', '8.3', '85', '29'], ['Holm', '1,890', '−0.7', '86', '33'],
  ],
};
const COURSES: DataTable = {
  sortable: true,
  caption: 'Online courses offered last term',
  head: ['Course', 'Enrolled', 'Completed', 'Rating out of 5', 'Weeks', 'Fee ($)'],
  rows: [
    ['Accounting basics', '840', '504', '4.1', '6', '120'], ['Business law', '460', '322', '4.4', '8', '180'], ['Cloud computing', '1,250', '575', '4.0', '10', '240'],
    ['Data analysis', '1,620', '891', '4.6', '8', '210'], ['Digital marketing', '1,480', '1,036', '3.9', '4', '90'], ['Negotiation', '390', '312', '4.7', '3', '110'],
    ['Project management', '980', '637', '4.3', '6', '150'], ['Statistics', '720', '324', '3.8', '10', '160'],
  ],
};
const CITIES: DataTable = {
  sortable: true,
  caption: 'Housing in seven cities',
  head: ['City', 'Monthly rent ($)', 'Monthly income ($)', 'Vacancy rate (%)', 'New homes built', 'Residents (thousands)'],
  rows: [
    ['Arden', '1,140', '3,800', '2.1', '1,900', '620'], ['Belmore', '980', '3,500', '3.4', '1,250', '410'], ['Carrow', '1,610', '4,600', '1.2', '3,100', '1,350'],
    ['Denby', '760', '2,900', '5.1', '480', '230'], ['Elstow', '1,320', '4,000', '1.8', '2,450', '890'], ['Farleigh', '890', '3,350', '4.2', '700', '305'], ['Glenrock', '1,480', '4,350', '1.5', '1,700', '1,020'],
  ],
};
const TRAVEL: Question['tabs'] = [
  { name: 'Policy', passage: [
    'Hotels: staff may claim the actual cost of a room, up to $260 a night in Tier 1 cities and up to $180 a night in Tier 2 cities.',
    'Meals: staff receive a flat $65 for each day of the trip. No receipts are needed.',
    'Flights: any flight of less than 3 hours must be booked in economy class.',
    'Approval: if the total claim for a trip, including flights, hotel and meals, is expected to be more than $1,500, the department head must approve the trip before anything is booked.',
  ] },
  { name: 'Cities', table: { caption: 'Travel from the head office', head: ['City', 'Tier', 'Flight time', 'Typical hotel rate per night'], rows: [['Avonport', '1', '2 h 10 min', '$245'], ['Brindle', '2', '1 h 20 min', '$170'], ['Castlemere', '1', '4 h 05 min', '$275'], ['Dorvan', '2', '3 h 30 min', '$190']] } },
  { name: 'Message', passage: [
    'From: Mira. To: Travel desk.',
    'I need to visit our clients in Castlemere next month. I will stay 4 nights and be away for 5 days. I have found a return flight for $620, and I will stay at a hotel that charges the typical rate for the city.',
    'Could you tell me what I can claim, and whether anyone needs to approve the trip before I book?',
  ] },
];
const REGIONS: Plot = {
  caption: 'Units sold each quarter, in thousands', x: 'Quarter', y: 'units sold, in thousands', yTicks: [0, 10, 20, 30, 40, 50, 60, 70, 80],
  labels: ['Q1 23', 'Q2 23', 'Q3 23', 'Q4 23', 'Q1 24', 'Q2 24', 'Q3 24', 'Q4 24'],
  series: [
    { name: 'North', points: [[0, 40], [1, 44], [2, 52], [3, 58], [4, 60], [5, 66], [6, 72], [7, 80]] },
    { name: 'South', points: [[0, 64], [1, 62], [2, 60], [3, 58], [4, 56], [5, 50], [6, 48], [7, 40]] },
  ],
};
const TRAINING: Plot = {
  caption: 'Training and errors for 12 employees', x: 'Hours of training', y: 'errors per 1,000 orders', xTicks: [0, 4, 8, 12, 16], yTicks: [0, 5, 10, 15, 20], scatter: true,
  series: [{ name: 'Employees', points: [[2, 18], [3, 16], [4, 17], [5, 14], [6, 13], [8, 12], [9, 9], [10, 11], [12, 7], [14, 6], [15, 4], [16, 4.5]] }],
};
const BREAK_EVEN: Plot = {
  caption: 'Weekly cost and revenue for one product', x: 'Units made and sold', y: 'dollars, in thousands', xTicks: [0, 20, 40, 60, 80, 100], yTicks: [0, 200, 400, 600, 800, 1000],
  series: [{ name: 'Revenue', points: [[0, 0], [100, 1000]] }, { name: 'Total cost', points: [[0, 200], [100, 800]] }],
};
const SEGMENTS: Question['bars'] = {
  caption: 'Revenue by segment, in millions of dollars',
  items: [{ label: 'Hardware', value: 48 }, { label: 'Software', value: 72 }, { label: 'Services', value: 36 }, { label: 'Licensing', value: 24 }, { label: 'Training', value: 20 }],
};

export const GMAT_FULL_DATA: Question[] = [
  ds(1, 'Is x greater than y?\n(1) x² > y²\n(2) x − y > |y|', 1,
    '(1) x could be 3 with y = 2, or −3 with y = 2. The answer changes, so it is not sufficient.\n(2) |y| is never negative, so x − y is greater than 0. That means x > y, and the statement is sufficient.'),
  { id: 'gfd2', kind: 'parts', topic: 'Graphics interpretation', plot: REGIONS, stem: 'Use the graph to complete each statement.', parts: [
    { label: 'The two regions sold the same number of units in', options: ['Q3 2023', 'Q4 2023', 'Q1 2024', 'Q2 2024'] },
    { label: 'From Q1 2023 to Q4 2024, sales in the North rose by', options: ['40 percent', '50 percent', '100 percent', '200 percent'] },
  ], answer: '1|2', explain: 'The lines cross at Q4 2023, where both regions sold 58,000 units.\nNorth went from 40 to 80 thousand. The rise of 40 is 100 percent of the starting 40.' },
  yesNo(3, 'Table analysis', { table: AIRPORTS }, 'For each statement, choose Yes if the table shows it to be true. Otherwise choose No.', [
    'Every airport with more than 50 destinations had fewer than 82 percent of its flights on time.',
    'The airports where passenger numbers fell carried more than 10 million passengers between them in 2024.',
    'Dunmore had the largest increase in the number of passengers from 2023 to 2024.',
  ], '0|0|1', 'Sort by destinations: Eastlea 79, Alder 81, Fenwick 72 and Corran 74 are all below 82. Yes.\nSort by change: Fenwick, Brevik and Holm fell. 5,320 + 2,980 + 1,890 = 10,190 thousand. Yes.\nDunmore had the largest percent increase, but it is small: about 128 thousand. Alder gained about 246 thousand. No.'),
  ds(4, 'What is the value of the positive integer n?\n(1) n has exactly three positive divisors.\n(2) 20 < n < 50', 4,
    'A number with exactly three divisors is the square of a prime: 4, 9, 25, 49 and so on. (1) is not sufficient.\n(2) allows many values.\nTogether, both 25 and 49 fit, so the statements are still not sufficient.'),
  { id: 'gfd5', kind: 'parts', grid: true, topic: 'Two-part analysis', stem: 'A delivery firm will move exactly 380 parcels in exactly 10 trips. A van carries 30 parcels on each trip and a truck carries 50. Every vehicle is full on every trip.\n\nChoose the number of van trips and the number of truck trips. Make one choice in each column.', parts: ['Van trips', 'Truck trips'].map((label) => ({ label, options: ['2', '4', '5', '6', '7', '8'] })), answer: '3|1',
    explain: 'If all 10 trips were by van, they would move 300 parcels. The other 80 come from trucks, at 20 extra each, so there are 4 truck trips and 6 van trips.\nCheck: 6 × 30 + 4 × 50 = 380.' },
  { id: 'gfd6', kind: 'single', topic: 'Multi-source reasoning', tabs: TRAVEL, stem: 'What is the most that Mira can claim for her hotel and meals together, leaving out the flight?', options: ['$1,300', '$1,365', '$1,425', '$1,985', '$2,045'], answer: '1',
    explain: 'Castlemere is a Tier 1 city, so the hotel claim stops at $260 a night although the room costs $275. 4 × 260 = 1,040.\nMeals: 5 days × 65 = 325. Together: $1,365. Using $275 gives the trap, $1,425.' },
  yesNo(7, 'Multi-source reasoning', { tabs: TRAVEL }, 'For each statement, choose Yes if the information supports it. Otherwise choose No.', [
    'Mira’s trip needs the approval of the department head before it is booked.',
    'The policy requires Mira to fly in economy class.',
    'A room in Dorvan at the typical rate costs more per night than staff can claim there.',
  ], '0|1|0', 'Her claim is 1,365 + 620 = $1,985, which is more than $1,500. Yes.\nThe economy rule covers flights of less than 3 hours. The flight to Castlemere takes 4 h 05 min. No.\nDorvan is Tier 2, with a limit of $180. The typical rate is $190. Yes.'),
  { id: 'gfd8', kind: 'single', topic: 'Multi-source reasoning', tabs: TRAVEL, stem: 'A colleague plans a trip to Avonport of 3 nights and 4 days, staying at the typical hotel rate. What is the highest flight price for which the trip would not need approval from the department head?', options: ['$395', '$460', '$505', '$570', '$765'], answer: '2',
    explain: 'The rate of $245 is under the Tier 1 limit of $260, so the claim is the actual cost: 3 × 245 = 735.\nMeals: 4 × 65 = 260. Together 995.\nApproval is needed above $1,500, so the flight can cost up to 1,500 − 995 = $505.' },
  ds(9, 'A shop sold only $8 mugs and $14 bowls yesterday. How many bowls did it sell?\n(1) The shop took $106 from these sales.\n(2) The shop sold 11 items in total.', 2,
    '(1) 8m + 14b = 106, or 4m + 7b = 53. Both b = 3 with m = 8 and b = 7 with m = 1 fit. Not sufficient.\n(2) alone says nothing about the split.\nTogether, only m = 8 and b = 3 give 11 items. Sufficient.'),
  { id: 'gfd10', kind: 'parts', topic: 'Graphics interpretation', plot: TRAINING, stem: 'Each point stands for one employee. Use the graph to complete each statement.', parts: [
    { label: 'The relationship between hours of training and errors is', options: ['positive', 'negative', 'close to zero'] },
    { label: 'Of the employees with fewer than 10 errors per 1,000 orders, the share with at least 12 hours of training is', options: ['50 percent', '60 percent', '80 percent', '100 percent'] },
  ], answer: '1|2', explain: 'The points fall from left to right, so more training goes with fewer errors: a negative relationship.\nFive points lie below 10 errors. Four of them are at 12 hours or more, and one is at 9 hours. 4 ÷ 5 = 80 percent.' },
  ds(11, 'Did average (arithmetic mean) monthly sales for the first six months of the year exceed 500 units?\n(1) Average monthly sales were 480 units for the first three months and 530 units for the next three.\n(2) Total sales for the six months were more than 2,900 units.', 0,
    '(1) The groups are the same size, so the average is (480 + 530) ÷ 2 = 505. Sufficient, and the answer is yes.\n(2) An average above 500 needs a total above 3,000. More than 2,900 could be on either side. Not sufficient.'),
  yesNo(12, 'Table analysis', { table: COURSES }, 'The completion rate is the number who completed a course divided by the number who enrolled. For each statement, choose Yes if the table shows it to be true. Otherwise choose No.', [
    'The course with the highest rating also had the highest completion rate.',
    'No course of 8 weeks or longer had a completion rate above 60 percent.',
    'Digital marketing brought in more in fees than Business law and Negotiation combined.',
  ], '0|1|0', 'Negotiation has the highest rating, 4.7, and the highest completion rate, 312 ÷ 390 = 80 percent. Yes.\nBusiness law lasts 8 weeks and has 322 ÷ 460 = 70 percent. No.\nDigital marketing: 1,480 × 90 = $133,200. The other two: 82,800 + 42,900 = $125,700. Yes.'),
  { id: 'gfd13', kind: 'parts', grid: true, topic: 'Two-part analysis', stem: 'In 2022 the town of Riverton began to collect food waste separately. Over the next year, the weight of its general waste fell by 15 percent. The council concluded that the scheme had moved food waste out of general waste.\n\nChoose the statement that would most strengthen the council’s conclusion and the statement that would most weaken it. Make one choice in each column.', parts: ['Strengthens', 'Weakens'].map((label) => ({ label, options: [
    'Some residents find the food waste bins inconvenient.',
    'A law that took effect in 2022 cut the weight of packaging that households throw away by about the same amount.',
    'General waste in Riverton is collected every two weeks.',
    'The weight of food waste collected by the scheme was about equal to the fall in general waste.',
    'Neighbouring towns plan to begin similar schemes.',
  ] })), answer: '3|1', explain: 'If the food waste collected matches the fall in weight, it is likely to be the same material. That strengthens the conclusion.\nIf less packaging explains the whole fall, the scheme need not have moved anything. That weakens it.' },
  ds(14, 'A club has 200 members. What percent of the members are women over the age of 40?\n(1) 120 of the members are women, and 30 percent of the women are over 40.\n(2) 90 of the members are over 40, and 54 of these are men.', 3,
    '(1) 30 percent of 120 is 36, and 36 out of 200 is 18 percent. Sufficient.\n(2) 90 − 54 = 36 women over 40, again 18 percent. Sufficient.'),
  { id: 'gfd15', kind: 'parts', topic: 'Graphics interpretation', bars: SEGMENTS, stem: 'Use the graph to complete each statement.', parts: [
    { label: 'Software made up what share of total revenue?', options: ['32 percent', '36 percent', '40 percent', '72 percent'] },
    { label: 'If Services revenue grew by 50 percent and nothing else changed, its share of the new total would be closest to', options: ['22 percent', '25 percent', '27 percent', '30 percent'] },
  ], answer: '1|1', explain: 'Total revenue is 48 + 72 + 36 + 24 + 20 = 200. Software: 72 ÷ 200 = 36 percent.\nServices becomes 54 and the total becomes 218. 54 ÷ 218 is about 24.8 percent. Forgetting to raise the total gives 27, the trap.' },
  { id: 'gfd16', kind: 'parts', grid: true, topic: 'Two-part analysis', stem: 'A printer charges a fixed setup fee plus the same price for every copy. An order of 200 copies costs $70 in total, and an order of 500 copies costs $130.\n\nChoose the setup fee and the total cost of an order of 350 copies. Make one choice in each column.', parts: ['Setup fee', 'Cost of 350 copies'].map((label) => ({ label, options: ['$20', '$30', '$40', '$90', '$100', '$110'] })), answer: '1|4',
    explain: '300 more copies cost $60 more, so each copy costs $0.20.\nSetup fee: 70 − 200 × 0.20 = $30.\n350 copies: 30 + 350 × 0.20 = $100.' },
  ds(17, 'Working alone, how many hours does machine X need to finish the job?\n(1) Working together, machines X and Y finish the job in 4 hours.\n(2) Working alone, machine Y needs twice as long as machine X.', 2,
    '(1) gives only the combined rate. (2) gives only a comparison.\nTogether: 1/x + 1/(2x) = 1/4, so 3/(2x) = 1/4 and x = 6. Sufficient together.'),
  yesNo(18, 'Table analysis', { table: CITIES }, 'For each statement, choose Yes if the table shows it to be true. Otherwise choose No.', [
    'Ranking the cities from highest to lowest rent gives the same order as ranking them from lowest to highest vacancy rate.',
    'In every city where rent is above $1,000, rent is more than 30 percent of income.',
    'Glenrock built more new homes for each resident than Arden did.',
  ], '0|1|1', 'Sort by rent, then by vacancy rate. One list is the exact reverse of the other: Carrow, Glenrock, Elstow, Arden, Belmore, Farleigh, Denby. Yes.\nIn Arden, 1,140 ÷ 3,800 is exactly 30 percent, not more. No.\nPer thousand residents, Glenrock built about 1.7 homes and Arden about 3.1. No.'),
  { id: 'gfd19', kind: 'parts', topic: 'Graphics interpretation', plot: BREAK_EVEN, stem: 'Profit is revenue minus total cost. Use the graph to complete each statement.', parts: [
    { label: 'The product breaks even when the number of units is', options: ['40', '50', '60', '80'] },
    { label: 'At 100 units, weekly profit in thousands of dollars is', options: ['100', '200', '800', '1,000'] },
  ], answer: '1|1', explain: 'The lines cross halfway between 40 and 60 units, where both show $500 thousand. Break-even is 50 units.\nAt 100 units, revenue is 1,000 and cost is 800, so profit is 200.' },
  { id: 'gfd20', kind: 'parts', grid: true, topic: 'Two-part analysis', stem: 'Five people will each give one talk in slots 1 to 5.\n• Tan speaks last.\n• Lin speaks immediately after Osei.\n• Ruiz speaks before Osei.\n• Patel does not speak first.\n\nChoose the person who must speak first and the person who could speak second or fourth but never third. Make one choice in each column.', parts: ['Must be first', 'Second or fourth, never third'].map((label) => ({ label, options: ['Lin', 'Osei', 'Patel', 'Ruiz', 'Tan'] })), answer: '3|2',
    explain: 'Tan is fifth. Lin follows Osei, and Osei follows Ruiz, so neither Lin nor Osei is first. Patel is not first. That leaves Ruiz.\nOsei and Lin are next to each other, so they take slots 2 and 3 or slots 3 and 4. Patel takes the slot left over: 4 or 2.' },
];
