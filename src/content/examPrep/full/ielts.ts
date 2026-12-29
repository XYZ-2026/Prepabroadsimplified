import type { Question } from '../types';
import { gaps, match, set } from './build';

/** Academic reading (three passages, 40 questions), writing and speaking. All original. */

const PENCIL = [
  'The pencil',
  'At some point in the 1560s, according to a story told in the English Lake District, a storm blew down a large tree in the valley of Borrowdale. Beneath its roots, shepherds found a black, shiny substance. It would not burn, as coal did, but it left a dark mark on anything that it touched, and they began to use it to mark their sheep. Whatever the truth of the storm, the deposit itself was real. It remains the only large source of solid, pure graphite ever discovered.',
  'Nobody knew what the substance was. Because it was dark and left a grey line, it was taken to be a form of lead, and it was called “black lead”. The mistake was corrected two centuries later, when a Swedish chemist showed that it was a form of carbon. By then the habit was fixed. People still speak of the lead in a pencil, although pencils have never contained any.',
  'The solid graphite could be sawn into thin sticks. At first these were wrapped in string or sheepskin to keep the user’s fingers clean. Later, joiners set them in wood: a groove was cut in a strip of cedar, the stick was laid in it, and a second strip was glued on top. Artists welcomed the new tool, since a line could be removed with a piece of bread. But the mine soon had a more powerful customer. Graphite does not melt at high temperatures, and it proved to be ideal for lining the moulds in which cannonballs were cast. The government took control of the mine. It was opened for only a few weeks a year, and then flooded to keep thieves out. Workers were searched as they left. Even so, a trade in stolen graphite grew up in the nearby town of Keswick.',
  'Other countries had graphite, but only as a powder or in small, impure pieces. German manufacturers mixed the powder with sulphur, which produced a stick that was brittle and scratched the paper. As long as English graphite could be bought, nobody had a strong reason to do better. That changed in the 1790s. France was at war with much of Europe, and supplies from England were cut off. The minister of war turned to an engineer and painter named Nicolas-Jacques Conté, and asked him to find a substitute.',
  'Conté’s answer, which is said to have taken him only days, is still the basis of every pencil made today. He ground impure graphite to a fine powder, mixed it with clay and water, pressed the paste into thin rods, and baked them in an oven. The rods were strong and wrote smoothly. They had a further advantage that natural graphite could not offer. By changing the proportion of clay, Conté could decide how hard the pencil would be. More clay gave a harder, paler line, and less gave a soft, black one. The letters and numbers printed on pencils today, from 9H to 9B, describe the same scale.',
  'In America, meanwhile, pencils had a poor name. Those made at home were greasy and smeared, and anyone who could afford to do so bought imported ones. One of the people who changed this was the writer Henry David Thoreau, whose father owned a small pencil factory in Massachusetts. In the 1840s Thoreau studied the problem in a library, worked out that clay was the missing ingredient, and designed a mill that produced a finer powder. The family’s pencils were soon the best in the country. Having succeeded, he lost interest. He told his friends that he saw no reason to make the same thing twice.',
  'Two later changes gave the pencil its familiar look. The first was its shape. Round pencils roll off desks, and square ones are uncomfortable to hold. The six-sided pencil was a compromise. It also happened to save wood, as nine could be cut from a piece that would yield only eight round ones. The second was its colour. Good pencils had usually been left unpainted to show the quality of the wood, and paint suggested that there was something to hide. In 1889, however, an Austrian company gave its most expensive pencil a coat of yellow. The best graphite now came from Siberia, near the border with China, and yellow was a colour associated with the Chinese emperor. The pencil was a success, and cheaper firms copied the colour until it no longer meant anything at all.',
  'The end of the pencil has been announced several times, on account of the fountain pen, the typewriter and the computer. Some fourteen billion are still made every year. They work upside down, underwater and in extreme cold, they need no power, and they can be corrected. There is also a pleasant irony in their history. The great mine at Borrowdale, which once needed armed guards, closed in the nineteenth century. It had not run out of customers. It had simply become easier to make something better out of powder and mud.',
];

