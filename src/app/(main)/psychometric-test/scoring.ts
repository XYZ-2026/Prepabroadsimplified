// Deterministic scoring for the psychometric assessment. Shared by the browser (instant
// display) and the submit API, which recomputes from the raw answers so stored scores
// cannot be altered by the client.
import {
  CAREER_CLUSTERS,
  FBQ_JUNIOR,
  FBQ_GRADE10,
  FBQ_SENIOR,
  FBQ_GRADE12_SCIENCE,
  FBQ_GRADE12_COMMERCE,
  FBQ_GRADE12_ARTS,
  type Section,
} from './data';

export type QuestionBank = { sections: Section[] };

/** The question bank a form uses. Mirrors the choice the test page makes. */
export function bankFor(assessmentType: string, stream?: string): QuestionBank {
  if (assessmentType === 'junior') return FBQ_JUNIOR;
  if (assessmentType === 'grade10') return FBQ_GRADE10;
  if (stream?.startsWith('science')) return FBQ_GRADE12_SCIENCE;
  if (stream === 'commerce') return FBQ_GRADE12_COMMERCE;
  if (stream === 'humanities') return FBQ_GRADE12_ARTS;
  return FBQ_SENIOR;
}

/**
 * Keeps only answers to questions in the bank, with a valid option index.
 * Returns null unless every question has been answered.
 */
export function validateAnswers(raw: unknown, bank: QuestionBank): Record<number, number> | null {
  if (!raw || typeof raw !== 'object') return null;
  const given = raw as Record<string, unknown>;
  const clean: Record<number, number> = {};
  for (const q of bank.sections.flatMap((s) => s.questions)) {
    const a = given[q.id];
    if (typeof a !== 'number' || !Number.isInteger(a) || a < 0 || a >= q.options.length) return null;
    clean[q.id] = a;
  }
  return clean;
}

export interface Scores {
  aptitude: { overall: number; verbal: number; numerical: number; reasoning: number; spatial: number };
  personality: { openness: number; conscientiousness: number; extraversion: number; agreeableness: number; emotionalStability: number };
  riasec: { R: number; I: number; A: number; S: number; E: number; C: number };
  vark: { V: number; A: number; R: number; K: number };
  values: Record<string, number>;
  topRiasec: string[];
  topVark: string;
  topValues: string[];
  careerFitment: Array<{ name: string; score: number; color: string }>;
  completionRate: { answered: number; total: number };
}

/**
 * How often each code was chosen when it was on offer, smoothed towards chance.
 * Forms offer codes unequally (the Grade 10 interest section offers Artistic 31 times and
 * Conventional never), so raw counts would steer every student towards whatever is offered
 * most. Two "virtual" answers at chance rate keep rarely offered codes from swinging to
 * 0% or 100% on one answer. A code never offered is null: it was not measured.
 */
function choiceRates(questions: Section['questions'], answers: Record<number, number>, codes: string[]): Record<string, number | null> {
  const offered: Record<string, number> = {};
  const chosen: Record<string, number> = {};
  let chance = 0;
  for (const q of questions) {
    if (!q.option_types) continue;
    chance += 1 / q.option_types.length / questions.length;
    q.option_types.forEach((c) => (offered[c] = (offered[c] || 0) + 1));
    const pick = q.option_types[answers[q.id]];
    if (pick) chosen[pick] = (chosen[pick] || 0) + 1;
  }
  const PRIOR_WEIGHT = 2;
  return Object.fromEntries(
    codes.map((c) => [c, offered[c] ? ((chosen[c] || 0) + chance * PRIOR_WEIGHT) / (offered[c] + PRIOR_WEIGHT) : null]),
  );
}

/** Rates as shares of 100. Unmeasured codes take the average rate, so they neither help nor hurt. */
function ratesToShares(rates: Record<string, number | null>): Record<string, number> {
  const measured = Object.values(rates).filter((r): r is number => r !== null);
  const fill = measured.length ? measured.reduce((a, b) => a + b, 0) / measured.length : 1;
  const filled = Object.fromEntries(Object.entries(rates).map(([c, r]) => [c, r ?? fill]));
  const total = Object.values(filled).reduce((a, b) => a + b, 0) || 1;
  return Object.fromEntries(Object.entries(filled).map(([c, r]) => [c, (r / total) * 100]));
}

