import { figureSequences, latinSquares, mathEquations } from './generators';
import { sizeOfAll } from '@/lib/mock-engine';
import type { MockSection, MockTest, Question } from './types';
import { ACT_FULL_ENGLISH } from './full/act-english';
import { ACT_FULL_MATH } from './full/act-math';
import { ACT_FULL_READING } from './full/act-reading';
import { ACT_FULL_SCIENCE, ACT_FULL_WRITING } from './full/act-science';
import { DMAT_FULL_ACADEMIC } from './full/dmat';
import { GMAT_FULL_DATA, GMAT_FULL_QUANT, GMAT_FULL_VERBAL, SUFFICIENCY } from './full/gmat';
import { COMPARE, GRE_FULL_QUANT_1, GRE_FULL_QUANT_2, GRE_FULL_VERBAL_1, GRE_FULL_VERBAL_2, GRE_FULL_WRITING } from './full/gre';
import { A1_FULL_LISTENING, A1_FULL_READING, A1_FULL_SPEAKING, A1_FULL_WRITING } from './full/german-a1';
import { B1_FULL_LISTENING, B1_FULL_READING, B1_FULL_SPEAKING, B1_FULL_WRITING } from './full/german-b1';
import { N3_FULL_GRAMMAR, N3_FULL_LISTENING, N3_FULL_VOCAB } from './full/japanese-n3';
import { N5_FULL_GRAMMAR, N5_FULL_LISTENING, N5_FULL_VOCAB } from './full/japanese-n5';
import { IELTS_FULL_READING, IELTS_FULL_SPEAKING, IELTS_FULL_WRITING } from './full/ielts';
import { IELTS_FULL_LISTENING } from './full/ielts-listening';
import { SAT_FULL_MATH_1, SAT_FULL_MATH_2, SAT_FULL_READING_1, SAT_FULL_READING_2 } from './full/sat';
import { TOEFL_FULL_BUILD, TOEFL_FULL_DISCUSSION, TOEFL_FULL_EMAIL, TOEFL_FULL_LISTENING_1, TOEFL_FULL_LISTENING_2, TOEFL_FULL_READING_1, TOEFL_FULL_READING_2, TOEFL_FULL_SPEAKING } from './full/toefl';

/**
 * Original practice questions. The full mocks match each exam's length and format. The short mocks keep
 * the same rules and time per question, with fewer questions.
 *
 * Import this on the server only: a page sends one mock to the browser, after checking that it is open to
 * the visitor. That mock still carries its answers, so move marking to the server before a score counts.
 */

const TREES = [
  'City planners often treat street trees as a uniform remedy for summer heat. Recent measurements complicate that view. In wide streets, a line of mature trees lowers daytime temperatures by shading pavement and releasing water vapour. In narrow streets flanked by tall buildings, however, the same trees can trap warm air after sunset, because dense crowns slow the breeze that would otherwise carry heat away. The buildings already supply shade by day, so the trees add little cooling when it is needed and some warming when it is not.',
  'None of this argues against planting. It argues against counting trees as the measure of success. A city that sets a target number of saplings will tend to plant where digging is easy, not where shade is scarce. A target stated in hours of pavement shade would direct the same budget toward wide, exposed streets, where residents gain most.',
];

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

const IELTS_LISTENING: Question[] = [
  {
    id: 'il1', topic: 'Corrections and distractors', kind: 'single', stem: 'What time will the visitor arrive?',
    audio: { lang: 'en-GB', lines: [{ who: 'Guide', text: 'The first tour of the glass museum leaves at ten fifteen.' }, { who: 'Visitor', text: 'My train gets in at ten twenty, so I would miss it. Is there one at eleven?' }, { who: 'Guide', text: 'Not quite. The next one is at eleven thirty, but please be here ten minutes before it starts.' }, { who: 'Visitor', text: 'Fine, I will be there at eleven twenty.' }] },
    options: ['10:15', '10:20', '11:20', '11:30'], answer: '2',
    explain: 'The tour starts at 11:30, but the visitor will come ten minutes early, at 11:20.',
  },
  {
    id: 'il2', topic: 'Form completion', kind: 'single', stem: 'Complete the form with no more than two words. Items to bring: ______',
    audio: { lang: 'en-GB', lines: [{ who: 'Organiser', text: 'Welcome to the Saturday pottery class. The clay and tools are all here, and we lend you an apron. Your hands will get dirty, so please bring a small towel. Lunch is included in the price.' }] },
    options: ['an apron', 'clay tools', 'small towel', 'packed lunch'], answer: '2',
    explain: 'Only the towel has to be brought. The rest is provided.',
  },
  {
    id: 'il3', topic: 'Plans and maps', kind: 'single', stem: 'Where is the bicycle repair shop?',
    audio: { lang: 'en-GB', lines: [{ who: 'Speaker', text: 'Come in through the main gate and the library is straight ahead of you. Turn left at the library and walk past the café. The bicycle repair shop is the next building after the café, opposite the sports hall.' }] },
    options: ['Between the main gate and the library', 'Just past the café, facing the sports hall', 'Inside the sports hall', 'To the right of the library'], answer: '1',
    explain: 'It is the next building after the café, and opposite means facing.',
  },
  {
    id: 'il4', topic: 'Multiple choice', kind: 'single', stem: 'Why did the two students change their survey?',
    audio: { lang: 'en-GB', lines: [{ who: 'Maya', text: 'I liked our first survey. People said the questions were interesting.' }, { who: 'Tom', text: 'They did, but hardly anyone reached the last page. It took fifteen minutes.' }, { who: 'Maya', text: 'True. The new one has only eight questions, and nearly everybody finishes it.' }] },
    options: ['The questions were dull.', 'It took too long to complete.', 'It was too expensive to print.', 'Their teacher rejected it.'], answer: '1',
    explain: 'Few people finished because it took fifteen minutes. The questions themselves were liked.',
  },
  {
    id: 'il5', topic: 'Following a talk', kind: 'single', stem: 'According to the lecturer, what is the main benefit of green roofs in cities?',
    audio: { lang: 'en-GB', lines: [{ who: 'Lecturer', text: 'Green roofs are often praised for their looks, and residents do enjoy them. They also attract some insects, although fewer than people hope. For city engineers, however, the real value lies elsewhere. During heavy rain, the soil holds back water that would otherwise rush into the drains all at once, and that lowers the risk of flooding.' }] },
    options: ['They look attractive.', 'They bring back many insects.', 'They slow the flow of rainwater.', 'They are cheap to build.'], answer: '2',
    explain: '“However, the real value lies elsewhere” signals the main point: the soil holds back rainwater.',
  },
];

const ICE = [
  'For most of the nineteenth century, ice was a crop. Each winter, workers in cold regions cut blocks from frozen lakes, packed them in sawdust and stored them in thick-walled ice houses. Some of this ice travelled remarkable distances. Ships carried it from the north-east of the United States to the Caribbean and as far as India, where it arrived smaller but still solid.',
  'The trade depended less on cold than on insulation. Early shippers lost most of their cargo because they stacked the blocks loosely. Once they began cutting blocks to one regular size, the pieces fitted tightly together, and less surface was open to the air. Sawdust, a waste product that timber mills were glad to give away, filled the remaining gaps.',
  'Cheap ice changed what people ate. Fish could be sent inland, and butter could be sold in summer. Doctors in hot cities asked for ice to treat fevers. Demand grew so quickly that warm winters, which ruined the harvest, caused public alarm.',
  'Machines that made ice existed by the middle of the century, but they were costly and unreliable, and many customers did not trust their product. Natural ice kept its place until lakes near growing towns became polluted. By then, factory ice was both cheaper and cleaner, and the harvest faded within a generation.',
];
const TFN = ['True', 'False', 'Not given'];

