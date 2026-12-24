import { figureSequences, latinSquares, mathEquations } from './generators';
import type { MockTest, Question } from './types';

/**
 * Original practice questions. The short mocks keep each exam's rules and time per question,
 * with fewer questions. To add a full-length mock, add another entry with longer sections.
 *
 * The answers ship to the browser. Move marking to the server before a score counts for anything.
 */

const TREES = [
  'City planners often treat street trees as a uniform remedy for summer heat. Recent measurements complicate that view. In wide streets, a line of mature trees lowers daytime temperatures by shading pavement and releasing water vapour. In narrow streets flanked by tall buildings, however, the same trees can trap warm air after sunset, because dense crowns slow the breeze that would otherwise carry heat away. The buildings already supply shade by day, so the trees add little cooling when it is needed and some warming when it is not.',
  'None of this argues against planting. It argues against counting trees as the measure of success. A city that sets a target number of saplings will tend to plant where digging is easy, not where shade is scarce. A target stated in hours of pavement shade would direct the same budget toward wide, exposed streets, where residents gain most.',
];

const SUFFICIENCY = [
  'Statement (1) alone is sufficient, but statement (2) alone is not.',
  'Statement (2) alone is sufficient, but statement (1) alone is not.',
  'Both statements together are sufficient, but neither alone is.',
  'Each statement alone is sufficient.',
  'The statements together are not sufficient.',
];

const COMPARE = ['Quantity A is greater.', 'Quantity B is greater.', 'The two quantities are equal.', 'The relationship cannot be determined.'];

const OFFERS = {
  caption: 'Applications and offers by programme',
  head: ['Programme', 'Applicants', 'Offers'],
  rows: [['Finance', '480', '96'], ['Analytics', '350', '84'], ['Marketing', '260', '65'], ['Strategy', '150', '30']],
};

const SALES = {
  caption: 'Units sold per month',
  items: [{ label: 'Jan', value: 120 }, { label: 'Feb', value: 150 }, { label: 'Mar', value: 135 }, { label: 'Apr', value: 180 }, { label: 'May', value: 160 }],
};

const GMAT_QUANT: Question[] = [
  { id: 'gq1', kind: 'single', topic: 'Percents', stem: 'A shop raises the price of a lamp by 25 percent, then takes 20 percent off the new price. How does the final price compare with the original?', options: ['5 percent lower', 'The same', '5 percent higher', '10 percent higher', '45 percent higher'], answer: '1', explain: '1.25 × 0.80 = 1.00, so the price returns to where it started.' },
  { id: 'gq2', kind: 'single', topic: 'Linear equations', stem: 'If 3x − 2y = 12 and x + y = 9, what is the value of x?', options: ['3', '4', '5', '6', '7'], answer: '3', explain: 'Substitute y = 9 − x: 3x − 18 + 2x = 12, so 5x = 30 and x = 6.' },
  { id: 'gq3', kind: 'single', topic: 'Work and rate', stem: 'Machine A alone fills an order in 6 hours and machine B alone in 4 hours. They run together for 1.5 hours, then B stops. How many more hours does A need to finish the order?', options: ['1.5', '2', '2.25', '2.5', '3'], answer: '2', explain: 'Together they do 1/6 + 1/4 = 5/12 per hour, so 5/8 in 1.5 hours. A does the remaining 3/8 in 3/8 × 6 = 2.25 hours.' },
  { id: 'gq4', kind: 'single', topic: 'Remainders', stem: 'When the positive integer n is divided by 7, the remainder is 3. What is the remainder when 4n + 2 is divided by 7?', options: ['0', '1', '2', '4', '5'], answer: '0', explain: '4 × 3 + 2 = 14, which divides evenly by 7.' },
  { id: 'gq5', kind: 'single', topic: 'Averages', stem: 'The average of five numbers is 18. When one number is removed, the average of the other four is 16. Which number was removed?', options: ['20', '22', '24', '26', '28'], answer: '3', explain: 'The totals are 90 and 64, and 90 − 64 = 26.' },
  { id: 'gq6', kind: 'single', topic: 'Combinations', stem: 'A committee of 3 is chosen from 4 analysts and 3 engineers. How many different committees include at least one engineer?', options: ['18', '28', '30', '31', '34'], answer: '3', explain: 'There are 35 committees in all, and 4 have only analysts. 35 − 4 = 31.' },
  { id: 'gq7', kind: 'single', topic: 'Absolute value', stem: 'How many integers x satisfy |2x − 5| < 9?', options: ['6', '7', '8', '9', '10'], answer: '2', explain: '−9 < 2x − 5 < 9 gives −2 < x < 7, so x runs from −1 to 6. That is 8 integers.' },
];

