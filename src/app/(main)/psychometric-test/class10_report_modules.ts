/**
 * The 30 module pages of the full report. Every module is tied to one score the
 * assessment actually measures, and its text depends on that score's band, so a
 * low score never receives high-score wording.
 */
import type { EditorialScores } from './class10_editorial_engine';
import type { ReportVariant } from './report-engine/universal-report-schema';

export interface ReportModule {
  id: number;
  phase: string;
  code: string;
  title: string;
  score: string;
  basis: string;
  label: string;
  summary: string;
  mechanism: string;
  facets: [string, string][];
  low_behavior: string;
  high_behavior: string;
  alignment: string;
  protocol_name: string;
  protocol: string;
  opt_name: string;
  opt_text: string;
}

type Level = 'high' | 'mid' | 'low';
type ByLevel = Record<Level, string>;
interface Band { level: Level; label: string; alignment: string }

// A student who answers "Neutral" throughout scores about 40, so trait bands centre there.
function traitBand(s: number): Band {
  const level: Level = s >= 55 ? 'high' : s >= 30 ? 'mid' : 'low';
  return {
    level,
    label: { high: 'Higher', mid: 'Moderate', low: 'Lower' }[level],
    alignment: { high: 'Towards the higher end', mid: 'In the middle range', low: 'Towards the lower end' }[level],
  };
}

// Same bands as the "How to Read the Scores" box on the methodology page.
export function aptitudeBandLabel(s: number): string {
  return s >= 75 ? 'Clear strength' : s >= 50 ? 'Solid' : s >= 25 ? 'Developing' : 'Area to build';
}

function aptitudeBand(s: number): Band {
  const label = aptitudeBandLabel(s);
  return { level: s >= 75 ? 'high' : s >= 50 ? 'mid' : 'low', label, alignment: `${label} (${s}% correct)` };
}

function fitBand(s: number): Band {
  const level: Level = s >= 75 ? 'high' : s >= 50 ? 'mid' : 'low';
  const label = { high: 'Strong fit', mid: 'Good fit', low: 'Possible fit' }[level];
  return { level, label, alignment: `${label} (${s}%)` };
}