const FORESTS = [
  'Small forests, big claims',
  'A  On a former car park in the east of the city of Leiden, behind a row of recycling bins, there is a wood the size of a tennis court. It was planted four years ago. In spring it is noisy with birds, and it is already difficult to see from one side to the other. A path leads to a clearing with logs in a circle, where classes from the school next door have their biology lessons. It is one of several thousand “tiny forests” that have appeared in cities across the world in the last two decades.',
  'B  The idea comes from Japan. In the 1970s, the botanist Akira Miyawaki noticed that the oldest trees in the country were often found around temples and shrines, where nobody had been allowed to cut them. They were not the kinds planted by the forestry industry. He concluded that they were the remains of the original forest, and that this forest could be brought back. His method was to identify the species that belonged to a place, to improve the soil, and then to plant young trees extremely close together, three or more to a square metre. Forced to compete for light, they shoot upwards. After two or three years of weeding and watering, they are left alone.',
  'C  Supporters describe the results in striking terms. A forest planted in this way is said to grow ten times faster than a conventional one, to be thirty times denser and to hold a hundred times as many species. These figures appear on websites, in newspaper reports and in applications for funding. Their origin is less clear. When the ecologist Marta Lindqvist tried to trace them, she found that most writers had copied them from one another, and that the few original measurements came from a small number of sites in Japan and had been compared with bare fields or with plantations of a single species. “They are not exactly false,” she says. “But they answer a question that nobody in Europe is asking.”',
  'D  Better evidence is now beginning to arrive. In the Netherlands, volunteers have recorded the plants and animals in eleven small forests and in ordinary woodland nearby. The tiny forests did have more species for their size, particularly of insects and flowering plants. The researchers offer a simple explanation. The forests are young, and they are surrounded by open ground. They are, in effect, all edge, and edges, where sunlight meets shade, are always rich in life. As the trees grow taller and the light is shut out, some of these species can be expected to disappear.',
  'E  Then there is the matter of survival. Planting at such density is expensive, since each young tree has to be bought, and many of them are intended to die. In a study in Italy, up to four fifths of the trees had gone after twelve years. For defenders of the method, this is the point: the strongest win, as they do in nature. Tomás Herrera, who advises city governments on tree planting, takes a different view. “If you tell the public that you are planting six hundred trees, they imagine six hundred trees,” he says. “They should be told that they are paying for a hundred.” He would like cities to spend the money on fewer, larger street trees, which give shade where people actually walk.',
  'F  It may be a mistake, though, to judge these places only as forests. The psychologist Ruth Okafor has spent three years interviewing people who live beside them. What they value, she found, is rarely the number of species. It is the memory of having planted the trees. In most projects, the digging is done in a single day by local families and schoolchildren, and many of them return for years to see how “their” tree is doing. In two neighbourhoods, people who met on the planting day went on to set up a food market and a repair workshop. “You could plant a line of tall trees with a machine and get more shade,” Okafor says. “You would not get any of this.”',
  'G  None of the critics suggests that tiny forests should be removed. Their concern is with what they might replace. A city that announces a hundred of them may seem to be doing a great deal, when their total area would fit inside a single park. If they distract attention from the protection of old woodland, which holds far more carbon and cannot be recreated in a decade, they will have done harm. If they are seen as what they are, a cheap way to bring a little wildness into places that had none, and to let children get their hands dirty, they will have earned their patch of the car park.',
];