const GMAT_VERBAL: Question[] = [
  { id: 'gv1', kind: 'single', topic: 'Reading comprehension', passage: TREES, stem: 'What is the main purpose of the passage?', options: ['To argue that cities should stop planting street trees', 'To show that the benefit of street trees depends on where they stand, and to suggest a better target', 'To explain how water vapour cools the air', 'To compare the cost of planting in wide and narrow streets', 'To defend sapling targets against their critics'], answer: '1', explain: 'The first paragraph shows that location matters. The second proposes measuring shade instead of tree numbers.' },
  { id: 'gv2', kind: 'single', topic: 'Reading comprehension', passage: TREES, stem: 'What does the passage suggest about trees in narrow streets with tall buildings?', options: ['They have no effect on moving air.', 'They cost more to maintain than trees elsewhere.', 'They cool the street mainly after sunset.', 'They add little daytime cooling because the street is already shaded.', 'They grow more slowly than trees in wide streets.'], answer: '3', explain: 'The passage says the buildings already supply shade by day, so the trees add little cooling then.' },
  { id: 'gv3', kind: 'single', topic: 'Reading comprehension', passage: TREES, stem: 'Why does the author mention planting “where digging is easy”?', options: ['To illustrate how a poorly chosen target can distort decisions', 'To recommend a cheaper way to plant', 'To explain why some saplings die', 'To criticise the workers who plant trees', 'To show that shade is hard to measure'], answer: '0', explain: 'It is an example of what happens when a city counts saplings instead of shade.' },
  { id: 'gv4', kind: 'single', topic: 'Critical reasoning', stem: 'A café chain replaced its paper loyalty cards with an app. Over the next six months, average spending per visit rose 12 percent. The manager concludes that the app led customers to spend more. Which of the following, if true, most weakens the conclusion?', options: ['The app is free to download.', 'Some customers said they preferred the paper cards.', 'The chain raised its menu prices by about 12 percent in the month the app launched.', 'A rival chain also has a loyalty app.', 'Customers of all ages use the app.'], answer: '2', explain: 'The price rise explains the whole increase without the app.' },
  { id: 'gv5', kind: 'single', topic: 'Critical reasoning', stem: 'The town library will lose its evening hours unless volunteers staff them. More than 200 residents have signed a petition supporting evening hours. The evening hours will therefore be kept. On which assumption does the argument depend?', options: ['The library is busier in the evening than in the morning.', 'The petition was signed only by people who use the library.', 'No other library in the region has evening hours.', 'The town could not afford to pay evening staff.', 'Enough of the people who want evening hours are willing to volunteer.'], answer: '4', explain: 'Signing a petition is not the same as volunteering. The argument needs supporters to do the staffing.' },
  { id: 'gv6', kind: 'single', topic: 'Critical reasoning', stem: 'A city plans to reduce car traffic by making its buses free. Officials point to a similar city where bus ridership doubled once fares were dropped. Which question would be most useful to answer in evaluating the plan?', options: ['Whether the buses in the other city are newer', 'Whether the new riders in the other city had previously travelled by car', 'Whether residents approve of the plan', 'Whether bus drivers would need more training', 'Whether fares had recently risen'], answer: '1', explain: 'If the new riders used to walk or cycle, traffic would not fall even though ridership doubled.' },
  { id: 'gv7', kind: 'single', topic: 'Critical reasoning', stem: 'A firm moved to a four-day week with no change in pay. Total hours worked fell by 15 percent, yet output rose. Which of the following, if true, best explains the result?', options: ['Employees said they were happier.', 'Other firms are considering the same change.', 'The firm did not hire anyone during the period.', 'Under the old schedule, many hours went to meetings that were dropped when the week was shortened.', 'Output is measured in the same way as before.'], answer: '3', explain: 'If the lost hours were unproductive, productive time could hold steady or grow.' },
];

const GMAT_DATA: Question[] = [
  { id: 'gd1', kind: 'single', topic: 'Data sufficiency', stem: 'Is the integer n even?\n(1) 3n is even.\n(2) n + 5 is odd.', options: SUFFICIENCY, answer: '3', explain: '3n is even only when n is even. n + 5 is odd only when n is even. Either statement settles it.' },
  { id: 'gd2', kind: 'single', topic: 'Data sufficiency', stem: 'What is the price of one notebook?\n(1) Three notebooks and two pens cost $13.\n(2) Six notebooks and four pens cost $26.', options: SUFFICIENCY, answer: '4', explain: 'The second statement is the first one doubled, so there is still one equation with two unknowns.' },
  { id: 'gd3', kind: 'single', topic: 'Table analysis', table: OFFERS, stem: 'Which programme made offers to the largest share of its applicants?', options: ['Finance', 'Analytics', 'Marketing', 'Strategy', 'Finance and Strategy, equally'], answer: '2', explain: 'The rates are 20, 24, 25 and 20 percent, so Marketing is highest.' },
  { id: 'gd4', kind: 'single', topic: 'Table analysis', table: OFFERS, stem: 'Leaving out Strategy, roughly what percent of all applicants received an offer?', options: ['21.0', '22.5', '23.0', '24.0', '25.0'], answer: '1', explain: '96 + 84 + 65 = 245 offers from 1,090 applicants, which is about 22.5 percent.' },
  { id: 'gd5', kind: 'single', topic: 'Graphics interpretation', bars: SALES, stem: 'Which month had the greatest percent increase over the month before?', options: ['February', 'March', 'April', 'May', 'February and April, equally'], answer: '2', explain: 'April rose from 135 to 180, or 33.3 percent. February rose 25 percent.' },
  { id: 'gd6', kind: 'single', topic: 'Graphics interpretation', bars: SALES, stem: 'If sales in June are 10 percent higher than in May, what is the average for the six months?', options: ['153.5', '155.0', '156.5', '158.0', '160.0'], answer: '0', explain: 'June is 176. The six months total 921, and 921 ÷ 6 = 153.5.' },
];