const IELTS_READING: Question[] = [
  { id: 'ir1', topic: 'True, false, not given', kind: 'single', passage: ICE, stem: 'Ice shipped to India had completely melted by the time it arrived.', options: TFN, answer: '1', explain: 'It arrived “smaller but still solid”, so the statement is contradicted.' },
  { id: 'ir2', topic: 'True, false, not given', kind: 'single', passage: ICE, stem: 'Timber mills charged ice merchants a high price for sawdust.', options: TFN, answer: '1', explain: 'The mills were “glad to give away” the sawdust.' },
  { id: 'ir3', topic: 'True, false, not given', kind: 'single', passage: ICE, stem: 'Ice workers earned more in winter than farm workers did.', options: TFN, answer: '2', explain: 'The text says nothing about pay.' },
  { id: 'ir4', topic: 'Matching headings', kind: 'single', passage: ICE, stem: 'Which heading fits the second paragraph best?', options: ['A new source of cold', 'How the cargo was kept from melting', 'The dangers of long voyages', 'Why timber mills closed'], answer: '1', explain: 'The paragraph is about tight blocks and sawdust, both of which kept the ice from melting.' },
  { id: 'ir5', topic: 'Sentence completion', kind: 'single', passage: ICE, stem: 'Complete the sentence with one word from the text. Cutting blocks to a regular size meant that less ______ met the air.', options: ['cargo', 'surface', 'sawdust', 'timber'], answer: '1', explain: 'The text says “less surface was open to the air”.' },
  { id: 'ir6', topic: 'Multiple choice', kind: 'single', passage: ICE, stem: 'Why did customers at first avoid factory-made ice?', options: ['It was dirty.', 'It melted faster.', 'It cost more and they were not sure of it.', 'It was sold only in cold regions.'], answer: '2', explain: 'The machines were costly and many customers did not trust the product.' },
  { id: 'ir7', topic: 'Multiple choice', kind: 'single', passage: ICE, stem: 'What finally ended the trade in natural ice?', options: ['A series of warm winters', 'Dirty lakes, together with cheaper factory ice', 'A shortage of sawdust', 'New laws on shipping'], answer: '1', explain: 'The last paragraph names polluted lakes and factory ice that was cheaper and cleaner.' },
];

const IELTS_WRITING: Question[] = [
  {
    id: 'iw1', topic: 'Task 1', kind: 'essay', answer: '',
    stem: 'The table shows how students at one college travelled to class in 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
    table: { caption: 'Students by main way of travelling, per cent', head: ['Way of travelling', '2015', '2025'], rows: [['Bus', '42', '31'], ['Bicycle', '12', '29'], ['Car', '28', '16'], ['On foot', '18', '24']] },
    explain: 'Check that you wrote an overview, such as the fall in bus and car travel against the rise in cycling. Every figure should match the table, and there should be no opinion or reasons of your own.',
  },
];

const SEEDS = [
  'Many plants depend on animals to carry their seeds, and fruit is the usual payment. Some plants, however, use ants. Their seeds have a small, fatty attachment that ants find attractive. Workers carry the whole seed to the nest, feed the fatty part to their young, and throw the hard seed away unharmed in an underground waste chamber.',
  'This arrangement suits the plant for several reasons. The seed is hidden from mice, which would eat it. It is also protected from fire, a serious threat in dry regions. Finally, the waste chamber is rich in nutrients, so a young plant starts life in unusually good soil. What the seed does not gain is distance. Ants seldom carry seeds more than a few metres, so these plants spread slowly.',
];
const TOEFL_READING: Question[] = [
  { id: 'tr1', topic: 'Read in Daily Life', kind: 'single', passage: ['To: All residents of Hart Hall', 'The laundry room will be closed on Thursday from 9 a.m. to 1 p.m. while two dryers are replaced. Machines in Reed Hall will be open to Hart residents during that time. Use your usual card. Please remove any clothes from the machines by Wednesday night.'], stem: 'What can Hart Hall residents do on Thursday morning?', options: ['Use the two new dryers', 'Wash clothes in Reed Hall', 'Collect a new laundry card', 'Leave clothes in the machines'], answer: '1', explain: 'The Reed Hall machines are open to Hart residents during the closure.' },
  { id: 'tr2', topic: 'Read in Daily Life', kind: 'single', passage: ['To: All residents of Hart Hall', 'The laundry room will be closed on Thursday from 9 a.m. to 1 p.m. while two dryers are replaced. Machines in Reed Hall will be open to Hart residents during that time. Use your usual card. Please remove any clothes from the machines by Wednesday night.'], stem: 'Why is the room being closed?', options: ['To clean it', 'To repair a leak', 'To replace equipment', 'To change the card system'], answer: '2', explain: 'Two dryers are being replaced.' },
  { id: 'tr3', topic: 'Main ideas and details', kind: 'single', passage: SEEDS, stem: 'What is the passage mainly about?', options: ['How ants build nests', 'Why some plants rely on ants to move their seeds', 'How fire damages dry regions', 'Why mice eat seeds'], answer: '1', explain: 'Both paragraphs explain the arrangement between ants and plants. The others are details or are not discussed.' },
  { id: 'tr4', topic: 'Main ideas and details', kind: 'single', passage: SEEDS, stem: 'What do ants do with the hard part of the seed?', options: ['They eat it.', 'They feed it to their young.', 'They throw it away underground.', 'They carry it back to the plant.'], answer: '2', explain: 'They throw the hard seed away unharmed in a waste chamber.' },
  { id: 'tr5', topic: 'Vocabulary and inference', kind: 'single', passage: SEEDS, stem: 'The word “arrangement” in the second paragraph is closest in meaning to', options: ['decoration', 'relationship', 'argument', 'timetable'], answer: '1', explain: 'It refers to the way the plant and the ants work together.' },
  { id: 'tr6', topic: 'Organisation and purpose', kind: 'single', passage: SEEDS, stem: 'Why does the author mention that ants carry seeds only a few metres?', options: ['To show a limit of the arrangement', 'To prove that ants are weak', 'To explain why mice find the seeds', 'To compare different kinds of ant'], answer: '0', explain: 'After three benefits, the author gives a drawback: the plants spread slowly.' },
];

const TOEFL_LISTENING: Question[] = [
  { id: 'tl1', topic: 'Listen and Choose a Response', kind: 'single', stem: 'Choose the best reply.', audio: { lang: 'en-US', lines: [{ who: 'Speaker', text: 'Do you mind if I open the window for a while?' }] }, options: ['It opens at nine.', 'Not at all, it’s warm in here.', 'I closed my account.', 'Yes, I found the window seat.'], answer: '1', explain: '“Not at all” gives permission after “do you mind”.' },
  { id: 'tl2', topic: 'Listen and Choose a Response', kind: 'single', stem: 'Choose the best reply.', audio: { lang: 'en-US', lines: [{ who: 'Speaker', text: 'Wasn’t the chemistry lab supposed to finish at four?' }] }, options: ['It ran over by half an hour.', 'I have four of them.', 'The lab is upstairs.', 'Chemistry is required.'], answer: '0', explain: 'It explains why the lab did not finish on time.' },
  { id: 'tl3', topic: 'Conversations', kind: 'single', stem: 'What will the student probably do next?', audio: { lang: 'en-US', lines: [{ who: 'Student', text: 'Hi, I reserved a study room for two o’clock, but someone is already in it.' }, { who: 'Librarian', text: 'I’m sorry about that. Let me look. You booked room twelve, but on the third floor. This is the second floor.' }, { who: 'Student', text: 'Oh, that explains it. Is there an elevator?' }, { who: 'Librarian', text: 'It’s out of order today. The stairs are right behind you.' }] }, options: ['Book another time', 'Wait for the elevator', 'Walk up to the third floor', 'Ask the other person to leave'], answer: '2', explain: 'The room is on the third floor, and the elevator is out of order.' },
  { id: 'tl4', topic: 'Announcements', kind: 'single', stem: 'What must students do by Friday?', audio: { lang: 'en-US', lines: [{ who: 'Professor', text: 'Before we start, a quick note about the field trip to the river. It is still planned for next Tuesday. The bus has only thirty seats, so please sign the list outside my office by Friday. You don’t need to pay anything, and boots will be provided.' }] }, options: ['Pay for the bus', 'Sign a list', 'Buy boots', 'Hand in a report'], answer: '1', explain: 'The professor asks them to sign the list by Friday. The trip is free and boots are provided.' },
  { id: 'tl5', topic: 'Academic talks', kind: 'single', stem: 'What does the speaker say about how we judge time?', audio: { lang: 'en-US', lines: [{ who: 'Professor', text: 'Why does a holiday seem to fly by while it is happening, but feel long when we look back on it? One explanation is that we judge time in two different ways. In the moment, we notice time most when we are bored. Looking back, though, we judge by how many new memories we formed. A week full of new places leaves many memories, so it seems long afterward. An ordinary week leaves few, so it seems to have vanished.' }] }, options: ['We always judge it by counting hours.', 'Looking back, new memories make a period seem longer.', 'Boredom makes a week seem short at the time.', 'Holidays create few memories.'], answer: '1', explain: 'The speaker says that looking back, we judge by the number of new memories.' },
];