const INTUITION = [
  'Should we trust our instincts?',
  'Few ideas have had such a rapid rise and fall as the idea of intuition. Twenty years ago, popular books were urging us to trust our first impressions. They told of the fire chief who ordered his crew out of a building seconds before the floor gave way, without knowing why, and of the art expert who sensed at a glance that a statue was a fake. A few years later, the mood had turned. A new set of books described the human mind as a collection of errors, and advised us to slow down, distrust ourselves and consult the data. Both sets of books sold extremely well, often to the same readers. It is worth asking whether both can be right.',
  'The case against intuition is easily made. In study after study, simple formulas have matched or beaten the judgement of professionals. A formula that uses only a handful of facts can predict which patients will return to hospital, or which students will finish their degrees, at least as well as people who have met them. The formulas are not clever. Their strength is that they are consistent. Show a doctor the same X-ray on two different days, and there is a fair chance that the answers will differ. A formula never has a bad night’s sleep.',
  'And yet the fire chief was right. When psychologists questioned him at length, it became clear that there was nothing mysterious about his decision. The fire had been hotter than it should have been for its size, and quieter too, because it was burning beneath the floor on which he stood. He had noticed these things without noticing that he had noticed them. What felt like a sixth sense was memory. Twenty years of fires had taught him what a kitchen fire was like, and this one did not match.',
  'So the useful question is not whether intuition works, but when. Research on experts of many kinds suggests that two conditions must be met. The first is that the world in question has to be regular. Chess has fixed rules, and the human body, for all its variety, tends to fail in familiar ways. The second is that the expert must have had long practice with prompt and clear feedback. A nurse on a ward for newborn babies sees within hours whether her worry about a child was justified. Someone who selects candidates for jobs may never learn how the rejected ones would have performed. Both will feel equally sure of themselves. Only one has had the chance to become an expert.',
  'This is the uncomfortable part. Confidence, it turns out, tells us almost nothing. The feeling of being certain comes from how easily a story fits together in the mind, not from how much evidence there is for it. A person with very little information may be more confident than one with a great deal, since there is less to contradict the story. Political commentators, who speak about a world that is anything but regular and who are seldom reminded of their earlier forecasts, are famous for their certainty. When their predictions were collected and checked over two decades, they did little better than chance, and the most frequently interviewed did worst of all.',
  'What, then, should we do in practice? Some writers draw the conclusion that decisions should be handed over to machines wherever possible. I think that this goes too far. A formula knows only what it has been told to look at. The classic example is that of a man who goes to the cinema every Friday. A formula will predict that he will be there this week as well, but if we know that he broke his leg on Thursday, we need no statistics. Unusual events of this kind are, by definition, absent from the data, and noticing them is what people do well.',
  'A better plan is to give each its proper place, and in particular its proper moment. In one famous study, interviewers for an army were told to stop forming a general opinion of each recruit. Instead, they were to score six separate qualities, one after the other, by asking factual questions. They were furious, and accused the psychologist in charge of turning them into robots. To calm them, he added a final step: when all the scores were in, they were to close their eyes and give a mark based on their overall feeling. To his surprise, this last mark proved to be as valuable as the six scores put together. The interviewers’ intuition was worth having. It was only worthless when it came first.',
  'That seems to me to be a lesson that goes well beyond the army. Intuition is neither a gift to be trusted nor a weakness to be overcome. It is a summary, and a summary is only as good as what has gone into it. The people who tell us to follow our hearts and the people who tell us to follow the numbers share an assumption, which is that we must choose. We need only put them in the right order.',
];

const TFN = ['True', 'False', 'Not given'];
const YNN = ['Yes', 'No', 'Not given'];
const judge = (id: string, topic: string, stem: string, options: string[], pairs: [string, number][], explain: string, passage: string[]) => match(id, topic, stem, options, pairs, explain, { passage }, false);