const QUARTETS = ['Early reviewers praised the composer’s late quartets for their simplicity. Her sketchbooks tell a different story. Nearly every plain melodic line was reached by cutting away a busier draft, and some passages went through a dozen versions. What listeners heard as ease was the residue of labour.'];

const GRE_WRITING: Question[] = [
  { id: 'rw1', kind: 'essay', topic: 'Analyze an issue', passage: ['Cities should spend more on public transport than on new roads, even where most residents currently drive.'], stem: 'Say how far you agree or disagree with the statement, and explain why. Consider at least one situation where the statement might not hold, and how that shapes your view.', answer: '', explain: 'Check that you took a clear position, supported it with specific examples and dealt with the strongest objection.' },
];

const GRE_VERBAL: Question[] = [
  { id: 'rv1', kind: 'single', topic: 'Text completion', stem: 'Although the committee’s report was expected to be ______, it turned out to be so detailed that few members finished it.', options: ['exhaustive', 'cursory', 'partisan', 'candid', 'belated'], answer: '1', explain: '“Although” sets up a contrast with “so detailed”, so the blank means brief or superficial.' },
  { id: 'rv2', kind: 'single', topic: 'Text completion', stem: 'The historian’s prose is deliberately ______: she strips away ornament so that the evidence can speak for itself.', options: ['florid', 'evasive', 'austere', 'jocular', 'archaic'], answer: '2', explain: 'The words after the colon define the blank. Prose without ornament is austere.' },
  { id: 'rv3', kind: 'multi', pick: 2, topic: 'Sentence equivalence', stem: 'Far from being ______, the new director listened closely to every objection before changing the plan.', options: ['imperious', 'diffident', 'punctual', 'frugal', 'high-handed', 'methodical'], answer: '0,4', explain: 'The blank is the opposite of listening to others. “Imperious” and “high-handed” give the same meaning.' },
  { id: 'rv4', kind: 'multi', pick: 2, topic: 'Sentence equivalence', stem: 'The evidence for the theory is ______ at best, resting on two small studies that no one has repeated.', options: ['copious', 'tenuous', 'novel', 'lucid', 'flimsy', 'impartial'], answer: '1,4', explain: 'Two small, unrepeated studies are weak support. “Tenuous” and “flimsy” both say so.' },
  { id: 'rv5', kind: 'single', topic: 'Reading comprehension', passage: QUARTETS, stem: 'According to the passage, what do the sketchbooks show?', options: ['The composer disliked her early work.', 'Reviewers misjudged the quality of the quartets.', 'The quartets were written quickly.', 'The simplicity of the quartets came from extensive revision.', 'The composer preferred busy melodies.'], answer: '3', explain: 'Plain lines were “reached by cutting away a busier draft”, sometimes over a dozen versions.' },
  { id: 'rv6', kind: 'multi', topic: 'Reading comprehension', passage: QUARTETS, stem: 'Which of these statements does the passage support? Select all that apply.', options: ['Some passages were rewritten many times.', 'The early reviewers had studied the sketchbooks.', 'Drafts were often busier than the finished version.'], answer: '0,2', explain: 'The passage states the first and third. It contrasts the reviewers’ impression with the sketchbooks, and never says they had seen them.' },
];

const GRE_QUANT: Question[] = [
  { id: 'rq1', kind: 'single', topic: 'Quantitative comparison', stem: 'x > 1\n\nQuantity A: x²\nQuantity B: x³', options: COMPARE, answer: '1', explain: 'x³ is x² multiplied by x, and x is greater than 1, so B is always greater.' },
  { id: 'rq2', kind: 'single', topic: 'Quantitative comparison', stem: 'Quantity A: the area of a circle with radius 3\nQuantity B: the area of a square with side 5', options: COMPARE, answer: '0', explain: 'The circle is 9π, about 28.3. The square is 25.' },
  { id: 'rq3', kind: 'numeric', topic: 'Sequences', stem: 'What is the sum of the first 20 positive even integers?', answer: '420', explain: '2 + 4 + … + 40 = 2 × (20 × 21 ÷ 2) = 420.' },
  { id: 'rq4', kind: 'single', topic: 'Percents', stem: 'The length of a rectangle increases by 20 percent and its width decreases by 10 percent. What happens to its area?', options: ['Decreases by 2 percent', 'Increases by 2 percent', 'Increases by 8 percent', 'Increases by 10 percent', 'Increases by 12 percent'], answer: '2', explain: '1.2 × 0.9 = 1.08, an increase of 8 percent.' },
  { id: 'rq5', kind: 'multi', topic: 'Integers', stem: 'Which of these are factors of 2³ × 3² × 5? Select all that apply.', options: ['16', '18', '24', '45', '50'], answer: '1,2,3', explain: '18 = 2 × 3², 24 = 2³ × 3 and 45 = 3² × 5 all divide 360. 16 needs 2⁴ and 50 needs 5².' },
  { id: 'rq6', kind: 'single', topic: 'Probability', stem: 'A fair six-sided die is rolled twice. What is the probability that the two rolls add up to 9 or more?', options: ['1/4', '5/18', '1/3', '7/18', '5/12'], answer: '1', explain: 'There are 4 + 3 + 2 + 1 = 10 ways out of 36, which is 5/18.' },
];

