import type { Question } from '../types';
import { gaps, match, set } from './build';

/** Four parts with 10 questions each. Parts 2 and 3 have two sets of questions, and the recording stops between them, as in the real test. All original. */
type Line = { who: string; text: string };
const gb = (lines: Line[]) => ({ audio: { lang: 'en-GB' as const, lines } });
const said = (...turns: string[]): Line[] => turns.map((t) => ({ who: t.slice(0, t.indexOf(':')), text: t.slice(t.indexOf(':') + 2) }));

const HALL = said(
  'Clerk: Good morning, Riverside Community Centre. This is Martin speaking. How can I help?',
  'Caller: Hello. I’d like to ask about hiring a room for a party, please. It’s for my grandmother. She’ll be eighty.',
  'Clerk: How lovely. Let me take a few details. Could I have your name first?',
  'Caller: Yes, it’s Helen Bradwell.',
  'Clerk: Is that Bradwell with one L or two?',
  'Caller: Two. B, R, A, D, W, E, double L.',
  'Clerk: Thank you. And a phone number where we can reach you during the day?',
  'Caller: My mobile is best. It’s oh seven seven, four five two, nine one six, three eight.',
  'Clerk: Oh seven seven, four five two, nine one six, three eight. Lovely. Now, which date were you thinking of?',
  'Caller: Well, her birthday is on the twelfth of June, but that’s a Thursday, and nobody could come. So we’ve decided on the Saturday, which is the fourteenth.',
  'Clerk: The fourteenth of June. Let me check. The Main Hall is taken that day, I’m afraid, by a dance competition. But there are two other rooms. The Garden Room holds sixty people, and the Studio holds thirty-five. How many guests do you expect?',
  'Caller: We’ve invited fifty, but some of them live abroad. I think it’ll be about forty-five.',
  'Clerk: Then the Studio would be too small. I’ll put you down for the Garden Room. It has doors that open onto the lawn, so it’s very pleasant in summer.',
  'Caller: That sounds perfect. What does it cost?',
  'Clerk: At weekends it’s thirty-two pounds an hour. It used to be twenty-eight, so please ignore the price on the website. We’re still updating it. There’s a minimum booking of three hours.',
  'Caller: That’s fine. We’d want it from two o’clock until six.',
  'Clerk: So that’s four hours. Do remember that you’ll need time to set up. We can let you in thirty minutes early without charge.',
  'Caller: Oh, that’s helpful. Do you provide food?',
  'Clerk: We don’t cook here, but there’s a kitchen that you can use. It has a fridge and a kettle. It has an oven too, but that’s being repaired, and I can’t promise that it’ll be working by June. So I’d plan on cold food, if I were you.',
  'Caller: That’s all right, we’ll make sandwiches. My sister is baking the cake. Are there plates and cups?',
  'Clerk: There are plenty of cups and plates, but we don’t have any glasses. People had been breaking them, so you’d need to bring your own.',
  'Caller: OK, I’ll make a note of that. We’d also like to show some old family photographs. Is there a screen?',
  'Clerk: There’s a screen on the wall and a projector. You’ll just need to bring a laptop. The projector is free, but we do ask for a deposit on it, which is fifty pounds. You get it back at the end.',
  'Caller: Fine. And what about music? My cousin plays the piano.',
  'Clerk: There is a piano in the Garden Room, and you’re welcome to use it. But any music has to stop by half past five, I’m afraid, because of the neighbours.',
  'Caller: That won’t be a problem. Several of our guests are elderly. Is it easy to get in?',
  'Clerk: Yes, it’s all on one level. The car park at the front is quite small, though, and it fills up early. Tell your guests to use the one behind the library. It’s free at weekends, and it’s only two minutes’ walk.',
  'Caller: Behind the library. Good. How do I pay?',
  'Clerk: You can pay by card now, or by bank transfer. We need the full amount two weeks before the event. If you cancel after that, I’m afraid we can’t return the money.',
  'Caller: I see. I’ll do a transfer, then.',
  'Clerk: Good. I’ll send you the form. One more thing. For any event with more than forty people, we ask for one person to be in charge of safety. They have to know where the fire exits are. Who would that be?',
  'Caller: That had better be my brother, David. He’s a nurse, so he’s good in an emergency.',
  'Clerk: Excellent. I’ll add his name to the booking. Is there anything else?',
  'Caller: No, that’s everything. Thank you very much.',
);