const TOEFL_WRITING: Question[] = [
  { id: 'tw1', topic: 'Build a Sentence', kind: 'single', stem: '“I couldn’t find you after class.” Put the pieces in order: to / I / had / early / leave', options: ['I had to leave early.', 'I had early to leave.', 'I to leave had early.', 'Early I leave had to.'], answer: '0', explain: '“Had to” takes the base verb, and the time word comes last.' },
  { id: 'tw2', topic: 'Build a Sentence', kind: 'single', stem: '“The museum was great.” Put the pieces in order: which / did / you / like / best / exhibit', options: ['Which did you exhibit like best?', 'Which exhibit did you like best?', 'Which exhibit you did like best?', 'Did you like which best exhibit?'], answer: '1', explain: '“Which” stands with its noun, then comes did, the subject and the verb.' },
  { id: 'tw3', topic: 'Build a Sentence', kind: 'single', stem: '“Is Dana coming tonight?” Put the pieces in order: whether / she / I / know / is / don’t', options: ['I don’t know whether is she.', 'I don’t know whether she is.', 'Whether she is I don’t know she.', 'I know don’t whether she is.'], answer: '1', explain: 'After “whether” the subject comes before the verb.' },
  { id: 'tw4', topic: 'Write an Email', kind: 'essay', answer: '', passage: ['You signed up for a weekend photography course at a community centre. The confirmation you received shows the wrong date, and you cannot attend on that date.', 'Write an email to Ms Ortega, who runs the course. In your email:', '1. Explain the problem.', '2. Say which date you signed up for.', '3. Ask her what she can do.'], stem: 'Write your email. In the real test you have 7 minutes.', explain: 'Check that you covered all three points, opened and closed politely, and kept one polite tone.' },
  { id: 'tw5', topic: 'Write for an Academic Discussion', kind: 'essay', answer: '', passage: ['Professor: Many cities are thinking about closing their centres to private cars. Would this be a good change for the city you know best? Why or why not?', 'Lena: I support it. The air would be cleaner, and streets would be safer for children.', 'Omar: I am not sure. Older people and small shops depend on cars, and buses do not reach every area.'], stem: 'Add your post to the discussion. Write at least 100 words. In the real test you have 10 minutes.', explain: 'Check that your view is clear in the first sentence, that you gave a reason and an example, and that you added something Lena and Omar did not say.' },
];

const A1_LISTENING: Question[] = [
  { id: 'gl1', topic: 'Time', kind: 'single', stem: 'Wann beginnt der Film?', audio: { lang: 'de-DE', slow: true, plays: 2, lines: [{ who: 'Frau', text: 'Kommst du heute mit ins Kino?' }, { who: 'Mann', text: 'Gern! Wann beginnt der Film?' }, { who: 'Frau', text: 'Um halb acht.' }] }, options: ['Um 7:30 Uhr', 'Um 8:00 Uhr', 'Um 8:30 Uhr'], answer: '0', explain: 'Halb acht is half way to eight, so 7:30 (19:30 in the evening).' },
  { id: 'gl2', topic: 'Prices', kind: 'single', stem: 'Was kostet der Kuchen?', audio: { lang: 'de-DE', slow: true, plays: 2, lines: [{ who: 'Kunde', text: 'Einen Kaffee und ein Stück Kuchen, bitte.' }, { who: 'Verkäuferin', text: 'Der Kaffee kostet zwei Euro, der Kuchen drei Euro zwanzig.' }] }, options: ['2,00 €', '3,20 €', '5,20 €'], answer: '1', explain: 'Der Kuchen kostet drei Euro zwanzig. The coffee is 2 euros.' },
  { id: 'gl3', topic: 'Announcements', kind: 'single', stem: 'Von welchem Gleis fährt der Zug?', audio: { lang: 'de-DE', slow: true, lines: [{ who: 'Durchsage', text: 'Achtung an Gleis vier. Der Zug nach Hamburg fährt heute von Gleis sechzehn.' }] }, options: ['Gleis 4', 'Gleis 6', 'Gleis 16'], answer: '2', explain: 'Heute von Gleis sechzehn: platform 16. Platform 4 is only where the announcement is made.' },
  { id: 'gl4', topic: 'Phone messages', kind: 'single', stem: 'Was soll Paul mitbringen?', audio: { lang: 'de-DE', slow: true, plays: 2, lines: [{ who: 'Anna', text: 'Hallo Paul, hier ist Anna. Die Party ist am Samstag bei mir. Getränke habe ich schon. Kannst du bitte Brot mitbringen? Bis Samstag!' }] }, options: ['Getränke', 'Brot', 'Nichts'], answer: '1', explain: 'Anna has the drinks and asks Paul for bread (Brot).' },
];
const RF = ['Richtig', 'Falsch'];
const A1_MAIL = ['Liebe Sara,', 'ich habe eine neue Wohnung! Sie ist klein, aber sehr schön. Sie hat zwei Zimmer und einen Balkon. Leider gibt es keinen Aufzug, und ich wohne im vierten Stock.', 'Am Sonntag koche ich für meine Freunde. Kommst du auch? Wir essen um 13 Uhr.', 'Viele Grüße', 'Miriam'];
const A1_READING: Question[] = [
  { id: 'gr1', topic: 'Emails', kind: 'single', passage: A1_MAIL, stem: 'Miriams Wohnung ist groß.', options: RF, answer: '1', explain: 'Sie ist klein, aber sehr schön.' },
  { id: 'gr2', topic: 'Emails', kind: 'single', passage: A1_MAIL, stem: 'Miriam muss die Treppe nehmen.', options: RF, answer: '0', explain: 'Es gibt keinen Aufzug (no lift), so she has to take the stairs.' },
  { id: 'gr3', topic: 'Emails', kind: 'single', passage: A1_MAIL, stem: 'Miriam lädt Sara zum Mittagessen ein.', options: RF, answer: '0', explain: 'She cooks on Sunday, they eat at 13:00, and she asks Sara to come.' },
  { id: 'gr4', topic: 'Signs', kind: 'single', passage: ['An der Tür einer Arztpraxis:', 'Dr. Lang ist vom 3. bis 14. August im Urlaub. Bitte gehen Sie in dieser Zeit zu Frau Dr. Weiß, Gartenstraße 8.'], stem: 'Am 10. August können Sie zu Dr. Lang gehen.', options: RF, answer: '1', explain: 'Dr. Lang is on holiday from 3 to 14 August.' },
];
const A1_WRITING: Question[] = [
  { id: 'gw1', topic: 'Short message', kind: 'essay', answer: '', stem: 'Sie möchten im Juli Berlin besuchen. Schreiben Sie an die Touristeninformation (etwa 30 Wörter): Warum schreiben Sie? Informationen über Museen? Hotel?', explain: 'Check that you wrote about all three points, began with “Sehr geehrte Damen und Herren”, used Sie and ended with “Mit freundlichen Grüßen”.' },
];