const SAT_READING: Question[] = [
  { id: 'sr1', kind: 'single', topic: 'Words in context', passage: ['The bridge design was considered ______ in 1890. No engineer had yet tried to span so wide a river with so little steel.'], stem: 'Which choice completes the text with the most logical and precise word?', options: ['conventional', 'audacious', 'redundant', 'modest'], answer: '1', explain: 'Trying something no one had attempted is bold, or audacious.' },
  { id: 'sr2', kind: 'single', topic: 'Sentence boundaries', passage: ['The museum’s oldest map, which was drawn on ______ was found behind a cabinet in 1962.'], stem: 'Which choice completes the text so that it follows the conventions of Standard English?', options: ['goatskin;', 'goatskin', 'goatskin,', 'goatskin:'], answer: '2', explain: 'The “which” clause opens with a comma, so it must also close with one.' },
  { id: 'sr3', kind: 'single', topic: 'Transitions', passage: ['Honeybees navigate with remarkable accuracy. ______ when researchers moved hives a short distance overnight, many foragers returned to the old, empty site.'], stem: 'Which choice completes the text with the most logical transition?', options: ['Similarly,', 'For example,', 'As a result,', 'However,'], answer: '3', explain: 'Flying to the wrong place contrasts with remarkable accuracy.' },
  { id: 'sr4', kind: 'single', topic: 'Agreement', passage: ['The collection of letters, along with two diaries, ______ donated to the archive last spring.'], stem: 'Which choice completes the text so that it follows the conventions of Standard English?', options: ['were', 'was', 'have been', 'are'], answer: '1', explain: 'The subject is “collection”, which is singular. “Last spring” needs the simple past.' },
  { id: 'sr5', kind: 'single', topic: 'Central idea', passage: ['When an anchor tears up a seagrass meadow, more than plants are lost. The roots hold sediment in place. Once they are gone, waves stir up silt and cloud the water, and cloudy water blocks the light that new shoots need. A small tear can therefore widen for years without another anchor being dropped.'], stem: 'Which choice best states the main idea of the text?', options: ['Damage to seagrass can set off a process that keeps making the damage worse.', 'Anchors should be banned near seagrass meadows.', 'Seagrass roots grow better in clear water than in cloudy water.', 'Waves are the main cause of damage to the seafloor.'], answer: '0', explain: 'Each step leads to the next, which is why the tear keeps widening.' },
  { id: 'sr6', kind: 'single', topic: 'Command of evidence', passage: ['A student claims that people remember a route better when they find their own way than when they follow spoken directions.'], stem: 'Which finding, if true, would most directly support the student’s claim?', options: ['Most participants said they enjoyed walking the route.', 'Participants who followed spoken directions finished the route faster.', 'Participants who chose their own turns later drew the route more accurately than those who followed spoken directions.', 'Participants who knew the area made fewer wrong turns.'], answer: '2', explain: 'Only this choice compares memory of the route between the two groups.' },
];

const SAT_MATH: Question[] = [
  { id: 'sm1', kind: 'single', topic: 'Linear equations', stem: 'If 4(x − 3) = 2x + 10, what is the value of x?', options: ['1', '7', '11', '22'], answer: '2', explain: '4x − 12 = 2x + 10, so 2x = 22 and x = 11.' },
  { id: 'sm2', kind: 'single', topic: 'Linear functions', stem: 'A line passes through (0, −4) and (3, 5). Which equation describes the line?', options: ['y = −4x + 3', 'y = 3x − 4', 'y = 3x + 5', 'y = 9x − 4'], answer: '1', explain: 'The slope is (5 + 4) ÷ 3 = 3 and the y-intercept is −4.' },
  { id: 'sm3', kind: 'numeric', topic: 'Quadratics', stem: 'What is the greater solution of x² − 10x + 21 = 0?', answer: '7', explain: 'It factors as (x − 3)(x − 7) = 0, so the solutions are 3 and 7.' },
  { id: 'sm4', kind: 'single', topic: 'Exponential functions', stem: 'A town has 800 residents, and its population grows by 5 percent each year. Which function gives the population after t years?', options: ['f(t) = 800 + 0.05t', 'f(t) = 800(0.05)ᵗ', 'f(t) = 805ᵗ', 'f(t) = 800(1.05)ᵗ'], answer: '3', explain: 'Growing by 5 percent means multiplying by 1.05 each year.' },
  { id: 'sm5', kind: 'single', topic: 'Right triangles', stem: 'A right triangle has legs of length 8 and 15. What is the cosine of the angle between the leg of length 8 and the hypotenuse?', options: ['8/15', '8/17', '15/17', '17/8'], answer: '1', explain: 'The hypotenuse is √(64 + 225) = 17. Cosine is adjacent over hypotenuse, or 8/17.' },
  { id: 'sm6', kind: 'numeric', topic: 'Averages', stem: 'Four test scores are 72, 80, 85 and x. Their average is 81. What is x?', answer: '87', explain: '4 × 81 = 324, and 324 − 72 − 80 − 85 = 87.' },
];