const RESERVE_1 = said(
  'Manager: Good evening, everyone, and thank you for coming. I’m Judith Carey, and I manage the Holm Marsh nature reserve. Before I tell you about the volunteer work, let me say a little about the place itself.',
  'Manager: People often assume that Holm Marsh has always been wild. In fact, until about thirty years ago, most of it was a gravel pit. The company dug out stone for road building, and when it left, water filled the holes. The council had planned to put houses here, but the ground was too wet. So a group of local birdwatchers bought it, for almost nothing, and the reserve was born.',
  'Manager: Today we have more than two hundred kinds of bird, and people travel a long way to see them. But I’ll be honest with you. The birds are not what we’re proudest of. Nor is it the otters, although they do appear on all our posters. It’s a small brown beetle that lives in the reeds. It had not been seen in this country for sixty years, and then a student found it here.',
  'Manager: Now, the volunteers. We have about ninety. When people sign up, they usually imagine that they’ll be counting birds. Some of that does go on, but it’s done by a small team with special training. What we need most, week in and week out, is people to keep the paths clear. If the paths aren’t safe, we have to close, and then we lose the money from visitors.',
  'Manager: You don’t need any experience. You do need to give us one day a month, at least, and we ask you to stay with us for six months. That’s because it takes time to train you. We provide tools and gloves. You should bring strong boots, and your own lunch, as the café is only open at weekends.',
  'Manager: Every new volunteer spends the first day with me. We used to begin with a talk and a film, and people fell asleep. So now we simply walk round the whole reserve together, and I answer questions on the way. After that, you choose the team that you’d like to join.',
);
const RESERVE_2 = said(
  'Manager: Now, let me tell you about the different areas of the reserve, because each one needs something different from its volunteers.',
  'Manager: First, the North Lake. This is where most of our visitors go, as it has the biggest hide, the wooden hut for watching birds. Schools come here too. So the volunteers at the North Lake need to enjoy talking. You’ll be greeting people, lending them binoculars and answering the same three questions all day long.',
  'Manager: Then there’s the Reed Bed. It’s beautiful, but it’s muddy, and in winter we cut the reeds by hand. It’s the heaviest work that we do. If you have a bad back, please choose something else.',
  'Manager: The Orchard is a favourite of mine. It’s the oldest part of the site, and it was here before the gravel company came. We’re making a record of the trees, some of which can’t be found anywhere else. We need patient people who are happy to sit with a notebook and draw or describe what they see.',
  'Manager: Next, the East Meadow. We cut the grass there just once a year, in September, so for most of the year there’s nothing to do. Then for one week we need everyone we can get. It suits people who can’t come regularly but can give us a few days together.',
  'Manager: Finally, the Old Quarry. You’ll have seen the signs telling visitors to keep out. The cliffs aren’t stable, and there are rare birds nesting on them in spring. Volunteers may go in, but never alone, and only after they’ve done a safety course. The course takes one morning, and we pay for it.',
  'Manager: So, those are the areas. There are forms on the table by the door, and I’ll be here until nine if you’d like to talk to me.',
);