export const IELTS_FULL_READING: Question[] = [
  judge('ifr1', 'True, false, not given', 'Do these statements agree with the passage? Choose “Not given” if the passage has no information on this.', TFN, [
    ['Borrowdale is the only place where a large amount of solid, pure graphite has been found.', 0],
    ['Early pencils contained a small amount of lead.', 1],
    ['The government valued the graphite because it was useful for making weapons.', 0],
    ['Workers at the Borrowdale mine were better paid than other miners.', 2],
    ['Pencils made in Germany from graphite and sulphur were smoother than English ones.', 1],
    ['Conté needed several years to find a substitute for English graphite.', 1],
  ], '1 “The only large source of solid, pure graphite ever discovered.”\n2 “Pencils have never contained any.”\n3 It was ideal for lining the moulds for cannonballs, and the government took control.\n4 Workers were searched, but nothing is said about their pay.\n5 The German stick was brittle and scratched the paper.\n6 It is said to have taken him “only days”.', PENCIL),
  gaps('ifr2', 'Note completion', 'Complete the notes. Choose ONE WORD ONLY from the passage for each answer.', [
    '#The development of the pencil',
    'The Borrowdale mine was [flooded] when it was not in use, to stop theft.',
    'Conté mixed graphite powder with [clay] and water.',
    'He pressed the mixture into rods and heated them in an [oven].',
    'Thoreau designed a [mill] that made a finer powder.',
    'Six-sided pencils were easy to hold and also saved [wood].',
    'Before 1889, good pencils were usually left [unpainted].',
    'Yellow was chosen for its link with the Chinese [emperor].',
  ], '7 The mine was opened for a few weeks and “then flooded to keep thieves out”.\n8 and 9 He mixed the powder “with clay and water”, made rods and “baked them in an oven”.\n10 He “designed a mill that produced a finer powder”.\n11 Nine could be cut from a piece that gave only eight round ones.\n12 They were left unpainted “to show the quality of the wood”.\n13 Yellow was “associated with the Chinese emperor”.', { passage: PENCIL }),

  match('ifr3', 'Matching information', 'The passage has seven paragraphs, A to G. Which paragraph contains the following information?', ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((l) => `Paragraph ${l}`), [
    ['an example of a tiny forest being used for teaching', 0],
    ['a reason why the number of species may fall in the future', 3],
    ['a mention of social projects that began at a planting event', 5],
    ['a warning that something more valuable could be neglected', 6],
    ['the observation that led to the planting method', 1],
    ['an attempt to find the source of some widely used figures', 2],
  ], '14 A: classes from the school next door have biology lessons there.\n15 D: as the trees shut out the light, some species “can be expected to disappear”.\n16 F: a food market and a repair workshop were set up by people who met on the planting day.\n17 G: tiny forests may distract attention from old woodland.\n18 B: Miyawaki saw that the oldest trees stood around temples and shrines.\n19 C: Lindqvist tried to trace the figures. Paragraph E is not used.', { passage: FORESTS }),
  match('ifr4', 'Matching features', 'Match each statement with the correct person.', ['Akira Miyawaki', 'Marta Lindqvist', 'Tomás Herrera', 'Ruth Okafor'], [
    ['The public should be given a realistic idea of how many trees will live.', 2],
    ['Popular claims about these forests are based on comparisons that do not suit Europe.', 1],
    ['What people gain from taking part matters more to them than the wildlife.', 3],
    ['Trees near religious buildings show what once grew naturally in an area.', 0],
  ], '20 Herrera: people “should be told that they are paying for a hundred”.\n21 Lindqvist: the figures “answer a question that nobody in Europe is asking”.\n22 Okafor: people value the memory of having planted the trees, and rarely the number of species.\n23 Miyawaki concluded that these trees were the remains of the original forest.', { passage: FORESTS }),
  gaps('ifr5', 'Sentence completion', 'Complete the sentences. Choose ONE WORD ONLY from the passage for each answer.', [
    'Trees that are planted close together grow upwards quickly because they compete for [light].',
    'The Dutch study found many flowering plants and [insects] in tiny forests.',
    'Herrera prefers larger street trees because they provide [shade] in useful places.',
  ], '24 Paragraph B: “Forced to compete for light, they shoot upwards.”\n25 Paragraph D: more species, “particularly of insects and flowering plants”.\n26 Paragraph E: larger trees “give shade where people actually walk”.', { passage: FORESTS }),

  set('ifr6', 'Multiple choice', 'Choose the best answer for each question.', [
    ['What does the writer say about the two sets of books in the first paragraph?', ['They gave opposite advice but had many of the same readers.', 'They were written by people without any expert knowledge.', 'They told the same stories in order to make different points.', 'They became popular at exactly the same time.']],
    ['According to the second paragraph, the main advantage of formulas is that they', ['give the same answer to the same facts every time.', 'use far more information than a person can.', 'are designed by highly experienced professionals.', 'can explain the reasons for their predictions.']],
    ['The writer uses the story of the fire chief to show that intuition', ['is based on experience that we may not be aware of using.', 'works best when there is no time to be afraid.', 'is a natural ability that only a small number of people are born with.', 'cannot be studied by asking people questions.']],
    ['What is the main difference between the nurse and the person who selects candidates?', ['Only the nurse finds out whether her judgements were right.', 'Only the nurse feels certain about her judgements.', 'The nurse has had a longer period of formal training.', 'The nurse makes decisions that have more serious results for others.']],
    ['Why does the writer mention a man who goes to the cinema every Friday?', ['To show that a formula may miss something that a person would notice', 'To show that most people’s behaviour is easy to predict', 'To show that statistics about people are often collected without enough care', 'To show that people are too ready to trust machines']],
  ], '27 One set said to trust ourselves and the other to distrust ourselves, and they sold “often to the same readers”.\n28 “Their strength is that they are consistent.” They use only a handful of facts.\n29 He had noticed signs “without noticing that he had noticed them”. His sixth sense was memory.\n30 She sees the result within hours, while the selector may never learn how the rejected candidates would have done. Both feel equally sure.\n31 The broken leg is not in the data, but anyone who knows about it can use it.', { passage: INTUITION }),
  judge('ifr7', 'Yes, no, not given', 'Do these statements agree with the views of the writer? Choose “Not given” if it is impossible to say what the writer thinks about this.', YNN, [
    ['Books that praised intuition sold better than books that criticised it.', 2],
    ['A person’s confidence is a good sign that a judgement is correct.', 1],
    ['Political commentators are rarely made to face their past predictions.', 0],
    ['Decisions should be left to machines whenever this can be done.', 1],
    ['People are good at noticing events that are out of the ordinary.', 0],
  ], '32 Both sets “sold extremely well”, but the writer does not say which sold more.\n33 “Confidence, it turns out, tells us almost nothing.”\n34 They “are seldom reminded of their earlier forecasts”.\n35 “I think that this goes too far.”\n36 Noticing unusual events “is what people do well”.', INTUITION),
  match('ifr8', 'Summary completion', 'Complete the summary of the army study. Choose the correct ending for each part.', ['angry', 'facts', 'feelings', 'general opinion', 'misleading', 'proud', 'useful', 'written record'], [
    ['Interviewers were told not to form a …', 3],
    ['Instead, they scored six qualities by asking about …', 1],
    ['The new instructions made the interviewers …', 0],
    ['The mark that they gave at the end, with their eyes closed, turned out to be very …', 6],
  ], '37 They were told “to stop forming a general opinion of each recruit”.\n38 They asked “factual questions”.\n39 “They were furious.”\n40 The last mark was “as valuable as the six scores put together”.', { passage: INTUITION }),
];