const andList = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}` : items[0] || '');

function preferenceBand(s: number, isTop = false): Band {
  const level: Level = isTop || s >= 50 ? 'high' : s >= 25 ? 'mid' : 'low';
  const label = { high: 'Strong preference', mid: 'Some preference', low: 'Less preferred' }[level];
  return { level, label, alignment: `${label} (${s}%)` };
}

interface Spec {
  title: string;
  score: number;
  basis: string;
  band: Band;
  summary: ByLevel | string;
  mechanism: string;
  facets: [string, string][];
  low: string;
  high: string;
  tip: [string, ByLevel | string];
  tip2: [string, string];
}

const RIASEC: Record<string, { name: string; title: string; examples: string; careers: string; low: string; high: string; facets: [string, string][]; tryIt: string }> = {
  R: {
    name: 'Realistic', title: 'Realistic Interest: Hands-On and Practical Work',
    examples: 'building, repairing and working with tools or machines',
    careers: 'engineering, architecture, agriculture, aviation and technical trades',
    low: 'Prefers ideas, people or information over hands-on work.',
    high: 'Enjoys practical tasks with tools, machines or the outdoors.',
    facets: [['Building and making', 'Constructing, assembling or repairing things.'], ['Tools and machines', 'Operating equipment, vehicles or devices.'], ['Outdoor work', 'Working with plants, animals or the physical environment.'], ['Technical problem solving', 'Finding out why something does not work and fixing it.']],
    tryIt: 'Join a robotics, model-making or science-lab club, or spend a day with an engineer or technician.',
  },
  I: {
    name: 'Investigative', title: 'Investigative Interest: Research and Problem Solving',
    examples: 'experiments, research and solving problems',
    careers: 'science, medicine, research, data science and technology',
    low: 'Prefers action, people or creative work over research and analysis.',
    high: 'Enjoys asking questions, testing ideas and solving problems.',
    facets: [['Experiments', 'Testing ideas and observing results.'], ['Research', 'Finding out how and why things happen.'], ['Analysis', 'Working with data, evidence and logic.'], ['Problem solving', 'Working through difficult questions.']],
    tryIt: 'Do a small research project, such as a science fair entry or a survey of your class, from question to written result.',
  },
  A: {
    name: 'Artistic', title: 'Artistic Interest: Creating and Expressing',
    examples: 'drawing, writing, music, design and performing',
    careers: 'design, media, architecture, writing and the performing arts',
    low: 'Prefers clear, structured tasks over open creative work.',
    high: 'Enjoys creating original work and expressing ideas.',
    facets: [['Visual art and design', 'Drawing, painting, graphics and design.'], ['Writing', 'Stories, poems, articles and scripts.'], ['Music and performance', 'Playing, singing, acting or dance.'], ['Original ideas', 'Making something that did not exist before.']],
    tryIt: 'Build a small portfolio: a few pieces of design, writing, music or video you are proud of.',
  },
  S: {
    name: 'Social', title: 'Social Interest: Helping and Teaching',
    examples: 'teaching, caring for and helping people',
    careers: 'teaching, psychology, healthcare, counselling and social work',
    low: 'Prefers working with things, data or ideas over helping people directly.',
    high: 'Enjoys teaching, supporting and caring for others.',
    facets: [['Teaching and explaining', 'Helping others understand something.'], ['Caring', 'Looking after people who need support.'], ['Listening and advising', 'Helping people with their problems.'], ['Community work', 'Volunteering and working for a group or cause.']],
    tryIt: 'Volunteer to tutor younger students or help at a community or health organisation for a few weeks.',
  },
  E: {
    name: 'Enterprising', title: 'Enterprising Interest: Leading and Persuading',
    examples: 'leading, persuading and starting projects',
    careers: 'business, law, management, marketing and entrepreneurship',
    low: 'Prefers to contribute without leading or selling ideas.',
    high: 'Enjoys leading, persuading and taking initiative.',
    facets: [['Leading', 'Taking charge of a group or project.'], ['Persuading', 'Convincing others of an idea.'], ['Starting things', 'Setting up a club, event or small business.'], ['Competing', 'Debates, contests and targets.']],
    tryIt: 'Organise a school event or a small business idea, or join the debate or MUN club.',
  },
  C: {
    name: 'Conventional', title: 'Conventional Interest: Organising and Detail',
    examples: 'organising information, records and numbers',
    careers: 'accounting, finance, administration, data management and auditing',
    low: 'Prefers variety and open tasks over detailed routine work.',
    high: 'Enjoys clear procedures, organising information and accuracy.',
    facets: [['Organising', 'Keeping information, files and plans in order.'], ['Working with numbers', 'Records, accounts and calculations.'], ['Following procedures', 'Clear rules and step-by-step methods.'], ['Checking accuracy', 'Spotting errors and details.']],
    tryIt: 'Offer to manage the budget or records for a club or event, or try a spreadsheet project.',
  },
};

const VALUES: Record<string, [string, string]> = {
  creativity: ['Creativity', 'Making new things, ideas or designs.'],
  independence: ['Independence', 'Choosing how and when you do your work.'],
  adventure: ['Adventure', 'Variety, travel and new experiences at work.'],
  helping: ['Helping others', 'Directly supporting people who need it.'],
  impact: ['Social impact', 'Making a lasting difference to society or the planet.'],
  financial: ['Financial reward', 'Earning well and being financially secure.'],
  stability: ['Job security', 'A secure, predictable job and income.'],
  leadership: ['Leadership', 'Leading people and making decisions.'],
  teamwork: ['Teamwork', 'Working closely with others towards a shared goal.'],
  status: ['Recognition', 'Being respected and recognised for your work.'],
};

const VARK = {
  V: {
    title: 'Visual: Diagrams, Charts and Maps', name: 'visual',
    facets: [['Diagrams and flowcharts', 'Showing steps and processes as pictures.'], ['Mind maps', 'Linking a topic to its sub-topics on one page.'], ['Charts and graphs', 'Seeing numbers and trends visually.'], ['Colour-coding', 'Using colours to group and highlight ideas.']] as [string, string][],
    tip: 'Turn each chapter into a one-page mind map or flowchart, then redraw it from memory a few days later.',
  },
  A: {
    title: 'Auditory: Listening and Discussion', name: 'auditory',
    facets: [['Explaining aloud', 'Teaching a topic to someone else or to yourself.'], ['Discussion', 'Talking through ideas with classmates.'], ['Listening', 'Lectures, podcasts and recorded notes.'], ['Rhymes and repetition', 'Remembering through sound and rhythm.']] as [string, string][],
    tip: 'After reading a topic, explain it aloud in two minutes without notes. The gaps you notice are what to revise.',
  },
  R: {
    title: 'Read/Write: Notes, Lists and Texts', name: 'read/write',
    facets: [['Note-making', 'Writing ideas in your own words.'], ['Lists and outlines', 'Organising points under headings.'], ['Reading', 'Textbooks, articles and handouts.'], ['Summaries', 'Shrinking a chapter into a few key lines.']] as [string, string][],
    tip: 'Use the Cornell method: notes on the right, key questions on the left, and a two-line summary at the bottom of each page.',
  },
  K: {
    title: 'Kinesthetic: Practice and Hands-On Learning', name: 'hands-on',
    facets: [['Practice questions', 'Learning by solving problems.'], ['Experiments and models', 'Building and testing things.'], ['Real examples', 'Connecting ideas to everyday life.'], ['Learning by doing', 'Trying first, then reading the theory.']] as [string, string][],
    tip: 'Follow every 20 minutes of reading with 10 minutes of practice questions or a quick experiment.',
  },
};

const pick = (text: ByLevel | string, level: Level) => (typeof text === 'string' ? text : text[level]);

/** Aptitude areas, strongest first. */
export function rankedAptitude(a: EditorialScores['aptitude']): [string, number][] {
  const areas: [string, number][] = [['Verbal', a.verbal], ['Numerical', a.numerical], ['Reasoning', a.reasoning], ['Spatial', a.spatial]];
  return areas.sort((x, y) => y[1] - x[1]);
}

export interface ProfileCheck { text: string; status: 'CONVERGENT' | 'SUPPORTIVE' | 'MIXED' | 'NEEDS SUPPORT' | 'FOR INFORMATION' }

const STATUS_CLASS: Record<ProfileCheck['status'], string> = {
  CONVERGENT: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  SUPPORTIVE: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  MIXED: 'bg-amber-100 text-amber-800 border-amber-300',
  'NEEDS SUPPORT': 'bg-amber-100 text-amber-800 border-amber-300',
  'FOR INFORMATION': 'bg-slate-100 text-slate-700 border-slate-300',
};

export const statusBadge = (s: ProfileCheck['status']) =>
  `<span class="px-2.5 py-0.5 rounded border text-[9px] font-extrabold ${STATUS_CLASS[s]}">${s}</span>`;

/** Cross-checks between parts of the profile; the status follows the scores instead of always agreeing. */
export function profileChecks(scores: EditorialScores, topCareer: string, topVarkLabel: string): ProfileCheck[] {
  const { openness: o, conscientiousness: c } = scores.personality;
  const { reasoning: r, spatial: sp } = scores.aptitude;
  const visual = scores.topVark === 'V';
  return [
    o >= 55 && r >= 50
      ? { text: `Openness (${o}%) and reasoning (${r}%) are both at least solid, which suits open-ended, research-style subjects.`, status: 'CONVERGENT' }
      : { text: `Openness (${o}%) and reasoning (${r}%) do not both point strongly to research-style subjects. Check the interest pages before deciding.`, status: 'MIXED' },
    c >= 55
      ? { text: `Conscientiousness (${c}%) supports the steady effort that ${topCareer} will need.`, status: 'SUPPORTIVE' }
      : { text: `Conscientiousness (${c}%) suggests building a steady study routine to support ${topCareer}.`, status: 'NEEDS SUPPORT' },
    !visual
      ? { text: `Main learning style: ${topVarkLabel}. Spatial score: ${sp}%. Mix study methods when you revise.`, status: 'FOR INFORMATION' }
      : sp >= 50
        ? { text: `A visual learning preference and a spatial score of ${sp}% fit well together, so diagrams and mind maps should work for you.`, status: 'CONVERGENT' }
        : { text: `You prefer visual methods, but your spatial score (${sp}%) is lower. Keep diagrams simple and well labelled.`, status: 'MIXED' },
  ];
}

export function checksSummary(checks: ProfileCheck[], topOption: string): string {
  const agreeing = checks.filter((c) => c.status === 'CONVERGENT' || c.status === 'SUPPORTIVE').length;
  return `Of the personality, interest and learning-style checks above, ${agreeing} of ${checks.length} agree with <strong>${topOption}</strong> as the top-ranked option. ${agreeing >= 2
    ? 'Use a counselling session to confirm the exact subject or course combination.'
    : 'Because the checks are mixed, discuss your top two options with a counsellor before deciding.'}`;
}

/** Three measured facts used as the "why" behind the top option. */
export function evidenceSignals(scores: EditorialScores, topVarkLabel: string): string[] {
  const [best] = rankedAptitude(scores.aptitude);
  const c = scores.personality.conscientiousness;
  return [
    `Strongest aptitude area: ${best[0].toLowerCase()} (${best[1]}%, ${aptitudeBandLabel(best[1]).toLowerCase()}).`,
    c >= 55 ? `Conscientiousness (${c}%) supports steady exam preparation.` : `Conscientiousness (${c}%): a fixed study routine will help.`,
    `Most-chosen learning style: ${topVarkLabel}.`,
  ];
}

export function buildReportModules(scores: EditorialScores, firstName: string, variant: ReportVariant): ReportModule[] {
  const p = scores.personality;
  const a = scores.aptitude;
  const riasec = scores.riasec || {};
  const vark = scores.vark || {};
  const values = scores.values || {};
  const fits = scores.careerFitment || [];
  const stageGoal = variant === 'senior' ? 'choosing a degree' : variant === 'junior' ? 'exploring subjects and activities' : 'choosing your Class 11 stream';

  const varkSum = (['V', 'A', 'R', 'K'] as const).reduce((t, k) => t + (vark[k] || 0), 0) || 1;
  const varkPct = (k: string) => Math.round(((vark[k] || 0) / varkSum) * 100);

  const valueSpec = (title: string, keys: string[], summary: ByLevel, careers: string): Spec => {
    const score = Math.round(keys.reduce((t, k) => t + (values[k] || 0), 0) / keys.length);
    const names = keys.map((k) => VALUES[k][0].toLowerCase());
    const facets: [string, string][] = keys.map((k) => [`${VALUES[k][0]}: ${values[k] || 0}%`, VALUES[k][1]]);
    facets.push(['Where this shows up', careers]);
    if (facets.length < 4) facets.push(['Questions to ask', 'When you research a career, ask people in it how much of their week involves these things.']);
    return {
      title, score, basis: `Average of the ${andList(names)} values`, band: preferenceBand(score), summary,
      mechanism: 'Values scores come from the questions where you chose what matters most to you in a future career. Each score shows how often you picked that value when it was one of the options.',
      facets, low: 'Other values come first when choosing a career.', high: 'A major factor in which careers will feel satisfying.',
      tip: ['Use this in career research', 'For each career you are considering, check how well it offers the values you rated highest.'],
      tip2: ['Talk it through', 'Values often differ between students and parents. Comparing lists at home makes stream and career conversations easier.'],
    };
  };

  const riasecSpec = (code: string): Spec => {
    const t = RIASEC[code];
    const score = riasec[code] ?? 0;
    return {
      title: t.title, score, basis: `${t.name} interest score`, band: preferenceBand(score),
      summary: {
        high: `You often picked ${t.name.toLowerCase()} activities, such as ${t.examples}. Subjects and careers in ${t.careers} are worth exploring.`,
        mid: `You sometimes picked ${t.name.toLowerCase()} activities, such as ${t.examples}. This is a secondary interest that can add to your main ones.`,
        low: `You rarely picked ${t.name.toLowerCase()} activities, such as ${t.examples}. That is useful to know: careers built mainly around this kind of work may be less satisfying for you.`,
      },
      mechanism: `Interest scores come from questions where you chose between activities. They use John Holland's six interest types (RIASEC), the most widely used model of career interests. This score shows how often you picked a ${t.name.toLowerCase()} activity when one was offered.`,
      facets: t.facets, low: t.low, high: t.high,
      tip: ['Try it out', t.tryIt],
      tip2: ['How to use this score', 'Interests often change during school years. Use this score to decide what to explore next, not to rule careers in or out.'],
    };
  };

  const varkSpec = (code: keyof typeof VARK): Spec => {
    const t = VARK[code];
    const score = varkPct(code);
    return {
      title: t.title, score, basis: `Share of learning-style answers: ${t.name}`, band: preferenceBand(score, scores.topVark === code),
      summary: {
        high: `${t.name[0].toUpperCase()}${t.name.slice(1)} methods were among your most-chosen (${score}% of your learning-style answers). They are likely to make studying feel easier and more enjoyable for you.`,
        mid: `You chose ${t.name} methods in ${score}% of your answers, so they are a useful second option alongside your main style.`,
        low: `You chose ${t.name} methods in ${score}% of your answers. You may not prefer them, but they can still help for topics where they suit the material.`,
      },
      mechanism: "Learning-style scores show how often you chose each type of study method. Research has not shown that studying only in your preferred style improves results, so use this as a guide to methods you enjoy and mix methods when you revise.",
      facets: t.facets,
      low: 'Rarely chooses this kind of study method.', high: 'Often chooses this kind of study method.',
      tip: ['Study method', t.tip],
      tip2: ['Mix your methods', 'Whatever your style, testing yourself (practice questions, recall without notes) and spacing revision over several days are the two methods with the strongest research support.'],
    };
  };

  const aptAreas: [string, number][] = [['Verbal', a.verbal], ['Numerical', a.numerical], ['Reasoning', a.reasoning], ['Spatial', a.spatial]];
  const sortedApt = rankedAptitude(a);
  const [strongest, weakest] = [sortedApt[0], sortedApt[3]];

  const topCodes = Object.entries(riasec).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([c]) => c);
  const interestCode = topCodes.join('-') || (scores.topRiasec || []).join('-');
  const [fit1, fit2] = fits;
  const fitGapSmall = fit1 && fit2 && fit1.score - fit2.score <= 5;

  const specs: Spec[] = [
    {
      title: 'Openness: Curiosity and New Ideas', score: p.openness, basis: 'Openness', band: traitBand(p.openness),
      summary: {
        high: 'You described yourself as curious and open to new ideas. You are likely to enjoy questions without a single right answer, projects you can shape yourself, and subjects that connect several fields.',
        mid: 'You are open to new ideas when they have a clear purpose, and you also value methods that are known to work. You can be comfortable with both open-ended and structured tasks.',
        low: 'You prefer practical, concrete topics and proven ways of doing things over abstract or unusual ideas. This is a style, not a weakness: many careers reward people who are steady, focused and realistic.',
      },
      mechanism: 'Openness describes how much a person enjoys new ideas, imagination, art and unfamiliar experiences. It is one of the Big Five personality traits, the most widely researched model of personality.',
      facets: [['Intellectual curiosity', 'Enjoying questions, ideas and learning for its own sake.'], ['Imagination', 'Thinking up possibilities and "what if" scenarios.'], ['Interest in art and design', 'Noticing and caring about music, design and form.'], ['Openness to change', 'Being comfortable with unfamiliar methods, places and views.']],
      low: 'Prefers familiar routines, concrete facts and practical tasks.', high: 'Seeks new ideas, open-ended questions and unfamiliar experiences.',
      tip: ['Use your curiosity', {
        high: 'Keep a "questions list" for each subject and explore one question a week beyond the syllabus. Finish one idea before starting the next.',
        mid: 'Try one small project outside the syllabus each term, such as a science fair entry or a short online course, to find out which topics excite you most.',
        low: 'Learn new topics through real examples first, then the theory. Ask "where is this used?" at the start of each chapter.',
      }],
      tip2: ['Study setting', 'Keep a notebook for ideas that come up while you study, so they do not pull you away from the task in hand.'],
    },
    {
      title: 'Conscientiousness: Organisation and Follow-Through', score: p.conscientiousness, basis: 'Conscientiousness', band: traitBand(p.conscientiousness),
      summary: {
        high: 'You described yourself as organised and reliable. You are likely to plan your work, meet deadlines and keep going with difficult tasks. Watch that high standards do not turn into over-preparing or stress.',
        mid: 'You are organised when a task matters to you and more relaxed about the rest. A simple weekly plan will help you stay steady as the workload grows.',
        low: 'You prefer to work flexibly and may find fixed plans hard to keep. Short daily targets, a visible checklist and someone who checks in with you can make a big difference.',
      },
      mechanism: 'Conscientiousness describes how organised, careful and persistent a person is: planning ahead, keeping commitments and sticking with tasks until they are done. Among personality traits it has one of the most consistent links with school results.',
      facets: [['Orderliness', 'Keeping notes, materials and time organised.'], ['Diligence', 'Putting in steady effort, including on tasks that are not enjoyable.'], ['Goal setting', 'Setting targets and working towards them step by step.'], ['Reliability', 'Keeping promises and meeting deadlines.']],
      low: 'Flexible and spontaneous; works best with outside structure and reminders.', high: 'Planned, careful and persistent; keeps to schedules and standards.',
      tip: ['Weekly plan', {
        high: 'Plan the week on Sunday, but leave one free slot each day for catch-up so that one delay does not upset the whole plan.',
        mid: 'Use a simple weekly plan with three priorities a day and tick them off where you can see them.',
        low: 'Start with one fixed 30-minute study block at the same time every day. Add a second block once the first has become a habit.',
      }],
      tip2: ['Avoiding distraction', 'Keep your phone in another room or in focus mode during study blocks. Short, focused sessions beat long distracted ones.'],
    },
    {
      title: 'Extraversion: Energy and Social Style', score: p.extraversion, basis: 'Extraversion', band: traitBand(p.extraversion),
      summary: {
        high: 'You described yourself as outgoing and energised by people. Group study, discussions, debates and team projects are likely to suit you. Balance them with some quiet solo revision.',
        mid: 'You are comfortable both with people and on your own, and can switch between group work and independent study depending on the task.',
        low: 'You described yourself as quieter and more reserved. You probably recharge with time alone and think before you speak. Solo study and one-to-one discussion may suit you better than large groups.',
      },
      mechanism: 'Extraversion describes where a person gets energy: from being with others and being active (higher scores) or from quieter time alone (lower scores). Neither end is better; they suit different settings.',
      facets: [['Sociability', 'Enjoying company and group activities.'], ['Assertiveness', 'Speaking up and taking the lead in groups.'], ['Activity level', 'Preferring a busy, active pace or a calmer one.'], ['Enthusiasm', 'Showing excitement and cheerfulness outwardly.']],
      low: 'Reserved and reflective; recharges through time alone.', high: 'Outgoing and talkative; recharges by being with people.',
      tip: ['Group and solo time', {
        high: 'Use study groups to test each other and explain topics aloud, but do first readings and practice papers alone.',
        mid: 'Learn new topics alone, then use a partner or small group to check your understanding before tests.',
        low: 'Prepare your points in writing before class discussions or presentations so you can contribute with confidence.',
      }],
      tip2: ['Speaking skills', 'Interviews and presentations come up in admissions and careers. Practise short talks in front of one or two people you trust, whatever your style.'],
    },
    {
      title: 'Agreeableness: Cooperation and Care for Others', score: p.agreeableness, basis: 'Agreeableness', band: traitBand(p.agreeableness),
      summary: {
        high: 'You described yourself as cooperative and considerate. You are likely to work well in teams and be someone others trust. Make sure you also say what you think when you disagree.',
        mid: 'You balance cooperation with standing up for your own view. You can be supportive in a team and still give honest feedback.',
        low: 'You described yourself as direct and competitive. You are likely to question ideas and stand your ground. Showing people you have heard them first will make your points land better.',
      },
      mechanism: 'Agreeableness describes how cooperative, trusting and considerate a person tends to be with others, compared with being more competitive and direct.',
      facets: [['Trust', 'Assuming others have good intentions.'], ['Cooperation', 'Working towards agreement in a group.'], ['Helpfulness', 'Offering support to classmates and friends.'], ['Tact', 'Expressing views considerately.']],
      low: 'Direct, competitive and questioning; puts the task before harmony.', high: 'Warm, cooperative and trusting; puts harmony in the group first.',
      tip: ['Group projects', {
        high: 'Agree roles at the start of group work so that being helpful does not mean doing everyone else\'s share.',
        mid: 'Volunteer for a role that uses both sides of you, such as coordinator or reviewer.',
        low: 'When you disagree, first repeat the other person\'s point in your own words, then give your view and your reason.',
      }],
      tip2: ['Giving feedback', 'Use "one thing that works, one thing to change" when reviewing a classmate\'s work. It keeps feedback honest and kind.'],
    },
    {
      title: 'Emotional Stability: Staying Calm Under Pressure', score: p.emotionalStability, basis: 'Emotional stability', band: traitBand(p.emotionalStability),
      summary: {
        high: 'You described yourself as generally calm and steady. You are likely to recover quickly from setbacks and keep a clear head before exams.',
        mid: 'You usually feel steady, but stress can build up at busy times such as exam weeks. Simple routines before tests will help you stay in control.',
        low: 'You described yourself as feeling worry and stress quite strongly. This is common at your age and very manageable: breathing techniques, regular practice tests and talking to someone you trust all help. If worry affects your sleep or daily life, speak to a counsellor.',
      },
      mechanism: 'Emotional stability describes how calm and even-tempered a person tends to feel, especially under stress. Lower scores mean worry and nervousness are felt more strongly. Psychologists call the opposite end of this trait neuroticism.',
      facets: [['Calm under pressure', 'Staying clear-headed when the stakes are high.'], ['Handling setbacks', 'Recovering after a poor mark or a mistake.'], ['Worry', 'How often anxious thoughts come up.'], ['Mood steadiness', 'How much mood changes from day to day.']],
      low: 'Feels stress and worry strongly; benefits from calming routines and support.', high: 'Calm and steady; recovers quickly from setbacks.',
      tip: ['Before exams', {
        high: 'Use your calm to review mistakes from practice tests: note what went wrong and one fix for next time.',
        mid: 'Before a test, take two minutes of slow breathing (in for 4 counts, hold 4, out 4, hold 4) and start with a question you are confident about.',
        low: 'Take regular timed practice tests at home so the real exam feels familiar. Use slow breathing before and during the test, and tell a parent, teacher or counsellor if worry builds up.',
      }],
      tip2: ['Sleep and routine', 'Regular sleep, exercise and breaks make the biggest difference to stress during exam years. Avoid all-night revision.'],
    },
    valueSpec('Values: Creativity, Freedom and Variety', ['creativity', 'independence', 'adventure'], {
      high: 'You often chose options about creating new things, having freedom over how you work, and variety. Careers where you can design, invent or run your own projects are likely to feel rewarding.',
      mid: 'Creativity, freedom and variety matter to you alongside other priorities. A role with some room to shape your own work would suit you.',
      low: 'Creativity, freedom and variety were not your main priorities in this section. The values you chose more often are shown on the other values pages.',
    }, 'Design, research, entrepreneurship, media and travel-based roles.'),
    valueSpec('Values: Helping Others and Making a Difference', ['helping', 'impact'], {
      high: 'You often chose options about helping people and making a difference to society. Fields such as healthcare, education, public policy, social enterprise or environmental work may give you a strong sense of purpose.',
      mid: 'Helping others and making a difference matter to you alongside other priorities. Look for a career where you can see the benefit of your work.',
      low: 'Helping others and social impact were not your main priorities in this section. The values you chose more often are shown on the other values pages.',
    }, 'Healthcare, teaching, psychology, public policy and environmental work.'),
    valueSpec('Values: Financial Security', ['financial', 'stability'], {
      high: 'You often chose options about earning well and having a secure job. That is a fair priority. Check the salary ranges and training time for each career you consider, and weigh them against your interests.',
      mid: 'Money and security matter to you alongside other priorities. Most careers you are considering can offer a reasonable balance of both.',
      low: 'Money and job security were not your main priorities in this section. It is still worth knowing the costs and earnings of the paths you consider.',
    }, 'Finance, engineering, medicine, law and government jobs.'),
    valueSpec('Values: Leadership, Teamwork and Recognition', ['leadership', 'teamwork', 'status'], {
      high: 'You often chose options about leading people, working in a team and being recognised. Roles that involve coordinating people, such as management, medicine, law, engineering projects or entrepreneurship, may suit you.',
      mid: 'Leadership, teamwork and recognition matter to you alongside other priorities. Team projects and school leadership roles are a good way to find out how much.',
      low: 'Leading, teamwork and recognition were not your main priorities in this section. You may prefer roles where you can focus on the work itself.',
    }, 'Management, law, medicine, project-based engineering and public service.'),
    {
      title: 'Your Values Ranked', score: values[scores.topValues?.[0]] ?? 0, basis: 'Your most-chosen value', band: preferenceBand(values[scores.topValues?.[0]] ?? 0),
      summary: scores.topValues?.length
        ? `Your three most-chosen values were ${andList(scores.topValues.slice(0, 3).map((v) => VALUES[v]?.[0].toLowerCase() || v))}. When two career options look equally good, the one that offers more of these is likely to suit ${firstName} better in the long run.`
        : 'No values answers were recorded for this report.',
      mechanism: 'Each values question offered four options and asked which mattered most. This page lists the values you picked most often.',
      facets: (scores.topValues || []).slice(0, 4).map((v) => [`${VALUES[v]?.[0] || v}: ${values[v] || 0}%`, VALUES[v]?.[1] || '']),
      low: 'A value chosen rarely when it was offered.', high: 'A value chosen almost every time it was offered.',
      tip: ['Use this in decisions', 'Write your top three values at the top of your career research notes and score each option against them.'],
      tip2: ['Values can change', 'What matters to you may shift as you gain experience. Retake the values questions in a year or two if your priorities feel different.'],
    },
    {
      title: 'Logical Reasoning', score: a.reasoning, basis: 'Reasoning questions (percentage correct)', band: aptitudeBand(a.reasoning),
      summary: {
        high: `You answered ${a.reasoning}% of the reasoning questions correctly. Spotting patterns and following logical steps is a clear strength, which helps in mathematics, science, computing and any subject that involves solving problems.`,
        mid: `You answered ${a.reasoning}% of the reasoning questions correctly, a solid result. Regular puzzle practice and checking each step of your logic can turn this into a strength.`,
        low: `You answered ${a.reasoning}% of the reasoning questions correctly. Reasoning improves with practice: work through puzzles step by step, write down what you know, and check your conclusion against the question.`,
      },
      mechanism: 'The reasoning questions asked you to find patterns in series, follow logical statements and solve arrangement, direction and code problems. They show how well you work out rules and draw correct conclusions.',
      facets: [['Series', 'Finding the rule behind a sequence of numbers or letters.'], ['Logical statements', 'Deciding what must be true from given facts.'], ['Arrangements and directions', 'Working out positions, orders and routes.'], ['Codes and relationships', 'Decoding patterns and relationships.']],
      low: 'Needs worked examples and step-by-step support for new problem types.', high: 'Finds rules and conclusions quickly, even in unfamiliar problems.',
      tip: ['Practice', {
        high: 'Try harder problem sets, such as olympiad-style reasoning puzzles or coding challenges, to keep stretching yourself.',
        mid: 'Do 10 mixed reasoning puzzles twice a week and review every mistake to see which step went wrong.',
        low: 'Start with easier puzzles and write out each step. Ask a teacher to show you one worked example of each question type.',
      }],
      tip2: ['In exams', 'In multi-step questions, write down the given facts first. Most reasoning mistakes come from skipping a step.'],
    },
    {
      title: 'Verbal Ability', score: a.verbal, basis: 'Verbal questions (percentage correct)', band: aptitudeBand(a.verbal),
      summary: {
        high: `You answered ${a.verbal}% of the verbal questions correctly. Your English vocabulary and comprehension are a clear strength, which helps in every subject, in entrance tests and in admissions essays.`,
        mid: `You answered ${a.verbal}% of the verbal questions correctly, a solid result. Daily reading will build your vocabulary further.`,
        low: `You answered ${a.verbal}% of the verbal questions correctly. Regular reading and grammar practice will raise this, and it is worth the effort because English affects marks in every subject.`,
      },
      mechanism: 'The verbal questions covered word meanings, opposites, analogies, grammar, spelling, idioms and short reading inferences. They show how well you understand and use English.',
      facets: [['Vocabulary', 'Knowing word meanings and opposites.'], ['Word relationships', 'Analogies and odd-one-out questions.'], ['Grammar and spelling', 'Using correct English forms.'], ['Reading inference', 'Drawing sensible conclusions from short texts.']],
      low: 'Finds unfamiliar words and complex sentences harder to work through.', high: 'Understands and uses a wide vocabulary accurately.',
      tip: ['Reading habit', {
        high: 'Read long-form articles or a quality newspaper several times a week and write short summaries to sharpen your writing.',
        mid: 'Read for 20 minutes a day and keep a list of new words with example sentences.',
        low: 'Read short articles on topics you enjoy every day and look up new words. Ask a teacher for grammar practice on the areas you found hard.',
      }],
      tip2: ['In exams', 'Read each question twice and underline the key word, such as "opposite", "closest" or "must be true", before choosing an answer.'],
    },
    {
      title: 'Spatial Ability', score: a.spatial, basis: 'Spatial questions (percentage correct)', band: aptitudeBand(a.spatial),
      summary: {
        high: `You answered ${a.spatial}% of the spatial questions correctly. Picturing shapes and how they move is a clear strength, useful in geometry, physics, engineering, architecture and design.`,
        mid: `You answered ${a.spatial}% of the spatial questions correctly, a solid result. Drawing diagrams for problems will make the most of it.`,
        low: `You answered ${a.spatial}% of the spatial questions correctly. Spatial skills improve noticeably with practice, using drawings, paper folding and physical models.`,
      },
      mechanism: 'The spatial questions asked you to picture shapes, rotations, reflections and 3D objects in your mind. Spatial ability is used in geometry, physics, engineering, architecture and design.',
      facets: [['Visualising shapes', 'Holding a picture of a shape in your mind.'], ['Rotations and reflections', 'Picturing how a shape looks when turned or mirrored.'], ['3D objects', 'Imagining solids, cubes and nets.'], ['Diagrams and maps', 'Reading and drawing plans and diagrams.']],
      low: 'Prefers words and step-by-step descriptions to mental pictures.', high: 'Pictures shapes, movement and 3D structures easily.',
      tip: ['Practice', {
        high: 'Try activities that use this skill, such as technical drawing, CAD, robotics or model-making.',
        mid: 'Sketch diagrams for physics and geometry problems rather than working only in your head.',
        low: 'Practise with physical models, paper folding and drawing. Short, regular practice helps most.',
      }],
      tip2: ['In exams', 'Draw a quick sketch for geometry, mechanics and optics questions, even when one is not asked for.'],
    },
    {
      title: 'Numerical Ability', score: a.numerical, basis: 'Numerical questions (percentage correct)', band: aptitudeBand(a.numerical),
      summary: {
        high: `You answered ${a.numerical}% of the numerical questions correctly. Working with numbers is a clear strength, which helps in mathematics, physics, economics, computing and statistics.`,
        mid: `You answered ${a.numerical}% of the numerical questions correctly, a solid result. Regular word-problem practice will build speed and accuracy.`,
        low: `You answered ${a.numerical}% of the numerical questions correctly. Rebuilding the basics (percentages, fractions and ratios) with short daily practice will help most.`,
      },
      mechanism: 'The numerical questions covered percentages, ratios, averages, interest, equations, speed and probability. They show how confidently you work with numbers in everyday and school problems.',
      facets: [['Percentages and ratios', 'Discounts, shares and comparisons.'], ['Equations', 'Finding an unknown value.'], ['Averages and data', 'Summarising sets of numbers.'], ['Word problems', 'Turning a written problem into a calculation.']],
      low: 'Finds multi-step number problems harder; benefits from worked examples.', high: 'Sets up and solves number problems quickly and accurately.',
      tip: ['Practice', {
        high: 'If you enjoy it, try maths olympiads or subjects that use maths heavily, such as physics, economics and computer science.',
        mid: 'Practise word problems each week. Most marks are lost by setting the problem up wrongly, not by the calculation.',
        low: 'Rebuild the basics first: percentages, fractions and ratios. Fifteen minutes a day works better than one long weekly session.',
      }],
      tip2: ['In exams', 'Estimate the answer before you calculate, then check that your final answer is close to the estimate.'],
    },
    {
      title: 'Your Aptitude Profile at a Glance', score: a.overall, basis: 'Average of the four aptitude areas', band: aptitudeBand(a.overall),
      summary: `Your strongest aptitude area was ${strongest[0].toLowerCase()} (${strongest[1]}%) and your least strong was ${weakest[0].toLowerCase()} (${weakest[1]}%). ${strongest[1] - weakest[1] >= 20 ? 'That is a clear difference, so subjects that use your strongest area may come more easily.' : 'Your areas are fairly even, so aptitude alone does not point strongly to one stream.'} These are results from one short test, so treat them as a guide, not a fixed limit.`,
      mechanism: 'The overall aptitude score is the average of your verbal, numerical, reasoning and spatial scores. Each of those is the percentage of questions you answered correctly in that area.',
      facets: aptAreas.map(([n, s]) => [`${n}: ${s}%`, aptitudeBandLabel(s)]),
      low: 'Most areas need more practice before they become strengths.', high: 'Most areas are already strengths.',
      tip: ['Plan your effort', `Keep using your ${strongest[0].toLowerCase()} strength, and set one small weekly target for ${weakest[0].toLowerCase()}.`],
      tip2: ['Retest later', 'Aptitude grows with schooling and practice. A retest in a year will show your progress.'],
    },
    riasecSpec('R'), riasecSpec('I'), riasecSpec('A'), riasecSpec('S'), riasecSpec('E'), riasecSpec('C'),
    varkSpec('V'), varkSpec('A'), varkSpec('R'), varkSpec('K'),
    {
      title: 'Study Habits and Planning', score: p.conscientiousness, basis: 'Conscientiousness', band: traitBand(p.conscientiousness),
      summary: {
        high: 'Your answers suggest you already plan your study and keep to it. The main risks for you are over-preparing and not resting enough before exams.',
        mid: 'Your answers suggest you plan your study some of the time. A fixed weekly timetable will make your effort more consistent.',
        low: 'Your answers suggest planning and routine do not come naturally to you. Small, fixed habits will help more than ambitious timetables you cannot keep.',
      },
      mechanism: 'This page applies your conscientiousness score to study habits: planning, routine and keeping going with revision.',
      facets: [['Weekly planning', 'Deciding in advance what to study and when.'], ['Starting on time', 'Beginning tasks without long delays.'], ['Keeping going', 'Finishing revision for difficult topics.'], ['Reviewing progress', 'Checking what is done and what is left.']],
      low: 'Studies in bursts, often close to deadlines.', high: 'Studies steadily to a plan.',
      tip: ['Timetable', {
        high: 'Keep one evening a week completely free of study. Rest improves memory and protects against burnout.',
        mid: 'Fix three study blocks a week at the same times and protect them like class periods.',
        low: 'Pick one 30-minute block at the same time each day and tick it off on a wall chart.',
      }],
      tip2: ['Spaced revision', 'Revisit each topic after one day, one week and one month. Spacing revision is one of the best-supported study methods.'],
    },
    {
      title: 'Handling Exam Pressure', score: p.emotionalStability, basis: 'Emotional stability', band: traitBand(p.emotionalStability),
      summary: {
        high: 'Your answers suggest you stay fairly calm under pressure. Regular timed practice will help you make full use of that in exams.',
        mid: 'Your answers suggest exam stress is noticeable but manageable. A short routine before each test will help you keep control.',
        low: 'Your answers suggest exams can feel stressful for you. Many students feel this way, and practice under exam conditions, calming techniques and support from adults all help.',
      },
      mechanism: 'This page applies your emotional stability score to exams: how much stress you are likely to feel and how quickly you recover.',
      facets: [['Before the exam', 'Sleep, preparation and a calm start.'], ['During the exam', 'Pacing and moving on from hard questions.'], ['After a setback', 'Reviewing results without dwelling on them.'], ['Asking for help', 'Talking to parents, teachers or a counsellor.']],
      low: 'Feels exam stress strongly; benefits from routines and support.', high: 'Stays calm in exams and recovers quickly from setbacks.',
      tip: ['Exam routine', 'Sleep well the night before, arrive early, take two minutes of slow breathing, and start with a question you are confident about.'],
      tip2: ['Timed practice', 'Do at least one full timed practice paper before each major exam so the real thing feels familiar.'],
    },
    {
      title: 'Learning With Others', score: Math.round((p.extraversion + p.agreeableness) / 2), basis: 'Extraversion and agreeableness (average)', band: traitBand(Math.round((p.extraversion + p.agreeableness) / 2)),
      summary: {
        high: 'Your answers suggest you enjoy learning with others and work well in groups. Study groups and team projects are a good fit, as long as solo practice still happens.',
        mid: 'Your answers suggest you can learn both with others and on your own. Small groups or one study partner may suit you best.',
        low: 'Your answers suggest you prefer to learn on your own. Independent study suits you, but practise some group work too, because it is part of most courses and careers.',
      },
      mechanism: 'This page combines your extraversion and agreeableness scores to show how comfortable you are likely to be learning in groups.',
      facets: [[`Extraversion: ${p.extraversion}%`, 'Energy from being with people.'], [`Agreeableness: ${p.agreeableness}%`, 'Cooperation and care for others.'], ['Study partners', 'Testing each other and explaining topics.'], ['Team projects', 'Sharing work towards one result.']],
      low: 'Prefers to study alone.', high: 'Enjoys learning in groups.',
      tip: ['Group study', 'Give each group session a clear goal, such as "test each other on chapter 4", so it stays useful.'],
      tip2: ['Teach to learn', 'Explaining a topic to someone else is one of the fastest ways to find gaps in your own understanding.'],
    },
    {
      title: 'Your Interest Profile', score: riasec[topCodes[0]] ?? 0, basis: `${RIASEC[topCodes[0]]?.name || 'Top'} interest score`, band: preferenceBand(riasec[topCodes[0]] ?? 0),
      summary: `Your three strongest interest types are ${andList(topCodes.map((c) => `${RIASEC[c].name} (${riasec[c]}%)`))}. When ${stageGoal}, look for options that involve these interests, because students usually work harder at subjects they find interesting.`,
      mechanism: "Holland's theory suggests that people are most satisfied in work that matches their interest types. Your three-letter interest code is used to find matching careers.",
      facets: [
        ...topCodes.map((c): [string, string] => [`${RIASEC[c].name}: ${riasec[c]}%`, `Activities such as ${RIASEC[c].examples}.`]),
        [`Interest code: ${interestCode}`, 'Your top three interest types, used to look up matching careers.'],
      ],
      low: 'Interests are spread out, with no clear favourite yet.', high: 'Clear, strong interests in one or two areas.',
      tip: ['Explore', 'Try one activity linked to each of your top three interests this year before you decide.'],
      tip2: ['Talk to people', 'Ask two adults who work in careers linked to your interests what a normal week looks like for them.'],
    },
    {
      title: variant === 'senior' ? 'Bringing It Together: Degree Fit' : variant === 'junior' ? 'Bringing It Together: Areas to Explore' : 'Bringing It Together: Stream Fit',
      score: fit1?.score ?? 0, basis: 'Top career fit', band: fitBand(fit1?.score ?? 0),
      summary: fit1
        ? `Combining your interests, aptitude and personality, your best fit is ${fit1.name} (${fit1.score}%)${fit2 ? `, followed by ${fit2.name} (${fit2.score}%)` : ''}. ${fitGapSmall ? 'These scores are close, so both options are worth discussing with a counsellor.' : 'The first option stands out clearly in your results.'}`
        : 'No fit scores were available for this report.',
      mechanism: 'Each fit score combines how well an option matches your interests, aptitude scores and personality. It is a starting point for a conversation with your family and counsellor, not a final decision.',
      facets: [
        ...fits.slice(0, 3).map((f): [string, string] => [`${f.name}: ${f.score}%`, 'Fit score from your answers.']),
        ['How to decide', 'Combine these results with your marks, your own interests and a conversation with a counsellor.'],
      ],
      low: 'No option matches your profile strongly yet; keep exploring.', high: 'A clear match between your profile and an option.',
      tip: ['Next step', 'Book a session with a Clarvo counsellor to go through these results together with your parents.'],
      tip2: ['Check the details', 'For your top two options, look up the subjects involved, entrance exams and the colleges that offer them.'],
    },
  ];

  const phase = (i: number) =>
    i < 10 ? 'Phase I: Personality & Values'
      : i < 21 ? 'Phase II: Aptitude & Interests'
      : i < 28 ? 'Phase III: Learning & Study'
      : variant === 'senior' ? 'Phase IV: Degree & Career Fit' : variant === 'junior' ? 'Phase IV: Interests & Next Steps' : 'Phase IV: Stream & Career Fit';

  return specs.map((s, i) => ({
    id: i + 1,
    phase: phase(i),
    code: `Module ${String(i + 1).padStart(2, '0')}`,
    title: s.title,
    score: `${s.score}%`,
    basis: s.basis,
    label: s.band.label,
    summary: pick(s.summary, s.band.level),
    mechanism: s.mechanism,
    facets: s.facets,
    low_behavior: s.low,
    high_behavior: s.high,
    alignment: s.band.alignment,
    protocol_name: s.tip[0],
    protocol: pick(s.tip[1], s.band.level),
    opt_name: s.tip2[0],
    opt_text: s.tip2[1],
  }));
}