const B1_BLOG = [
  'Seit einem Jahr arbeite ich drei Tage pro Woche zu Hause. Am Anfang war ich begeistert: kein voller Bus, keine Kantine, mehr Zeit zum Schlafen. Nach einigen Wochen merkte ich aber, dass mir etwas fehlte. Die kurzen Gespräche mit den Kollegen, über die ich mich früher manchmal geärgert hatte, waren plötzlich nicht mehr da.',
  'Außerdem fiel es mir schwer, abends aufzuhören. Der Computer stand ja immer auf dem Küchentisch. Meine Schwester gab mir schließlich einen guten Rat: Seitdem gehe ich jeden Tag um 18 Uhr eine halbe Stunde spazieren, und danach bleibt der Computer aus.',
  'Obwohl es also Nachteile gibt, möchte ich nicht zurück zu fünf Tagen im Büro. Zwei Tage reichen mir völlig.',
];
const B1_READING: Question[] = [
  { id: 'gb1', topic: 'Blog post', kind: 'single', passage: B1_BLOG, stem: 'Der Autor fand die Arbeit zu Hause zuerst gut.', options: RF, answer: '0', explain: 'Am Anfang war er begeistert.' },
  { id: 'gb2', topic: 'Blog post', kind: 'single', passage: B1_BLOG, stem: 'Er vermisst die Gespräche im Büro nicht.', options: RF, answer: '1', explain: 'Ihm fehlte etwas: die kurzen Gespräche mit den Kollegen.' },
  { id: 'gb3', topic: 'Blog post', kind: 'single', passage: B1_BLOG, stem: 'Was hilft ihm, abends mit der Arbeit aufzuhören?', options: ['Ein Anruf bei seiner Schwester', 'Ein täglicher Spaziergang', 'Ein neuer Schreibtisch'], answer: '1', explain: 'Er geht um 18 Uhr spazieren, und danach bleibt der Computer aus. The sister only gave the advice.' },
  { id: 'gb4', topic: 'Blog post', kind: 'single', passage: B1_BLOG, stem: 'Was möchte er in Zukunft?', options: ['Wieder jeden Tag ins Büro gehen', 'Nur noch zu Hause arbeiten', 'Weiter zwei Tage pro Woche ins Büro gehen'], answer: '2', explain: 'Zwei Tage im Büro reichen ihm völlig.' },
  { id: 'gb5', topic: 'House rules', kind: 'single', passage: ['Hausordnung', 'Von 22 bis 6 Uhr ist Nachtruhe. Musik darf in dieser Zeit nur leise gehört werden. Fahrräder gehören in den Keller und nicht in den Hausflur. Wer eine Feier plant, muss die Nachbarn mindestens drei Tage vorher informieren.'], stem: 'Sie möchten am Samstag feiern. Was müssen Sie tun?', options: ['Um 22 Uhr aufhören', 'Spätestens am Mittwoch den Nachbarn Bescheid sagen', 'Den Vermieter fragen'], answer: '1', explain: 'Mindestens drei Tage vorher: for Saturday that is Wednesday at the latest.' },
];
const B1_LISTENING: Question[] = [
  { id: 'gb6', topic: 'Announcements', kind: 'single', stem: 'Was sollen die Hörer heute machen?', audio: { lang: 'de-DE', plays: 2, lines: [{ who: 'Radio', text: 'Und nun zum Verkehr. Wegen eines Unfalls ist die Autobahn acht zwischen Ulm und Stuttgart gesperrt. Bitte fahren Sie nicht über die Dörfer, denn dort steht der Verkehr ebenfalls. Am besten nehmen Sie heute die Bahn.' }] }, options: ['Durch die Dörfer fahren', 'Mit dem Zug fahren', 'Auf der Autobahn warten'], answer: '1', explain: 'Am besten nehmen Sie heute die Bahn.' },
  { id: 'gb7', topic: 'Phone messages', kind: 'single', stem: 'Warum ruft Frau Keller an?', audio: { lang: 'de-DE', plays: 2, lines: [{ who: 'Frau Keller', text: 'Guten Tag, Herr Sommer, hier ist Keller von der Sprachschule. Ihr Kurs am Dienstag findet statt, aber nicht in Raum fünf. Wir haben zu viele Teilnehmer. Kommen Sie bitte in den großen Saal im Erdgeschoss.' }] }, options: ['Der Kurs fällt aus.', 'Der Kurs ist an einem anderen Tag.', 'Der Kurs ist in einem anderen Raum.'], answer: '2', explain: 'Der Kurs findet statt, aber im großen Saal.' },
  { id: 'gb8', topic: 'Conversation', kind: 'single', stem: 'Jonas hat seine neue Stelle durch einen Freund gefunden.', audio: { lang: 'de-DE', lines: [{ who: 'Lea', text: 'Jonas, wie hast du denn so schnell eine neue Stelle gefunden? Im Internet?' }, { who: 'Jonas', text: 'Da habe ich lange gesucht, aber ohne Erfolg. Dann hat mir ein Freund aus dem Sportverein erzählt, dass seine Firma jemanden sucht.' }] }, options: RF, answer: '0', explain: 'Ein Freund aus dem Sportverein hat ihm von der Stelle erzählt.' },
  { id: 'gb9', topic: 'Discussion', kind: 'single', stem: 'Wer sagt das? Kinder sollten in der Schule kochen lernen.', audio: { lang: 'de-DE', plays: 2, lines: [{ who: 'Moderatorin', text: 'Frau Brandt, Herr Yilmaz, sollen Kinder in der Schule kochen lernen?' }, { who: 'Frau Brandt', text: 'Die Idee klingt nett, aber der Stundenplan ist schon voll. Das ist eine Aufgabe der Eltern.' }, { who: 'Herr Yilmaz', text: 'Viele Eltern haben dafür keine Zeit. Gerade deshalb gehört es in den Unterricht.' }] }, options: ['Moderatorin', 'Frau Brandt', 'Herr Yilmaz'], answer: '2', explain: 'Er sagt, es gehört in den Unterricht. Frau Brandt sees it as the parents’ job.' },
];
const B1_WRITING: Question[] = [
  { id: 'gb10', topic: 'Online discussion', kind: 'essay', answer: '', passage: ['Sie haben im Internet einen Artikel zum Thema „Handys am Esstisch“ gelesen. Im Gästebuch steht diese Meinung:', 'Bei uns liegt das Handy immer neben dem Teller. Ich finde das normal, denn so verpasst man nichts.'], stem: 'Schreiben Sie Ihre Meinung (etwa 80 Wörter).', explain: 'Check that you said what you think, gave at least one reason and one example, joined your sentences with words such as weil or trotzdem, and put the verb in the right place.' },
];

const N5_VOCAB: Question[] = [
  { id: 'jv1', topic: 'Reading kanji', kind: 'single', stem: '「山」の よみかたは どれですか。', options: ['かわ', 'やま', 'そら', 'いぬ'], answer: '1', explain: '山 is やま (yama), mountain.' },
  { id: 'jv2', topic: 'Reading kanji', kind: 'single', stem: 'わたしは 学生です。「学生」の よみかたは どれですか。', options: ['がっこう', 'せんせい', 'がくせい', 'だいがく'], answer: '2', explain: '学生 is がくせい (gakusei), student.' },
  { id: 'jv3', topic: 'Writing', kind: 'single', stem: 'きょうは てれびを みました。「てれび」は かたかなで どう かきますか。', options: ['テレビ', 'テルビ', 'チレビ', 'テレピ'], answer: '0', explain: 'テ te, レ re, ビ bi.' },
  { id: 'jv4', topic: 'Choosing a word', kind: 'single', stem: 'あついですね。まどを（　）ください。', options: ['しめて', 'あけて', 'つけて', 'たべて'], answer: '1', explain: 'It is hot, so “please open (あけて, akete) the window”.' },
  { id: 'jv5', topic: 'Counters', kind: 'single', stem: 'きってを 三（　）ください。', options: ['ぼん', 'さつ', 'まい', 'にん'], answer: '2', explain: 'Stamps are flat, so they take まい (mai).' },
  { id: 'jv6', topic: 'Same meaning', kind: 'single', stem: '「この へやは くらいです」と おなじ いみは どれですか。', options: ['この へやは あかるくないです', 'この へやは ひろくないです', 'この へやは しずかじゃないです', 'この へやは あたらしくないです'], answer: '0', explain: 'くらい (kurai) is dark, which is the same as not bright (あかるくない, akarukunai).' },
];
const N5_NOTE = ['マリアさんへ', 'あした、いっしょに ひるごはんを たべませんか。 12時に えきの まえで あいましょう。 あめの 日は、えきの 中の きっさてんで まっています。', 'ゆき'];
const N5_GRAMMAR: Question[] = [
  { id: 'jg1', topic: 'Particles', kind: 'single', stem: 'まいにち バス（　）がっこうへ いきます。', options: ['を', 'で', 'が', 'も'], answer: '1', explain: 'で (de) marks the means of travel.' },
  { id: 'jg2', topic: 'Particles', kind: 'single', stem: 'つくえの 上に かばん（　）あります。', options: ['が', 'を', 'で', 'へ'], answer: '0', explain: 'The thing that exists takes が (ga) before あります.' },
  { id: 'jg3', topic: 'Past tense', kind: 'single', stem: 'きのうは とても（　）。', options: ['さむいです', 'さむかったです', 'さむいでした', 'さむくないです'], answer: '1', explain: 'きのう is yesterday, and the past of さむい is さむかった.' },
  { id: 'jg4', topic: 'Te-form', kind: 'single', stem: 'ここに なまえを（　）ください。', options: ['かきて', 'かって', 'かいて', 'かくて'], answer: '2', explain: 'かく (kaku) changes く to いて: かいて (kaite).' },
  { id: 'jg5', topic: 'Star question', kind: 'single', stem: 'あの ＿ ＿ ★ ＿ は だれですか。★に はいる ものは どれですか。', options: ['ひと', 'あかい', 'ぼうし', 'を かぶった'], answer: '3', explain: 'あの あかい ぼうし を かぶった ひとは だれですか: who is that person in the red hat? The star falls on を かぶった.' },
  { id: 'jg6', topic: 'Reading a note', kind: 'single', passage: N5_NOTE, stem: 'あしたは あめです。マリアさんは どこへ いきますか。', options: ['えきの まえ', 'えきの 中の きっさてん', 'ゆきさんの うち', 'がっこう'], answer: '1', explain: 'On a rainy day Yuki waits in the café inside the station.' },
  { id: 'jg7', topic: 'Reading a note', kind: 'single', passage: N5_NOTE, stem: 'ふたりは あした なにを しますか。', options: ['ばんごはんを つくります', 'ひるごはんを たべます', 'でんしゃに のります', 'かいものを します'], answer: '1', explain: 'Yuki asks Maria to have lunch (ひるごはん, hirugohan).' },
];
const N5_LISTENING: Question[] = [
  { id: 'jl1', topic: 'Key detail', kind: 'single', stem: 'ふたりは なんじに あいますか。', audio: { lang: 'ja-JP', slow: true, lines: [{ who: 'おんなのひと', text: 'あした、三時に会いましょうか。' }, { who: 'おとこのひと', text: 'すみません、三時は仕事があります。四時はどうですか。' }, { who: 'おんなのひと', text: 'はい、いいですよ。' }] }, options: ['2じ', '3じ', '4じ', '5じ'], answer: '2', explain: 'He works at three, so they agree on four (四時, yo-ji).' },
  { id: 'jl2', topic: 'What to do', kind: 'single', stem: 'おとこのひとは なにを かいますか。', audio: { lang: 'ja-JP', slow: true, lines: [{ who: 'おんなのひと', text: 'スーパーで卵と牛乳を買ってください。' }, { who: 'おとこのひと', text: '卵はうちにありますよ。' }, { who: 'おんなのひと', text: 'あ、そうですか。じゃあ、牛乳だけお願いします。' }] }, options: ['たまご', 'ぎゅうにゅう', 'たまごと ぎゅうにゅう', 'パン'], answer: '1', explain: '牛乳だけ (gyūnyū dake) is only milk, since there are eggs at home.' },
  { id: 'jl3', topic: 'What to say', kind: 'single', stem: 'ともだちの うちに はいります。なんと いいますか。', options: ['いってきます', 'おじゃまします', 'ただいま', 'いただきます'], answer: '1', explain: 'おじゃまします (ojama shimasu) is said when you enter someone else’s home.' },
  { id: 'jl4', topic: 'Quick reply', kind: 'single', stem: 'いちばん いい こたえは どれですか。', audio: { lang: 'ja-JP', slow: true, lines: [{ who: 'おとこのひと', text: 'お国はどちらですか。' }] }, options: ['インドです', 'あちらです', '二十さいです', 'はい、どうぞ'], answer: '0', explain: 'お国はどちら (o-kuni wa dochira) asks politely which country you are from.' },
];

