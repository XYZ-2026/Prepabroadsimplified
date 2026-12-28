/**
 * Class 10 AI Personalization Module
 * ─────────────────────────────────────────────────────
 * Generates the 20% AI-personalized content for the report.
 *
 * Single API call → structured JSON with all personalization slots.
 * Fallback to template-based personalization if API fails.
 *
 * Incorporates Parent Psychometric Comparison Data when available.
 */

import type { PersonalizationData, EditorialStudent, EditorialScores } from './class10_editorial_engine';
import type { AlignmentResult } from './comparison-engine';
import { aptitudeBandLabel, profileChecks, rankedAptitude } from './class10_report_modules';

// ─── API Infrastructure ─────────────────────────────────────────────────────

async function callPersonalizationAPI(prompt: string): Promise<string | null> {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'You are a psychometric report personalization engine. Return ONLY valid JSON with no markdown formatting, no code blocks, no explanation. Just the raw JSON object.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.6,
      }),
    });

    if (!res.ok) return null;

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content ||
                 data?.candidates?.[0]?.content?.parts?.[0]?.text ||
                 data?.text || data?.content || null;
    return text;
  } catch {
    return null;
  }
}

function cleanJSON(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }
  return cleaned.trim();
}

// ─── Prompt Builder ─────────────────────────────────────────────────────────

function buildPersonalizationPrompt(
  student: EditorialStudent,
  sc: EditorialScores,
  comparisonData?: AlignmentResult | null
): string {
  const topVarkLabel =
    sc.topVark === 'V' ? 'Visual' :
    sc.topVark === 'A' ? 'Auditory' :
    sc.topVark === 'R' ? 'Reading/Writing' : 'Kinesthetic';
  const gradeLabel = student.grade || 'Class 10';
  const isSenior = /12|senior/i.test(gradeLabel);

  let familyPromptSection = '';
  if (comparisonData && comparisonData.areas?.length > 0) {
    familyPromptSection = `
PARENT & FAMILY ALIGNMENT DATA (COMPLETED PARENT ASSESSMENT):
- Overall Indicator: ${comparisonData.overallIndicator}
- Deterministic Alignment Areas:
${comparisonData.areas.map(a => `  * ${a.name}: Status=${a.level} | Student=${a.studentSide} | Parent=${a.parentSide} | Summary=${a.explanation}`).join('\n')}
`;
  }

  return `
You are generating personalized insights for a ${gradeLabel} student's psychometric report.

STUDENT PROFILE:
- Name: ${student.name}
- Age: ${student.age}
- Grade: ${gradeLabel}
- City: ${student.city || 'India'}

ASSESSMENT SCORES:
Aptitude: Overall ${sc.aptitude.overall}%, Verbal ${sc.aptitude.verbal}%, Numerical ${sc.aptitude.numerical}%, Reasoning ${sc.aptitude.reasoning}%, Spatial ${sc.aptitude.spatial}%
Personality: Openness ${sc.personality.openness}%, Conscientiousness ${sc.personality.conscientiousness}%, Extraversion ${sc.personality.extraversion}%, Agreeableness ${sc.personality.agreeableness}%, Emotional Stability ${sc.personality.emotionalStability}%
RIASEC Code: ${sc.topRiasec.slice(0, 3).join('-')}
Learning Style: ${topVarkLabel}
Top Career Fits: ${sc.careerFitment.slice(0, 3).map(c => c.name).join(', ')}
${familyPromptSection}

Generate a JSON object with these EXACT keys:

{
  "executiveSummary": "A 120-150 word professional summary of the student's overall psychometric profile, key strengths, and strategic recommendations. Mention specific scores and career alignment.",
  "strengths": ["5 specific strengths backed by score evidence, each 15-25 words. ONLY list dimensions where candidate scored high (>= 60%). NEVER list low-scoring traits."],
  "growthAreas": ["3 specific growth areas with actionable suggestions, each 15-25 words. Highlight any lower-scoring traits (< 40%) as developmental priorities."],
  "crossDomainInsights": ["3 insights about how different profile dimensions interact, each 20-30 words"],
  "familyAlignmentSummary": "${comparisonData ? 'Synthesize the student vs. parent alignment analysis in 40-60 words based on the parent assessment data.' : 'Synthesize family mentorship recommendation based on student profile.'}",
  "alignmentHighlights": ["3 key actionable takeaways comparing student goals with family preferences, each 15-25 words"],
  "parentGuide": {
    "observations": ["3 key observations about the student for parents based on psychometric data, each 20-30 words"],
    "homeStrategies": ["5 specific home environment strategies, each 15-25 words"],
    "communicationTips": ["3 communication tips for engaging with the student, each 20-30 words"]
  },
  "teacherGuide": {
    "classroomAdaptations": ["3 classroom adaptations for this student's profile, each 20-30 words"],
    "learningSupport": ["4 learning support recommendations, each 15-25 words"],
    "assessmentTips": ["3 assessment optimization tips, each 20-30 words"]
  },
  "careerRoadmap": {
    "shortTerm": ["4 immediate actions for this month, each 10-20 words"],
    "mediumTerm": ["4 goals for this academic year, each 10-20 words"],
    "longTerm": ["4 milestones for a 4-year plan formatted as 'Year N: description', each 15-25 words"]
  }
}

IMPORTANT RULES:
- Reference EXACT score percentages in strengths and observations. NEVER invent or hallucinate alternative score ranges or numbers (e.g. if Emotional Stability is 15%, do NOT call it 40%-60% or list it as a strength).
- Any trait scored below 40% (e.g. low Conscientiousness or low Emotional Stability) must NEVER be listed under 'strengths'. Address it constructively under 'growthAreas'.
- ${isSenior ? 'Since this is a Class 12 / Senior candidate, focus all recommendations on university admissions, degree selection, entrance examinations (JEE/CUET/NEET/CLAT/SAT), and higher education transitions. DO NOT mention Class 10 board prep or Class 11 stream selection.' : 'Since this is a Class 10 candidate, focus recommendations on Class 10 board examinations, Class 11 stream selection, and foundational career exploration.'}
- Mention the student's first name naturally
- Keep language professional and evidence-based
- If family comparison data is provided above, actively reflect parent-student alignment/gaps in familyAlignmentSummary and parentGuide
- Return ONLY the JSON object, no other text
`;
}