export const IELTS_FULL_WRITING: Question[] = [
  {
    id: 'ifw1', kind: 'essay', topic: 'Task 1', answer: '',
    stem: 'Writing Task 1. Spend about 20 minutes on this task.\n\nThe graph shows how much water three sectors used in one country between 1990 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.',
    plot: { caption: 'Water use by sector, 1990 to 2020', x: 'Year', y: 'Billion cubic metres a year', labels: ['1990', '1995', '2000', '2005', '2010', '2015', '2020'], yTicks: [0, 10, 20, 30, 40, 50], series: [{ name: 'Farming', points: [[0, 42], [1, 44], [2, 45], [3, 40], [4, 34], [5, 30], [6, 28]] }, { name: 'Industry', points: [[0, 25], [1, 22], [2, 18], [3, 15], [4, 13], [5, 12], [6, 12]] }, { name: 'Homes', points: [[0, 10], [1, 12], [2, 15], [3, 18], [4, 21], [5, 23], [6, 24]] }] },
    explain: 'Your report is not marked here. Check it against these points.\n1. Overview: did you say that farming used the most water throughout but fell sharply after 2000, that industry also fell, and that homes used more and more?\n2. Key features: did you mention that homes overtook industry between 2000 and 2005, and that farming was close to homes by 2020 (28 and 24)?\n3. Accuracy: does every figure match the graph?\n4. No opinions: the task does not ask for reasons.\n5. Length: at least 150 words.',
  },
  {
    id: 'ifw2', kind: 'essay', topic: 'Task 2', answer: '',
    stem: 'Writing Task 2. Spend about 40 minutes on this task. It counts for twice as much as Task 1.\n\nSome people think that museums and galleries should be free for everyone. Others believe that visitors should pay, so that public money can be spent on more important things.\n\nDiscuss both these views and give your own opinion. Give reasons for your answer and include any relevant examples from your own knowledge or experience.\n\nWrite at least 250 words.',
    explain: 'Your essay is not marked here. Check it against the four points that examiners use.\n1. Task response: did you discuss both views fairly and make your own opinion clear?\n2. Coherence: does each body paragraph have one main idea, with a logical order?\n3. Vocabulary: did you use exact words and avoid repeating the question?\n4. Grammar: did you use a range of sentence types with few errors?\nAlso check that you wrote at least 250 words.',
  },
];