const ACT_ESSAY = 'Read this draft. My grandmother keeps bees on the roof of her building. The hives, which she painted yellow [1] stand behind the lift room. Every morning she climbs six floors, checks the frames and [2] writes notes in a small book. The bees do not mind the traffic. [3] They fly to the park, the school garden and the window boxes on Mill Street. The honey [4] from the hives are dark and tastes of lime flowers. She sells none of it. Instead, she gives a jar to each neighbour [5] every single year on an annual basis.';

const ACT_ENGLISH: Question[] = [
  { id: 'ae1', kind: 'single', topic: 'Commas', passage: [ACT_ESSAY], stem: 'At [1], which version of “painted yellow stand” is correct?', options: ['painted yellow stand', 'painted yellow, stand', 'painted yellow; stand', 'painted, yellow stand'], answer: '1', explain: 'The “which” clause opens with a comma, so it needs one at the end too.' },
  { id: 'ae2', kind: 'single', topic: 'Parallel form', passage: [ACT_ESSAY], stem: 'At [2], which choice is best for “writes notes”?', options: ['writes notes', 'writing notes', 'to write notes', 'wrote notes'], answer: '0', explain: 'It must match “climbs” and “checks”, so no change is needed.' },
  { id: 'ae3', kind: 'single', topic: 'Adding a sentence', passage: [ACT_ESSAY], stem: 'The writer wants to add this at [3]: “Traffic in the city has grown by a third since 2010.” Should it be added?', options: ['Yes, because it explains why the bees are calm', 'Yes, because it tells the reader about the city', 'No, because it moves away from the bees and where they go', 'No, because it contradicts the sentence before'], answer: '2', explain: 'The paragraph is about the bees. Traffic growth is off the topic but contradicts nothing.' },
  { id: 'ae4', kind: 'single', topic: 'Agreement', passage: [ACT_ESSAY], stem: 'At [4], which version is correct?', options: ['from the hives are dark and tastes', 'from the hives is dark and tastes', 'from the hives are dark and taste', 'from the hives being dark and tastes'], answer: '1', explain: 'The subject is “honey”, which is singular, so “is” and “tastes”.' },
  { id: 'ae5', kind: 'single', topic: 'Short and clear wording', passage: [ACT_ESSAY], stem: 'At [5], which choice is best?', options: ['every single year on an annual basis', 'annually, every year', 'each and every year', 'every year'], answer: '3', explain: 'The other choices say the same thing twice.' },
  { id: 'ae6', kind: 'single', topic: 'Goal of the essay', passage: [ACT_ESSAY], stem: 'Suppose the writer meant to explain how to start keeping bees. Does the draft do this?', options: ['Yes, because it describes the hives', 'Yes, because it lists daily tasks', 'No, because it describes one person’s routine and gives no steps for a beginner', 'No, because it never mentions hives'], answer: '2', explain: 'The draft is a portrait of one beekeeper, not a guide.' },
];

const ACT_MATH: Question[] = [
  { id: 'am1', kind: 'single', topic: 'Percentages', stem: 'A coat costs $80 after a discount of 20%. What was the price before?', options: ['$64', '$96', '$100', '$120'], answer: '2', explain: '80 ÷ 0.8 = 100.' },
  { id: 'am2', kind: 'single', topic: 'Functions', stem: 'If f(x) = x² − 3x, what is f(−2)?', options: ['−10', '−2', '2', '10'], answer: '3', explain: '(−2)² − 3(−2) = 4 + 6 = 10.' },
  { id: 'am3', kind: 'single', topic: 'Coordinate geometry', stem: 'What is the midpoint of the segment from (−3, 4) to (5, 10)?', options: ['(1, 7)', '(2, 14)', '(4, 3)', '(1, 3)'], answer: '0', explain: 'Average the x-values and the y-values: (2/2, 14/2) = (1, 7).' },
  { id: 'am4', kind: 'single', topic: 'Right-triangle trigonometry', stem: 'In a right triangle, the side opposite angle A is 9 and the side next to it is 12. What is sin A?', options: ['3/5', '3/4', '4/5', '4/3'], answer: '0', explain: 'The hypotenuse is √(81 + 144) = 15, and 9/15 = 3/5.' },
  { id: 'am5', kind: 'single', topic: 'Logarithms', stem: 'What is the value of log₂ 40 − log₂ 5?', options: ['2', '3', '8', '35'], answer: '1', explain: 'Subtracting logs divides: log₂ 8 = 3.' },
  { id: 'am6', kind: 'single', topic: 'Counting', stem: 'A club of 8 people picks a chair and a secretary, who must be two different people. In how many ways can it do this?', options: ['15', '28', '56', '64'], answer: '2', explain: 'There are 8 choices for the chair and then 7 for the secretary. 8 × 7 = 56.' },
];