const N3_VOCAB: Question[] = [
  { id: 'jm1', topic: 'Reading kanji', kind: 'single', stem: '来月、国際会議に参加する予定です。「参加」の読み方はどれですか。', options: ['さんか', 'ついか', 'ぞうか', 'さんかい'], answer: '0', explain: '参加 is さんか, taking part.' },
  { id: 'jm2', topic: 'Choosing kanji', kind: 'single', stem: 'もう少しここで「まって」ください。正しい漢字はどれですか。', options: ['持って', '待って', '特って', '時って'], answer: '1', explain: '待つ is to wait. 持つ is to hold.' },
  { id: 'jm3', topic: 'Choosing a word', kind: 'single', stem: '駅で（　）高校時代の友だちに会って、びっくりした。', options: ['なるべく', 'ぐうぜん', 'かならず', 'そろそろ'], answer: '1', explain: 'ぐうぜん is by chance, which fits the surprise.' },
  { id: 'jm4', topic: 'Same meaning', kind: 'single', stem: '「この問題は単純だ」に一番近い意味はどれですか。', options: ['むずかしい', 'かんたんだ', 'おもしろい', 'あたらしい'], answer: '1', explain: '単純（たんじゅん）is simple.' },
  { id: 'jm5', topic: 'Correct use', kind: 'single', stem: '「あきらめる」の使い方として一番よいものはどれですか。', options: ['雨なので、今日のハイキングはあきらめた。', '電気をあきらめてから出かけた。', '友だちに本をあきらめてもらった。', '毎朝六時にあきらめる。'], answer: '0', explain: 'あきらめる is to give up an idea or plan.' },
];
const N3_TEXT = [
  '私の町には、だれでも自由に本を置いたり、持って帰ったりできる小さな本箱がある。駅前の花屋の主人が始めたものだ。最初は「本がなくなるだけだ」と言う人が多かった。',
  'ところが、一年たった今、本は減るどころか、箱に入りきらないほど増えている。主人によると、本を持って帰った人の多くが、次に来るとき、自分の読み終わった本を置いていくのだそうだ。',
  'この本箱がうまくいっているのは、規則が厳しいからではない。むしろ、規則がほとんどないからではないだろうか。信じてもらえると、人はそれにこたえたくなるものだと思う。',
];
const N3_GRAMMAR: Question[] = [
  { id: 'jn1', topic: 'You ni and tame ni', kind: 'single', stem: '約束を忘れない（　）、手帳に書いておいた。', options: ['ために', 'ように', 'のに', 'ことに'], answer: '1', explain: 'A negative purpose takes ように.' },
  { id: 'jn2', topic: 'Causative-passive', kind: 'single', stem: '子どものころ、母に毎日ピアノを（　）。私はいやだった。', options: ['練習させた', '練習させられた', '練習してくれた', '練習してもらった'], answer: '1', explain: 'I was made to practise against my wishes, so the causative-passive is right.' },
  { id: 'jn3', topic: 'Point of view', kind: 'single', stem: '私（　）、この写真は何よりも大切なものだ。', options: ['について', 'に対して', 'にとって', 'によって'], answer: '2', explain: 'にとって gives the point of view of a person.' },
  { id: 'jn4', topic: 'Respectful language', kind: 'single', stem: '社長は何時ごろ（　）か。', options: ['まいります', 'いらっしゃいます', 'おります', 'いただきます'], answer: '1', explain: 'The president does the action, so the respectful いらっしゃる is needed.' },
  { id: 'jn5', topic: 'Reading', kind: 'single', passage: N3_TEXT, stem: '本が増えたのはなぜですか。', options: ['花屋の主人が本を買っているから', '持って帰った人が自分の本を置いていくから', '図書館が本を送っているから', 'だれも本を持って帰らないから'], answer: '1', explain: 'The second paragraph says that many people who took a book later leave one of their own.' },
  { id: 'jn6', topic: 'Reading', kind: 'single', passage: N3_TEXT, stem: '最初、町の人の多くはどう考えていましたか。', options: ['本はなくなってしまう', '本はすぐに増える', '規則を厳しくするべきだ', '花屋はやめるべきだ'], answer: '0', explain: '「本がなくなるだけだ」と言う人が多かった.' },
  { id: 'jn7', topic: 'Reading', kind: 'single', passage: N3_TEXT, stem: '筆者が一番言いたいことは何ですか。', options: ['本は花屋で売るべきだ', '規則は厳しいほうがいい', '人は信じられると、それにこたえようとする', '本を読む人が減っている'], answer: '2', explain: 'The last sentence gives the writer’s main point about trust.' },
];
const N3_LISTENING: Question[] = [
  { id: 'jo1', topic: 'What to do', kind: 'single', stem: '女の人はこのあとまず何をしますか。', audio: { lang: 'ja-JP', lines: [{ who: '男の人', text: '田中さん、会議の資料、もうコピーした？' }, { who: '女の人', text: 'いえ、これからです。' }, { who: '男の人', text: '実は三ページ目の数字が間違っているんだ。直してからコピーしてくれる？部屋の予約は僕がしておくから。' }, { who: '女の人', text: 'はい、わかりました。' }] }, options: ['資料をコピーする', '数字を直す', '部屋を予約する', '会議に出る'], answer: '1', explain: '直してからコピーして: first correct the figures, then copy.' },
  { id: 'jo2', topic: 'Key points', kind: 'single', stem: '男の人はどうして引っ越しますか。', audio: { lang: 'ja-JP', lines: [{ who: '女の人', text: '引っ越すんだって？今の部屋、狭いの？' }, { who: '男の人', text: 'いや、広さは十分だし、家賃も安いんだけどね。隣で工事が始まって、うるさくて眠れないんだ。' }] }, options: ['部屋が狭いから', '家賃が高いから', '工事がうるさいから', '会社が遠いから'], answer: '2', explain: 'The room and the rent are fine. The building work next door keeps him awake.' },
  { id: 'jo3', topic: 'Main idea', kind: 'single', stem: '女の人は何について話していますか。', audio: { lang: 'ja-JP', lines: [{ who: '女の人', text: '私は毎朝、起きたらすぐに窓を開けて、五分だけ体を動かします。前は長い運動をしようとして、いつも三日でやめていました。短くしたら、もう二年続いています。続けたいなら、小さく始めるのがいいと思います。' }] }, options: ['朝ごはんの作り方', '習慣を続けるコツ', '窓の選び方', '病気の治し方'], answer: '1', explain: 'Her message is that a habit lasts if you start small.' },
  { id: 'jo4', topic: 'Quick reply', kind: 'single', stem: '一番よい返事はどれですか。', audio: { lang: 'ja-JP', lines: [{ who: '男の人', text: 'この荷物、運ぶのを手伝っていただけませんか。' }] }, options: ['ええ、いいですよ', 'いいえ、いただきません', 'どういたしまして'], answer: '0', explain: 'It is a polite request for help, so the reply accepts it.' },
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
  figures: 'Each shape moves in its own fixed way from grid to grid. It can move, turn or change colour. At an edge it bounces back or follows the border. Choose the fifth grid and the sixth grid separately.',
  equations: 'Each letter stands for a whole number from 1 to 20. Type the value of every letter. All of them must be right to score the question.',
  latin: 'Each letter from A to E appears once in every row and once in every column. Find the letter that replaces the question mark.',
};

