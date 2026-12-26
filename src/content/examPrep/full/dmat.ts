import type { DataTable, Plot, Question } from '../types';

/** A full General Academic Module for the dMAT: four texts with six questions each. All original. */

const ask = (n: number, topic: string, source: Partial<Question>, stem: string, options: string[], answer: number, explain: string): Question =>
  ({ id: `dfa${n}`, kind: 'single', topic, ...source, stem, options, answer: String(answer), explain } as Question);

const MATERIALS: DataTable = {
  caption: 'Thermal conductivity λ of four building materials',
  head: ['Material', 'λ in W/(m·K)'],
  rows: [['Insulation', '0.04'], ['Wood', '0.16'], ['Brick', '0.8'], ['Concrete', '2.0']],
};
const HEAT: Partial<Question> = {
  passage: [
    'Heat flow through walls',
    'When the two sides of a wall have different temperatures, heat flows from the warmer side to the colder side. How strongly a layer of material resists this flow is described by its thermal resistance R = d ÷ λ. Here d is the thickness of the layer in metres and λ is the thermal conductivity of the material. A material with a low conductivity resists the flow well.',
    'If a wall has several layers one behind the other, their resistances add up: R(total) = R₁ + R₂ + … The heat flow through each square metre of the wall is then q = ΔT ÷ R(total), where ΔT is the temperature difference between the two sides in kelvin (K). A difference of 1 K equals a difference of 1 °C. The result has the unit watt per square metre (W/m²).',
    'When the temperatures on both sides have been constant for a long time, no heat is stored in the wall. The heat flow is then the same through every layer. The temperature difference across a single layer is q × R(layer), so the total difference divides among the layers in proportion to their resistances.',
    'The extra resistance of the air next to the wall is ignored here.',
  ],
  table: MATERIALS,
};

const PRODUCTS: DataTable = {
  caption: 'Observed changes in price and quantity sold for five products',
  head: ['Product', 'Change in price (%)', 'Change in quantity (%)'],
  rows: [['Bread', '+10', '−2'], ['Cinema tickets', '+5', '−10'], ['Petrol', '+20', '−6'], ['Coffee, brand K', '−10', '+25'], ['Prescription medicine', '+8', '0']],
};
const ELASTICITY: Partial<Question> = {
  passage: [
    'Price elasticity of demand',
    'The price elasticity of demand describes how strongly the quantity that buyers want reacts to a change in price. It is the percentage change in quantity divided by the percentage change in price. Because quantity usually falls when the price rises, the value is normally negative. Only its size, without the sign, is used to judge the strength of the reaction.',
    'If the size is greater than 1, demand is called elastic: the quantity changes by a larger percentage than the price. If the size is less than 1, demand is called inelastic. A seller’s revenue is price times quantity. When demand is inelastic, a higher price therefore raises revenue, because the loss in quantity is smaller than the gain in price. When demand is elastic, a higher price lowers revenue.',
    'Several factors influence elasticity. Demand tends to be more elastic when close substitutes exist, when the product takes up a large share of the buyer’s income, and when buyers have more time to adjust.',
    'The elasticity describes the effect of price alone. It can be calculated correctly from observed data only if the other influences on demand, such as incomes and the prices of competing products, stay the same during the period observed.',
  ],
  table: PRODUCTS,
};

const TUTORING_PLOT: Plot = {
  caption: 'Average mathematics score before and after the programme', x: 'Time of test', y: 'average score', yTicks: [40, 45, 50, 55, 60, 65], labels: ['Before', 'After'],
  series: [{ name: 'Schools with the programme', points: [[0, 45], [1, 60]] }, { name: 'Schools without the programme', points: [[0, 50], [1, 55]] }],
};
const STUDY: Partial<Question> = {
  passage: [
    'Measuring the effect of a programme',
    'Researchers often want to know whether a programme causes a change. Comparing the same group before and after the programme is not enough, because the outcome might have changed anyway. A comparison group that does not take part shows what would probably have happened without the programme.',
    'In a randomised experiment, chance decides who takes part. With enough participants, the two groups are then similar on average in every respect, including characteristics that nobody has measured. A later difference between them can be attributed to the programme.',
    'Often randomisation is not possible. One alternative is the difference-in-differences method. It compares the change over time in the group that took part with the change over time in the comparison group. The groups may start at different levels. The method assumes, however, that without the programme both groups would have changed by the same amount. This is called the assumption of parallel trends.',
    'The assumption cannot be proved, because nobody can observe what would have happened to the first group without the programme. It becomes more believable if both groups developed in parallel over a longer period before the programme began. It is violated if something else affects only one of the groups during the study.',
    'The figure shows results from a tutoring programme that some schools in a region chose to introduce.',
  ],
  plot: TUTORING_PLOT,
};