const ACT_TEXT = [
  'For most of history, sailors could find how far north or south they were by the height of the sun or a star. How far east or west they had gone was another matter. The answer lay in time. The Earth turns 15 degrees each hour, so a navigator who knew the time at home and the local time could work out the distance between them. But no clock of the day could keep good time on a rolling, damp ship.',
  'Many scholars therefore put their faith in the sky. They hoped that careful tables of the moon’s place among the stars would serve as a clock that no wave could upset. John Harrison, a carpenter who had taught himself to make clocks, took the other road. Over some three decades he built a series of sea clocks, each unlike the last. The fourth was no larger than a big pocket watch.',
  'On a voyage to Jamaica in 1761 the watch lost only seconds in more than two months. Even so, those who judged the prize for solving the problem asked for further trials, and years passed before Harrison was paid in full. By then ships’ captains had begun to form their own opinion. In time the sea clock became as ordinary on board as the compass.',
];

const ACT_READING: Question[] = [
  { id: 'ar1', kind: 'single', topic: 'Main idea', passage: ACT_TEXT, stem: 'What is the main idea of the passage?', options: ['Tables of the moon were the best guide at sea', 'A self-taught clockmaker solved a problem of navigation, though recognition came slowly', 'Sailors could never tell how far north they were', 'Prizes are a poor way to support inventors'], answer: '1', explain: 'The passage covers the problem, Harrison’s answer and the delay in rewarding him.' },
  { id: 'ar2', kind: 'single', topic: 'Details', passage: ACT_TEXT, stem: 'According to the passage, why did ordinary clocks fail at sea?', options: ['They were too large', 'They were too costly', 'The ship’s motion and the damp upset them', 'Sailors did not trust them'], answer: '2', explain: 'The first paragraph speaks of “a rolling, damp ship”.' },
  { id: 'ar3', kind: 'single', topic: 'Words in context', passage: ACT_TEXT, stem: 'In the second paragraph, “took the other road” most nearly means that Harrison', options: ['travelled over land', 'followed a different approach', 'left his work', 'moved to another town'], answer: '1', explain: 'Others looked to the sky, while he worked on clocks.' },
  { id: 'ar4', kind: 'single', topic: 'Inference', passage: ACT_TEXT, stem: 'What does the last paragraph suggest about ships’ captains?', options: ['They came to value the sea clock before the judges had settled the matter', 'They sided with the judges', 'They preferred the compass', 'They paid Harrison themselves'], answer: '0', explain: 'By the time Harrison was paid, captains had “begun to form their own opinion”, and the clock became ordinary.' },
  { id: 'ar5', kind: 'single', topic: 'Using a fact from the text', passage: ACT_TEXT, stem: 'At noon on a ship, it is 3 p.m. at home. By the passage, how many degrees apart are the two places?', options: ['3', '15', '30', '45'], answer: '3', explain: 'The Earth turns 15 degrees each hour, and 3 × 15 = 45.' },
];

const YEAST = {
  passage: ['Students studied how temperature affects yeast. In each trial they mixed 5 g of yeast with 100 mL of sugar water in a flask, held it at one temperature for 20 minutes and measured the volume of gas produced. In a second experiment they kept the temperature at 35 °C and changed the amount of sugar: 2 g gave 14 mL of gas, 4 g gave 27 mL and 8 g gave 41 mL.'],
  table: { caption: 'Experiment 1: gas produced in 20 minutes', head: ['Temperature (°C)', 'Gas (mL)'], rows: [['15', '6'], ['25', '19'], ['35', '41'], ['45', '38'], ['55', '4']] },
};