const PROJECT_1 = said(
  'Dr Lowe: Come in, both of you. So, Priya, Callum, you’re here to talk about your research project. Remind me what you’ve chosen.',
  'Priya: We’re looking at food waste in student houses. We want to know why students throw so much food away.',
  'Dr Lowe: And what made you choose it? Was it the reading from last term?',
  'Callum: I’d like to say yes, but no. To be honest, it was our own kitchen. We share a house with four others, and one evening we cleaned out the fridge and filled two bags. We were shocked.',
  'Dr Lowe: Well, that’s as good a reason as any. Now, you’ve read some of the earlier studies. What did you think of them?',
  'Priya: They were useful, but nearly all of them were about families. The researchers assume that one person does the shopping and cooks for everybody. That’s not how students live at all.',
  'Callum: And most of them were quite recent, so they weren’t out of date. It’s just that they don’t describe people like us.',
  'Dr Lowe: That’s an important gap. Say so in your introduction. Now, how will you collect your data? In your plan, you wrote that you would use a questionnaire.',
  'Callum: We did try one, with ten people. The trouble was that everyone said they wasted almost nothing. I don’t think they were lying. They just didn’t remember.',
  'Priya: So now we’re going to ask people to keep a diary for two weeks. They’ll write down everything that they throw away, and take a photograph of it.',
  'Dr Lowe: That should be far more accurate. What worries me is the time. Two weeks is a long time for a busy student. Many of them will give up after three days.',
  'Priya: We thought about paying them, but we haven’t got the money.',
  'Dr Lowe: No, and I’d advise against that in any case. Why not send them a short message each evening, to remind them? It costs nothing, and it does work.',
  'Callum: That’s a good idea. We could do that.',
  'Dr Lowe: And how many houses will you include?',
  'Priya: We’d planned on twenty.',
  'Dr Lowe: I’d rather that you did eight houses properly than twenty badly. You’ll have a great many photographs to go through.',
  'Callum: That’s a relief, actually. Let’s say eight, then.',
);
const PROJECT_2 = said(
  'Dr Lowe: Now, you’ve got a list here of possible reasons for waste. Let’s go through them, and you can tell me what you intend to do with each one. The first is the size of the packets in shops.',
  'Priya: Yes. Everything is sold for families. You can’t buy two carrots. I think that’s going to be our main argument, so we want to give it a chapter of its own.',
  'Dr Lowe: I agree. What about date labels? People see “best before” and throw things away, although the food is still good.',
  'Callum: There’s been an enormous amount written on that already. I don’t think that we can add anything. We’ll mention it in a sentence or two, and leave it at that.',
  'Dr Lowe: Good. Next, the lack of space in the fridge.',
  'Priya: We disagreed about that one. Callum thinks it matters, and I don’t. So we’ve decided to wait and see what the diaries show before we make up our minds.',
  'Dr Lowe: Very sensible. Then you’ve got cooking skills. Do students waste food because they can’t cook?',
  'Callum: We were going to include that, but it would mean testing people’s cooking somehow, and that’s a different project altogether. We’re going to take it out.',
  'Dr Lowe: I think that’s wise. And the last one is eating out. Students make plans at the last minute, and the food at home goes off.',
  'Priya: That one’s interesting, but the diaries won’t tell us why something was thrown away. So we’d like to talk to people about it face to face, after the two weeks are over. Perhaps one person from each house.',
  'Dr Lowe: So, a few interviews as well. Fine, as long as you keep them short. Send me a new plan by Friday, and then you can begin.',
);

