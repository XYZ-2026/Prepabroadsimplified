import type { Exam, ExamId } from './types';

/**
 * Exam formats checked in December 2026 against ets.org (GRE), d-mat.de (dMAT),
 * College Board's test specifications (SAT), ACT's 2026-2027 handbook (ACT), ielts.org (IELTS),
 * ets.org (TOEFL), the Goethe-Institut and testdaf.de (German) and the JLPT guidelines (Japanese).
 * Check the official page linked on each exam before changing a number.
 */
export const EXAMS: Exam[] = [
  {
    id: 'gmat',
    name: 'GMAT',
    fullName: 'Graduate Management Admission Test',
    usedFor: 'MBA and business master’s',
    intro: 'Three equal sections of reasoning, with no essay and no geometry. You choose the order, and pacing decides most scores.',
    totalTime: '2 h 15 min',
    score: '205 to 805',
    calculator: 'Data Insights only',
    moving: 'Answer to move on, then change up to 3 per section',
    pattern: [
      { name: 'Quantitative', minutes: 45, questions: 21 },
      { name: 'Verbal', minutes: 45, questions: 23 },
      { name: 'Data Insights', minutes: 45, questions: 20 },
    ],
    patternNote: 'Take the sections in any order, with one optional 10-minute break after the first or second.',
    officialUrl: 'https://www.mba.com/exams/gmat-exam',
    sections: [
      {
        id: 'quant',
        name: 'Quantitative Reasoning',
        length: '21 questions, 45 minutes',
        official: [
          { label: 'GMAT preparation on mba.com', url: 'https://www.mba.com/exam-prep' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Arithmetic', subtopics: ['Fractions and decimals', 'Percents and percent change', 'Ratio and proportion', 'Factors, multiples and primes', 'Odd, even, positive and negative', 'Remainders and units digits', 'Powers and roots'] },
          { name: 'Algebra', subtopics: ['Linear equations', 'Quadratic equations', 'Inequalities', 'Absolute value', 'Functions and sequences'] },
          { name: 'Word problems', subtopics: ['Translating words into algebra', 'Work and rate', 'Speed and distance', 'Mixtures and weighted averages', 'Profit and interest', 'Overlapping sets'] },
          { name: 'Counting and statistics', subtopics: ['Permutations and combinations', 'Probability', 'Mean, median and range', 'Standard deviation'] },
        ],
      },
      {
        id: 'verbal',
        name: 'Verbal Reasoning',
        length: '23 questions, 45 minutes',
        official: [
          { label: 'GMAT preparation on mba.com', url: 'https://www.mba.com/exam-prep' },
        ],
        topics: [
          { name: 'Critical reasoning', subtopics: ['Parts of an argument', 'Strengthen and weaken', 'Find the assumption', 'Evaluate a plan', 'Explain a discrepancy', 'Inference', 'Boldface roles'] },
          { name: 'Reading comprehension', subtopics: ['Approaching a passage', 'Main idea and purpose', 'Point of view', 'Supporting detail', 'Inference in passages', 'Role and structure', 'Science and business passages'] },
        ],
      },
      {
        id: 'data',
        name: 'Data Insights',
        length: '20 questions, 45 minutes',
        official: [
          { label: 'GMAT preparation on mba.com', url: 'https://www.mba.com/exam-prep' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Data sufficiency', subtopics: ['Value questions', 'Yes or no questions', 'Combining statements'] },
          { name: 'Reading data', subtopics: ['Table analysis', 'Graphics interpretation'] },
          { name: 'Combined sources', subtopics: ['Multi-source reasoning', 'Two-part analysis'] },
        ],
      },
    ],
  },
  {
    id: 'gre',
    name: 'GRE',
    fullName: 'Graduate Record Examinations General Test',
    usedFor: 'Master’s, PhD and many MBAs',
    intro: 'An essay, then two verbal and two quantitative sections. How you do in the first of each sets the level of the second.',
    totalTime: '1 h 58 min',
    score: '130 to 170 per measure, essay 0 to 6',
    calculator: 'Quantitative sections',
    moving: 'Skip, mark and return within a section',
    pattern: [
      { name: 'Essay', minutes: 30, questions: 1 },
      { name: 'Verbal 1', minutes: 18, questions: 12 },
      { name: 'Quant 1', minutes: 21, questions: 12 },
      { name: 'Verbal 2', minutes: 23, questions: 15 },
      { name: 'Quant 2', minutes: 26, questions: 15 },
    ],
    patternNote: 'The essay is always first. Verbal and Quantitative sections can come in any order after it.',
    officialUrl: 'https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html',
    sections: [
      {
        id: 'writing',
        name: 'Analytical Writing',
        length: '1 essay, 30 minutes',
        official: [
          { label: 'Every possible essay topic (PDF)', url: 'https://www.ets.org/pdfs/gre/issue-pool.pdf' },
          { label: 'GRE preparation on ets.org', url: 'https://www.ets.org/gre/test-takers/general-test/prepare.html' },
        ],
        topics: [
          { name: 'Analyze an issue', subtopics: ['Reading the prompt', 'Taking a position', 'Examples and counter-examples', 'Planning in five minutes', 'Building the essay'] },
        ],
      },
      {
        id: 'verbal',
        name: 'Verbal Reasoning',
        length: '27 questions, 41 minutes',
        official: [
          { label: 'GRE preparation on ets.org', url: 'https://www.ets.org/gre/test-takers/general-test/prepare.html' },
        ],
        topics: [
          { name: 'Vocabulary in context', subtopics: ['Text completion, one blank', 'Text completion, two blanks', 'Text completion, three blanks', 'Sentence equivalence', 'Building vocabulary'] },
          { name: 'Reading comprehension', subtopics: ['Short passages', 'Long passages', 'Argument passages', 'Purpose and inference', 'Select every correct answer', 'Select a sentence'] },
        ],
      },
      {
        id: 'quant',
        name: 'Quantitative Reasoning',
        length: '27 questions, 47 minutes',
        official: [
          { label: 'GRE Math Review (PDF)', url: 'https://www.ets.org/pdfs/gre/gre-math-review.pdf' },
          { label: 'GRE preparation on ets.org', url: 'https://www.ets.org/gre/test-takers/general-test/prepare.html' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Arithmetic and algebra', subtopics: ['Integers and divisibility', 'Fractions, ratios and percents', 'Exponents and roots', 'Equations', 'Inequalities and absolute value'] },
          { name: 'Word problems', subtopics: ['Word problems', 'Rates and work'] },
          { name: 'Geometry', subtopics: ['Coordinate geometry', 'Lines, angles and polygons', 'Triangles', 'Circles and quadrilaterals', 'Solids'] },
          { name: 'Data analysis', subtopics: ['Averages and spread', 'Normal distribution', 'Quartiles and box plots', 'Counting and sequences', 'Probability', 'Overlapping sets', 'Reading charts'] },
          { name: 'Question formats', subtopics: ['Quantitative comparison', 'Numeric entry', 'Select every correct answer'] },
        ],
      },
    ],
  },
  {
    id: 'dmat',
    name: 'dMAT',
    fullName: 'Digital Master Test',
    usedFor: 'Master’s in Germany',
    intro: 'A reasoning test with a second module on academic material. Graduates of Indian universities need it for APS verification from the summer semester 2027 intake.',
    totalTime: '3 h 30 min with break',
    score: '0 to 200 per module',
    calculator: 'Not allowed, and no written notes',
    moving: 'Skip and return within a subtest',
    pattern: [
      { name: 'Figures', minutes: 25, questions: 20 },
      { name: 'Equations', minutes: 25, questions: 20 },
      { name: 'Latin squares', minutes: 25, questions: 20 },
      { name: 'Break', minutes: 30, isBreak: true },
      { name: 'Second module', minutes: 90 },
    ],
    patternNote: 'The 3 h 30 min total includes instructions. Applicants going through APS India take the General Academic Module second.',
    officialUrl: 'https://www.d-mat.de/en/',
    sections: [
      {
        id: 'figures',
        name: 'Figure Sequences',
        length: '20 questions, 25 minutes',
        official: [
          { label: 'Video: how figure tasks look on screen', url: 'https://www.d-mat.de/wp-content/uploads/2026/09/260908_FS-dMAT-Introduction-2.mp4' },
          { label: 'Preparation booklet with exercises (PDF)', url: 'https://www.d-mat.de/wp-content/uploads/2026/09/260902_dMAT_General-Academic-Module_Preparatoy-Materials_EN.pdf' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the core module works'] },
          { name: 'Finding the rule', subtopics: ['One shape moving', 'Bouncing off an edge', 'Moving along the border', 'Rotation and colour', 'Steps that grow'] },
          { name: 'Solving faster', subtopics: ['Several shapes at once', 'Ruling out options'] },
        ],
      },
      {
        id: 'equations',
        name: 'Mathematical Equations',
        length: '20 questions, 25 minutes',
        official: [
          { label: 'Video: how equation tasks look on screen', url: 'https://www.d-mat.de/wp-content/uploads/2026/09/260908_ME-Introduction_dMAT.mp4' },
          { label: 'Preparation booklet with exercises (PDF)', url: 'https://www.d-mat.de/wp-content/uploads/2026/09/260902_dMAT_General-Academic-Module_Preparatoy-Materials_EN.pdf' },
        ],
        topics: [
          { name: 'Solving in your head', subtopics: ['Two letters', 'Three letters', 'Four letters'] },
          { name: 'Shortcuts', subtopics: ['Using factors', 'Using the 1 to 20 limit', 'Mental arithmetic'] },
        ],
      },
      {
        id: 'latin',
        name: 'Latin Squares',
        length: '20 questions, 25 minutes',
        official: [
          { label: 'Video: how Latin squares look on screen', url: 'https://www.d-mat.de/wp-content/uploads/2026/09/260908_LQ-Introduction_dMAT-1.mp4' },
          { label: 'Preparation booklet with exercises (PDF)', url: 'https://www.d-mat.de/wp-content/uploads/2026/09/260902_dMAT_General-Academic-Module_Preparatoy-Materials_EN.pdf' },
        ],
        topics: [
          { name: 'Working through the grid', subtopics: ['Row and column checks', 'Filling a helper cell first', 'Chains of two or more steps', 'Following one letter'] },
        ],
      },
      {
        id: 'academic',
        name: 'General Academic Module',
        length: '90 minutes',
        official: [
          { label: 'Video: how the subject module looks on screen', url: 'https://www.d-mat.de/wp-content/uploads/2026/09/260908_Subject-Module-Introduction_dMAT.mp4' },
          { label: 'Preparation booklet with exercises (PDF)', url: 'https://www.d-mat.de/wp-content/uploads/2026/09/260902_dMAT_General-Academic-Module_Preparatoy-Materials_EN.pdf' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the module works'] },
          { name: 'Academic texts', subtopics: ['Finding what a text supports', 'Judging a study design', 'Research strategies', 'Sampling'] },
          { name: 'Data and formulas', subtopics: ['Tables', 'Figures and graphs', 'Using a formula you are given'] },
          { name: 'Topics in the official sample and beyond', subtopics: ['Vectors', 'Pressure and buoyancy', 'Order quantity and costs', 'Probability'] },
        ],
      },
    ],
  },
  {
    id: 'sat',
    name: 'SAT',
    fullName: 'Digital SAT',
    usedFor: 'Undergraduate study in the US and beyond',
    intro: 'Two subjects, each split in two modules. How you do in the first module sets the level of the second.',
    totalTime: '2 h 14 min',
    score: '400 to 1600',
    calculator: 'All of Math',
    moving: 'Skip, mark and return within a module',
    pattern: [
      { name: 'Reading 1', minutes: 32, questions: 27 },
      { name: 'Reading 2', minutes: 32, questions: 27 },
      { name: 'Break', minutes: 10, isBreak: true },
      { name: 'Math 1', minutes: 35, questions: 22 },
      { name: 'Math 2', minutes: 35, questions: 22 },
    ],
    patternNote: 'The 2 h 14 min total is testing time and leaves out the break.',
    officialUrl: 'https://satsuite.collegeboard.org/sat',
    sections: [
      {
        id: 'reading',
        name: 'Reading and Writing',
        length: '54 questions, 64 minutes',
        official: [
          { label: 'Full-length practice tests in Bluebook', url: 'https://satsuite.collegeboard.org/practice/practice-tests' },
          { label: 'College Board question bank', url: 'https://satsuite.collegeboard.org/practice/student-question-bank' },
          { label: 'Official SAT course on Khan Academy', url: 'https://www.khanacademy.org/test-prep/digital-sat' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Information and ideas', subtopics: ['Central ideas', 'Details', 'Evidence from the text', 'Evidence from graphs and tables', 'Inferences'] },
          { name: 'Craft and structure', subtopics: ['Words in context', 'Text structure', 'Purpose and function', 'Cross-text connections', 'Poems and older fiction'] },
          { name: 'Expression of ideas', subtopics: ['Transitions', 'Student notes'] },
          { name: 'Standard English conventions', subtopics: ['Sentence boundaries', 'Commas, colons and dashes', 'Apostrophes and plurals', 'Subject-verb agreement', 'Pronouns', 'Verb tense and form', 'Modifiers'] },
        ],
      },
      {
        id: 'math',
        name: 'Math',
        length: '44 questions, 70 minutes',
        official: [
          { label: 'Full-length practice tests in Bluebook', url: 'https://satsuite.collegeboard.org/practice/practice-tests' },
          { label: 'College Board question bank', url: 'https://satsuite.collegeboard.org/practice/student-question-bank' },
          { label: 'Official SAT course on Khan Academy', url: 'https://www.khanacademy.org/test-prep/digital-sat' },
          { label: 'The test’s graphing calculator', url: 'https://www.desmos.com/testing/collegeboard/graphing' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works', 'Using the graphing calculator'] },
          { name: 'Algebra', subtopics: ['Linear equations', 'Linear functions', 'Linear word problems', 'Systems of equations', 'Linear inequalities'] },
          { name: 'Advanced math', subtopics: ['Equivalent expressions', 'Exponents and radicals', 'Quadratic equations', 'Parabolas', 'Polynomials and rational expressions', 'Radical, rational and absolute value equations', 'Exponential functions', 'Function notation and graphs', 'Nonlinear systems'] },
          { name: 'Problem solving and data', subtopics: ['Ratios, rates and units', 'Percentages', 'Mean, median and spread', 'Scatterplots', 'Probability and two-way tables', 'Samples and margin of error', 'Studies and claims'] },
          { name: 'Geometry and trigonometry', subtopics: ['Area and volume', 'Lines, angles and triangles', 'Right triangles and trigonometry', 'Circles'] },
        ],
      },
    ],
  },
  {
    id: 'act',
    name: 'ACT',
    fullName: 'ACT (2025 format)',
    usedFor: 'Undergraduate study in the US and beyond',
    intro: 'Three core tests: English, math and reading. Science and writing are optional and scored separately.',
    totalTime: '2 h 5 min',
    score: '1 to 36',
    calculator: 'Math only',
    moving: 'Skip and return within a section',
    pattern: [
      { name: 'English', minutes: 35, questions: 50 },
      { name: 'Math', minutes: 50, questions: 45 },
      { name: 'Break', minutes: 10, isBreak: true },
      { name: 'Reading', minutes: 40, questions: 36 },
      { name: 'Science, optional', minutes: 40, questions: 40 },
      { name: 'Writing, optional', minutes: 40, questions: 1 },
    ],
    patternNote: 'The 2 h 5 min total covers English, math and reading. ACT gives a short break after the second test; its length here is our estimate. Ask each university whether it wants science or writing.',
    officialUrl: 'https://www.act.org/content/act/en/products-and-services/the-act.html',
    sections: [
      {
        id: 'english',
        name: 'English',
        length: '50 questions, 35 minutes',
        official: [
          { label: 'Free practice tests from ACT', url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation/free-act-test-prep.html' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Grammar and punctuation', subtopics: ['Complete sentences', 'Commas', 'Semicolons, colons and dashes', 'Apostrophes', 'Subject-verb agreement', 'Pronouns', 'Verb tense', 'Modifiers and parallel form'] },
          { name: 'Building the essay', subtopics: ['Adding, keeping and deleting', 'Order and structure', 'Transitions', 'Does the essay meet its goal?'] },
          { name: 'Word choice', subtopics: ['Short and clear wording', 'Exact words and tone'] },
        ],
      },
      {
        id: 'math',
        name: 'Math',
        length: '45 questions, 50 minutes',
        official: [
          { label: 'Free practice tests from ACT', url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation/free-act-test-prep.html' },
          { label: 'Which calculators are allowed', url: 'https://www.act.org/calculator-policy.html' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Number and quantity', subtopics: ['Fractions, ratios and percentages', 'Exponents and roots', 'Complex numbers', 'Matrices', 'Vectors'] },
          { name: 'Algebra', subtopics: ['Linear equations and inequalities', 'Quadratics and polynomials', 'Exponential equations and logarithms'] },
          { name: 'Functions', subtopics: ['Functions and their graphs', 'Sequences'] },
          { name: 'Geometry and trigonometry', subtopics: ['Angles, triangles and polygons', 'Circles', 'Area and volume', 'Coordinate geometry', 'Ellipses and other conics', 'Right-triangle trigonometry', 'Trigonometry beyond right triangles'] },
          { name: 'Statistics and probability', subtopics: ['Averages and spread', 'Probability and counting'] },
          { name: 'Modelling', subtopics: ['Building and using models'] },
        ],
      },
      {
        id: 'reading',
        name: 'Reading',
        length: '36 questions, 40 minutes',
        official: [
          { label: 'Free practice tests from ACT', url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation/free-act-test-prep.html' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Key ideas and details', subtopics: ['Main ideas and themes', 'Details', 'Inferences', 'Order, cause and comparison'] },
          { name: 'Craft and structure', subtopics: ['Words in context', 'Structure and purpose'] },
          { name: 'Putting ideas together', subtopics: ['Arguments and evidence', 'Paired texts', 'Texts with graphs and tables'] },
          { name: 'Kinds of text', subtopics: ['Stories', 'Informational texts'] },
        ],
      },
      {
        id: 'science',
        name: 'Science (optional)',
        length: '40 questions, 40 minutes',
        official: [
          { label: 'Free practice tests from ACT', url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation/free-act-test-prep.html' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Reading the data', subtopics: ['Reading graphs and tables', 'Trends and estimates', 'Combining figures'] },
          { name: 'Experiments', subtopics: ['Experiments and variables', 'Predicting new results'] },
          { name: 'Arguments and models', subtopics: ['Scientists who disagree'] },
          { name: 'Background', subtopics: ['School science you need'] },
        ],
      },
      {
        id: 'writing',
        name: 'Writing (optional)',
        length: '1 essay, 40 minutes',
        official: [
          { label: 'Free practice tests from ACT', url: 'https://www.act.org/content/act/en/products-and-services/the-act/test-preparation/free-act-test-prep.html' },
        ],
        topics: [
          { name: 'The essay', subtopics: ['The task and the score', 'Working with the three views', 'Building the essay'] },
        ],
      },
    ],
  },
  {
    id: 'ielts',
    name: 'IELTS',
    fullName: 'International English Language Testing System, Academic',
    usedFor: 'University admission in English',
    intro: 'Listening, reading, writing and a face-to-face speaking test. This kit follows the Academic test. General Training has the same listening and speaking, with different reading and writing.',
    totalTime: 'About 2 h 45 min',
    score: 'Bands 1 to 9, in half bands',
    calculator: 'Not needed',
    moving: 'Free within reading and writing. Each recording plays once',
    pattern: [
      { name: 'Listening', minutes: 30, questions: 40 },
      { name: 'Reading', minutes: 60, questions: 40 },
      { name: 'Writing', minutes: 60 },
      { name: 'Speaking', minutes: 14 },
    ],
    patternNote: 'Writing has two tasks. Speaking has three parts, lasts 11 to 14 minutes and may be on another day.',
    officialUrl: 'https://ielts.org/take-a-test/test-types/ielts-academic-test',
    sections: [
      {
        id: 'listening',
        name: 'Listening',
        length: '40 questions, about 30 minutes',
        official: [{ label: 'Official sample questions', url: 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test' }],
        topics: [
          { name: 'Start here', subtopics: ['How the section works', 'Accents', 'Corrections and distractors'] },
          { name: 'Question types', subtopics: ['Form, note and table completion', 'Multiple choice', 'Matching', 'Plans, maps and diagrams', 'Following the talk in part 4'] },
        ],
      },
      {
        id: 'reading',
        name: 'Reading',
        length: '40 questions, 60 minutes',
        official: [{ label: 'Official sample questions', url: 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test' }],
        topics: [
          { name: 'Start here', subtopics: ['How the section works', 'Skimming and scanning'] },
          { name: 'Question types', subtopics: ['True, false, not given', 'Yes, no, not given', 'Matching headings', 'Matching information and features', 'Multiple choice', 'Sentence and summary completion', 'Diagrams and flow charts'] },
        ],
      },
      {
        id: 'writing',
        name: 'Writing',
        length: '2 tasks, 60 minutes',
        official: [{ label: 'Official sample questions', url: 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test' }],
        topics: [
          { name: 'Start here', subtopics: ['How writing is marked'] },
          { name: 'Task 1', subtopics: ['Overview and structure', 'Graphs, charts and tables', 'Processes', 'Maps'] },
          { name: 'Task 2', subtopics: ['Planning and structure', 'Opinion essays', 'Discussion essays', 'Advantages and disadvantages', 'Problems and solutions', 'Linking ideas'] },
        ],
      },
      {
        id: 'speaking',
        name: 'Speaking',
        length: '3 parts, 11 to 14 minutes',
        official: [{ label: 'Official sample questions', url: 'https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test' }],
        topics: [
          { name: 'Start here', subtopics: ['How speaking is marked'] },
          { name: 'The three parts', subtopics: ['Part 1', 'Part 2: the long turn', 'Part 3: discussion'] },
          { name: 'Raising your band', subtopics: ['Fluency', 'Pronunciation', 'Vocabulary and rewording', 'Grammar range'] },
        ],
      },
    ],
  },
  {
    id: 'toefl',
    name: 'TOEFL',
    fullName: 'Test of English as a Foreign Language, iBT',
    usedFor: 'University admission in English',
    intro: 'The new format, in use since January 2026. Reading and listening adapt to your level, and the writing and speaking tasks are short.',
    totalTime: 'About 1 h 30 min',
    score: '1 to 6, in half steps',
    calculator: 'Not needed',
    moving: 'Reading and listening adapt after their first part',
    pattern: [
      { name: 'Reading', minutes: 30, questions: 50 },
      { name: 'Listening', minutes: 29, questions: 47 },
      { name: 'Writing', minutes: 23, questions: 12 },
      { name: 'Speaking', minutes: 8, questions: 11 },
    ],
    patternNote: 'Times and question counts are approximate. Allow about 2 hours with check-in and instructions. A comparable 0 to 120 score is also shown during a two-year changeover.',
    officialUrl: 'https://www.ets.org/toefl/test-takers/ibt/about/content.html',
    sections: [
      {
        id: 'reading',
        name: 'Reading',
        length: 'About 50 questions, 30 minutes',
        official: [
          { label: 'Reading section on ets.org', url: 'https://www.ets.org/toefl/test-takers/ibt/about/content/reading.html' },
          { label: 'Free practice from ETS', url: 'https://www.ets.org/toefl/test-takers/ibt/prepare.html' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works', 'Timing'] },
          { name: 'Short tasks', subtopics: ['Complete the Words', 'Read in Daily Life'] },
          { name: 'Academic passages', subtopics: ['Main ideas and details', 'Organisation and purpose', 'Vocabulary and inference'] },
        ],
      },
      {
        id: 'listening',
        name: 'Listening',
        length: 'About 47 questions, 29 minutes',
        official: [{ label: 'Free practice from ETS', url: 'https://www.ets.org/toefl/test-takers/ibt/prepare.html' }],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Task types', subtopics: ['Listen and Choose a Response', 'Conversations', 'Announcements', 'Academic talks'] },
          { name: 'Skills', subtopics: ['Taking notes'] },
        ],
      },
      {
        id: 'writing',
        name: 'Writing',
        length: '12 tasks, about 23 minutes',
        official: [{ label: 'Free practice from ETS', url: 'https://www.ets.org/toefl/test-takers/ibt/prepare.html' }],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Task types', subtopics: ['Build a Sentence', 'Write an Email', 'Write for an Academic Discussion'] },
          { name: 'Checking your work', subtopics: ['Common mistakes'] },
        ],
      },
      {
        id: 'speaking',
        name: 'Speaking',
        length: '11 tasks, about 8 minutes',
        official: [
          { label: 'Speaking section on ets.org', url: 'https://www.ets.org/toefl/test-takers/ibt/about/content/speaking.html' },
          { label: 'Free practice from ETS', url: 'https://www.ets.org/toefl/test-takers/ibt/prepare.html' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the section works'] },
          { name: 'Repeating', subtopics: ['Listen and Repeat', 'Practising repetition'] },
          { name: 'Interview', subtopics: ['Take an Interview', 'Building an interview answer'] },
        ],
      },
    ],
  },
  {
    id: 'german',
    name: 'German',
    fullName: 'Goethe-Zertifikat A1 to B2 and TestDaF',
    usedFor: 'Study and life in Germany',
    intro: 'Work up from A1 to B2 with the Goethe-Institut exams, then prepare for TestDaF, the test many German universities accept. Start at the level you need.',
    totalTime: 'About 3 h at B1',
    score: '60 of 100 to pass. TestDaF: levels 3 to 5',
    calculator: 'Not needed',
    moving: 'Free in Goethe reading. No going back between TestDaF tasks',
    pattern: [
      { name: 'Reading', minutes: 65 },
      { name: 'Listening', minutes: 40 },
      { name: 'Writing', minutes: 60 },
      { name: 'Speaking', minutes: 15 },
    ],
    patternNote: 'This is the B1 exam. A1 takes about 80 minutes, B2 about 3 h 15 min and the digital TestDaF about 3 h 10 min. Many degrees taught in German ask for more than B2, so check your course.',
    officialUrl: 'https://www.goethe.de/en/spr/prf.html',
    sections: [
      {
        id: 'a1',
        name: 'A1: first steps',
        length: 'Start Deutsch 1, about 80 minutes',
        official: [
          { label: 'Goethe-Institut practice material', url: 'https://www.goethe.de/en/spr/prf/ueb.html' },
          { label: 'Free German courses from DW', url: 'https://learngerman.dw.com/en/overview' },
        ],
        topics: [
          { name: 'The exam', subtopics: ['How the exam works', 'Listening and reading', 'Writing: a form and a message', 'Speaking'] },
          { name: 'First words', subtopics: ['Alphabet and sounds', 'Greetings and introductions', 'Numbers', 'Time and dates'] },
          { name: 'Grammar', subtopics: ['Der, die, das', 'Present tense', 'Sein and haben', 'Questions and word order', 'Nicht and kein', 'Accusative case', 'Modal verbs', 'Separable verbs'] },
        ],
      },
      {
        id: 'a2',
        name: 'A2: everyday German',
        length: 'Goethe-Zertifikat A2, about 1 h 45 min',
        official: [
          { label: 'Goethe-Institut practice material', url: 'https://www.goethe.de/en/spr/prf/ueb.html' },
          { label: 'Free German courses from DW', url: 'https://learngerman.dw.com/en/overview' },
        ],
        topics: [
          { name: 'The exam', subtopics: ['How the exam works', 'Writing', 'Speaking'] },
          { name: 'Grammar', subtopics: ['Perfect tense', 'Dative case', 'Two-way prepositions', 'Weil, dass and wenn', 'Comparing things', 'Reflexive verbs', 'Adjective endings'] },
        ],
      },
      {
        id: 'b1',
        name: 'B1: independent German',
        length: 'Goethe-Zertifikat B1, 3 hours',
        official: [
          { label: 'Goethe-Institut practice material', url: 'https://www.goethe.de/en/spr/prf/ueb.html' },
          { label: 'Free German courses from DW', url: 'https://learngerman.dw.com/en/overview' },
        ],
        topics: [
          { name: 'The exam', subtopics: ['How the exam works', 'Reading and listening', 'Writing', 'Speaking'] },
          { name: 'Verbs', subtopics: ['Simple past', 'Passive', 'Konjunktiv II'] },
          { name: 'Sentences', subtopics: ['Relative clauses', 'Genitive', 'Zu, um zu and damit', 'Obwohl, trotzdem and deshalb'] },
        ],
      },
      {
        id: 'b2',
        name: 'B2: confident German',
        length: 'Goethe-Zertifikat B2, about 3 h 15 min',
        official: [{ label: 'Goethe-Institut practice material', url: 'https://www.goethe.de/en/spr/prf/ueb.html' }],
        topics: [
          { name: 'The exam', subtopics: ['How the exam works', 'Reading', 'Listening', 'Writing a forum post', 'Talk and discussion'] },
          { name: 'Grammar', subtopics: ['Verbs with prepositions', 'Reported speech', 'Participles as adjectives', 'Nominal style'] },
        ],
      },
      {
        id: 'testdaf',
        name: 'TestDaF: for university',
        length: 'Digital test, about 3 h 10 min',
        official: [
          { label: 'Prepare for the digital TestDaF', url: 'https://www.testdaf.de/de/teilnehmende/der-digitale-testdaf/vorbereitung-auf-den-digitalen-testdaf/' },
          { label: 'Sample tasks (PDF)', url: 'https://www.testdaf.de/fileadmin/testdaf/downloads/Demo_Version_digitaler_TestDaF/Beispielaufgaben_Demo-Version_digitaler_TestDaF.pdf' },
        ],
        topics: [
          { name: 'Start here', subtopics: ['How the exam works'] },
          { name: 'The four parts', subtopics: ['Reading', 'Listening', 'Writing', 'Describing a graph', 'Speaking'] },
        ],
      },
    ],
  },
  {
    id: 'japanese',
    name: 'Japanese',
    fullName: 'Japanese-Language Proficiency Test (JLPT), N5 to N2',
    usedFor: 'Study and work in Japan',
    intro: 'Start with the two alphabets at N5 and work up to N2, the level many universities and employers in Japan ask for. The JLPT is all multiple choice, with no speaking or writing.',
    totalTime: '1 h 30 min at N5',
    score: '0 to 180, with a minimum in each part',
    calculator: 'Not needed',
    moving: 'Free within each paper. Each recording plays once',
    pattern: [
      { name: 'Vocabulary', minutes: 20 },
      { name: 'Grammar and reading', minutes: 40 },
      { name: 'Listening', minutes: 30 },
    ],
    patternNote: 'This is N5. N4 takes 1 h 55 min, N3 takes 2 h 20 min and N2 takes 2 h 35 min. This kit does not cover N1 yet.',
    officialUrl: 'https://www.jlpt.jp/e/',
    sections: [
      {
        id: 'n5',
        name: 'N5: first steps',
        length: '90 minutes, 80 of 180 to pass',
        official: [
          { label: 'Free lessons from NHK', url: 'https://www.nhk.or.jp/lesson/english/' },
          { label: 'Irodori course, Japan Foundation', url: 'https://www.irodori.jpf.go.jp/en/' },
        ],
        topics: [
          { name: 'The exam', subtopics: ['How the exam works', 'Listening', 'Putting sentences in order'] },
          { name: 'Reading and words', subtopics: ['Hiragana and katakana', 'Numbers and counters', 'Time and dates', 'First kanji'] },
          { name: 'First sentences', subtopics: ['Desu, ka and no', 'Kore, sore and are', 'Particles wa and ga', 'Particles o, ni and de', 'Arimasu and imasu'] },
          { name: 'Verbs and adjectives', subtopics: ['Polite verbs', 'I and na adjectives', 'Te-form', 'Saying what you want', 'Comparing things'] },
        ],
      },
      {
        id: 'n4',
        name: 'N4: everyday Japanese',
        length: '1 h 55 min, 90 of 180 to pass',
        official: [
          { label: 'Irodori course, Japan Foundation', url: 'https://www.irodori.jpf.go.jp/en/' },
          { label: 'Minato online courses, Japan Foundation', url: 'https://minato-jf.jp/' },
        ],
        topics: [
          { name: 'The exam', subtopics: ['How the exam works', 'Kanji and vocabulary', 'Listening', 'Star questions'] },
          { name: 'Verb forms', subtopics: ['Plain forms', 'Te iru', 'Potential form', 'Volitional form', 'Passive', 'Causative', 'Transitive and intransitive verbs'] },
          { name: 'Useful patterns', subtopics: ['Must and must not', 'Conditionals', 'Giving and receiving', 'Te shimau, te oku and te miru', 'It seems and I heard'] },
        ],
      },
      {
        id: 'n3',
        name: 'N3: the bridge',
        length: '2 h 20 min, 95 of 180 to pass',
        official: [{ label: 'Minato online courses, Japan Foundation', url: 'https://minato-jf.jp/' }],
        topics: [
          { name: 'The exam', subtopics: ['How the exam works', 'Kanji and vocabulary', 'Reading', 'Listening'] },
          { name: 'Grammar', subtopics: ['You ni and tame ni', 'You ni naru and you ni suru', 'Causative-passive', 'Respectful and humble language', 'Beki, hazu and wake', 'Ni tsuite, ni taishite and ni totte', 'About to and trying to'] },
        ],
      },
      {
        id: 'n2',
        name: 'N2: study and work',
        length: '2 h 35 min, 90 of 180 to pass',
        official: [{ label: 'JLPT information from JEES (Japanese)', url: 'https://info.jees-jlpt.jp/' }],
        topics: [
          { name: 'The exam', subtopics: ['How the exam works', 'Kanji and vocabulary', 'Reading', 'Listening', 'Star questions'] },
          { name: 'Grammar', subtopics: ['Mono da and its family', 'Ue ni, ue de and ue wa', 'No choice but to', 'Wake ni wa ikanai and kanenai', 'Formal particles'] },
        ],
      },
    ],
  },
];

export const getExam = (id: string): Exam | undefined => EXAMS.find((e) => e.id === id);
export const examUrl = (id: ExamId) => `/exam-prep/${id}`;
export const mockUrl = (examId: ExamId, mockId: string) => `/exam-prep/${examId}/mock/${mockId}`;
export const sectionUrl = (examId: ExamId, sectionId: string) => `/exam-prep/${examId}/${sectionId}`;