const ACT_SCIENCE: Question[] = [
  { id: 'as1', kind: 'single', topic: 'Reading tables', ...YEAST, stem: 'In experiment 1, at which temperature was the most gas produced?', options: ['25 °C', '35 °C', '45 °C', '55 °C'], answer: '1', explain: '41 mL at 35 °C is the largest value.' },
  { id: 'as2', kind: 'single', topic: 'Trends and estimates', ...YEAST, stem: 'If a trial had been run at 20 °C, about how much gas would be expected?', options: ['3 mL', '12 mL', '25 mL', '40 mL'], answer: '1', explain: '20 °C lies between 15 and 25, so the volume should lie between 6 and 19 mL.' },
  { id: 'as3', kind: 'single', topic: 'Variables', ...YEAST, stem: 'What was the independent variable in experiment 2?', options: ['Volume of gas', 'Temperature', 'Amount of sugar', 'Amount of yeast'], answer: '2', explain: 'The students changed the sugar and kept the temperature at 35 °C.' },
  { id: 'as4', kind: 'single', topic: 'Combining results', ...YEAST, stem: 'Based on both experiments, how much sugar was most likely used in experiment 1?', options: ['1 g', '2 g', '4 g', '8 g'], answer: '3', explain: 'At 35 °C, experiment 1 gave 41 mL. In experiment 2, 8 g gave the same volume at the same temperature.' },
  { id: 'as5', kind: 'single', topic: 'Testing a claim', ...YEAST, stem: 'A student claims that yeast always makes more gas as it gets warmer. Do the results support this?', options: ['Yes, gas rose at every step', 'Yes, because warm yeast is more active', 'No, because gas fell above 35 °C', 'No, because gas was the same at every temperature'], answer: '2', explain: 'Gas fell from 41 to 38 and then to 4 mL as the temperature rose further.' },
];

const TRIAL = {
  passage: ['A field trial compared drip and sprinkler irrigation on matched plots over three seasons. Water productivity, in kilograms of grain per cubic metre of water, equals yield in tonnes per hectare × 100 ÷ water applied in millimetres.'],
  table: {
    caption: 'Water applied and yield',
    head: ['Season', 'Drip, water (mm)', 'Drip, yield (t/ha)', 'Sprinkler, water (mm)', 'Sprinkler, yield (t/ha)'],
    rows: [['1', '420', '6.3', '600', '6.6'], ['2', '400', '6.0', '580', '6.4'], ['3', '380', '6.1', '620', '6.2']],
  },
};

const DMAT_ACADEMIC: Question[] = [
  { id: 'da1', kind: 'single', topic: 'Using a formula', ...TRIAL, stem: 'What was the water productivity of drip irrigation in season 1, in kg per m³?', options: ['0.67', '1.05', '1.5', '6.7'], answer: '2', explain: '6.3 × 100 ÷ 420 = 1.5.' },
  { id: 'da2', kind: 'single', topic: 'Tables', ...TRIAL, stem: 'In which season was the difference in yield between the two methods smallest?', options: ['It was the same in every season', 'Season 3', 'Season 2', 'Season 1'], answer: '1', explain: 'The differences are 0.3, 0.4 and 0.1 t/ha.' },
  { id: 'da3', kind: 'single', topic: 'What a text supports', ...TRIAL, stem: 'Which conclusion do the data support?', options: ['Drip irrigation used less water in every season, with a slightly lower yield.', 'Drip irrigation gave a higher yield in every season.', 'Sprinkler irrigation used less water as the trial went on.', 'Yield rose in step with the water applied.'], answer: '0', explain: 'Drip used less water in all three seasons, and its yield was 0.1 to 0.4 t/ha lower.' },
  { id: 'da4', kind: 'single', topic: 'Study design', ...TRIAL, stem: 'Suppose the sprinkler plots turned out to have sandier soil than the drip plots. What would follow?', options: ['The yields would have to be measured again in tonnes.', 'The formula for water productivity would no longer apply.', 'Drip irrigation would be shown to have no benefit.', 'Part of the difference between the methods could be due to soil.'], answer: '3', explain: 'If the plots differ in soil as well as method, the two effects cannot be separated.' },
  { id: 'da5', kind: 'single', topic: 'Tables', ...TRIAL, stem: 'What was the average amount of water applied by sprinkler over the three seasons, in mm?', options: ['580', '590', '600', '610'], answer: '2', explain: '(600 + 580 + 620) ÷ 3 = 600.' },
];

const DMAT_DIRECTIONS = {
  figures: 'Each shape moves in its own fixed way from grid to grid. A shape that leaves one edge comes back on the opposite edge. Choose the pair of grids that comes next.',
  equations: 'Each letter stands for a whole number from 1 to 20. Type the value of every letter. All of them must be right to score the question.',
  latin: 'Each letter from A to E appears once in every row and once in every column. Find the letter that replaces the question mark.',
};

const dmatCore = (prefix: string, count: number, minutes: number, seed: number) => [
  { id: 'figures', name: 'Figure Sequences', minutes, calculator: false, directions: DMAT_DIRECTIONS.figures, questions: figureSequences(`${prefix}f`, count, seed) },
  { id: 'equations', name: 'Mathematical Equations', minutes, calculator: false, directions: DMAT_DIRECTIONS.equations, questions: mathEquations(`${prefix}e`, count, seed + 1) },
  { id: 'latin', name: 'Latin Squares', minutes, calculator: false, directions: DMAT_DIRECTIONS.latin, questions: latinSquares(`${prefix}l`, count, seed + 2) },
];