const BAMBOO = said(
  'Lecturer: Good morning. In this series, we’ve been looking at building materials that are being used again after years of neglect. Last week it was earth. Today it’s bamboo.',
  'Lecturer: Let’s begin with the plant itself. Bamboo looks like a tree, but it isn’t one. It is a giant grass. And like the grass on a lawn, it grows again after it has been cut, because the roots stay alive in the soil. That is its first great advantage. When you harvest a tree, you have to plant another. When you harvest bamboo, you simply wait. Some kinds grow by almost a metre in a day, and a stem is ready for building after about four years. An oak would need sixty or more.',
  'Lecturer: The second advantage is its strength. A bamboo stem is hollow, and at regular points along it there are solid walls, which stop it from bending too far. Weight for weight, it can resist being pulled apart as well as some types of steel. In regions with earthquakes, this matters a great deal. A stiff brick wall cracks when the ground shakes. A bamboo frame moves, and then returns to its place.',
  'Lecturer: So, why don’t we all live in bamboo houses? There are several problems. The first is insects. The inside of the stem is full of sugar, and beetles love it. Untreated bamboo may last for only two or three years. The traditional answer was to leave the cut stems standing in a river for several weeks, so that the water washed the sugar out. Today, builders more often use a salt solution, which is cheap and does no harm to people.',
  'Lecturer: The second problem is water. Bamboo that is rained on, and then dried by the sun, again and again, will split. For this reason, builders in tropical countries have a saying: a bamboo house needs good boots and a good hat. The boots are a stone base, which keeps the stems off the wet ground. The hat is a wide roof.',
  'Lecturer: The third problem is one that engineers find especially difficult. No two stems are alike. Steel comes from a factory in standard sizes, and you can look up its strength in a table. Bamboo varies in thickness, and it’s rarely straight. Joining the pieces is therefore a job for skilled workers. In the past, they tied the stems together with rope. Modern builders use metal bolts, and often fill the end of the stem with cement to stop it from being crushed.',
  'Lecturer: There is one more obstacle, and it isn’t a technical one at all. In many countries, bamboo has a poor image. Families who live in bamboo houses often hope to replace them with concrete as soon as they have the money, since concrete is seen as a sign of success. Architects are trying to change this by using bamboo in public buildings that people admire, such as schools, and even an airport.',
  'Lecturer: Finally, let me mention a newer form of the material. Bamboo can be cut into thin strips, which are then glued together under pressure. The result is a flat board with a known strength, much like those made of wood. It solves the problem of irregular stems. The drawback is the glue, which can make up a large part of the cost and is not always kind to the environment. Research into natural glues is now under way, and we’ll come back to that next week.',
);