const ask = (id: string, topic: string, text: string, seconds: number, explain: string): Question =>
  ({ id, kind: 'speak', topic, stem: `${topic}. Listen to the question, then answer it.`, seconds, answer: '', audio: { lang: 'en-GB', lines: [{ who: 'Examiner', text }] }, explain });
const SHORT = 'A good answer here is two or three full sentences: answer directly, then add a reason or an example. Listen for long pauses and for words that you repeat.';
const LONG = 'A good answer here gives an opinion, explains it, and supports it with an example or the other side of the argument. Speak about people in general, not only about yourself.';

export const IELTS_FULL_SPEAKING: Question[] = [
  ask('ifs1', 'Part 1', 'Let’s talk about where you live. Do you live in a house or a flat?', 25, SHORT),
  ask('ifs2', 'Part 1', 'What do you like most about the area where you live?', 30, SHORT),
  ask('ifs3', 'Part 1', 'Is it a good place for young people? Why, or why not?', 30, SHORT),
  ask('ifs4', 'Part 1', 'Now let’s talk about cooking. How often do you cook at home?', 25, SHORT),
  ask('ifs5', 'Part 1', 'Who taught you to cook, or who usually cooks for you?', 30, SHORT),
  ask('ifs6', 'Part 1', 'Would you like to learn to cook food from another country? Why?', 30, SHORT),
  ask('ifs7', 'Part 1', 'Let’s move on to talk about being on time. Are you usually early or late when you meet people?', 30, SHORT),
  ask('ifs8', 'Part 1', 'How do you feel when other people are late?', 30, SHORT),
  {
    id: 'ifs9', kind: 'speak', topic: 'Part 2', seconds: 120, prepare: 60, answer: '',
    stem: 'Part 2. Read the card. You have one minute to prepare and may make notes on paper. Then speak for one to two minutes.',
    passage: ['Describe something useful that you learned from an older person.', 'You should say:\n• who the person was\n• what you learned\n• how you learned it\n\nand explain why it has been useful to you.'],
    explain: 'Check that you covered all the points on the card, and that the last one, why it has been useful, got the most time. You should have kept talking for at least a minute without long pauses.',
  },
  ask('ifs10', 'Part 3', 'We’ve been talking about learning from older people. What kinds of things can young people learn better from older people than from the internet?', 50, LONG),
  ask('ifs11', 'Part 3', 'Do you think that older people can learn from the young as well? In what ways?', 50, LONG),
  ask('ifs12', 'Part 3', 'In some countries, fewer grandparents live with their families than in the past. What effects might this have?', 50, LONG),
  ask('ifs13', 'Part 3', 'Should schools invite older people from the community to teach practical skills?', 50, LONG),
];