const SEARCH: Partial<Question> = {
  passage: [
    'Searching a list',
    'A computer often has to find an entry in a list. The simplest method is linear search. It checks the entries one after another until it finds the right one. For a list of n entries it needs n steps in the worst case. If every position is equally likely and the entry is in the list, it needs (n + 1) ÷ 2 steps on average.',
    'If the list is sorted, binary search can be used. It compares the entry it is looking for with the middle entry of the list. If they are not the same, the entry can only be in one of the two halves, so the other half is dropped. The method then repeats this with the remaining half. Each step removes at least half of the remaining entries. In the worst case, a list of n entries needs k steps, where k is the smallest whole number for which 2ᵏ is greater than n.',
    'The number of steps therefore grows very slowly. However, the list must be sorted first. Good sorting methods need about n × log₂ n steps, where log₂ n is the power to which 2 must be raised to give n. For example, log₂ 8 = 3, because 2³ = 8.',
    'Which method is better therefore depends on how often the list will be searched, and on how much time a single step takes.',
  ],
  table: { caption: 'Some powers of 2', head: ['k', '2ᵏ'], rows: [['5', '32'], ['6', '64'], ['7', '128'], ['8', '256'], ['9', '512'], ['10', '1,024'], ['11', '2,048']] },
};

export const DMAT_FULL_ACADEMIC: Question[] = [
  ask(1, 'Engineering: heat flow', HEAT, 'What is the thermal resistance of a layer of insulation that is 8 cm thick, in m²·K/W?', ['0.5', '2', '3.2', '20'], 1,
    'Change the thickness to metres first: 8 cm = 0.08 m.\nR = 0.08 ÷ 0.04 = 2.'),
  ask(2, 'Engineering: heat flow', HEAT, 'How thick must a brick wall be to have the same thermal resistance as 4 cm of insulation?', ['8 cm', '20 cm', '80 cm', '320 cm'], 2,
    'Brick conducts 0.8 ÷ 0.04 = 20 times as well, so it must be 20 times as thick: 20 × 4 cm = 80 cm.'),
  ask(3, 'Engineering: heat flow', HEAT, 'A wall consists of 16 cm of brick and 7.2 cm of insulation. The temperature is 20 °C on the inside and 0 °C on the outside. How much heat flows through 10 m² of this wall?', ['10 W', '40 W', '100 W', '400 W'], 2,
    'Brick: 0.16 ÷ 0.8 = 0.2. Insulation: 0.072 ÷ 0.04 = 1.8. The total is 2.\nq = 20 ÷ 2 = 10 W/m². Through 10 m² this is 100 W.'),
  ask(4, 'Engineering: heat flow', HEAT, 'The wall has 16 cm of brick on the inside and 7.2 cm of insulation on the outside. The inside is at 20 °C and the outside at 0 °C, and both have been constant for a long time. What is the temperature where the brick meets the insulation?', ['2 °C', '10 °C', '16 °C', '18 °C'], 3,
    'The resistances are 0.2 for brick and 1.8 for insulation. Brick has one tenth of the total, so one tenth of the 20 °C difference falls across it.\n20 − 2 = 18 °C.'),
  ask(5, 'Engineering: heat flow', HEAT, 'In the same wall of 16 cm of brick and 7.2 cm of insulation, the thickness of the insulation is doubled. The temperatures stay the same. What happens to the heat flow?', [
    'It falls to exactly half.', 'It falls to slightly more than half of its old value.', 'It falls to slightly less than half of its old value.', 'It falls to a quarter.'], 1,
    'Only the insulation doubles, so the total resistance goes from 2.0 to 0.2 + 3.6 = 3.8. That is slightly less than double.\nThe heat flow therefore falls to 2.0 ÷ 3.8, or about 53 percent.'),
  ask(6, 'Engineering: heat flow', HEAT, 'A wall has a layer of concrete and a layer of insulation. The temperatures on both sides have been constant for a long time. Which statement is correct?', [
    'More heat flows through the concrete than through the insulation, because concrete conducts heat better.', 'The temperature drops by the same amount across both layers.', 'The same amount of heat flows through each square metre of both layers.', 'Swapping the two layers changes the total resistance of the wall.'], 2,
    'The text says that with constant temperatures the heat flow is the same through every layer. The temperature drops differ, and a sum of resistances does not depend on the order.'),

  ask(7, 'Economics: elasticity', ELASTICITY, 'According to the table, for which product did the quantity react most strongly to the change in price?', ['Bread', 'Cinema tickets', 'Petrol', 'Coffee, brand K'], 3,
    'Divide the change in quantity by the change in price and ignore the sign.\nBread 0.2, cinema tickets 2, petrol 0.3, coffee 2.5. Coffee is highest.'),
  ask(8, 'Economics: elasticity', ELASTICITY, 'How did the revenue from cinema tickets change?', ['It rose by about 5 percent.', 'It stayed the same.', 'It fell by about 5.5 percent.', 'It fell by about 15 percent.'], 2,
    'Revenue is price times quantity: 1.05 × 0.90 = 0.945. That is a fall of 5.5 percent.\nDemand is elastic here, so a higher price lowers revenue, as the text says.'),
  ask(9, 'Economics: elasticity', ELASTICITY, 'The elasticity of demand for a product is −0.5. The seller raises the price by 4 percent and nothing else changes. What is to be expected?', [
    'The quantity falls by 2 percent and revenue rises.', 'The quantity falls by 2 percent and revenue falls.', 'The quantity falls by 8 percent and revenue falls.', 'The quantity rises by 2 percent and revenue rises.'], 0,
    'Quantity: −0.5 × 4 = −2 percent.\nThe size 0.5 is less than 1, so demand is inelastic and revenue rises: 1.04 × 0.98 is about 1.019.'),
  ask(10, 'Economics: elasticity', ELASTICITY, 'A government wants to raise money with a tax that increases the price of one product, while reducing the quantity sold as little as possible. Which of these products is most suitable, judging by the table?', ['Cinema tickets', 'Bread', 'Petrol', 'Prescription medicine'], 3,
    'The quantity of prescription medicine did not change at all when its price rose. The question asks only about the quantity, not about whether such a tax is fair.'),
  ask(11, 'Economics: elasticity', ELASTICITY, 'Which statement best explains why the demand for petrol is usually more elastic over ten years than over one month?', [
    'Over ten years, drivers can move closer to work or buy more efficient cars.', 'Petrol takes up a larger share of a driver’s income in one month than it does over ten years.', 'The price of petrol always rises over ten years.', 'Elasticity can be measured only over long periods.'], 0,
    'The text says that demand is more elastic when buyers have more time to adjust. Moving house or changing cars takes time.'),
  ask(12, 'Economics: elasticity', ELASTICITY, 'It turns out that a competing coffee brand raised its prices sharply in the period when brand K became cheaper. What follows for the value calculated from the table?', [
    'It is still correct, because the price of brand K did fall.', 'It probably overstates how strongly demand reacts to the price of brand K.', 'It probably understates how strongly demand reacts to the price of brand K.', 'It shows that the two brands are not substitutes.'], 1,
    'Some buyers probably came to brand K because the other brand became dearer. Part of the 25 percent is therefore not a reaction to brand K’s own price, so 2.5 is probably too high.'),

  ask(13, 'Social science: study design', STUDY, 'Using the difference-in-differences method, what effect did the tutoring programme have on the average score?', ['5 points', '10 points', '15 points', '20 points'], 1,
    'Schools with the programme gained 60 − 45 = 15 points. Schools without it gained 55 − 50 = 5.\nThe effect is the difference between these changes: 10 points.'),
  ask(14, 'Social science: study design', STUDY, 'A newspaper compares only the two scores after the programme and reports an effect of 5 points. What is wrong with this?', [
    'It ignores that the groups started at different levels.', 'It ignores that the scores are averages.', 'It should have compared only the schools with the programme.', 'Nothing. The groups can be compared directly after the programme.'], 0,
    'Schools with the programme began 5 points lower. Comparing only the final scores hides that they first had to catch up.'),
  ask(15, 'Social science: study design', STUDY, 'Which finding would most strengthen trust in the result of the difference-in-differences method?', [
    'The schools with the programme were larger on average.', 'Teachers and parents at the schools that took part rated the programme as very good after the final test.', 'In the five years before, average scores in both groups rose by about the same amount.', 'The average scores of both groups were the same before the programme.'], 2,
    'The method rests on parallel trends. The text says it is more believable if both groups developed in parallel beforehand. The starting levels do not have to match.'),
  ask(16, 'Social science: study design', STUDY, 'Which event during the study would violate the assumption of parallel trends?', [
    'All schools in the region receive a new textbook.', 'The final test is slightly easier than the first test for everyone.', 'Some pupils in both groups are ill on the day of the test.', 'Only the schools with the programme are also given smaller classes.'], 3,
    'Smaller classes affect only one group, so its scores might have risen faster even without tutoring. The other events affect both groups alike.'),
  ask(17, 'Social science: study design', STUDY, 'The schools decided for themselves whether to introduce the programme. Why would drawing lots have been better?', [
    'With enough schools, the groups would also be similar in unmeasured characteristics.', 'Every school in the region would then have had to take part in the programme at some point.', 'The average scores before the programme would be exactly equal.', 'No comparison group would be needed.'], 0,
    'The text says that with enough participants, chance makes groups similar on average in every respect, measured or not. Similar on average does not mean exactly equal.'),
  ask(18, 'Social science: study design', STUDY, 'Suppose that, without the programme, the average score in the schools that took part would have risen by 8 points. What would the true effect of the programme be?', ['7 points', '8 points', '10 points', '15 points'], 0,
    'The score rose by 15 points. If 8 of these would have come anyway, the programme added 7.\nThe method gives 10 because it assumes a rise of only 5, as in the other schools. This shows how it can mislead when trends are not parallel.'),

  ask(19, 'Computing: search methods', SEARCH, 'How many steps does binary search need in the worst case for a sorted list of 1,000 entries?', ['9', '10', '500', '1,000'], 1,
    'The smallest power of 2 that is greater than 1,000 is 2¹⁰ = 1,024, so k = 10.'),
  ask(20, 'Computing: search methods', SEARCH, 'A sorted list grows from 1,000 to 2,000 entries. How does the number of steps in the worst case change?', [
    'It doubles for linear search and rises by 1 for binary search.', 'It doubles for both methods.', 'It rises by 1,000 for both methods.', 'It doubles for binary search and stays the same for linear search.'], 0,
    'Linear search goes from 1,000 to 2,000 steps. Binary search goes from 10 to 11, because 2¹¹ = 2,048 is the first power of 2 above 2,000.'),
  ask(21, 'Computing: search methods', SEARCH, 'Why does binary search not work reliably on a list that is not sorted?', [
    'The list would have no middle entry.', 'The comparisons with the middle entry would each take longer than in a sorted list.', 'The comparison would not show which half can be dropped.', 'An entry could be in the list twice.'], 2,
    'Dropping a half is safe only because everything on one side is smaller and everything on the other side is larger. Without sorting, the entry could be in either half.'),
  ask(22, 'Computing: search methods', SEARCH, 'A list has 999 entries and is not sorted. Every position is equally likely, and the entry is in the list. How many steps does linear search need on average?', ['10', '499', '500', '999'], 2,
    '(999 + 1) ÷ 2 = 500.'),
  ask(23, 'Computing: search methods', SEARCH, 'A list with 1,024 entries is not sorted. Sorting it takes about n × log₂ n steps. After that, each binary search takes up to 11 steps. All steps take the same time. From about how many searches is it worth sorting the list first, if every search is a worst case?', ['2', '11', '100', '1,024'], 1,
    'Sorting: 1,024 × 10 = 10,240 steps, about as many as 10 linear searches of 1,024 steps.\nWith 10 searches, sorting costs 10,240 + 110, slightly more than 10,240 without it. With 11 searches it is 10,361 against 11,264, so sorting pays off.'),
  ask(24, 'Computing: search methods', SEARCH, 'On a certain computer, one step of binary search takes 8 times as long as one step of linear search. What is the shortest of these sorted lists for which binary search is still faster in the worst case?', ['16 entries', '32 entries', '64 entries', '128 entries'], 2,
    'Compare 8 × k with n, where 2ᵏ is the first power of 2 greater than n.\n16 entries: 8 × 5 = 40, slower than 16. 32 entries: 8 × 6 = 48, slower than 32.\n64 entries: 8 × 7 = 56, faster than 64.'),
];