// ─── Fallback Template Personalization ──────────────────────────────────────

export function buildFallbackPersonalization(
  student: EditorialStudent,
  sc: EditorialScores,
  comparisonData?: AlignmentResult | null
): PersonalizationData {
  const firstName = student.name.split(' ')[0];
  const topVarkLabel =
    sc.topVark === 'V' ? 'Visual' :
    sc.topVark === 'A' ? 'Auditory' :
    sc.topVark === 'R' ? 'Reading/Writing' : 'Kinesthetic';
  const gradeLabel = student.grade || 'Class 10';
  const isSenior = /12|senior/i.test(gradeLabel);

  const familySummary = comparisonData
    ? `Family Evaluation indicates ${comparisonData.overallIndicator}. Key alignment observed in ${comparisonData.areas?.filter(a => a.level.includes('alignment') || a.level === 'aligned').map(a => a.name).join(', ') || 'career expectations'}.`
    : `Family alignment is recommended to ensure student career targets align with home support structures.`;

  const highlights = comparisonData?.areas ? comparisonData.areas.slice(0, 3).map(a => `${a.name}: ${a.explanation}`) : [
    'Open dialogue on career expectations and degree preferences',
    'Shared planning around competitive entrance exam timelines and higher education budgets',
    'Collaborative decision-making empowering student autonomy'
  ];

  const [best, , , worst] = rankedAptitude(sc.aptitude);
  const { openness: o, conscientiousness: c, emotionalStability: es } = sc.personality;
  const top = sc.careerFitment?.[0];
  const riasecNames: Record<string, string> = { R: 'Realistic', I: 'Investigative', A: 'Artistic', S: 'Social', E: 'Enterprising', C: 'Conventional' };
  const interestNames = (sc.topRiasec || []).slice(0, 2).map((code) => riasecNames[code] || code).join(' and ');
  const varkMethods = sc.topVark === 'A' ? 'discussion and explaining topics aloud'
    : sc.topVark === 'R' ? 'written notes, lists and summaries'
    : sc.topVark === 'K' ? 'practice questions and hands-on projects'
    : 'diagrams, charts and mind maps';

  // Only measured scores above a clear threshold count as strengths.
  const candidateStrengths: string[] = rankedAptitude(sc.aptitude)
    .filter(([, score]) => score >= 60)
    .map(([area, score]) => `${area} aptitude: ${score}% correct (${aptitudeBandLabel(score).toLowerCase()})`);
  if (o >= 55) candidateStrengths.push(`Curiosity and openness to new ideas (Openness ${o}%)`);
  if (c >= 55) candidateStrengths.push(`Organised, reliable study habits (Conscientiousness ${c}%)`);
  if (es >= 55) candidateStrengths.push(`Usually stays calm under pressure (Emotional stability ${es}%)`);
  if (interestNames) candidateStrengths.push(`Clear interest areas: ${interestNames}`);

  const candidateGrowthAreas: string[] = [];
  if (worst[1] < 50) {
    candidateGrowthAreas.push(`Practise ${worst[0].toLowerCase()} questions every week and review each mistake (${worst[1]}% correct)`);
  }
  if (c < 40) {
    candidateGrowthAreas.push(`Build a fixed daily study routine with short targets and regular check-ins (Conscientiousness: ${c}%)`);
  }
  if (es < 40) {
    candidateGrowthAreas.push(`Use calming routines such as slow breathing, and take timed practice tests to make exams feel familiar (Emotional Stability: ${es}%)`);
  }
  if (sc.aptitude.verbal < 65) {
    candidateGrowthAreas.push(`Read daily and practise written answers to strengthen English for exams and applications (Verbal: ${sc.aptitude.verbal}%)`);
  }
  if (candidateGrowthAreas.length < 3) {
    candidateGrowthAreas.push(`Review every practice test to turn mistakes into a revision list`);
  }

  const priority = c < 40 ? 'Building a steady study routine is the main priority.'
    : es < 40 ? 'Managing exam stress is the main priority.'
    : `The next step is to compare the top options with ${isSenior ? 'entrance exam and university requirements' : 'school marks and subject requirements'}.`;
  const executiveSummary = `${firstName}'s strongest aptitude area is ${best[0].toLowerCase()} (${best[1]}%) and the least strong is ${worst[0].toLowerCase()} (${worst[1]}%), with an overall aptitude score of ${sc.aptitude.overall}%. ${interestNames ? `The strongest interests are ${interestNames}, and t` : 'T'}he most-chosen learning style is ${topVarkLabel.toLowerCase()}. ${top ? `The top-ranked ${isSenior ? 'degree area' : 'option'} is ${top.name} (${top.score}% fit). ` : ''}${priority}`;
  const shortTerm = isSenior ? [
    'Conduct comprehensive syllabus gap audit for Class 12 Board exams and priority entrance tests',
    `Research top degree programs aligned with ${sc.careerFitment?.[0]?.name || 'target domain'}`,
    'Establish weekly routine of two full-length timed mock exams under test conditions',
    'Finalize target portfolio of reach, fit, and accessible university tiers'
  ] : [
    'Complete self-assessment of Class 10 board exam preparation gaps',
    `Research top 5 career paths aligned with ${sc.topRiasec.slice(0, 3).join('-')} profile`,
    'Set up structured weekly study timetable using block-scheduling',
    'Begin exploring competitive exam syllabi relevant to chosen career path'
  ];

  const mediumTerm = isSenior ? [
    'Complete Class 12 Pre-Board examinations with strong benchmark aggregate',
    'Submit university admission applications along with Statements of Purpose',
    'Conduct family financial alignment review to confirm tuition and living budgets',
    'Review entrance test error logs every 3 weeks to eliminate recurring mistakes'
  ] : [
    'Finalize Class 11 stream selection based on psychometric alignment',
    `Join relevant extracurricular clubs to develop technical and creative skills`,
    'Start foundational preparation for target entrance examinations',
    'Build a portfolio of projects or academic achievements'
  ];

  const longTerm = isSenior ? [
    'Year 1: Foundation building in core undergraduate coursework and campus technical teams',
    'Year 2: Specialized technical electives, hackathons, and initial summer internship',
    'Year 3: Industry capstone project, advanced internships, and graduate placement prep',
    'Year 4: Degree completion, pre-placement offer acceptance, or Master\'s transition'
  ] : [
    'Year 1: Foundation building in chosen stream + entrance exam fundamentals',
    'Year 2: Advanced preparation + mock tests + academic competitions',
    'Year 3: Strategic revision + admission applications + skill specialization',
    'Year 4: Final exam execution + university admissions + career pathway launch'
  ];

  return {
    executiveSummary,
    moduleInsights: {},
    familyAlignmentSummary: familySummary,
    alignmentHighlights: highlights,
    strengths: candidateStrengths.slice(0, 5),
    growthAreas: candidateGrowthAreas.slice(0, 3),
    crossDomainInsights: profileChecks(sc, top?.name || 'the top-ranked option', topVarkLabel).map((check) => check.text),
    parentGuide: {
      observations: [
        `${firstName}'s strongest aptitude area is ${best[0].toLowerCase()} (${best[1]}%); ${worst[0].toLowerCase()} (${worst[1]}%) is the area to practise most.`,
        c >= 55 ? `${firstName}'s answers describe an organised, reliable approach (Conscientiousness ${c}%), so light check-ins are usually enough.`
          : c >= 30 ? `${firstName} is organised some of the time (Conscientiousness ${c}%); a shared weekly plan can help.`
          : `${firstName} finds fixed routines harder (Conscientiousness ${c}%); short daily targets and regular check-ins will help.`,
        es >= 55 ? `Emotional stability at ${es}% suggests ${firstName} usually stays calm under pressure; keep routines steady in exam weeks.`
          : `Emotional stability at ${es}% suggests exam stress can build up; calm routines and a supportive home make a real difference.`
      ],
      homeStrategies: [
        'Create a dedicated, low-distraction study space with structured focus blocks',
        `Support ${topVarkLabel.toLowerCase()} study methods such as ${varkMethods}`,
        'Encourage 7.5+ hours of consistent sleep during intensive exam preparation weeks',
        'Maintain open discussions on university options aligned with intrinsic strengths',
        'Conduct monthly alignment check-ins to review academic goals and stress levels'
      ],
      communicationTips: [
        `${firstName} responds best to clear, evidence-based feedback on academic strategies`,
        'Celebrate consistency in study routines rather than focusing purely on test outcomes',
        'Encourage autonomous problem solving while offering guidance when roadblocks arise'
      ]
    },
    teacherGuide: {
      classroomAdaptations: [
        `Use ${best[0].toLowerCase()}-based tasks to build confidence, and give extra practice in ${worst[0].toLowerCase()}`,
        'Provide structured time rubrics for assignments to support milestone execution',
        `Include ${topVarkLabel.toLowerCase()} formats such as ${varkMethods}`
      ],
      learningSupport: [
        'Implement timed mock quizzes to build pacing endurance under exam conditions',
        'Pair with focused study peers for collaborative problem decomposition',
        `Provide extension problems in ${best[0].toLowerCase()} to keep ${firstName} stretched`,
        'Offer clear feedback on written technical documentation and step-by-step proofs'
      ],
      assessmentTips: [
        `${firstName} scored highest in ${best[0].toLowerCase()} questions (${best[1]}%) and lowest in ${worst[0].toLowerCase()} (${worst[1]}%)`,
        'Incorporate formative checkpoint milestones to maintain steady progress on long projects',
        'Provide low-stakes timed simulations to reduce evaluative anxiety before major exams'
      ]
    },
    careerRoadmap: {
      shortTerm,
      mediumTerm,
      longTerm
    }
  };
}

import { generateReportNarrative } from '@/lib/ai/llm-service';

// ─── Main Entry Point ───────────────────────────────────────────────────────

/**
 * Generate personalization data via Centralized LLM Service (Groq Primary -> Gemini Backup -> Template Fallback).
 */
export async function generatePersonalization(
  student: EditorialStudent,
  scores: EditorialScores,
  comparisonData?: AlignmentResult | null
): Promise<PersonalizationData> {
  return generateReportNarrative(
    student,
    scores,
    comparisonData,
    buildPersonalizationPrompt,
    buildFallbackPersonalization
  );
}