/** Builds the questions on first use, so pages that only list mocks for other exams do not wait for them. */
const lazy = (section: Omit<MockSection, 'questions'>, make: () => Question[]): MockSection => {
  let made: Question[] | undefined;
  return Object.defineProperty({ ...section } as MockSection, 'questions', { enumerable: true, get: () => (made ??= make()) });
};
const dmatCore = (prefix: string, count: number, minutes: number, seed: number) => [
  lazy({ id: 'figures', name: 'Figure Sequences', minutes, calculator: false, directions: DMAT_DIRECTIONS.figures }, () => figureSequences(`${prefix}f`, count, seed)),
  lazy({ id: 'equations', name: 'Mathematical Equations', minutes, calculator: false, directions: DMAT_DIRECTIONS.equations }, () => mathEquations(`${prefix}e`, count, seed + 1)),
  lazy({ id: 'latin', name: 'Latin Squares', minutes, calculator: false, directions: DMAT_DIRECTIONS.latin }, () => latinSquares(`${prefix}l`, count, seed + 2)),
];

export const MOCKS: MockTest[] = [
  {
    id: 'short-1',
    examId: 'gmat',
    name: 'GMAT short mock 1',
    free: true,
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
    id: 'full-1',
    examId: 'gmat',
    name: 'GMAT full mock 1',
    summary: 'The whole exam at real length: 64 questions in three 45-minute sections, with one optional 10-minute break.',
    navigation: 'forward',
    editLimit: 3,
    chooseOrder: true,
    break: { minutes: 10, after: [1, 2], optional: true },
    sections: [
      { id: 'quant', name: 'Quantitative Reasoning', minutes: 45, calculator: false, directions: 'Solve each problem and choose the best of the five answers. No calculator in this section.', questions: GMAT_FULL_QUANT },
      { id: 'verbal', name: 'Verbal Reasoning', minutes: 45, calculator: false, directions: 'Four passages with 13 questions, and 10 short arguments. Answer from what the text says.', questions: GMAT_FULL_VERBAL },
      { id: 'data', name: 'Data Insights', minutes: 45, calculator: true, directions: 'All five question types are here. When a question has several parts, every part must be right to score it. You can use the on-screen calculator.', questions: GMAT_FULL_DATA },
    ],
  },
  {
    id: 'short-1',
    examId: 'gre',
    name: 'GRE short mock 1',
    free: true,
    summary: 'The full 30-minute essay, plus one short section each of Verbal and Quantitative.',
    navigation: 'free',
    sections: [
      { id: 'writing', name: 'Analytical Writing', minutes: 30, calculator: false, directions: 'Write one essay in response to the statement. There is no spelling or grammar check. The essay is not marked, but you can read it back with your results.', questions: GRE_WRITING },
      { id: 'verbal', name: 'Verbal Reasoning', minutes: 9, calculator: false, directions: 'Some questions need more than one answer. Round buttons take one choice and square boxes take several.', questions: GRE_VERBAL },
      { id: 'quant', name: 'Quantitative Reasoning', minutes: 10.5, calculator: true, directions: 'Questions include comparisons, typed answers and select all that apply. You can use the on-screen calculator.', questions: GRE_QUANT },
    ],
  },
  {
    id: 'full-1',
    examId: 'gre',
    name: 'GRE full mock 1',
    summary: 'The whole exam at real length: the essay, then two verbal and two quantitative sections. The second section of each is harder.',
    navigation: 'free',
    sections: [
      { id: 'writing', name: 'Analytical Writing', minutes: 30, calculator: false, directions: 'Write one essay in response to the statement. There is no spelling or grammar check. The essay is not marked, but you can read it back with your results.', questions: GRE_FULL_WRITING },
      { id: 'verbal-1', name: 'Verbal Reasoning 1', minutes: 18, calculator: false, directions: 'When a question has several blanks or several answers, all of them must be right to score it. Round buttons take one choice and square boxes take several.', questions: GRE_FULL_VERBAL_1 },
      { id: 'quant-1', name: 'Quantitative Reasoning 1', minutes: 21, calculator: true, directions: 'Questions include comparisons, typed answers, select all that apply and data from a table. You can use the on-screen calculator.', questions: GRE_FULL_QUANT_1 },
      { id: 'verbal-2', name: 'Verbal Reasoning 2', minutes: 23, calculator: false, directions: 'The question types are the same as before, and the level is higher.', questions: GRE_FULL_VERBAL_2 },
      { id: 'quant-2', name: 'Quantitative Reasoning 2', minutes: 26, calculator: true, directions: 'The question types are the same as before, and the level is higher. You can use the on-screen calculator.', questions: GRE_FULL_QUANT_2 },
    ],
  },
  {
    id: 'short-1',
    examId: 'dmat',
    name: 'dMAT short mock 1',
    free: true,
    summary: 'All three core subtests at the real pace, then a sample of the General Academic Module.',
    navigation: 'free',
    break: { minutes: 30, after: [3], optional: false },
    sections: [
      ...dmatCore('ds', 5, 6.25, 1207),
      { id: 'academic', name: 'General Academic Module', minutes: 8, calculator: false, directions: 'All questions use the same short text and table. No calculator or written notes.', questions: DMAT_ACADEMIC },
    ],
  },
  {
    id: 'full-1',
    examId: 'dmat',
    name: 'dMAT full mock 1',
    summary: 'The core module with 60 questions, the 30-minute break, then a 90-minute General Academic Module. The real number of questions in that module is not published. This mock has 24.',
    navigation: 'free',
    break: { minutes: 30, after: [3], optional: false },
    sections: [
      ...dmatCore('df', 20, 25, 8821),
      { id: 'academic', name: 'General Academic Module', minutes: 90, calculator: false, directions: 'Four texts with six questions each. Every question has one right answer. No calculator or written notes.', questions: DMAT_FULL_ACADEMIC },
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
    free: true,
    summary: 'One short module of each subject, at the real pace.',
    navigation: 'free',
    break: { minutes: 10, after: [1], optional: false },
    sections: [
      { id: 'reading', name: 'Reading and Writing', minutes: 7, calculator: false, directions: 'Each question has its own short text. Choose the best of the four answers.', questions: SAT_READING },
      { id: 'math', name: 'Math', minutes: 9.5, calculator: 'graphing', directions: 'Some questions ask you to type a number. You can use the on-screen graphing calculator throughout.', questions: SAT_MATH },
    ],
  },
  {
    id: 'full-1',
    examId: 'sat',
    name: 'SAT full mock 1',
    summary: 'The whole exam at real length: 98 questions in four modules, with the 10-minute break. The real second modules depend on how you do in the first ones. Here they are always the harder kind.',
    navigation: 'free',
    break: { minutes: 10, after: [2], optional: false },
    sections: [
      { id: 'reading-1', name: 'Reading and Writing 1', minutes: 32, calculator: false, directions: 'Each question has its own short text. Choose the best of the four answers.', questions: SAT_FULL_READING_1 },
      { id: 'reading-2', name: 'Reading and Writing 2', minutes: 32, calculator: false, directions: 'The question types are the same as before, and the level is higher.', questions: SAT_FULL_READING_2 },
      { id: 'math-1', name: 'Math 1', minutes: 35, calculator: 'graphing', directions: 'Some questions ask you to type a number, which can be a decimal or a fraction such as 7/2. You can use the on-screen graphing calculator throughout.', questions: SAT_FULL_MATH_1 },
      { id: 'math-2', name: 'Math 2', minutes: 35, calculator: 'graphing', directions: 'The question types are the same as before, and the level is higher. You can use the graphing calculator.', questions: SAT_FULL_MATH_2 },
    ],
  },
  {
    id: 'short-1',
    examId: 'act',
    name: 'ACT short mock 1',
    free: true,
    summary: 'A short section each of English, math, reading and the optional science, at the real pace.',
    navigation: 'free',
    break: { minutes: 10, after: [2], optional: false },
    sections: [
      { id: 'english', name: 'English', minutes: 4.5, calculator: false, directions: 'Read the draft. Numbers in brackets mark the places the questions ask about.', questions: ACT_ENGLISH },
      { id: 'math', name: 'Math', minutes: 7, calculator: 'graphing', directions: 'Choose the best of the four answers. You can use the on-screen graphing calculator. No formulas are given.', questions: ACT_MATH },
      { id: 'reading', name: 'Reading', minutes: 6, calculator: false, directions: 'All questions use the same passage. Answer from the passage only.', questions: ACT_READING },
      { id: 'science', name: 'Science', minutes: 5, calculator: false, directions: 'All questions use the same experiments. No calculator in this section.', questions: ACT_SCIENCE },
    ],
  },
  {
    id: 'full-1',
    examId: 'act',
    name: 'ACT full mock 1',
    summary: 'The whole exam in the 2025 format: English, math and reading, then the optional science and essay. You can leave out the optional sections before you start.',
    navigation: 'free',
    break: { minutes: 10, after: [2], optional: false },
    sections: [
      { id: 'english', name: 'English', minutes: 35, calculator: false, directions: 'Six essays. The part that a question asks about is underlined. Choose “No change” if the original is best.', questions: ACT_FULL_ENGLISH },
      { id: 'math', name: 'Math', minutes: 50, calculator: 'graphing', directions: 'Choose the best of the four answers. The questions get harder towards the end. You can use the on-screen graphing calculator. No formulas are given.', questions: ACT_FULL_MATH },
      { id: 'reading', name: 'Reading', minutes: 40, calculator: false, directions: 'Four passages with nine questions each. One comes with a table, and one is a pair of shorter texts.', questions: ACT_FULL_READING },
      { id: 'science', name: 'Science', minutes: 40, calculator: false, optional: true, directions: 'Seven sets of data, experiments or opinions. Answer from the information given and basic school science. No calculator in this section.', questions: ACT_FULL_SCIENCE },
      { id: 'writing', name: 'Writing', minutes: 40, calculator: false, optional: true, directions: 'Write one essay on an issue, with three perspectives to consider. It is not marked, but you can read it back with your results.', questions: ACT_FULL_WRITING },
    ],
  },
  {
    id: 'short-1',
    examId: 'ielts',
    name: 'IELTS short mock 1',
    free: true,
    summary: 'Listening, a reading passage and writing task 1, at the real pace. Speaking is not included.',
    navigation: 'free',
    sections: [
      { id: 'listening', name: 'Listening', minutes: 6, calculator: false, directions: 'Each question has its own short recording, which plays once. Read the question before you press play. The voices are made by your browser, so turn your sound on.', questions: IELTS_LISTENING },
      { id: 'reading', name: 'Reading', minutes: 10, calculator: false, directions: 'All questions use the same passage. Answer from the passage only.', questions: IELTS_READING },
      { id: 'writing', name: 'Writing', minutes: 20, calculator: false, directions: 'Write a report on the table. Writing is saved for you to read back, but it is not marked.', questions: IELTS_WRITING },
    ],
  },
  {
    id: 'full-1',
    examId: 'ielts',
    name: 'IELTS Academic full mock 1',
    summary: 'The whole test at real length: 40 listening and 40 reading questions with typed answers, both writing tasks, and a speaking test that you can record and play back.',
    navigation: 'free',
    sections: [
      { id: 'listening', name: 'Listening', minutes: 30, calculator: false, directions: 'Four parts with ten questions each. Every recording plays once, so read the questions before you press play. Spelling counts. The voices are made by your browser, so turn your sound on.', questions: IELTS_FULL_LISTENING },
      { id: 'reading', name: 'Reading', minutes: 60, calculator: false, directions: 'Three passages with 40 questions. Allow about 20 minutes for each. Typed answers must be spelled correctly.', questions: IELTS_FULL_READING },
      { id: 'writing', name: 'Writing', minutes: 60, calculator: false, directions: 'Two tasks. You can move between them. Your writing is not marked, but you can read it back with your results.', questions: IELTS_FULL_WRITING },
      { id: 'speaking', name: 'Speaking', minutes: 14, calculator: false, optional: true, oneWay: true, directions: 'Three parts, with the questions read aloud. Part 2 gives you one minute to prepare, so have paper and a pen ready. In the real test you speak with an examiner, sometimes on another day.', questions: IELTS_FULL_SPEAKING },
    ],
  },
  {
    id: 'short-1',
    examId: 'toefl',
    name: 'TOEFL short mock 1',
    free: true,
    summary: 'Reading, listening and writing in the 2026 format. It does not adapt, and speaking and Complete the Words are not included.',
    navigation: 'free',
    sections: [
      { id: 'reading', name: 'Reading', minutes: 6, calculator: false, directions: 'Read each text and choose the best answer.', questions: TOEFL_READING },
      { id: 'listening', name: 'Listening', minutes: 5, calculator: false, oneWay: true, directions: 'Each recording plays once, and you cannot go back to a question. The voices are made by your browser, so turn your sound on.', questions: TOEFL_LISTENING },
      { id: 'writing', name: 'Writing', minutes: 20, calculator: false, directions: 'Three sentences to build, then an email and a discussion post. The email and the post are saved for you to read back, but they are not marked.', questions: TOEFL_WRITING },
    ],
  },
  {
    id: 'full-1',
    examId: 'toefl',
    name: 'TOEFL full mock 1',
    summary: 'The whole test in the 2026 format, with every task type and 120 questions and tasks. The real second parts of reading and listening depend on how you do in the first. Here they are always the harder kind.',
    navigation: 'free',
    sections: [
      { id: 'reading-1', name: 'Reading 1', minutes: 20, calculator: false, directions: 'Fill in missing letters, then answer questions on everyday and academic texts.', questions: TOEFL_FULL_READING_1 },
      { id: 'reading-2', name: 'Reading 2', minutes: 10, calculator: false, directions: 'The task types are the same as before, and the level is higher.', questions: TOEFL_FULL_READING_2 },
      { id: 'listening-1', name: 'Listening 1', minutes: 18, calculator: false, oneWay: true, directions: 'Each recording plays once, and the questions appear when it ends. You cannot go back. The voices are made by your browser, so turn your sound on.', questions: TOEFL_FULL_LISTENING_1 },
      { id: 'listening-2', name: 'Listening 2', minutes: 11, calculator: false, oneWay: true, directions: 'The task types are the same as before, and the level is higher.', questions: TOEFL_FULL_LISTENING_2 },
      { id: 'build', name: 'Writing: Build a Sentence', minutes: 6, calculator: false, directions: 'Put the pieces in order to make a reply. Some questions have one piece that you do not need.', questions: TOEFL_FULL_BUILD },
      { id: 'email', name: 'Writing: Write an Email', minutes: 7, calculator: false, directions: 'Write one email. It is not marked, but you can read it back with your results.', questions: TOEFL_FULL_EMAIL },
      { id: 'discussion', name: 'Writing: Academic Discussion', minutes: 10, calculator: false, directions: 'Write one post for a class discussion. It is not marked, but you can read it back with your results.', questions: TOEFL_FULL_DISCUSSION },
      { id: 'speaking', name: 'Speaking', minutes: 8, calculator: false, oneWay: true, directions: 'Repeat seven sentences, then answer four interview questions. There is no time to prepare. Your answers are not marked, but you can listen to them with your results.', questions: TOEFL_FULL_SPEAKING },
    ],
  },
  {
    id: 'a1-1',
    examId: 'german',
    name: 'German A1 short mock 1',
    free: true,
    summary: 'Listening, reading and a short message in the style of Start Deutsch 1. Speaking is not included.',
    navigation: 'free',
    sections: [
      { id: 'listening', name: 'Hören (listening)', minutes: 5, calculator: false, directions: 'Read each question, then play the recording. The voices are made by your browser, so turn your sound on.', questions: A1_LISTENING },
      { id: 'reading', name: 'Lesen (reading)', minutes: 6, calculator: false, directions: 'Decide whether each sentence is right (richtig) or wrong (falsch).', questions: A1_READING },
      { id: 'writing', name: 'Schreiben (writing)', minutes: 10, calculator: false, directions: 'Write a short message that covers all three points. It is not marked.', questions: A1_WRITING },
    ],
  },
  {
    id: 'b1-1',
    examId: 'german',
    name: 'German B1 short mock 1',
    free: true,
    summary: 'Reading, listening and an opinion text in the style of the Goethe-Zertifikat B1. Speaking is not included.',
    navigation: 'free',
    sections: [
      { id: 'reading', name: 'Lesen (reading)', minutes: 11, calculator: false, directions: 'Answer from the texts only.', questions: B1_READING },
      { id: 'listening', name: 'Hören (listening)', minutes: 6, calculator: false, directions: 'Some recordings play twice and some only once. The voices are made by your browser, so turn your sound on.', questions: B1_LISTENING },
      { id: 'writing', name: 'Schreiben (writing)', minutes: 25, calculator: false, directions: 'Write your opinion for an online discussion. It is not marked.', questions: B1_WRITING },
    ],
  },
  {
    id: 'a1-full-1',
    examId: 'german',
    name: 'German A1 full mock 1',
    summary: 'The whole Start Deutsch 1 exam: 30 listening and reading questions, a form, a message and the speaking tasks. The real speaking test is taken in a small group.',
    navigation: 'free',
    sections: [
      { id: 'listening', name: 'Hören (listening)', minutes: 20, calculator: false, directions: 'Three parts with 15 questions. Parts 1 and 3 play twice, and part 2 plays once. The voices are made by your browser, so turn your sound on.', questions: A1_FULL_LISTENING },
      { id: 'reading', name: 'Lesen (reading)', minutes: 25, calculator: false, directions: 'Three parts with 15 questions: emails, online ads and signs.', questions: A1_FULL_READING },
      { id: 'writing', name: 'Schreiben (writing)', minutes: 20, calculator: false, directions: 'Fill in a form for a friend, then write a short message. The form is marked. The message is not.', questions: A1_FULL_WRITING },
      { id: 'speaking', name: 'Sprechen (speaking)', minutes: 15, calculator: false, optional: true, oneWay: true, directions: 'Three parts: introduce yourself, ask and answer, and make requests. There is no time to prepare. Your answers are not marked.', questions: A1_FULL_SPEAKING },
    ],
  },
  {
    id: 'b1-full-1',
    examId: 'german',
    name: 'German B1 full mock 1',
    summary: 'All four modules of the Goethe-Zertifikat B1 at real length: 30 reading and 30 listening questions, three texts to write and a speaking test with preparation time.',
    navigation: 'free',
    sections: [
      { id: 'reading', name: 'Lesen (reading)', minutes: 65, calculator: false, directions: 'Five parts with 30 questions. Answer from the texts only.', questions: B1_FULL_READING },
      { id: 'listening', name: 'Hören (listening)', minutes: 40, calculator: false, directions: 'Four parts with 30 questions. Parts 1 and 4 play twice, and parts 2 and 3 play once. Read the questions before you press play. The voices are made by your browser, so turn your sound on.', questions: B1_FULL_LISTENING },
      { id: 'writing', name: 'Schreiben (writing)', minutes: 60, calculator: false, directions: 'Three texts: an email to a friend, your opinion and a short formal message. They are not marked, but you can read them back with your results.', questions: B1_FULL_WRITING },
      { id: 'speaking', name: 'Sprechen (speaking)', minutes: 30, calculator: false, optional: true, oneWay: true, directions: 'You have 15 minutes to prepare, then about 15 minutes to speak. Have paper and a pen ready. The voice plays your partner. Your answers are not marked.', questions: B1_FULL_SPEAKING },
    ],
  },
  {
    id: 'n5-1',
    examId: 'japanese',
    name: 'Japanese N5 short mock 1',
    free: true,
    summary: 'Vocabulary, grammar, reading and listening at N5 level, all in Japanese script.',
    navigation: 'free',
    sections: [
      { id: 'vocab', name: 'Vocabulary', minutes: 6, calculator: false, directions: 'Choose the best answer for each question.', questions: N5_VOCAB },
      { id: 'grammar', name: 'Grammar and reading', minutes: 9, calculator: false, directions: 'Fill the gaps, then answer two questions on a note.', questions: N5_GRAMMAR },
      { id: 'listening', name: 'Listening', minutes: 5, calculator: false, directions: 'Each recording plays once. One question has no recording. The voices are made by your browser, so turn your sound on.', questions: N5_LISTENING },
    ],
  },
  {
    id: 'n3-1',
    examId: 'japanese',
    name: 'Japanese N3 short mock 1',
    free: true,
    summary: 'Vocabulary, grammar, a reading passage and listening at N3 level.',
    navigation: 'free',
    sections: [
      { id: 'vocab', name: 'Vocabulary', minutes: 5, calculator: false, directions: 'Choose the best answer for each question.', questions: N3_VOCAB },
      { id: 'grammar', name: 'Grammar and reading', minutes: 13, calculator: false, directions: 'Fill the gaps, then answer three questions on one text.', questions: N3_GRAMMAR },
      { id: 'listening', name: 'Listening', minutes: 6, calculator: false, directions: 'Each recording plays once. The voices are made by your browser, so turn your sound on.', questions: N3_LISTENING },
    ],
  },
  {
    id: 'n5-full-1',
    examId: 'japanese',
    name: 'Japanese N5 full mock 1',
    summary: 'The whole JLPT N5: 67 questions in three papers, with the shorter times used since December 2020.',
    navigation: 'free',
    sections: [
      { id: 'vocab', name: 'Vocabulary', minutes: 20, calculator: false, directions: 'Reading kanji, writing, choosing a word and finding the same meaning.', questions: N5_FULL_VOCAB },
      { id: 'grammar', name: 'Grammar and reading', minutes: 40, calculator: false, directions: 'Grammar, sentences to put in order, a text with gaps, then reading.', questions: N5_FULL_GRAMMAR },
      { id: 'listening', name: 'Listening', minutes: 30, calculator: false, directions: 'Each recording plays once. In the last two parts, the answers are read out and not printed. The voices are made by your browser, so turn your sound on.', questions: N5_FULL_LISTENING },
    ],
  },
  {
    id: 'n3-full-1',
    examId: 'japanese',
    name: 'Japanese N3 full mock 1',
    summary: 'The whole JLPT N3: 102 questions in three papers at real length.',
    navigation: 'free',
    sections: [
      { id: 'vocab', name: 'Vocabulary', minutes: 30, calculator: false, directions: 'Reading kanji, choosing kanji, choosing a word, same meaning and correct use.', questions: N3_FULL_VOCAB },
      { id: 'grammar', name: 'Grammar and reading', minutes: 70, calculator: false, directions: 'Grammar, sentences to put in order and a text with gaps, then short, medium and long texts and a notice.', questions: N3_FULL_GRAMMAR },
      { id: 'listening', name: 'Listening', minutes: 40, calculator: false, directions: 'Each recording plays once. In three of the five parts, the answers are read out and not printed. The voices are made by your browser, so turn your sound on.', questions: N3_FULL_LISTENING },
    ],
  },
];

export const mocksFor = (examId: string) => MOCKS.filter((m) => m.examId === examId);
export const getMock = (examId: string, id: string) => MOCKS.find((m) => m.examId === examId && m.id === id);
export const mockMinutes = (m: MockTest) => m.sections.reduce((n, s) => n + s.minutes, 0);
export const mockQuestions = (m: MockTest) => m.sections.reduce((n, s) => n + sizeOfAll(s.questions), 0);
/** What the kit pages need to list a mock, without its questions. */
export const mockSummaries = (examId: string) =>
  mocksFor(examId).map((m) => ({ id: m.id, examId: m.examId, name: m.name, summary: m.summary, free: !!m.free, questions: mockQuestions(m), minutes: mockMinutes(m) }));