export const IELTS_FULL_LISTENING: Question[] = [
  gaps('ifl1', 'Form completion', 'Part 1. Complete the form. Write ONE WORD AND/OR A NUMBER for each answer.', [
    '#Riverside Community Centre: room hire',
    'Name: Helen [Bradwell]',
    'Date of party: [14/14th/fourteenth] June',
    'Expected number of guests: [45/forty-five/forty five]',
    'Room: the [Garden] Room',
    'Cost per hour: £[32/thirty-two/thirty two]',
    'Kitchen: the [oven] may not be working',
    'Guests must bring their own [glasses]',
    'Deposit for the projector: £[50/fifty]',
    'Parking: behind the [library]',
    'Person in charge of safety: her [brother/brother David/David]',
  ], '1 The name is spelled out: B, R, A, D, W, E, double L.\n2 The birthday is on the 12th, but the party is on Saturday the 14th.\n3 Fifty are invited, but she expects about 45.\n4 The Main Hall is taken and the Studio is too small.\n5 £28 is the old price.\n6 The oven is being repaired.\n7 There are cups and plates but no glasses.\n8 The projector is free, with a £50 deposit.\n9 The front car park is small, so guests should use the one behind the library.\n10 Her brother David will do it.', gb(HALL)),

  set('ifl2', 'Multiple choice', 'Part 2. Choose the best answer for each question.', [
    ['What was the reserve used for before it was a reserve?', ['Digging out stone', 'Growing crops', 'Building houses']],
    ['Which discovery at the reserve is the manager proudest of?', ['An insect', 'A bird', 'An otter']],
    ['What do most volunteers do?', ['Look after the paths', 'Count the birds', 'Collect money from visitors']],
    ['How long must a volunteer agree to stay?', ['Six months', 'One month', 'A year']],
    ['What happens on a new volunteer’s first day?', ['They walk round the reserve.', 'They watch a film.', 'They work with their chosen team.']],
  ], '11 It was a gravel pit. Houses were planned but never built.\n12 The otters are on the posters, but the beetle is the greatest source of pride.\n13 Counting birds is done by a small trained team. The greatest need is for people to keep the paths clear.\n14 One day a month, for at least six months.\n15 The talk and film have been dropped. The team is chosen afterwards.', gb(RESERVE_1)),

  match('ifl3', 'Matching', 'Part 2. What does the manager say about each area of the reserve? Choose one comment for each area. There are two extra comments.', [
    'A  The work is physically hard.', 'B  Volunteers must be trained in safety first.', 'C  Help is needed for only a short time each year.', 'D  Volunteers need to be good with people.', 'E  It will soon be closed to visitors.', 'F  The work suits careful, patient people.', 'G  Volunteers here are paid.',
  ], [['North Lake', 3], ['Reed Bed', 0], ['Orchard', 5], ['East Meadow', 2], ['Old Quarry', 1]],
  '16 Volunteers greet visitors and answer questions, so they “need to enjoy talking”.\n17 Cutting reeds is “the heaviest work that we do”.\n18 The record of the trees needs “patient people”.\n19 The grass is cut in one week in September.\n20 Volunteers may go in only after a safety course. The reserve pays for the course, not for the volunteers’ time.', gb(RESERVE_2)),

  set('ifl4', 'Multiple choice', 'Part 3. Choose the best answer for each question.', [
    ['Why did the students choose the topic of food waste?', ['They noticed the problem in their own house.', 'They had read about it in the term before.', 'Their tutor had suggested it to them.']],
    ['What do the students say about earlier studies?', ['They looked at other households.', 'They were too old to be useful.', 'They included too few people.']],
    ['What was wrong with the questionnaire?', ['People could not recall what they had wasted.', 'People refused to answer some of the questions.', 'People took too long to complete it.']],
    ['How will they encourage people to finish the diary?', ['By contacting them every day', 'By offering them a small payment', 'By making the diary shorter']],
    ['What does Dr Lowe advise about the number of houses?', ['It should be smaller than planned.', 'It should be larger than planned.', 'It should stay as it is for now.']],
  ], '21 Callum says that it was not the reading but “our own kitchen”.\n22 The studies were about families. They were recent, so age was not the problem.\n23 “I don’t think they were lying. They just didn’t remember.”\n24 They will send a short message each evening. They cannot pay, and the diary still lasts two weeks.\n25 Eight houses, not twenty.', gb(PROJECT_1)),

  match('ifl5', 'Matching', 'Part 3. What do the students decide to do about each possible reason for waste? Choose one decision for each reason. There is one extra decision.', [
    'A  Leave it out of the project', 'B  Make it the most important part', 'C  Ask people about it in interviews', 'D  Mention it only briefly', 'E  Decide after they have seen the results', 'F  Ask another lecturer for advice',
  ], [['Size of packets', 1], ['Date labels', 3], ['Space in the fridge', 4], ['Cooking skills', 0], ['Eating out', 2]],
  '26 It will be the main argument, with its own chapter.\n27 A lot has been written already, so it gets “a sentence or two”.\n28 They disagree, so they will wait for the diaries.\n29 It would be a different project: “We’re going to take it out.”\n30 They want to talk to people face to face.', gb(PROJECT_2)),

  gaps('ifl6', 'Note completion', 'Part 4. Complete the notes. Write ONE WORD ONLY for each answer.', [
    '#Bamboo as a building material',
    '#Advantages',
    'Bamboo is a type of [grass], so it grows again after cutting because its [roots] survive.',
    'A frame made of bamboo is safer than brick in an [earthquake/earthquakes].',
    '#Problems and solutions',
    'Insects are attracted by the [sugar] in the stem. In the past, stems were left in a [river]. Today, a solution of [salt] is used.',
    'Rain and sun make the stems split. Houses need a base made of [stone] and a wide roof.',
    'Stems differ from one another. Modern builders join them with bolts and fill the ends with [cement].',
    'Many people see [concrete] as a sign of success.',
    '#A newer form',
    'Flat boards are made from thin strips. The disadvantage is the cost of the [glue].',
  ], '31 “It is a giant grass.”\n32 “The roots stay alive in the soil.”\n33 A bamboo frame moves and returns to its place when the ground shakes.\n34 Beetles love the sugar inside the stem.\n35 The traditional answer was to stand the stems in a river.\n36 Builders now use a salt solution.\n37 The “boots” are a stone base.\n38 The end of the stem is filled with cement.\n39 Families hope to replace bamboo with concrete.\n40 The glue can be a large part of the cost.', gb(BAMBOO)),
];