export const MOCKS: MockTest[] = [
  {
    id: 'short-1',
    examId: 'gmat',
    name: 'GMAT short mock 1',
    summary: 'About a third of the real test, at the real pace.',
    navigation: 'forward',
    editLimit: 3,
    chooseOrder: true,
    break: { minutes: 10, after: [1, 2], optional: true },
    sections: [
      { id: 'quant', name: 'Quantitative Reasoning', minutes: 15, calculator: false, directions: 'Solve each problem and choose the best of the five answers. No calculator in this section.', questions: GMAT_QUANT },
      { id: 'verbal', name: 'Verbal Reasoning', minutes: 14, calculator: false, directions: 'Three questions share a passage. The rest are short arguments.', questions: GMAT_VERBAL },
      { id: 'data', name: 'Data Insights', minutes: 13.5, calculator: true, directions: 'Questions use statements, a table and a chart. You can use the on-screen calculator.', questions: GMAT_DATA },
    ],
  },
  {
    id: 'short-1',
    examId: 'gre',
    name: 'GRE short mock 1',
    summary: 'The full 30-minute essay, plus one short section each of Verbal and Quantitative.',
    navigation: 'free',
    sections: [
      { id: 'writing', name: 'Analytical Writing', minutes: 30, calculator: false, directions: 'Write one essay in response to the statement. There is no spelling or grammar check. The essay is not marked, but you can read it back with your results.', questions: GRE_WRITING },
      { id: 'verbal', name: 'Verbal Reasoning', minutes: 9, calculator: false, directions: 'Some questions need more than one answer. Round buttons take one choice and square boxes take several.', questions: GRE_VERBAL },
      { id: 'quant', name: 'Quantitative Reasoning', minutes: 10.5, calculator: true, directions: 'Questions include comparisons, typed answers and select all that apply. You can use the on-screen calculator.', questions: GRE_QUANT },
    ],
  },
  {
    id: 'short-1',
    examId: 'dmat',
    name: 'dMAT short mock 1',
    summary: 'All three core subtests at the real pace, then a sample of the General Academic Module.',
    navigation: 'free',
    break: { minutes: 30, after: [3], optional: false },
    sections: [
      ...dmatCore('ds', 5, 6.25, 1207),
      { id: 'academic', name: 'General Academic Module', minutes: 8, calculator: false, directions: 'All questions use the same short text and table. No calculator or written notes.', questions: DMAT_ACADEMIC },
    ],
  },
  {
    id: 'core-1',
    examId: 'dmat',
    name: 'dMAT full core module 1',
    summary: 'The complete core module: 60 questions in three 25-minute subtests.',
    navigation: 'free',
    sections: dmatCore('dc', 20, 25, 4410),
  },
  {
    id: 'short-1',
    examId: 'sat',
    name: 'SAT short mock 1',
    summary: 'One short module of each subject, at the real pace.',
    navigation: 'free',
    break: { minutes: 10, after: [1], optional: false },
    sections: [
      { id: 'reading', name: 'Reading and Writing', minutes: 7, calculator: false, directions: 'Each question has its own short text. Choose the best of the four answers.', questions: SAT_READING },
      { id: 'math', name: 'Math', minutes: 9.5, calculator: true, directions: 'Some questions ask you to type a number. You can use the on-screen calculator throughout.', questions: SAT_MATH },
    ],
  },
  {
    id: 'short-1',
    examId: 'act',
    name: 'ACT short mock 1',
    summary: 'A short section each of English, math, reading and the optional science, at the real pace.',
    navigation: 'free',
    break: { minutes: 10, after: [2], optional: false },
    sections: [
      { id: 'english', name: 'English', minutes: 4.5, calculator: false, directions: 'Read the draft. Numbers in brackets mark the places the questions ask about.', questions: ACT_ENGLISH },
      { id: 'math', name: 'Math', minutes: 7, calculator: true, directions: 'Choose the best of the four answers. You can use the on-screen calculator. No formulas are given.', questions: ACT_MATH },
      { id: 'reading', name: 'Reading', minutes: 6, calculator: false, directions: 'All questions use the same passage. Answer from the passage only.', questions: ACT_READING },
      { id: 'science', name: 'Science', minutes: 5, calculator: false, directions: 'All questions use the same experiments. No calculator in this section.', questions: ACT_SCIENCE },
    ],
  },
];

export const mocksFor = (examId: string) => MOCKS.filter((m) => m.examId === examId);
export const getMock = (examId: string, id: string) => MOCKS.find((m) => m.examId === examId && m.id === id);
export const mockMinutes = (m: MockTest) => m.sections.reduce((n, s) => n + s.minutes, 0);
export const mockQuestions = (m: MockTest) => m.sections.reduce((n, s) => n + s.questions.length, 0);
/** What the kit pages need to list a mock, without its questions. */
export const mockSummaries = (examId: string) =>
  mocksFor(examId).map((m) => ({ id: m.id, examId: m.examId, name: m.name, summary: m.summary, questions: mockQuestions(m), minutes: mockMinutes(m) }));