export function computeScores(answers: Record<number, number>, questions: QuestionBank, stream?: string, assessmentType?: string): Scores {
  const secs = questions.sections;

  // ── Aptitude (MCQ) ──────────────────────────────────────────────────────────
  const aptSec = secs[0];
  const traits = ["verbal", "numerical", "reasoning", "spatial"];
  const aptByTrait: Record<string, { correct: number; total: number }> = {};
  traits.forEach((t) => (aptByTrait[t] = { correct: 0, total: 0 }));
  aptSec.questions.forEach((q) => {
    aptByTrait[q.trait] = aptByTrait[q.trait] || { correct: 0, total: 0 };
    aptByTrait[q.trait].total++;
    if (answers[q.id] === q.correct) aptByTrait[q.trait].correct++;
  });
  const aptitude = {
    verbal:    Math.round((aptByTrait.verbal?.correct    / (aptByTrait.verbal?.total    || 1)) * 100),
    numerical: Math.round((aptByTrait.numerical?.correct / (aptByTrait.numerical?.total || 1)) * 100),
    reasoning: Math.round((aptByTrait.reasoning?.correct / (aptByTrait.reasoning?.total || 1)) * 100),
    spatial:   Math.round((aptByTrait.spatial?.correct   / (aptByTrait.spatial?.total   || 1)) * 100),
    overall: 0,
  };
  // A form may not test every sub-scale. Untested sub-scales are left out of every
  // average instead of counting as 0%.
  const measured = (t: string) => (aptByTrait[t]?.total || 0) > 0;
  const aptMean = (ts: string[]) => {
    const use = ts.filter(measured);
    const pool = use.length ? use : traits.filter(measured);
    return pool.length ? pool.reduce((a, t) => a + aptitude[t as keyof typeof aptitude], 0) / pool.length : 0;
  };
  aptitude.overall = Math.round(aptMean(traits));

  // ── Personality (Likert — Big Five) ─────────────────────────────────────────
  const perSec = secs[1];
  const perTraits = ["openness", "conscientiousness", "extraversion", "agreeableness", "neuroticism"];
  const perByTrait: Record<string, number[]> = {};
  perTraits.forEach((t) => (perByTrait[t] = []));
  perSec.questions.forEach((q) => {
    const ans = answers[q.id];
    if (ans === undefined) return;
    // Scale: 0=Strongly Disagree … 4=Strongly Agree
    const score = q.reverse ? 4 - ans : ans;
    perByTrait[q.trait] = perByTrait[q.trait] || [];
    perByTrait[q.trait].push(score);
  });
  // Strict scoring: 0–4 scale → 0–100%.
  // Each answer: SD=0, D=1, N=2, A=3, SA=4.
  // Max possible per item = 4. Average × 25 gives raw %.
  // We then apply a strictness correction: subtract 10 pts
  // so that a purely Neutral respondent scores ~40% (not 50%),
  // and clamp to 0–100. This prevents inflated mid-range scores.
  const pctAvg = (arr: number[]): number => {
    if (!arr.length) return 0;
    const raw = (arr.reduce((a, b) => a + b, 0) / arr.length) * 25;
    return Math.max(0, Math.min(100, Math.round(raw - 10)));
  };
  const personality = {
    openness:           pctAvg(perByTrait.openness          || []),
    conscientiousness:  pctAvg(perByTrait.conscientiousness || []),
    extraversion:       pctAvg(perByTrait.extraversion      || []),
    agreeableness:      pctAvg(perByTrait.agreeableness     || []),
    emotionalStability: pctAvg((perByTrait.neuroticism || []).map((v) => 4 - v)),
  };

  // ── RIASEC (choice) — offer-adjusted share of the student's choices ──────────
  const riasecShare = ratesToShares(choiceRates(secs[2].questions, answers, ["R", "I", "A", "S", "E", "C"]));
  const personalityAlign = {
    R: personality.conscientiousness * 0.12 + 10,
    I: personality.openness * 0.12 + 10,
    A: personality.openness * 0.16 + 8,
    S: (personality.agreeableness * 0.08 + personality.extraversion * 0.06) + 8,
    E: personality.extraversion * 0.14 + 10,
    C: personality.conscientiousness * 0.14 + 10
  };
  const riasecPct: Record<string, number> = {};
  Object.keys(riasecShare).forEach((k) => {
    const rawPct = riasecShare[k];
    const align = (personalityAlign as any)[k] || 0;
    const blended = rawPct * 0.82 + align * 0.18;
    riasecPct[k] = Math.max(1, Math.min(99, Math.round(blended)));
  });
  const sortedRiasec = Object.entries(riasecPct).sort((a, b) => b[1] - a[1]);
  const topRiasec = sortedRiasec.map(([k]) => k).slice(0, 3);

  // ── VARK (choice) — offer-adjusted share ────────────────────────────────────
  const varkShare = ratesToShares(choiceRates(secs[3].questions, answers, ["V", "A", "R", "K"]));
  const personalityVarkAlign = {
    V: personality.openness * 0.10 + 10,
    A: (personality.extraversion * 0.05 + personality.agreeableness * 0.05) + 10,
    R: personality.conscientiousness * 0.10 + 10,
    K: personality.extraversion * 0.10 + 10
  };
  const varkPct: Record<string, number> = {};
  Object.keys(varkShare).forEach((k) => {
    const rawPct = varkShare[k];
    const align = (personalityVarkAlign as any)[k] || 0;
    const blended = rawPct * 0.85 + align * 0.15;
    varkPct[k] = Math.max(1, Math.min(99, Math.round(blended)));
  });
  const topVark = Object.entries(varkPct).sort((a, b) => b[1] - a[1])[0]?.[0] || "V";

  // ── Values (choice) — how often chosen when offered (0–100); never offered = 0 ──
  const allValueTypes = [
    "creativity",
    "helping",
    "financial",
    "leadership",
    "independence",
    "teamwork",
    "stability",
    "status",
    "adventure",
    "impact",
  ];

  const valueRates = choiceRates(secs[4].questions, answers, allValueTypes);
  const valuesPct: Record<string, number> = Object.fromEntries(
    allValueTypes.map((k) => [k, Math.round((valueRates[k] ?? 0) * 100)]),
  );

  const topValues = Object.entries(valuesPct)
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);

  // ── Career Fitment — strict weighted scoring ─────────────────────────────────
  //
  // Each cluster has 3 RIASEC codes [primary, secondary, tertiary].
  //
  // Step 1 — RIASEC base (honest proportions, weights 0.55 / 0.30 / 0.15):
  //   With 20 RIASEC Qs and even spread across 6 codes → each ≈16.7%.
  //   A strongly aligned student may hit 35–40% on their top code.
  //   Base = riasecPct[primary]*0.55 + riasecPct[secondary]*0.30 + riasecPct[tertiary]*0.15
  //   Realistic range: ≈9 (poor fit) to ≈38 (excellent fit)
  //
  // Step 2 — Personality modifier (±8 pts): cluster-specific boosts/penalties.
  //
  // Step 3 — Values bonus (0–6 pts): only for genuine values→cluster alignment.
  //
  // Step 4 — Aptitude modifier (±5 pts): only for analytical/STEM clusters.
  //
  // Step 5 — Scale × 2.2 and cap at 97:
  //   Strong match: raw ≈ 38+8+6+5 = 57 → ×2.2 = 125 → capped at 97
  //   Average match: raw ≈ 18+0+0+0 = 18 → ×2.2 = 40
  //   Poor match: raw ≈ 7−5+0−3 = −1 → ×2.2 = −2 → clamped to 1

  // Personality delta: distance from the score of an all-Neutral respondent (40, because of
  // the −10 offset above). Measuring from 50 treated every neutral student as below average
  // on every trait, which penalised careers that weigh more traits.
  const NEUTRAL_TRAIT_SCORE = 40;
  const pDelta = (trait: number) => (trait - NEUTRAL_TRAIT_SCORE) / 100;

  function personalityModifier(cluster: typeof CAREER_CLUSTERS[0]): number {
    const n = cluster.name;
    let mod = 0;
    if (/engineering|software|it|data|robotics|cyber|petroleum|aerospace|mechanical|electrical|civil/i.test(n)) {
      mod += pDelta(personality.conscientiousness) * 8;
      mod += pDelta(personality.openness) * 4;
      mod -= pDelta(personality.extraversion) * 2;
    }
    if (/science|medicine|surgery|pharmacy|bio|dental|agri|environ|pure/i.test(n)) {
      mod += pDelta(personality.openness) * 8;
      mod += pDelta(personality.conscientiousness) * 6;
    }
    if (/finance|accounting|audit|business|management|economics|supply|actuarial|international/i.test(n)) {
      mod += pDelta(personality.conscientiousness) * 8;
      mod += pDelta(personality.extraversion) * 4;
    }
    if (/law|civil services|governance/i.test(n)) {
      mod += pDelta(personality.conscientiousness) * 6;
      mod += pDelta(personality.openness) * 5;
      mod += pDelta(personality.extraversion) * 3;
    }
    if (/social|ngo|education|teaching|nursing|psychology|counsell/i.test(n)) {
      mod += pDelta(personality.agreeableness) * 8;
      mod += pDelta(personality.extraversion) * 5;
      mod -= pDelta(personality.emotionalStability) * 3;
    }
    if (/design|art|film|fashion|animation|journal|media|graphic|interior/i.test(n)) {
      mod += pDelta(personality.openness) * 10;
      mod -= pDelta(personality.conscientiousness) * 3;
    }
    if (/marketing|advertising|entrepreneur|human resources|hospitality|sports/i.test(n)) {
      mod += pDelta(personality.extraversion) * 8;
      mod += pDelta(personality.openness) * 5;
    }
    return mod;
  }

  const VALUES_CLUSTER_MAP: Record<string, string[]> = {
    creativity:   ["Graphic & UI/UX Design", "Animation & Game Design", "Film Making & Visual Arts", "Fashion & Textile Design", "Marketing & Advertising", "Entrepreneurship & Startups", "Interior & Product Design"],
    helping:      ["Medicine & Surgery", "Nursing & Allied Health", "Psychology & Counselling", "Social Work & NGO", "Education & Teaching"],
    financial:    ["Finance & Investment Banking", "Chartered Accountancy & Audit", "Actuarial Science & Risk", "Business Management & MBA"],
    leadership:   ["Civil Services & Governance", "Business Management & MBA", "Law & Legal Services", "Entrepreneurship & Startups", "Human Resources & OB"],
    impact:       ["Civil Services & Governance", "Pure Science & Research", "Environmental Science", "Medicine & Surgery", "Biotechnology & Genetics"],
    independence: ["Entrepreneurship & Startups", "Journalism & Mass Media", "Film Making & Visual Arts"],
    stability:    ["Chartered Accountancy & Audit", "Actuarial Science & Risk", "Supply Chain & Operations"],
    status:       ["Law & Legal Services", "Medicine & Surgery", "Civil Services & Governance", "Finance & Investment Banking"],
    adventure:    ["Aerospace & Defence", "Environmental Science", "Agriculture & Veterinary", "Sports Management & Fitness"],
    teamwork:     ["Human Resources & OB", "Education & Teaching", "Social Work & NGO"],
  };

  // Only the student's highest-ranked matching value counts (top +4.5, 2nd +3, 3rd +1.5).
  // Summing every match favoured careers listed under several values, whatever the student chose.
  function valuesBonus(cluster: typeof CAREER_CLUSTERS[0]): number {
    const rank = topValues.slice(0, 3).findIndex((val) => (VALUES_CLUSTER_MAP[val] || []).includes(cluster.name));
    return rank === -1 ? 0 : (3 - rank) * 1.5;
  }

  function getClusterAptitudeScore(clusterName: string, apt: typeof aptitude): number {
    const n = clusterName.toLowerCase();
    let criticalTraits: Array<keyof typeof aptitude> = [];

    if (/software|data|computer|it|cybersecurity|networking|robotics|actuarial|finance|accountancy|audit/i.test(n)) {
      criticalTraits = ["numerical", "reasoning"];
    } else if (/mechanical|electrical|electronics|aerospace|defence|petroleum|mining/i.test(n)) {
      criticalTraits = ["numerical", "spatial", "reasoning"];
    } else if (/civil|architecture|interior|design|fashion|graphic|animation|game/i.test(n)) {
      criticalTraits = ["spatial", "reasoning"];
    } else if (/medicine|surgery|pharmacy|biotech|genetics|dental|pure science|research|environmental/i.test(n)) {
      criticalTraits = ["reasoning", "numerical"];
    } else if (/law|legal|civil services|governance|journalism|media|psychology|counselling|social work|ngo|education|teaching|management|mba|human resources|marketing|advertising|hospitality|international business/i.test(n)) {
      criticalTraits = ["verbal", "reasoning"];
    } else {
      criticalTraits = ["reasoning", "verbal"]; // general default
    }

    return Math.round(aptMean(criticalTraits));
  }

  // Stream compatibility checker
  const isClusterCompatible = (clusterStreams: string[]) => {
    if (!stream || stream === "not-selected") return true;
    const sStream = stream.toLowerCase();
    return clusterStreams.some((s) => {
      const streamName = s.toLowerCase();
      if (streamName === sStream) return true;
      if (sStream === "science-pcm" && streamName === "science-pcm") return true;
      if (sStream === "science-pcb" && streamName === "science-pcb") return true;
      if (sStream === "science-pcmb" && (streamName.startsWith("science-") || streamName === "science-pcm" || streamName === "science-pcb" || streamName === "science-pcmb")) return true;
      if (sStream === "commerce" && streamName.startsWith("commerce")) return true;
      if (sStream === "humanities" && streamName === "humanities") return true;
      return false;
    });
  };

  const compatibleClusters = CAREER_CLUSTERS.filter((cluster) => isClusterCompatible(cluster.streams));

  // Calculate raw interest bases for compatible clusters first to find min and max
  const interestRawList = compatibleClusters.map((cluster) => {
    // RIASEC fit
    const riasecWeights = [0.60, 0.30, 0.10];
    let riasecScore = 0;
    cluster.codes.forEach((code, i) => {
      riasecScore += (riasecPct[code] || 0) * riasecWeights[i];
    });

    // Personality fit
    const persAdj = personalityModifier(cluster) * 2; // range approx [-8, +8]

    // Values fit
    const valBonus = valuesBonus(cluster) * 1.5; // range [0, 9]

    return riasecScore + persAdj + valBonus;
  });

  const maxInterestRaw = Math.max(...interestRawList, 1);
  const minInterestRaw = Math.min(...interestRawList, 0);
  const interestRange = maxInterestRaw - minInterestRaw || 1;

  let careerFitment: Array<{ id?: string; name: string; score: number; color: string; isCloseFit?: boolean }> = compatibleClusters.map((cluster, idx) => {
    // Normalize raw interest to [20, 90] range
    const interestNormalized = 20 + ((interestRawList[idx] - minInterestRaw) / interestRange) * 70;

    // Get specific aptitude score for this cluster
    const clusterAptitude = getClusterAptitudeScore(cluster.name, aptitude);

    // Blend Interest and Aptitude: 50% Interest + 50% Aptitude
    const blended = interestNormalized * 0.5 + clusterAptitude * 0.5;

    // Clamp between 10% and 95%
    const final = Math.max(10, Math.min(95, Math.round(blended)));

    return { name: cluster.name, score: final, color: cluster.color, isCloseFit: false };
  });

  if (assessmentType === "junior" || assessmentType === "grade10") {
    // Group career clusters by 4 broad stream groups:
    const pcmNames = ["software", "data science", "mechanical", "civil engineering", "electrical", "aerospace", "robotics", "cybersecurity", "petroleum", "pure science", "environmental"];
    const pcbNames = ["medicine", "pharmacy", "biotech", "nursing", "dental", "agriculture", "pure science", "environmental"];
    const commNames = ["accountancy", "finance", "economics", "business", "marketing", "human resources", "actuarial", "supply chain", "international business"];
    const humNames = ["law", "civil services", "journalism", "psychology", "education", "social work", "fashion", "graphic", "film making", "hospitality", "sports", "interior", "animation"];

    // A stream's score is the mean fit of all its careers. Averaging only the best three
    // favoured whichever stream lists the most careers: with random answers, Humanities
    // (13 careers) came top far more often than PCB (8).
    const getScoresForGroup = (keywords: string[]) => {
      const matched = careerFitment.filter(c => keywords.some(k => c.name.toLowerCase().includes(k)));
      if (!matched.length) return 10;
      return Math.round(matched.reduce((a, m) => a + m.score, 0) / matched.length);
    };

    const pcmScore = getScoresForGroup(pcmNames);
    const pcbScore = getScoresForGroup(pcbNames);
    const commScore = getScoresForGroup(commNames);
    const humScore = getScoresForGroup(humNames);

    careerFitment = [
      { id: "pcm_stream", name: "Science Stream – Engineering & Tech Track (PCM)", score: pcmScore, color: "#2563EB", isCloseFit: false },
      { id: "pcb_stream", name: "Science Stream – Medical & Life Sciences Track (PCB)", score: pcbScore, color: "#057A55", isCloseFit: false },
      { id: "commerce_stream", name: "Commerce, Business & Management Stream", score: commScore, color: "#0284C7", isCloseFit: false },
      { id: "humanities_stream", name: "Humanities & Creative Arts Stream", score: humScore, color: "#7E3AF2", isCloseFit: false }
    ];

    const getTiebreakWeight = (id: string) => {
      if (id === "pcm_stream") return aptMean(["numerical"]) * 0.6 + aptMean(["spatial"]) * 0.4;
      if (id === "pcb_stream") return aptMean(["reasoning"]) * 0.6 + aptMean(["numerical"]) * 0.4;
      if (id === "commerce_stream") return aptMean(["numerical"]) * 0.5 + aptMean(["verbal"]) * 0.5;
      return aptMean(["verbal"]) * 0.7 + aptMean(["reasoning"]) * 0.3;
    };

    careerFitment.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const tbA = getTiebreakWeight(a.id || a.name);
      const tbB = getTiebreakWeight(b.id || b.name);
      if (tbB !== tbA) return tbB - tbA;
      return a.name.localeCompare(b.name);
    });

    for (let i = 0; i < careerFitment.length - 1; i++) {
      if (Math.abs(careerFitment[i].score - careerFitment[i + 1].score) <= 2) {
        careerFitment[i].isCloseFit = true;
        careerFitment[i + 1].isCloseFit = true;
      }
    }
  } else {
    careerFitment.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const aptA = getClusterAptitudeScore(a.name, aptitude);
      const aptB = getClusterAptitudeScore(b.name, aptitude);
      if (aptB !== aptA) return aptB - aptA;
      return a.name.localeCompare(b.name);
    });

    for (let i = 0; i < careerFitment.length - 1; i++) {
      if (Math.abs(careerFitment[i].score - careerFitment[i + 1].score) <= 2) {
        careerFitment[i].isCloseFit = true;
        careerFitment[i + 1].isCloseFit = true;
      }
    }
  }

  return {
    aptitude,
    personality,
    riasec: riasecPct as any,
    vark: varkPct as any,
    values: valuesPct,
    topRiasec,
    topVark,
    topValues,
    careerFitment,
    completionRate: {
      answered: Object.keys(answers).length,
      total: secs.reduce((a, s) => a + s.questions.length, 0),
    },
  };
}
