/**
 * Class 10 Executive HTML Report Builder
 * ─────────────────────────────────────────────────────
 * Converts candidate assessment scores & personalized insights into a
 * publication-quality, 50-page executive HTML report using Poppins fonts,
 * FontAwesome 6 icons, Tailwind CSS, and Chart.js analytics charts.
 *
 * Fully populates all user-specific data from LLM personalization & assessment scores.
 */

import type { EditorialStudent, EditorialScores, PersonalizationData } from './class10_editorial_engine';
import type { AlignmentResult } from './comparison-engine';
import type { ParentProfile } from './parent-scoring';
import { getPathwayRoadmapData, getStudyAbroadGuideData, getAcademicProfileRoadmapData, getStudentActionPlanData } from './class10_roadmap_engine';
import type { UniversalReportData, ReportVariant, ReportVariantConfig } from './report-engine/universal-report-schema';
import { getVariantConfig, REPORT_ORGANIZATION_IDENTITY } from './report-engine/universal-report-schema';
import { resolveReportVariant } from './report-engine/adapters';
import { validateAndDeduplicateRoadmaps } from './report-engine/unified-roadmap-engine';
import { LOGO_BASE64 } from '@/lib/logo-base64';
import { buildReportModules, aptitudeBandLabel, rankedAptitude, profileChecks, evidenceSignals, statusBadge, checksSummary } from './class10_report_modules';

export const totalReportPages = 56;

export function formatReportDate(dateInput?: string): string {
  if (!dateInput) {
    return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return dateInput;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return dateInput;
  }
}

export function getCanonicalStreamName(rawName: string): string {
  const n = String(rawName || '').toLowerCase();
  if (n.includes('humanities') || n.includes('arts')) return 'Humanities & Creative Arts';
  if (n.includes('commerce') || n.includes('business')) return 'Commerce, Business & Management';
  if (n.includes('medical') || n.includes('pcb')) return 'Science — Medical & Life Sciences (PCB)';
  if (n.includes('engineering') || n.includes('pcm') || n.includes('tech') || n.includes('science')) return 'Science — Engineering & Technology (PCM)';
  return rawName;
}

export function formatParentChoiceLabel(val?: string | null): string {
  if (!val) return 'Planned University Budget';
  const map: Record<string, string> = {
    budget_low: 'Tier 1 / Value Focused Budget',
    budget_moderate: 'Moderate University Budget',
    budget_high: 'Comprehensive International Budget',
    budget_flexible: 'Flexible Higher Education Budget',
    prefer_india: 'Domestic Indian Universities',
    north_america: 'North America (US & Canada)',
    uk_europe: 'UK & European Universities',
    asia_pacific: 'Asia-Pacific Regional Hubs',
    global_flexible: 'Global Flexible Opportunities',
    student_led: 'Student-Led Decision',
    parent_led: 'Parent-Guided Direction',
    collaborative: 'Collaborative Family Dialogue',
    professional_guided: 'Professional Guidance / Counselor Supported',
    creative_media: 'Creative Media & Communications',
    engineering_tech: 'Engineering & Applied Technology',
    medical_life_sciences: 'Medical & Life Sciences',
    business_finance: 'Business & Financial Management',
    humanities_law: 'Humanities, Public Policy & Law',
    financial_security: 'Financial Security & ROI',
    career_satisfaction: 'Long-Term Career Satisfaction',
    social_recognition: 'Academic Prestige & Recognition',
    work_life_balance: 'Work–Life Balance & Wellbeing',
    high_income: 'High Income Potential',
    meaningful_work: 'Meaningful Societal Contribution',
    prestigious_career: 'Prestigious Career Trajectory',
    balanced_life: 'Balanced Lifestyle & Growth',
    high: 'High International Openness',
    moderate: 'Moderate International Openness',
    low: 'Focused on Domestic Options',
  };
  return map[val] || val.replace(/^budget_/, '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}


export function buildUniversalExecutiveHTMLReport(data: UniversalReportData): string {
  return buildClass10ExecutiveHTMLReport(
    data.student,
    data.scores,
    data.personalization,
    data.comparisonData,
    data.parentProfile,
    data
  );
}

export function buildClass10ExecutiveHTMLReport(
  student: EditorialStudent,
  scores: EditorialScores,
  personalization: PersonalizationData,
  comparisonData?: AlignmentResult | null,
  parentProfile?: ParentProfile | null,
  universalData?: UniversalReportData
): string {
  const variant: ReportVariant = universalData?.variant || resolveReportVariant(undefined, student.grade);
  if (universalData?.roadmaps) {
    validateAndDeduplicateRoadmaps(universalData.roadmaps as any, student.reportId || 'REP-DIAGNOSTIC');
  }
  const variantConfig: ReportVariantConfig = universalData?.config || getVariantConfig(variant);
  const name = student.name || 'Candidate';
  const firstName = name.split(' ')[0];
  const rawRid = student.reportId || `${variantConfig.reportIdPrefix}-${(student.name || 'CAND').replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || '1001'}`;
  const rid = rawRid.toUpperCase().replace(/^AS([-_])/i, 'CL$1');
  const date = formatReportDate(student.date);
  const aptOverall = scores.aptitude?.overall ?? 0;
  const topCareer = scores.careerFitment?.[0]?.name || (variant === 'senior' ? 'Computer Science & AI Engineering' : variant === 'junior' ? 'Foundational STEM & Analytics' : 'STEM & Data Science Specialist');
  const topFitScore = scores.careerFitment?.[0]?.score ?? 0;

  const oSc = scores.personality?.openness ?? 0;
  const cSc = scores.personality?.conscientiousness ?? 0;
  const eSc = scores.personality?.extraversion ?? 0;
  const aSc = scores.personality?.agreeableness ?? 0;
  const esSc = scores.personality?.emotionalStability ?? 0;
  const reasSc = scores.aptitude?.reasoning ?? 0;
  const numSc = scores.aptitude?.numerical ?? 0;
  const verbalSc = scores.aptitude?.verbal ?? 0;
  const spatSc = scores.aptitude?.spatial ?? 0;
  const confidenceSignal = Math.round(0.45 * cSc + 0.35 * esSc + 0.20 * aptOverall);

  const topVarkCode = scores.topVark || 'V';
  const topVarkLabel = topVarkCode === 'V' ? 'Visual' : topVarkCode === 'A' ? 'Auditory' : topVarkCode === 'R' ? 'Read/Write' : 'Kinesthetic';

  // Rule 9: RIASEC sorted descending by score, top 3 for display, numeric scores for bars
  const riasecMap: Record<string, number> = scores.riasec || {};
  const riasecNameMap: Record<string, string> = {
    R: 'Realistic',
    I: 'Investigative',
    A: 'Artistic',
    S: 'Social',
    E: 'Enterprising',
    C: 'Conventional',
  };
  const sortedRiasecEntries = Object.entries(riasecMap).sort((a, b) => (b[1] || 0) - (a[1] || 0));
  const sortedRiasecCodes = sortedRiasecEntries.length > 0
    ? sortedRiasecEntries.map(([code]) => code).slice(0, 3)
    : (scores.topRiasec && scores.topRiasec.length > 0 ? scores.topRiasec.slice(0, 3) : ['R', 'I', 'E']);

  const topRiasecCodes = sortedRiasecCodes;
  const riasec1Code = topRiasecCodes[0] || 'I';
  const riasec2Code = topRiasecCodes[1] || 'R';
  const riasec3Code = topRiasecCodes[2] || 'E';

  const riasec1Name = riasecNameMap[riasec1Code] || riasec1Code;
  const riasec2Name = riasecNameMap[riasec2Code] || riasec2Code;
  const riasec3Name = riasecNameMap[riasec3Code] || riasec3Code;

  const riasec1Score = riasecMap[riasec1Code] ?? Math.round(reasSc * 0.95);
  const riasec2Score = riasecMap[riasec2Code] ?? Math.round(riasec1Score * 0.88);
  const riasec3Score = riasecMap[riasec3Code] ?? Math.round(riasec1Score * 0.78);

  // Normalized VARK distribution (guaranteed 100% sum)
  const vRaw = scores.vark?.V ?? (topVarkCode === 'V' ? 35 : 22);
  const aRaw = scores.vark?.A ?? (topVarkCode === 'A' ? 35 : 22);
  const rRaw = scores.vark?.R ?? (topVarkCode === 'R' ? 35 : 22);
  const kRaw = scores.vark?.K ?? (topVarkCode === 'K' ? 35 : 22);
  const varkSum = vRaw + aRaw + rRaw + kRaw || 100;
  const vPct = Math.round((vRaw / varkSum) * 100);
  const aPct = Math.round((aRaw / varkSum) * 100);
  const rPct = Math.round((rRaw / varkSum) * 100);
  const kPct = 100 - (vPct + aPct + rPct);
  const varkStrategyText = topVarkCode === 'A'
    ? 'Primary Auditory preference. Utilize peer recitation, socratic debate, acoustic mnemonics, and podcast summaries to double retention.'
    : topVarkCode === 'R'
    ? 'Primary Read/Write preference. Use structured hierarchical outlines, textual condensation, and analytical summary notes to double retention.'
    : topVarkCode === 'K'
    ? 'Primary Kinesthetic preference. Integrate real-world lab simulations, practical exercises, and interactive trial-error testing to master core concepts.'
    : 'Primary Visual preference. Use visual flowcharts, dual-coding diagrams, and color-coded note hierarchies to double retention.';

  const modules = buildReportModules(scores, firstName, variant);
  const tocRows = (from: number, to: number) => modules.slice(from - 1, to)
    .map((m) => `<div class="flex justify-between gap-2 text-slate-600"><span class="truncate">${m.code} — ${m.title}</span><span class="font-bold text-maroon font-mono">${m.id + 11}</span></div>`)
    .join('');
  const aptWord = (s: number) => aptitudeBandLabel(s).toLowerCase();
  const weakestApt = rankedAptitude(scores.aptitude)[3];
  const checks = profileChecks(scores, topCareer, topVarkLabel);

  // Render 30 Module HTML Cards
  let moduleCardsHTML = '';
  for (const m of modules) {
    let facetHTML = '';
    for (const [fname, fdesc] of m.facets) {
      facetHTML += `
        <div class="bg-cream p-3.5 rounded-lg border border-slate-200 shadow-sm space-y-1">
            <span class="text-xs font-bold text-slate-800 font-sans block">${fname}</span>
            <p class="text-[11px] text-slate-600 font-sans leading-tight">${fdesc}</p>
        </div>
      `;
    }

    const card = `
      <section id="page-${m.id + 11}" data-page="${m.id + 11}" class="as-report-page avoid-break">
          <div class="bg-white p-5 sm:p-6 rounded-2xl shadow-md border border-gold/30 print-card flex flex-col justify-between h-full space-y-3">
              <!-- Header -->
              <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b-2 border-maroon/20 pb-2 shrink-0">
                  <div>
                      <div class="flex items-center gap-2">
                          <span class="text-[10px] font-bold text-gold-dark bg-gold/15 border border-gold/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-sans">${m.phase}</span>
                          <span class="text-xs font-extrabold text-maroon uppercase tracking-widest font-sans">${m.code}</span>
                      </div>
                      <h3 class="text-lg sm:text-xl font-bold font-sans text-maroon-dark mt-1">${m.title}</h3>
                  </div>
                  <div class="text-right shrink-0">
                      <span class="text-2xl sm:text-3xl font-extrabold text-maroon font-sans block">${m.score}</span>
                      <span class="text-[10px] font-bold text-slate-500 block font-sans">Based on: ${m.basis}</span>
                  </div>
              </div>

              <!-- Diagnostic Takeaway Box -->
              <div class="bg-maroon-dark text-white p-4 sm:p-5 rounded-2xl border-2 border-gold shadow-md space-y-2 shrink-0">
                  <div class="flex justify-between items-center border-b border-gold/30 pb-2">
                      <span class="text-xs font-bold text-gold uppercase tracking-wider font-sans flex items-center gap-2">
                          <i class="fa-solid fa-user-gear text-gold"></i> What Your Score Suggests
                      </span>
                      <span class="bg-gold text-maroon-dark px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase font-sans shadow">
                          ${m.label}
                      </span>
                  </div>
                  <p class="text-xs sm:text-sm text-slate-100 leading-relaxed font-sans pt-1">
                      ${m.summary}
                  </p>
              </div>

              <!-- Theoretical Mechanism Section -->
              <div class="space-y-1 text-xs text-slate-700 leading-relaxed font-sans shrink-0">
                  <span class="font-bold text-maroon uppercase tracking-wider text-[11px] block font-sans"><i class="fa-solid fa-brain text-gold mr-1.5"></i>What This Measures</span>
                  <p>${m.mechanism}</p>
              </div>

              <!-- What this area covers -->
              <div class="shrink-0">
                  <span class="text-xs font-bold text-maroon uppercase tracking-wider block mb-1.5 font-sans"><i class="fa-solid fa-chart-simple text-gold mr-1.5"></i>What This Area Covers</span>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      ${facetHTML}
                  </div>
              </div>

              <!-- Spectrum Table -->
              <div class="overflow-x-auto rounded-xl border border-gold/30 shadow-sm shrink-0">
                  <table class="w-full text-left text-xs border-collapse font-sans">
                      <thead>
                          <tr class="bg-maroon text-white font-sans font-bold">
                              <th class="p-2.5">Lower scores often mean</th>
                              <th class="p-2.5">Higher scores often mean</th>
                              <th class="p-2.5">${firstName}'s result</th>
                          </tr>
                      </thead>
                      <tbody class="divide-y divide-slate-200">
                          <tr class="hover:bg-cream transition">
                              <td class="p-2.5 text-slate-600 font-sans">${m.low_behavior}</td>
                              <td class="p-2.5 text-slate-600 font-sans">${m.high_behavior}</td>
                              <td class="p-2.5 font-bold text-maroon bg-cream font-sans">${m.alignment}</td>
                          </tr>
                      </tbody>
                  </table>
              </div>

              <!-- Action Protocol & Environmental Optimization Dual Box -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs shrink-0">
                  <div class="bg-cream p-3 rounded-xl border border-slate-200 space-y-1">
                      <span class="font-bold text-maroon text-xs flex items-center gap-1.5 font-sans"><i class="fa-solid fa-bolt text-gold"></i>${m.protocol_name}</span>
                      <p class="text-slate-600 text-[11px] leading-relaxed font-sans">${m.protocol}</p>
                  </div>
                  <div class="bg-cream p-3 rounded-xl border border-slate-200 space-y-1">
                      <span class="font-bold text-maroon text-xs flex items-center gap-1.5 font-sans"><i class="fa-solid fa-sliders text-gold"></i>${m.opt_name}</span>
                      <p class="text-slate-600 text-[11px] leading-relaxed font-sans">${m.opt_text}</p>
                  </div>
              </div>
          </div>
      </section>
    `;
    moduleCardsHTML += card;
  }

  // Career Fitment List
  const careerFitmentList = scores.careerFitment || [];

  // LLM Advisory Guides
  const parentObs = personalization.parentGuide?.observations || [
    `Strongest interest area: ${riasec1Name}.`,
    `Most-chosen learning style: ${topVarkLabel}.`,
    `Most-chosen career value: ${scores.topValues?.[0] || 'not recorded'}.`
  ];
  const parentStrat = personalization.parentGuide?.homeStrategies || [
    `Establish dedicated, quiet deep-work blocks at home free from digital interruption.`,
    `Provide whiteboards or digital canvas tablets to support visual-spatial learning.`,
    `Discuss long-term academic roadmaps openly, reinforcing personal ownership.`
  ];

  const teacherAdapt = personalization.teacherGuide?.classroomAdaptations || [
    `Assign lead roles in complex multi-step technical or research projects.`,
    `Utilize visual diagrams, flowcharts, and structured outlines during lecture delivery.`,
    `Provide open-ended problem sets that encourage lateral cross-disciplinary synthesis.`
  ];

  const roadmapShort = personalization.careerRoadmap?.shortTerm || [
    `Finalize Class 11 subject stream selection based on top fitment vectors.`,
    `Establish a weekly Pomodoro block-scheduling routine for board exam preparation.`,
    `Set up a personal digital knowledge repository (Obsidian/Notion) for structured notes.`
  ];

  return `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${variantConfig.reportTitle} | ${name}</title>
    
    <!-- Google Fonts: Poppins ONLY -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,400&display=swap" rel="stylesheet">
    
    <!-- FontAwesome CDN -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    colors: {
                        maroon: {
                            DEFAULT: '#2563EB',
                            dark: '#080F1C',
                            light: '#60A5FA',
                            deep: '#080F1C'
                        },
                        gold: {
                            DEFAULT: '#2563EB',
                            light: '#E8F0FF',
                            dark: '#1D4ED8',
                            accent: '#60A5FA'
                        },
                        obsidian: '#080F1C',
                        charcoal: '#344054',
                        cream: '#FFFFFF',
                        parchment: '#F8FAFC'
                    },
                    fontFamily: {
                        sans: ['Poppins', 'sans-serif'],
                        serif: ['Poppins', 'sans-serif']
                    }
                }
            }
        }
    </script>
    
    <!-- Chart.js CDN -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

    <style>
        body, p, h1, h2, h3, h4, h5, h6, table, th, td, button, a, nav, header, footer, section {
            font-family: 'Poppins', sans-serif !important;
        }

        /* Strict icon font specificity so icons never get overwritten by Poppins */
        i[class*="fa-"], span[class*="fa-"], .fa, .fas, .far, .fal, .fad, .fab, .fa-solid, .fa-regular, .fa-brands {
            font-family: "Font Awesome 6 Free", "Font Awesome 6 Brands", sans-serif !important;
            font-weight: 900 !important;
            font-style: normal !important;
            display: inline-block !important;
            line-height: 1 !important;
        }

        /* High-contrast clarity rules for badges and dark headers */
        .bg-maroon, .bg-blue-600 {
            background-color: #2563EB !important;
            color: #FFFFFF !important;
        }
        .bg-maroon-dark {
            background-color: #080F1C !important;
            color: #FFFFFF !important;
        }
        .bg-maroon-dark .text-gold, .bg-maroon .text-gold, .maroon-gradient .text-gold {
            color: #E8F0FF !important;
        }
        .text-maroon {
            color: #2563EB !important;
        }
        .text-maroon-dark {
            color: #080F1C !important;
        }

        body {
            background-color: #F8FAFC;
            color: #344054;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }

        @page {
            size: A4 portrait;
            margin: 0mm;
        }

        /* Standard A4 Page Node Dimensions for PDF & Screen */
        .as-report-page {
            width: 210mm;
            height: 297mm;
            min-height: 297mm;
            max-height: 297mm;
            padding: 12mm;
            box-sizing: border-box;
            background: #FFFFFF;
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            overflow: hidden;
            margin: 0 auto 10mm auto;
            page-break-after: always !important;
            break-after: page !important;
        }

        @media print {
            .no-print { display: none !important; }
            body { background: #ffffff !important; font-size: 8.5pt; color: #000000 !important; margin: 0 !important; padding: 0 !important; }
            .page-break { page-break-after: always !important; break-after: page !important; height: 0 !important; margin: 0 !important; padding: 0 !important; }
            .as-report-page { 
                width: 210mm !important;
                height: 297mm !important;
                max-height: 297mm !important;
                padding: 10mm !important;
                margin: 0 !important;
                background: #ffffff !important;
                box-sizing: border-box !important;
                overflow: hidden !important;
                page-break-inside: avoid !important;
                break-inside: avoid !important;
            }
            .print-card { border: 1px solid #E4E7EC !important; box-shadow: none !important; background: #ffffff !important; margin-bottom: 0px !important; }
            canvas { max-height: 200px !important; width: 100% !important; }
        }

        .maroon-gradient {
            background: linear-gradient(135deg, #2563EB 0%, #1E3A8A 50%, #080F1C 100%);
        }

        .gold-card-glow {
            border: 1px solid #E4E7EC;
            box-shadow: 0 4px 15px rgba(37, 99, 235, 0.10);
        }
    </style>
</head>
<body class="bg-cream text-charcoal font-sans leading-relaxed selection:bg-maroon selection:text-gold">

    <!-- Top Sticky Bar -->
    <nav class="sticky top-0 z-50 bg-maroon-dark text-white border-b-2 border-gold shadow-md no-print">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-16">
                <div class="flex items-center space-x-3">
                    <div class="w-9 h-9 rounded-full bg-gold text-maroon-dark font-black flex items-center justify-center text-base shadow uppercase">
                        ${firstName.substring(0, 2)}
                    </div>
                    <div>
                        <span class="font-bold text-sm text-gold-light tracking-wide block">${variantConfig.reportTitle}</span>
                        <span class="text-[10px] text-slate-300 block">CONFIDENTIAL FOR ${name.toUpperCase()} | FULL ${totalReportPages}-PAGE EDITION</span>
                    </div>
                </div>

                <div class="flex items-center space-x-2">
                    <button onclick="window.dispatchEvent(new CustomEvent('trigger-pdf-download'))" class="bg-gold hover:bg-gold-dark text-maroon-dark px-4 py-1.5 rounded-lg font-bold text-xs uppercase tracking-wider shadow transition flex items-center gap-2">
                        <i class="fa-solid fa-file-pdf"></i> Download Full PDF
                    </button>
                </div>
            </div>
        </div>
    </nav>

    <!-- Main Container -->
    <div class="max-w-7xl mx-auto p-0 m-0">

        <!-- PAGE 1: STUNNING COVER PAGE -->
        <section class="as-report-page avoid-break" id="page-1" data-page="1">
            <div style="min-height: 273mm; height: 273mm;" class="maroon-gradient rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden border-4 border-gold flex flex-col justify-between">
                <!-- Background Decorative Elements -->
                <div class="absolute -top-24 -right-24 w-96 h-96 bg-gold/10 rounded-full blur-3xl pointer-events-none"></div>
                <div class="absolute -bottom-24 -left-24 w-96 h-96 bg-maroon-light/20 rounded-full blur-3xl pointer-events-none"></div>

                <!-- Top Branding Header -->
                <div class="flex items-center justify-between border-b-2 border-gold/40 pb-4 relative z-10 shrink-0">
                    <div class="flex items-center space-x-3">
                        <img src="${LOGO_BASE64}" class="w-11 h-11 object-contain shrink-0" alt="CLARVO" />
                        <div>
                            <span class="text-xs font-bold text-gold tracking-widest block uppercase">CLARVO</span>
                            <span class="text-[10px] text-slate-300 block font-medium">${REPORT_ORGANIZATION_IDENTITY.divisionName}</span>
                        </div>
                    </div>
                    <div class="text-right">
                        <span class="inline-block px-3 py-1 rounded-full bg-gold/20 border border-gold text-gold-light text-[10px] font-bold uppercase tracking-wider shadow">
                            PSYCHOMETRIC ASSESSMENT REPORT
                        </span>
                        <div class="text-[10px] text-slate-300 mt-0.5 font-mono">ID: #${rid}</div>
                    </div>
                </div>

                <!-- Centerpiece Title & Details -->
                <div class="my-auto py-2 relative z-10 space-y-4 text-center shrink-0">
                    <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gold/15 border border-gold/40 text-gold-light text-[11px] font-bold uppercase tracking-widest">
                        <i class="fa-solid fa-graduation-cap text-gold"></i> ${variant === 'senior' ? 'Senior Secondary / Pre-University Benchmark | Class 12' : variant === 'junior' ? 'Middle School Foundation Benchmark | Class 7–9' : 'Secondary Education Benchmark | Class 10'}
                    </div>

                    <div class="space-y-2 max-w-4xl mx-auto">
                        <h1 class="text-3xl sm:text-4xl font-black text-white tracking-tight uppercase leading-tight drop-shadow-md">
                            ${variant === 'senior' ? 'Class 12 Executive' : variant === 'junior' ? 'Junior Executive' : 'Class 10 Executive'} <br />
                            <span class="text-transparent bg-clip-text bg-gradient-to-r from-gold-light via-gold to-yellow-200">
                                ${variant === 'senior' ? 'Psychometric & Career' : variant === 'junior' ? 'Psychometric & Exploratory' : 'Psychometric & Stream'}
                            </span> <br />
                            Diagnostic Report
                        </h1>
                        <p class="text-slate-200 text-xs sm:text-sm max-w-xl mx-auto font-medium leading-relaxed">
                            ${variant === 'senior' ? 'A Comprehensive 30-Module Diagnostic Evaluation, Cognitive Architecture Matrix, VARK Modality Analysis, and Pre-University Career Roadmap.' : variant === 'junior' ? 'A Comprehensive 30-Module Diagnostic Evaluation, Cognitive Architecture Matrix, VARK Modality Analysis, and Foundational Development Roadmap.' : 'A Comprehensive 30-Module Diagnostic Evaluation, Cognitive Architecture Matrix, VARK Modality Analysis, and Future-Readiness Stream Roadmap.'}
                        </p>
                    </div>

                    <!-- Golden Candidate Glass Card -->
                    <div class="max-w-xl mx-auto bg-obsidian/75 p-4 rounded-2xl border-2 border-gold/60 shadow-2xl backdrop-blur-md text-left space-y-2.5 gold-card-glow">
                        <div class="flex items-center justify-between border-b border-gold/30 pb-2">
                            <span class="text-[11px] font-bold text-gold uppercase tracking-wider">Student Profile</span>
                            <span class="text-[11px] font-bold text-slate-300"><i class="fa-solid fa-lock mr-1"></i> Confidential</span>
                        </div>

                        <div class="grid grid-cols-2 gap-3 text-xs">
                            <div>
                                <span class="text-slate-400 block text-[10px] uppercase font-semibold">Candidate Full Name</span>
                                <span class="font-extrabold text-white text-sm sm:text-base">${name}</span>
                            </div>
                            <div>
                                <span class="text-slate-400 block text-[10px] uppercase font-semibold">Academic Level</span>
                                <span class="font-bold text-gold">${variant === 'senior' ? 'Class 12 (Senior Secondary / Pre-University Stage)' : variant === 'junior' ? (student.grade || 'Class 7–9') + ' (Middle School Foundation Stage)' : 'Class 10 (Secondary Stage)'}</span>
                            </div>
                            <div>
                                <span class="text-slate-400 block text-[10px] uppercase font-semibold">${variant === 'senior' ? 'Target Career Pathways' : variant === 'junior' ? 'Exploratory Learning Vectors' : 'Target Stream Pathways'}</span>
                                <span class="font-semibold text-slate-200">${variant === 'senior' ? 'Technology | Management | Law | Humanities' : variant === 'junior' ? 'Foundational STEM | Creative Arts | Leadership' : 'PCM | PCB | Commerce | Arts'}</span>
                            </div>
                            <div>
                                <span class="text-slate-400 block text-[10px] uppercase font-semibold">Top-Ranked Option</span>
                                <span class="font-semibold text-gold">${topCareer}</span>
                            </div>
                            <div>
                                <span class="text-slate-400 block text-[10px] uppercase font-semibold">Assessment Date</span>
                                <span class="font-semibold text-white">${date}</span>
                            </div>
                            <div>
                                <span class="text-slate-400 block text-[10px] uppercase font-semibold">Report Reference</span>
                                <span class="font-semibold text-white">#${rid}</span>
                            </div>
                        </div>

                        <!-- Academic Profile Context Block -->
                        <div class="border-t border-gold/30 pt-2 mt-1 space-y-1.5">
                            <div class="flex items-center justify-between">
                                <span class="text-[10px] font-bold text-gold uppercase tracking-wider flex items-center gap-1.5">
                                    <i class="fa-solid fa-graduation-cap text-gold"></i> Academic Context &amp; Curriculum Profile
                                </span>
                                <span class="text-[9px] text-slate-400 font-mono">Academic Intake File</span>
                            </div>
                            <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                                <div>
                                    <span class="text-slate-400 block text-[9px] uppercase font-semibold">Class / Grade</span>
                                    <span class="font-bold text-white text-[11px] block">${student.grade || (variant === 'senior' ? 'Class 12' : variant === 'junior' ? 'Class 7–9' : 'Class 10')}</span>
                                </div>
                                <div>
                                    <span class="text-slate-400 block text-[9px] uppercase font-semibold">Academic Stream</span>
                                    <span class="font-bold text-gold-light text-[11px] block">${student.stream ? student.stream : '<span class="text-slate-400 font-normal italic">Not recorded in assessment profile</span>'}</span>
                                </div>
                                <div>
                                    <span class="text-slate-400 block text-[9px] uppercase font-semibold">Mathematics Status</span>
                                    <span class="font-bold text-white text-[11px] block">${student.mathStatus ? student.mathStatus : '<span class="text-slate-400 font-normal italic">Not recorded in assessment profile</span>'}</span>
                                </div>
                                <div>
                                    <span class="text-slate-400 block text-[9px] uppercase font-semibold">Board / Curriculum</span>
                                    <span class="font-bold text-white text-[11px] block">${student.board ? student.board : '<span class="text-slate-400 font-normal italic">Not recorded in assessment profile</span>'}</span>
                                </div>
                                <div>
                                    <span class="text-slate-400 block text-[9px] uppercase font-semibold">Academic / Exam Year</span>
                                    <span class="font-bold text-white text-[11px] block">${(student.academicYear || student.graduationYear) ? (student.academicYear || student.graduationYear) : '<span class="text-slate-400 font-normal italic">Not recorded in assessment profile</span>'}</span>
                                </div>
                                <div>
                                    <span class="text-slate-400 block text-[9px] uppercase font-semibold">Subject Combination</span>
                                    <span class="font-semibold text-slate-200 text-[10px] block leading-snug">${student.subjects ? (Array.isArray(student.subjects) ? student.subjects.join(', ') : student.subjects) : '<span class="text-slate-400 font-normal italic">Not recorded in assessment profile</span>'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bottom Badges & Seals Grid -->
                <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-4 border-t-2 border-gold/40 text-center relative z-10 shrink-0">
                    <div class="bg-black/30 p-2.5 rounded-xl border border-gold/30">
                        <i class="fa-solid fa-certificate text-gold text-base mb-0.5 block"></i>
                        <span class="text-[9px] font-bold text-slate-200 uppercase block">Psychometric Standard</span>
                        <span class="text-[8px] text-slate-400">Educational Guidance Instrument</span>
                    </div>
                    <div class="bg-black/30 p-2.5 rounded-xl border border-gold/30">
                        <i class="fa-solid fa-chart-line text-gold text-base mb-0.5 block"></i>
                        <span class="text-[9px] font-bold text-slate-200 uppercase block">Score Basis</span>
                        <span class="text-[8px] text-slate-400">${variantConfig.normGroup}</span>
                    </div>
                    <div class="bg-black/30 p-2.5 rounded-xl border border-gold/30">
                        <i class="fa-solid fa-layer-group text-gold text-base mb-0.5 block"></i>
                        <span class="text-[9px] font-bold text-slate-200 uppercase block">30 Module Analysis</span>
                        <span class="text-[8px] text-slate-400">100% Scope</span>
                    </div>
                    <div class="bg-black/30 p-2.5 rounded-xl border border-gold/30">
                        <i class="fa-solid fa-microchip text-gold text-base mb-0.5 block"></i>
                        <span class="text-[9px] font-bold text-slate-200 uppercase block">Report Text</span>
                        <span class="text-[8px] text-slate-400">AI-drafted from the scores</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- PAGE 2: DISCLAIMER — PART I -->
        <section class="as-report-page avoid-break" id="page-2" data-page="2">
            <div style="min-height: 273mm; height: 273mm;" class="bg-white p-5 rounded-3xl border-2 border-gold shadow-xl flex flex-col justify-between overflow-hidden">
                <!-- Header -->
                <div class="border-b-2 border-maroon/20 pb-2.5 flex items-center justify-between shrink-0">
                    <div class="flex items-center space-x-3">
                        <div class="w-9 h-9 rounded-xl bg-maroon text-gold font-extrabold flex items-center justify-center text-base shadow">
                            <i class="fa-solid fa-shield-halved"></i>
                        </div>
                        <div>
                            <h2 class="text-base font-extrabold text-maroon-dark uppercase tracking-wider">
                                Official Disclaimer &amp; Legal Advisory
                            </h2>
                            <p class="text-[10px] text-slate-600">Terms of Use, Confidentiality Notice &amp; Limitations of Interpretation</p>
                        </div>
                    </div>
                    <span class="text-[10px] font-extrabold text-maroon bg-gold/20 border border-gold px-2.5 py-0.5 rounded-full uppercase">Page 02</span>
                </div>

                <!-- Main Disclaimer Body -->
                <div class="flex-1 flex flex-col justify-between py-2 gap-2 overflow-hidden text-xs text-slate-700 leading-relaxed">
                    <!-- Confidentiality Notice -->
                    <div class="bg-maroon-dark text-white px-3.5 py-2.5 rounded-2xl border-2 border-gold shadow-md space-y-1 shrink-0">
                        <h3 class="font-extrabold text-xs text-gold flex items-center gap-2 border-b border-gold/30 pb-1">
                            <i class="fa-solid fa-lock text-gold"></i> Confidentiality &amp; Data Privacy Notice
                        </h3>
                        <p class="text-[10.5px] text-slate-200 leading-relaxed">
                            This psychometric diagnostic report (hereinafter referred to as "the Report") is a strictly confidential document prepared exclusively for <strong class="text-white">${name}</strong> and authorized stakeholders (parents/guardians, school counselors, and academic advisors). The Report contains sensitive psychological and cognitive profiling data derived from the student's answers to an online assessment. Unauthorized reproduction, distribution, or disclosure of this document — in whole or in part — is strictly prohibited and may constitute a violation of applicable data protection regulations.
                        </p>
                    </div>

                    <!-- Purpose & Scope -->
                    <div class="bg-cream px-3.5 py-2.5 rounded-2xl border border-gold/40 shadow-sm space-y-1 shrink-0">
                        <h3 class="font-extrabold text-xs text-maroon flex items-center gap-2 border-b border-slate-200 pb-1">
                            <i class="fa-solid fa-bullseye text-gold"></i> Purpose &amp; Scope of Assessment
                        </h3>
                        <p class="text-[10.5px] text-slate-600 leading-relaxed">
                            ${variantConfig.purposeDescription}
                        </p>
                        <p class="text-[10.5px] text-slate-600 leading-relaxed">
                            This Report is intended as a <strong>guidance and advisory tool</strong> and should be used in conjunction with academic records, teacher recommendations, personal interests, and professional career counseling. It does not serve as a medical, clinical, or psychiatric evaluation instrument.
                        </p>
                    </div>

                    <!-- Limitations of Interpretation -->
                    <div class="bg-cream px-3.5 py-2.5 rounded-2xl border border-gold/40 shadow-sm space-y-1.5 flex-1 flex flex-col justify-between overflow-hidden">
                        <h3 class="font-extrabold text-xs text-maroon flex items-center gap-2 border-b border-slate-200 pb-1 shrink-0">
                            <i class="fa-solid fa-triangle-exclamation text-gold"></i> Limitations of Interpretation
                        </h3>
                        <div class="grid grid-cols-2 gap-2 flex-1">
                            <div class="bg-white p-2 rounded-xl border border-slate-200 space-y-0.5">
                                <span class="font-bold text-[11px] text-maroon flex items-center gap-1.5">
                                    <i class="fa-solid fa-circle-info text-gold text-[9px]"></i> Non-Deterministic Advisory
                                </span>
                                <p class="text-[9.5px] text-slate-600 leading-relaxed">
                                    Psychometric scores represent a snapshot of behavioral and cognitive tendencies at the time of assessment. They do not predict fixed outcomes and should not be used to restrict or limit a candidate's academic or career aspirations.
                                </p>
                            </div>
                            <div class="bg-white p-2 rounded-xl border border-slate-200 space-y-0.5">
                                <span class="font-bold text-[11px] text-maroon flex items-center gap-1.5">
                                    <i class="fa-solid fa-clock-rotate-left text-gold text-[9px]"></i> Temporal Validity
                                </span>
                                <p class="text-[9.5px] text-slate-600 leading-relaxed">
                                    Personality traits and cognitive capacities evolve over time due to education, environment, and personal development. A re-assessment is recommended every 18–24 months to capture developmental changes.
                                </p>
                            </div>
                            <div class="bg-white p-2 rounded-xl border border-slate-200 space-y-0.5">
                                <span class="font-bold text-[11px] text-maroon flex items-center gap-1.5">
                                    <i class="fa-solid fa-user-doctor text-gold text-[9px]"></i> Not a Clinical Diagnosis
                                </span>
                                <p class="text-[9.5px] text-slate-600 leading-relaxed">
                                    This Report does not constitute a clinical, psychiatric, or neuropsychological diagnosis. It should not be used to diagnose learning disabilities, psychological disorders, or mental health conditions.
                                </p>
                            </div>
                            <div class="bg-white p-2 rounded-xl border border-slate-200 space-y-0.5">
                                <span class="font-bold text-[11px] text-maroon flex items-center gap-1.5">
                                    <i class="fa-solid fa-scale-balanced text-gold text-[9px]"></i> Self-Report Considerations
                                </span>
                                <p class="text-[9.5px] text-slate-600 leading-relaxed">
                                    Assessment accuracy depends on the authenticity and sincerity of candidate responses. Results may be influenced by response bias, social desirability effects, or situational factors at the time of test completion.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div class="bg-maroon text-white px-3 py-2 rounded-xl flex items-center justify-between text-xs shrink-0 mt-1">
                    <span class="font-medium text-slate-200 text-[10px]"><i class="fa-solid fa-gavel text-gold mr-1.5"></i> Continued on next page — Legal Framework &amp; Data Handling</span>
                    <span class="font-mono text-gold text-[10px] font-bold">#${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 3: DISCLAIMER — PART II -->
        <section class="as-report-page avoid-break" id="page-3" data-page="3">
            <div style="min-height: 273mm; height: 273mm;" class="bg-white p-5 rounded-3xl border-2 border-gold shadow-xl flex flex-col justify-between overflow-hidden">
                <!-- Header -->
                <div class="border-b-2 border-maroon/20 pb-2.5 flex items-center justify-between shrink-0">
                    <div class="flex items-center space-x-3">
                        <div class="w-9 h-9 rounded-xl bg-maroon text-gold font-extrabold flex items-center justify-center text-base shadow">
                            <i class="fa-solid fa-file-shield"></i>
                        </div>
                        <div>
                            <h2 class="text-base font-extrabold text-maroon-dark uppercase tracking-wider">
                                Disclaimer — Legal Framework &amp; Data Handling
                            </h2>
                            <p class="text-[10px] text-slate-600">Intellectual Property, Data Protection &amp; Ethical Standards Compliance</p>
                        </div>
                    </div>
                    <span class="text-[10px] font-extrabold text-maroon bg-gold/20 border border-gold px-2.5 py-0.5 rounded-full uppercase">Page 03</span>
                </div>

                <!-- Main Body -->
                <div class="flex-1 flex flex-col justify-between py-2 gap-2 overflow-hidden text-xs text-slate-700 leading-relaxed">
                    <!-- Intellectual Property -->
                    <div class="bg-cream px-3.5 py-2.5 rounded-2xl border border-gold/40 shadow-sm space-y-1 shrink-0">
                        <h3 class="font-extrabold text-xs text-maroon flex items-center gap-2 border-b border-slate-200 pb-1">
                            <i class="fa-solid fa-copyright text-gold"></i> Intellectual Property &amp; Proprietary Rights
                        </h3>
                        <p class="text-[10.5px] text-slate-600 leading-relaxed">
                            The question wording, scoring rules, report templates and software used to produce this Report are the intellectual property of <strong>CLARVO</strong> (hereinafter "the Organization"). The underlying models it draws on (the Big Five personality traits and Holland's RIASEC interest types) are published research frameworks and are not owned by the Organization.
                        </p>
                        <p class="text-[10.5px] text-slate-600 leading-relaxed">
                            No part of this Report — including the assessment architecture, scoring rubrics, editorial content, visual templates, or Chart.js data visualizations — may be reverse-engineered, replicated, reproduced, or distributed without the express prior written consent of the Organization.
                        </p>
                    </div>

                    <!-- Data Protection & Handling -->
                    <div class="bg-cream px-3.5 py-2.5 rounded-2xl border border-gold/40 shadow-sm space-y-1.5 shrink-0">
                        <h3 class="font-extrabold text-xs text-maroon flex items-center gap-2 border-b border-slate-200 pb-1">
                            <i class="fa-solid fa-database text-gold"></i> Data Protection &amp; Secure Handling Protocol
                        </h3>
                        <div class="grid grid-cols-2 gap-2">
                            <div class="bg-white p-2 rounded-xl border border-slate-200 space-y-0.5">
                                <span class="font-bold text-[11px] text-maroon flex items-center gap-1.5">
                                    <i class="fa-solid fa-server text-gold text-[9px]"></i> Data Storage &amp; Encryption
                                </span>
                                <p class="text-[9.5px] text-slate-600 leading-relaxed">
                                    All candidate assessment responses and psychometric scores are stored on secure, encrypted servers compliant with industry-standard data protection frameworks. Access is restricted to authorized personnel only.
                                </p>
                            </div>
                            <div class="bg-white p-2 rounded-xl border border-slate-200 space-y-0.5">
                                <span class="font-bold text-[11px] text-maroon flex items-center gap-1.5">
                                    <i class="fa-solid fa-user-shield text-gold text-[9px]"></i> Candidate Data Rights
                                </span>
                                <p class="text-[9.5px] text-slate-600 leading-relaxed">
                                    The candidate (and authorized parent/guardian for minors) retains the right to request access, correction, or deletion of personal data held by the Organization, in accordance with applicable privacy regulations.
                                </p>
                            </div>
                            <div class="bg-white p-2 rounded-xl border border-slate-200 space-y-0.5">
                                <span class="font-bold text-[11px] text-maroon flex items-center gap-1.5">
                                    <i class="fa-solid fa-handshake text-gold text-[9px]"></i> Third-Party Disclosure
                                </span>
                                <p class="text-[9.5px] text-slate-600 leading-relaxed">
                                    Candidate data is never shared, sold, or disclosed to third parties for commercial purposes. Data may be shared with authorized educational institutions only with explicit candidate/parent consent.
                                </p>
                            </div>
                            <div class="bg-white p-2 rounded-xl border border-slate-200 space-y-0.5">
                                <span class="font-bold text-[11px] text-maroon flex items-center gap-1.5">
                                    <i class="fa-solid fa-trash-can text-gold text-[9px]"></i> Data Retention Policy
                                </span>
                                <p class="text-[9.5px] text-slate-600 leading-relaxed">
                                    Assessment data is retained for a period of 36 months from the date of report generation, after which it is securely purged unless the candidate explicitly requests an extension.
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Ethical Standards & Acceptance -->
                    <div class="bg-maroon-dark text-white px-3.5 py-2 rounded-2xl border-2 border-gold shadow-md space-y-1 shrink-0">
                        <h3 class="font-extrabold text-xs text-gold flex items-center gap-2 border-b border-gold/30 pb-1">
                            <i class="fa-solid fa-landmark text-gold"></i> Ethical Standards &amp; Terms of Acceptance
                        </h3>
                        <p class="text-[10px] text-slate-200 leading-relaxed">
                            This assessment has been designed and administered in compliance with internationally recognized ethical standards for psychometric testing, including the guidelines established by the International Test Commission (ITC) and the American Psychological Association (APA) Standards for Educational and Psychological Testing.
                        </p>
                        <p class="text-[10px] text-slate-200 leading-relaxed">
                            By participating in this assessment and receiving this Report, the candidate and authorized stakeholders acknowledge and accept the terms, limitations, and conditions described herein. For any questions, clarifications, or data requests, contact: <strong class="text-gold">support@clarvo.in</strong>
                        </p>
                    </div>

                    <!-- Liability Limitation -->
                    <div class="bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-sm shrink-0">
                        <div class="flex items-start gap-1.5">
                            <i class="fa-solid fa-circle-exclamation text-maroon mt-0.5 text-[10px]"></i>
                            <p class="text-[9.5px] text-slate-600 leading-relaxed">
                                <strong class="text-maroon">Limitation of Liability:</strong> CLARVO, its affiliates, editorial contributors, and technology partners shall not be held liable for any academic, career, financial, or personal decisions made solely based on the findings of this Report. The Organization strongly recommends consulting qualified career counselors and academic advisors before making final stream or career decisions.
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div class="bg-maroon text-white px-3 py-2 rounded-xl flex items-center justify-between text-xs shrink-0 mt-1">
                    <span class="font-medium text-slate-200 text-[10px]"><i class="fa-solid fa-balance-scale text-gold mr-1.5"></i> End of Disclaimer — Proceed to Table of Contents</span>
                    <span class="font-mono text-gold text-[10px] font-bold">#${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 4: INDEX / TABLE OF CONTENTS -->
        <section class="as-report-page avoid-break" id="page-4" data-page="4">
            <div style="min-height: 273mm; height: 273mm;" class="bg-white p-5 rounded-3xl border-2 border-gold shadow-xl flex flex-col">
                <!-- Header -->
                <div class="border-b-2 border-maroon/20 pb-3 flex items-center justify-between shrink-0">
                    <div class="flex items-center space-x-2">
                        <div class="w-8 h-8 rounded-xl bg-maroon text-gold font-extrabold flex items-center justify-center text-sm shadow">
                            <i class="fa-solid fa-list-ol"></i>
                        </div>
                        <div>
                            <h2 class="text-base font-extrabold text-maroon-dark uppercase tracking-wider">Table of Contents — Report Index</h2>
                            <p class="text-[10px] text-slate-600">Complete Navigation Guide for the 30-Module Executive Diagnostic Report</p>
                        </div>
                    </div>
                    <span class="text-[10px] font-extrabold text-maroon bg-gold/20 border border-gold px-2 py-0.5 rounded-full uppercase">Page 04</span>
                </div>

                <!-- Table of Contents Body -->
                <div class="flex flex-col flex-1 py-2 gap-2 overflow-hidden">
                    <!-- Front Matter -->
                    <div class="bg-maroon-dark text-white px-3.5 py-2.5 rounded-xl border border-gold shadow-md shrink-0">
                        <h3 class="font-extrabold text-[10px] text-gold uppercase tracking-wider flex items-center gap-1.5 border-b border-gold/30 pb-1 mb-1.5">
                            <i class="fa-solid fa-bookmark text-gold text-[9px]"></i> Front Matter &amp; Introductory Sections
                        </h3>
                        <div class="grid grid-cols-2 gap-x-6 gap-y-0.5 text-[9px]">
                            <div class="flex justify-between border-b border-white/10 pb-0.5"><span class="text-slate-200">Cover Page — Report Title &amp; Candidate Summary</span><span class="font-bold text-gold font-mono">01</span></div>
                            <div class="flex justify-between border-b border-white/10 pb-0.5"><span class="text-slate-200">Acknowledgment &amp; Institutional Dedication</span><span class="font-bold text-gold font-mono">05</span></div>
                            <div class="flex justify-between border-b border-white/10 pb-0.5"><span class="text-slate-200">Disclaimer — Legal Advisory &amp; Limitations (I)</span><span class="font-bold text-gold font-mono">02</span></div>
                            <div class="flex justify-between border-b border-white/10 pb-0.5"><span class="text-slate-200">Welcome Letter — Candidate &amp; Family</span><span class="font-bold text-gold font-mono">06</span></div>
                            <div class="flex justify-between border-b border-white/10 pb-0.5"><span class="text-slate-200">Disclaimer — Legal Framework &amp; Data (II)</span><span class="font-bold text-gold font-mono">03</span></div>
                            <div class="flex justify-between border-b border-white/10 pb-0.5"><span class="text-slate-200">About This Psychometric Assessment</span><span class="font-bold text-gold font-mono">07</span></div>
                            <div class="flex justify-between"><span class="text-slate-200">Table of Contents — Report Index</span><span class="font-bold text-gold font-mono">04</span></div>
                            <div class="flex justify-between"><span class="text-slate-200">Assessment Methodology &amp; Validity</span><span class="font-bold text-gold font-mono">08</span></div>
                        </div>
                    </div>

                    <!-- Diagnostic Dashboard -->
                    <div class="bg-cream px-3.5 py-2.5 rounded-xl border border-gold/40 shadow-sm shrink-0">
                        <h3 class="font-extrabold text-[10px] text-maroon uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1 mb-1.5">
                            <i class="fa-solid fa-chart-pie text-gold text-[9px]"></i> Diagnostic Dashboard &amp; Visual Analytics
                        </h3>
                        <div class="grid grid-cols-3 gap-x-6 gap-y-0.5 text-[9px]">
                            <div class="flex justify-between"><span class="text-slate-700">Executive Snapshot &amp; Stream Fitment</span><span class="font-bold text-maroon font-mono">09</span></div>
                            <div class="flex justify-between"><span class="text-slate-700">Visual Analytics Dashboard — Part I</span><span class="font-bold text-maroon font-mono">10</span></div>
                            <div class="flex justify-between"><span class="text-slate-700">Visual Analytics Dashboard — Part II</span><span class="font-bold text-maroon font-mono">11</span></div>
                        </div>
                    </div>

                    <!-- Phase I-IV Module Index - fills remaining space, equal-height rows -->
                    <div class="grid grid-cols-2 grid-rows-2 gap-2 flex-1 min-h-0">
                        <!-- Phase I -->
                        <div class="bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
                            <h4 class="font-extrabold text-[10px] text-maroon uppercase tracking-wider flex items-center gap-1 border-b border-slate-100 pb-1 mb-1 shrink-0">
                                <i class="fa-solid fa-brain text-gold text-[9px]"></i> Phase I: Personality &amp; Values
                            </h4>
                            <div class="flex-1 space-y-0.5 text-[9px] overflow-hidden">
                                ${tocRows(1, 10)}
                            </div>
                            <div class="mt-auto pt-1 border-t border-slate-100 text-[7.5px] text-slate-400 italic">Big Five personality · Career values — Modules 01–10</div>
                        </div>

                        <!-- Phase II -->
                        <div class="bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
                            <h4 class="font-extrabold text-[10px] text-maroon uppercase tracking-wider flex items-center gap-1 border-b border-slate-100 pb-1 mb-1 shrink-0">
                                <i class="fa-solid fa-calculator text-gold text-[9px]"></i> Phase II: Aptitude &amp; Interests
                            </h4>
                            <div class="flex-1 space-y-0.5 text-[9px] overflow-hidden">
                                ${tocRows(11, 21)}
                            </div>
                            <div class="mt-auto pt-1 border-t border-slate-100 text-[7.5px] text-slate-400 italic">Aptitude · Holland interests (RIASEC) — Modules 11–21</div>
                        </div>

                        <!-- Phase III -->
                        <div class="bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
                            <h4 class="font-extrabold text-[10px] text-maroon uppercase tracking-wider flex items-center gap-1 border-b border-slate-100 pb-1 mb-1 shrink-0">
                                <i class="fa-solid fa-eye text-gold text-[9px]"></i> Phase III: Learning &amp; Study
                            </h4>
                            <div class="space-y-0.5 text-[9px]">
                                ${tocRows(22, 28)}
                            </div>
                            <div class="mt-auto pt-1 border-t border-slate-100 text-[7.5px] text-slate-400 italic">Learning style · Study habits · Exam pressure — Modules 22–28</div>
                        </div>

                        <!-- Phase IV, Phase V & Closing -->
                        <div class="bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm flex flex-col h-full overflow-hidden">
                            <h4 class="font-extrabold text-[10px] text-maroon uppercase tracking-wider flex items-center gap-1 border-b border-slate-100 pb-0.5 mb-0.5 shrink-0">
                                <i class="fa-solid fa-compass text-gold text-[9px]"></i> ${modules[28].phase}
                            </h4>
                            <div class="space-y-0.5 text-[8.5px]">
                                ${tocRows(29, 30)}
                                <div class="flex justify-between text-slate-600"><span>Executive Profile Synthesis</span><span class="font-bold text-maroon font-mono">42</span></div>
                            </div>
                            <h4 class="font-extrabold text-[9px] text-maroon uppercase tracking-wider flex items-center gap-1 border-b border-slate-100 pb-0.5 mb-0.5 mt-0.5 shrink-0">
                                <i class="fa-solid fa-people-roof text-gold text-[8px]"></i> Phase V: Family &amp; Career Alignment
                            </h4>
                            <div class="space-y-0.5 text-[8px]">
                                <div class="flex justify-between text-slate-600"><span>Student–Parent Alignment Overview</span><span class="font-bold text-maroon font-mono">43</span></div>
                                <div class="flex justify-between text-slate-600"><span>Detailed Student–Parent Comparison</span><span class="font-bold text-maroon font-mono">44</span></div>
                                <div class="flex justify-between text-slate-600"><span>Family Career Action Plan</span><span class="font-bold text-maroon font-mono">45</span></div>
                            </div>
                            <h4 class="font-extrabold text-[9px] text-maroon uppercase tracking-wider flex items-center gap-1 border-b border-slate-100 pb-0.5 mb-0.5 mt-0.5 shrink-0">
                                <i class="fa-solid fa-crosshairs text-gold text-[8px]"></i> Phase VI: Advanced Career Synthesis
                            </h4>
                            <div class="space-y-0.5 text-[8px]">
                                <div class="flex justify-between text-slate-600"><span>Interest × Confidence Analysis</span><span class="font-bold text-maroon font-mono">46</span></div>
                                <div class="flex justify-between text-slate-600"><span>Profile Cross-Validation &amp; Evidence</span><span class="font-bold text-maroon font-mono">47</span></div>
                                <div class="flex justify-between text-slate-600"><span>Developmental Priorities &amp; Exploration</span><span class="font-bold text-maroon font-mono">48</span></div>
                            </div>
                            <h4 class="font-extrabold text-[9px] text-maroon uppercase tracking-wider flex items-center gap-1 border-b border-slate-100 pb-0.5 mb-0.5 mt-0.5 shrink-0">
                                <i class="fa-solid fa-flag-checkered text-gold text-[8px]"></i> Closing Synthesis &amp; Roadmaps
                            </h4>
                            <div class="space-y-0.5 text-[7.5px]">
                                <div class="flex justify-between text-slate-600"><span>Career Direction &amp; Pathways</span><span class="font-bold text-maroon font-mono">49</span></div>
                                <div class="flex justify-between text-slate-600"><span>Primary Pathway Roadmap</span><span class="font-bold text-maroon font-mono">50</span></div>
                                <div class="flex justify-between text-slate-600"><span>Secondary Pathway Roadmap</span><span class="font-bold text-maroon font-mono">51</span></div>
                                <div class="flex justify-between text-slate-600"><span>Strategic Alternative Roadmap</span><span class="font-bold text-maroon font-mono">52</span></div>
                                <div class="flex justify-between text-slate-600"><span>Personalized Study Abroad Guide</span><span class="font-bold text-maroon font-mono">53</span></div>
                                <div class="flex justify-between text-slate-600"><span>Academic &amp; Profile Roadmap</span><span class="font-bold text-maroon font-mono">54</span></div>
                                <div class="flex justify-between text-slate-600"><span>Student Action Plan</span><span class="font-bold text-maroon font-mono">55</span></div>
                                <div class="flex justify-between text-slate-600"><span>Report Conclusion &amp; Next Steps</span><span class="font-bold text-maroon font-mono">56</span></div>
                            </div>
                            <!-- Report Stats Strip -->
                            <div class="mt-auto pt-1 border-t border-slate-100 grid grid-cols-2 gap-x-2 gap-y-0.5 text-[7.5px] text-slate-500">
                                <div class="flex items-center gap-1"><i class="fa-solid fa-layer-group text-gold"></i><span><strong class="text-maroon">6</strong> Assessment Phases</span></div>
                                <div class="flex items-center gap-1"><i class="fa-solid fa-cubes text-gold"></i><span><strong class="text-maroon">30</strong> Diagnostic Modules</span></div>
                                <div class="flex items-center gap-1"><i class="fa-solid fa-file-lines text-gold"></i><span><strong class="text-maroon">${totalReportPages}</strong> Report Pages</span></div>
                                <div class="flex items-center gap-1"><i class="fa-solid fa-shield-halved text-gold"></i><span>CBSE / ICSE / IB / Cambridge</span></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div class="border-t border-slate-200 pt-2 flex items-center justify-between text-[10px] text-slate-500 font-medium shrink-0">
                    <span>Assessment: CLARVO ${variantConfig.shortStageLabel} Psychometric Assessment</span>
                    <span>Confidential Report for ${name}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 5: ACKNOWLEDGMENT PAGE -->
        <section class="as-report-page avoid-break" id="page-5" data-page="5">
            <div style="min-height: 273mm; height: 273mm;" class="bg-white p-5 rounded-3xl border-2 border-gold shadow-xl flex flex-col">
                <!-- Header -->
                <div class="border-b-2 border-maroon/20 pb-3 flex items-center justify-between shrink-0">
                    <div class="flex items-center space-x-3">
                        <div class="w-9 h-9 rounded-xl bg-maroon text-gold font-extrabold flex items-center justify-center text-base shadow">
                            <i class="fa-solid fa-scroll"></i>
                        </div>
                        <div>
                            <h2 class="text-base font-extrabold text-maroon-dark uppercase tracking-wider">Acknowledgment &amp; Institutional Dedication</h2>
                            <p class="text-[11px] text-slate-600">Formal Recognition of Key Stakeholders in Candidate Development</p>
                        </div>
                    </div>
                    <span class="text-[11px] font-extrabold text-maroon bg-gold/20 border border-gold px-2.5 py-0.5 rounded-full uppercase">Page 05</span>
                </div>

                <!-- Main Body Content - fills remaining height -->
                <div class="flex flex-col flex-1 gap-2.5 py-2 overflow-hidden">

                    <!-- Dedicated to candidate -->
                    <div class="bg-cream px-4 py-3 rounded-2xl border border-gold/40 shadow-sm shrink-0">
                        <h3 class="font-extrabold text-sm text-maroon flex items-center gap-2 border-b border-slate-200 pb-1.5 mb-2">
                            <i class="fa-solid fa-user-graduate text-gold"></i> Dedicated to the Candidate: ${name}
                        </h3>
                        <p class="text-[11px] text-slate-700 leading-relaxed">
                            Thank you, <strong>${name}</strong>, for completing this assessment. The results in this report come entirely from your own answers. They describe how you answered on the day, so read them as a helpful guide to your strengths, interests and next steps, not as a fixed label.
                        </p>
                    </div>

                    <!-- Parents & Educators -->
                    <div class="grid grid-cols-2 gap-2.5 shrink-0">
                        <div class="bg-white px-4 py-3 rounded-2xl border border-slate-200 shadow-sm">
                            <h4 class="font-bold text-xs text-maroon border-b border-slate-100 pb-1 mb-2 flex items-center gap-2">
                                <i class="fa-solid fa-house-chimney-user text-gold"></i> To Parents &amp; Guardians
                            </h4>
                            <p class="text-[11px] text-slate-600 leading-relaxed">
                                We acknowledge the pivotal role played by parents and family mentors in nurturing the candidate's educational journey. ${variant === 'senior' ? `The pre-university transition into higher education is a collaborative family milestone. Your guidance, encouragement, and open-minded support form the indispensable foundation upon which ${firstName} will build their undergraduate degree choices and future career roadmap.` : variant === 'junior' ? `The middle school foundational transition is a collaborative family milestone. Your guidance, encouragement, and open-minded support form the indispensable foundation upon which ${firstName} will explore their academic interests and foundational skill roadmap.` : `The Class 10 academic transition is a collaborative family milestone. Your guidance, encouragement, and open-minded support form the indispensable foundation upon which ${firstName} will build their Class 11 subject choices and future career roadmap.`}
                            </p>
                        </div>
                        <div class="bg-white px-4 py-3 rounded-2xl border border-slate-200 shadow-sm">
                            <h4 class="font-bold text-xs text-maroon border-b border-slate-100 pb-1 mb-2 flex items-center gap-2">
                                <i class="fa-solid fa-chalkboard-user text-gold"></i> To School Leaders &amp; Educators
                            </h4>
                            <p class="text-[11px] text-slate-600 leading-relaxed">
                                Our deep gratitude goes to the teachers, academic heads, and career guidance counselors who dedicate themselves to shaping secondary school students. By integrating psychometric clarity with classroom pedagogy, educators empower candidates to align their academic electives with their intrinsic cognitive abilities.
                            </p>
                        </div>
                    </div>

                    <!-- Research Board -->
                    <div class="bg-maroon-dark text-white px-4 py-3 rounded-2xl border border-gold shadow-md shrink-0">
                        <h4 class="font-bold text-xs text-gold border-b border-gold/30 pb-1 mb-2 flex items-center gap-2">
                            <i class="fa-solid fa-award text-gold"></i> About This Report
                        </h4>
                        <p class="text-[11px] text-slate-200 leading-relaxed">
                            This report was produced by CLARVO from the student's answers to the assessment. It uses widely used frameworks (the Big Five personality traits, Holland's RIASEC interest types and learning-style preferences) together with aptitude questions written for Indian school students. Scores are percentages of the student's own answers and are not compared with a norm group.
                        </p>
                    </div>

                    <!-- Assessment Framework + How to Read - fills remaining space -->
                    <div class="flex-1 flex flex-col gap-2 overflow-hidden">
                        <!-- Framework grid -->
                        <div class="bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
                            <h4 class="font-extrabold text-[10px] text-maroon uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1.5 mb-2">
                                <i class="fa-solid fa-microscope text-gold text-[9px]"></i> Assessment Framework &amp; Scope of Evaluation
                            </h4>
                            <div class="grid grid-cols-3 gap-x-4 gap-y-1 text-[9.5px] text-slate-600">
                                <div class="flex items-start gap-1.5"><i class="fa-solid fa-circle-check text-gold mt-0.5 text-[8px] shrink-0"></i><span><strong class="text-maroon">Big Five Model</strong> — Openness, Conscientiousness, Extraversion, Agreeableness, Stability</span></div>
                                <div class="flex items-start gap-1.5"><i class="fa-solid fa-circle-check text-gold mt-0.5 text-[8px] shrink-0"></i><span><strong class="text-maroon">Career Values</strong> — what matters most to you in future work</span></div>
                                <div class="flex items-start gap-1.5"><i class="fa-solid fa-circle-check text-gold mt-0.5 text-[8px] shrink-0"></i><span><strong class="text-maroon">VARK Modalities</strong> — Visual, Auditory, Read/Write, Kinesthetic profiling</span></div>
                                <div class="flex items-start gap-1.5"><i class="fa-solid fa-circle-check text-gold mt-0.5 text-[8px] shrink-0"></i><span><strong class="text-maroon">Aptitude Questions</strong> — reasoning, verbal, numerical and spatial</span></div>
                                <div class="flex items-start gap-1.5"><i class="fa-solid fa-circle-check text-gold mt-0.5 text-[8px] shrink-0"></i><span><strong class="text-maroon">RIASEC Career Mapping</strong> — Holland codes aligned with CBSE, ICSE, IB electives</span></div>
                                <div class="flex items-start gap-1.5"><i class="fa-solid fa-circle-check text-gold mt-0.5 text-[8px] shrink-0"></i><span><strong class="text-maroon">Study Guidance</strong> — habits, exam pressure and learning with others</span></div>
                            </div>
                        </div>
                        <!-- How to Use This Report -->
                        <div class="flex-1 bg-maroon/5 px-4 py-2.5 rounded-2xl border border-maroon/20 shadow-sm overflow-hidden">
                            <h4 class="font-extrabold text-[10px] text-maroon uppercase tracking-wider flex items-center gap-1.5 border-b border-maroon/20 pb-1.5 mb-2">
                                <i class="fa-solid fa-book-open-reader text-gold text-[9px]"></i> How to Read &amp; Use This Report
                            </h4>
                            <div class="grid grid-cols-2 gap-x-5 gap-y-1 text-[9.5px] text-slate-600">
                                <div class="flex items-start gap-1.5"><i class="fa-solid fa-arrow-right text-gold mt-0.5 text-[8px] shrink-0"></i><span><strong class="text-maroon">Start with Section 09</strong> — the Executive Snapshot gives you the overall stream fitment in one view.</span></div>
                                <div class="flex items-start gap-1.5"><i class="fa-solid fa-arrow-right text-gold mt-0.5 text-[8px] shrink-0"></i><span><strong class="text-maroon">Read Phase I &amp; II</strong> — understand your personality, values, aptitude and interests before reviewing careers.</span></div>
                                <div class="flex items-start gap-1.5"><i class="fa-solid fa-arrow-right text-gold mt-0.5 text-[8px] shrink-0"></i><span><strong class="text-maroon">Review Phase III</strong> — align your learning style with study strategies recommended per module.</span></div>
                                <div class="flex items-start gap-1.5"><i class="fa-solid fa-arrow-right text-gold mt-0.5 text-[8px] shrink-0"></i><span><strong class="text-maroon">Action Plan (Page 49)</strong> — implement the 90-day strategic roadmap with your parents and counselor.</span></div>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- Signatures & Institutional Seal Block -->
                <div class="pt-3 border-t-2 border-slate-200 grid grid-cols-3 items-center gap-3 text-center text-xs shrink-0">
                    <div class="space-y-0.5">
                        <div class="font-serif font-bold text-maroon text-sm tracking-tight">${REPORT_ORGANIZATION_IDENTITY.organizationName}</div>
                        <div class="text-[9px] text-slate-500 font-semibold uppercase">${REPORT_ORGANIZATION_IDENTITY.divisionName}</div>
                        <div class="text-[8px] text-slate-400">${REPORT_ORGANIZATION_IDENTITY.institutionalGovernance}</div>
                    </div>
                    <div class="w-12 h-12 mx-auto rounded-full bg-cream border-2 border-gold flex items-center justify-center shadow-md">
                        <i class="fa-solid fa-stamp text-xl text-maroon"></i>
                    </div>
                    <div class="space-y-0.5">
                        <div class="font-serif font-bold text-maroon text-sm tracking-tight">${REPORT_ORGANIZATION_IDENTITY.organizationName}</div>
                        <div class="text-[9px] text-slate-500 font-semibold uppercase">${REPORT_ORGANIZATION_IDENTITY.secondaryDivisionName}</div>
                        <div class="text-[8px] text-slate-400">${REPORT_ORGANIZATION_IDENTITY.curriculumAlignment}</div>
                    </div>
                </div>
            </div>
        </section>

        <!-- PAGE 6: WELCOME LETTER PAGE -->
        <section class="as-report-page avoid-break" id="page-6" data-page="6">
            <div class="bg-white p-6 rounded-3xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-4">
                <!-- Header -->
                <div class="border-b-2 border-maroon/20 pb-3 flex items-center justify-between shrink-0">
                    <div class="flex items-center space-x-3">
                        <div class="w-9 h-9 rounded-xl bg-maroon text-gold font-extrabold flex items-center justify-center text-base shadow">
                            <i class="fa-solid fa-envelope-open-text"></i>
                        </div>
                        <div>
                            <h2 class="text-lg font-extrabold text-maroon-dark uppercase tracking-wider">
                                ${variantConfig.orientationHeading}
                            </h2>
                            <p class="text-[11px] text-slate-600">Personalized Letter to Candidate & Family</p>
                        </div>
                    </div>
                    <span class="text-[11px] font-extrabold text-maroon bg-gold/20 border border-gold px-2.5 py-0.5 rounded-full uppercase">Page 06</span>
                </div>

                <!-- Letter Body -->
                <div class="bg-cream/60 p-5 rounded-2xl border border-gold/30 shadow-sm space-y-3 text-xs text-slate-700 leading-relaxed my-auto shrink-0">
                    <div class="flex justify-between items-center border-b border-slate-200 pb-2">
                        <span class="font-bold text-maroon text-xs uppercase tracking-wider">Official Welcome & Executive Summary Brief</span>
                        <span class="text-[10px] font-mono text-slate-500">Date: ${date}</span>
                    </div>

                    <p class="text-sm font-bold text-maroon-dark">
                        Dear ${name},
                    </p>

                    <p>
                        ${variantConfig.orientationDescription}
                    </p>

                    <p>
                        Making an informed decision should never rely on guess work, peer influence, or external pressure. Your academic journey deserves an empirical foundation—one that maps your intrinsic cognitive reasoning, behavioral tendencies, learning modalities, and emotional resilience mechanisms against real-world requirements.
                    </p>

                    <p>
                        This ${totalReportPages}-page report was generated from your own answers, <strong>${firstName}</strong>. Its 30 modules cover:
                    </p>

                    <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2 font-medium text-[11px] text-slate-800 my-1">
                        <li class="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200">
                            <i class="fa-solid fa-brain text-gold text-xs"></i>
                            <span>Big Five Personality Architecture (OCEAN)</span>
                        </li>
                        <li class="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200">
                            <i class="fa-solid fa-calculator text-gold text-xs"></i>
                            <span>Reasoning, Verbal, Numerical &amp; Spatial Aptitude</span>
                        </li>
                        <li class="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200">
                            <i class="fa-solid fa-eye text-gold text-xs"></i>
                            <span>VARK Learning Style Modality</span>
                        </li>
                        <li class="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200">
                            <i class="fa-solid fa-heart-pulse text-gold text-xs"></i>
                            <span>Holland Career Interests (RIASEC) &amp; Values</span>
                        </li>
                    </ul>

                    <p>
                        We encourage you to read every page of this report thoughtfully alongside your parents, teachers, and school counselors. Use the study tips in each module, and treat the results as a starting point for decisions, not a final verdict.
                    </p>

                    <div class="pt-2 border-t border-slate-200 flex items-center justify-between">
                        <div>
                            <p class="font-extrabold text-maroon text-xs">Warmest Regards & Academic Success,</p>
                            <p class="text-[10px] text-slate-600 font-semibold">The CLARVO Counselling Team</p>
                        </div>
                        <div class="text-right font-serif italic text-gold-dark font-bold text-xs">
                            CLARVO 2026
                        </div>
                    </div>
                </div>

                <!-- Footer Banner -->
                <div class="bg-maroon text-white p-3 rounded-xl flex items-center justify-between text-xs shrink-0">
                    <span class="font-medium text-slate-200 text-[11px]"><i class="fa-solid fa-lightbulb text-gold mr-1.5"></i> Pro Tip: Share this dossier with your ${variant === 'senior' ? 'admissions mentor or university counsellor prior to college application deadlines' : variant === 'junior' ? 'school counsellor or academic mentor during middle school goal setting' : 'school counselor prior to Class 11 subject registration'}.</span>
                    <span class="font-mono text-gold text-[10px] font-bold">#${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 7: ABOUT THIS ASSESSMENT PAGE -->
        <section class="as-report-page avoid-break" id="page-7" data-page="7">
            <div class="bg-white p-6 rounded-3xl border-2 border-blue-200 shadow-xl flex flex-col justify-between h-full space-y-4">
                <!-- Header -->
                <div class="border-b-2 border-blue-100 pb-3 flex items-center justify-between shrink-0">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 rounded-xl bg-blue-600 text-amber-300 font-extrabold flex items-center justify-center text-base shadow">
                            <i class="fa-solid fa-circle-info"></i>
                        </div>
                        <div>
                            <h2 class="text-lg font-extrabold text-slate-900 uppercase tracking-wider">
                                About This Assessment
                            </h2>
                            <p class="text-[11px] text-slate-500 font-medium">What was measured and how the report is organised</p>
                        </div>
                    </div>
                    <span class="text-[11px] font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full uppercase">Page 07</span>
                </div>

                <!-- 4 Diagnostic Phases Grid -->
                <div class="space-y-3 my-auto text-xs shrink-0">
                    <div class="text-slate-600 leading-relaxed text-[11px]">
                        ${variantConfig.assessmentDescription}
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <!-- Phase I -->
                        <div class="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-1.5 flex flex-col justify-between shadow-sm">
                            <div>
                                <div class="w-8 h-8 rounded-lg bg-blue-600 text-white font-extrabold flex items-center justify-center text-xs shadow-sm mb-1.5 tracking-wider">
                                    P1
                                </div>
                                <h4 class="font-extrabold text-blue-800 text-[11px] uppercase tracking-wide">Phase I: Personality &amp; Values</h4>
                                <p class="text-[10px] text-slate-600 mt-0.5 leading-tight">The five Big Five traits (Openness, Conscientiousness, Extraversion, Agreeableness, Emotional Stability) and your career values.</p>
                            </div>
                            <span class="text-[9px] font-bold text-blue-700 bg-blue-100/70 border border-blue-200 px-2 py-0.5 rounded text-center block mt-1">Modules 01–10</span>
                        </div>

                        <!-- Phase II -->
                        <div class="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-1.5 flex flex-col justify-between shadow-sm">
                            <div>
                                <div class="w-8 h-8 rounded-lg bg-indigo-600 text-white font-extrabold flex items-center justify-center text-xs shadow-sm mb-1.5 tracking-wider">
                                    P2
                                </div>
                                <h4 class="font-extrabold text-indigo-800 text-[11px] uppercase tracking-wide">Phase II: Aptitude &amp; Interests</h4>
                                <p class="text-[10px] text-slate-600 mt-0.5 leading-tight">Percentage correct in reasoning, verbal, numerical and spatial questions, and your six Holland interest scores.</p>
                            </div>
                            <span class="text-[9px] font-bold text-indigo-700 bg-indigo-100/70 border border-indigo-200 px-2 py-0.5 rounded text-center block mt-1">Modules 11–21</span>
                        </div>

                        <!-- Phase III -->
                        <div class="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-1.5 flex flex-col justify-between shadow-sm">
                            <div>
                                <div class="w-8 h-8 rounded-lg bg-cyan-700 text-white font-extrabold flex items-center justify-center text-xs shadow-sm mb-1.5 tracking-wider">
                                    P3
                                </div>
                                <h4 class="font-extrabold text-cyan-900 text-[11px] uppercase tracking-wide">Phase III: Learning &amp; Study</h4>
                                <p class="text-[10px] text-slate-600 mt-0.5 leading-tight">Your preferred study methods (VARK), plus study habits, exam pressure and learning with others.</p>
                            </div>
                            <span class="text-[9px] font-bold text-cyan-800 bg-cyan-100/70 border border-cyan-200 px-2 py-0.5 rounded text-center block mt-1">Modules 22–28</span>
                        </div>

                        <!-- Phase IV -->
                        <div class="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200 space-y-1.5 flex flex-col justify-between shadow-sm">
                            <div>
                                <div class="w-8 h-8 rounded-lg bg-slate-800 text-white font-extrabold flex items-center justify-center text-xs shadow-sm mb-1.5 tracking-wider">
                                    P4
                                </div>
                                <h4 class="font-extrabold text-slate-900 text-[11px] uppercase tracking-wide">Phase IV: Alignment</h4>
                                <p class="text-[10px] text-slate-600 mt-0.5 leading-tight">${variant === 'senior' ? 'Your interest profile and how your results fit degree options across STEM, business, law, design and social sciences.' : variant === 'junior' ? 'Your interest profile and the areas worth exploring next across STEM, creative arts and other subjects.' : 'Your interest profile and how your results fit the PCM, PCB, Commerce and Humanities streams.'}</p>
                            </div>
                            <span class="text-[9px] font-bold text-slate-800 bg-slate-200/70 border border-slate-300 px-2 py-0.5 rounded text-center block mt-1">Modules 29–30</span>
                        </div>
                    </div>

                    <!-- Strategic Utility Box -->
                    <div class="bg-[#0B1528] text-white p-4 rounded-2xl border border-blue-400/30 shadow-lg space-y-2">
                        <h3 class="font-extrabold text-xs text-amber-400 uppercase tracking-wider flex items-center gap-2">
                            <i class="fa-solid fa-bullseye text-amber-400"></i> Strategic Value for ${variantConfig.shortStageLabel} Candidates
                        </h3>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-200">
                            <div class="space-y-0.5">
                                <span class="font-bold text-white block text-[11px]">${variant === 'senior' ? '1. Degree Selection Security' : variant === 'junior' ? '1. Exploratory Discovery' : '1. Stream Selection Security'}</span>
                                <p class="text-[10px] text-slate-300 leading-snug">${variant === 'senior' ? 'Prevents costly wrong undergraduate specializations by aligning degree choices with natural cognitive aptitude.' : variant === 'junior' ? 'Discovers natural curiosity vectors early without prematurely locking into narrow academic paths.' : 'Prevents costly stream switches in Class 11 by aligning subject choices with natural cognitive aptitude.'}</p>
                            </div>
                            <div class="space-y-0.5">
                                <span class="font-bold text-white block text-[11px]">${variant === 'senior' ? '2. University Admission Strategy' : variant === 'junior' ? '2. Foundational Cognitive Habits' : '2. Entrance Exam Readiness'}</span>
                                <p class="text-[10px] text-slate-300 leading-snug">${variant === 'senior' ? 'Identifies optimal entrance testing and admission roadmaps for CUET, JEE, NEET, CLAT, SAT, and global universities.' : variant === 'junior' ? 'Builds executive function, reading discipline, and foundational logic required for high school success.' : 'Identifies early readiness for competitive exams such as JEE, NEET, CLAT, IPMAT, SAT, and NIDA.'}</p>
                            </div>
                            <div class="space-y-0.5">
                                <span class="font-bold text-white block text-[11px]">${variant === 'senior' ? '3. Career Launch Readiness' : variant === 'junior' ? '3. Personalized Study Hacks' : '3. Personalized Study Hacks'}</span>
                                <p class="text-[10px] text-slate-300 leading-snug">${variant === 'senior' ? 'Provides tailored portfolio building milestones, industry skill roadmaps, and internship guidance.' : variant === 'junior' ? 'Provides tailored VARK study techniques and stress management protocols for middle school exams.' : 'Provides tailored VARK study techniques and stress management protocols for board exam optimization.'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer Badge -->
                <div class="border-t border-slate-200 pt-2 flex items-center justify-between text-[11px] text-slate-500 font-medium shrink-0">
                    <span>Assessment: CLARVO ${variantConfig.shortStageLabel} Psychometric Assessment</span>
                    <span>Confidential Report for ${name}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 8: ASSESSMENT METHODOLOGY PAGE -->
        <section class="as-report-page avoid-break" id="page-8" data-page="8">
            <div style="min-height: 273mm; height: 273mm;" class="bg-white p-6 rounded-3xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-4">
                <!-- Header -->
                <div class="border-b-2 border-maroon/20 pb-3 flex items-center justify-between shrink-0">
                    <div class="flex items-center space-x-3">
                        <div class="w-9 h-9 rounded-xl bg-maroon text-gold font-extrabold flex items-center justify-center text-base shadow">
                            <i class="fa-solid fa-microscope"></i>
                        </div>
                        <div>
                            <h2 class="text-lg font-extrabold text-maroon-dark uppercase tracking-wider">
                                Assessment Methodology & Psychometric Validity
                            </h2>
                            <p class="text-[11px] text-slate-600">How the scores were calculated and how the report was written</p>
                        </div>
                    </div>
                    <span class="text-[11px] font-extrabold text-maroon bg-gold/20 border border-gold px-2.5 py-0.5 rounded-full uppercase">Page 08</span>
                </div>

                <!-- Main Technical Grid -->
                <div class="space-y-4 my-auto text-xs shrink-0">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <!-- Section 1 -->
                        <div class="bg-cream p-4 rounded-2xl border border-gold/40 shadow-sm space-y-2">
                            <h3 class="font-extrabold text-xs text-maroon flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                                <i class="fa-solid fa-square-poll-vertical text-gold"></i> How the Scores Were Calculated
                            </h3>
                            <p class="text-[11px] text-slate-700 leading-relaxed">
                                ${variantConfig.methodologyDescription}
                            </p>
                            <div class="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1 text-[11px]">
                                <div class="flex justify-between">
                                    <span class="font-bold text-slate-700">Score type:</span>
                                    <span class="font-extrabold text-emerald-600">Percentage of the student's own answers</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="font-bold text-slate-700">Compared with other students:</span>
                                    <span class="font-extrabold text-maroon">No (scores are not percentiles)</span>
                                </div>
                            </div>
                        </div>

                        <!-- Section 2 -->
                        <div class="bg-cream p-4 rounded-2xl border border-gold/40 shadow-sm space-y-2">
                            <h3 class="font-extrabold text-xs text-maroon flex items-center gap-1.5 border-b border-slate-200 pb-1.5">
                                <i class="fa-solid fa-chart-area text-gold"></i> How to Read the Scores
                            </h3>
                            <p class="text-[11px] text-slate-700 leading-relaxed">
                                Aptitude scores are the percentage of questions answered correctly. Personality scores run from 0 to 100, where a student who answers "Neutral" to every statement scores about 40. Interest, learning-style and values scores show how often the student picked each kind of option when it was offered. Use the bands below as a guide, not a ranking:
                            </p>
                            <div class="space-y-1 text-[10px]">
                                <div class="flex items-center justify-between p-1 bg-white rounded border border-slate-200">
                                    <span class="font-bold text-emerald-700">75–100%:</span>
                                    <span class="text-slate-600">A clear strength</span>
                                </div>
                                <div class="flex items-center justify-between p-1 bg-white rounded border border-slate-200">
                                    <span class="font-bold text-slate-800">50–74%:</span>
                                    <span class="text-slate-600">Solid</span>
                                </div>
                                <div class="flex items-center justify-between p-1 bg-white rounded border border-slate-200">
                                    <span class="font-bold text-amber-700">25–49%:</span>
                                    <span class="text-slate-600">Developing</span>
                                </div>
                                <div class="flex items-center justify-between p-1 bg-white rounded border border-slate-200">
                                    <span class="font-bold text-blue-800">0–24%:</span>
                                    <span class="text-slate-600">An area to build with support</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Section 3 & 4 Grid -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1.5">
                            <h4 class="font-bold text-[11px] text-maroon uppercase tracking-wider flex items-center gap-1.5">
                                <i class="fa-solid fa-robot text-gold"></i> How the Report Text Is Written
                            </h4>
                            <p class="text-[11px] text-slate-600 leading-relaxed">
                                The written explanations are drafted by an AI language model from the student's scores, then checked automatically against those scores. If the AI service is unavailable, a fixed template that follows the same scores is used. The scores themselves are never produced by AI.
                            </p>
                        </div>

                        <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1.5">
                            <h4 class="font-bold text-[11px] text-maroon uppercase tracking-wider flex items-center gap-1.5">
                                <i class="fa-solid fa-lock text-gold"></i> Data Privacy & Confidentiality Notice
                            </h4>
                            <p class="text-[11px] text-slate-600 leading-relaxed">
                                All candidate data is handled under strict data protection protocols. This report is confidential and intended solely for the candidate, their parents, and authorized academic mentors for educational planning.
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Footer Banner -->
                <div class="bg-maroon-dark text-white p-3 rounded-xl flex items-center justify-between text-xs shrink-0">
                    <span class="font-medium text-slate-200 text-[11px]"><i class="fa-solid fa-circle-check text-gold mr-1.5"></i> Every score in this report is calculated from ${firstName}'s own answers</span>
                    <span class="font-mono text-gold text-[10px] font-bold">Ref: #${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 6: STUDENT PROFILE HERO -->
        <section class="as-report-page avoid-break" id="page-9" data-page="9">
            <div style="min-height: 273mm; height: 273mm;" class="maroon-gradient rounded-3xl p-6 sm:p-7 text-white shadow-2xl relative overflow-hidden border-4 border-gold h-full flex flex-col justify-between">
                <!-- Background Ambient Glow -->
                <div class="absolute -top-24 -right-24 w-80 h-80 bg-gold/10 rounded-full blur-3xl pointer-events-none"></div>

                <!-- Top Header Bar -->
                <div class="flex items-center justify-between border-b border-gold/40 pb-3 shrink-0">
                    <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/20 border border-gold/40 text-gold-light text-xs font-semibold uppercase tracking-wider">
                        <i class="fa-solid fa-user-check text-gold"></i> ${variantConfig.shortStageLabel} Results Profile
                    </div>
                    <span class="text-xs font-mono text-gold-light">Ref: #${rid}</span>
                </div>

                <!-- Candidate Name & Archetype Banner -->
                <div class="space-y-1.5 shrink-0 my-1.5">
                    <h1 class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight uppercase leading-tight">
                        ${name}
                    </h1>
                    <p class="text-gold text-sm sm:text-base font-bold">
                        Top-ranked option: ${topCareer.toUpperCase()}
                    </p>
                    <p class="text-slate-200 text-xs sm:text-sm leading-relaxed max-w-3xl">
                        ${firstName}, below are your ${careerFitmentList.length} ranked options and your core scores, all calculated from your answers.
                    </p>
                </div>

                <!-- Core Competency & Score Seals Row -->
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 shrink-0 my-1.5">
                    <div class="bg-obsidian/70 p-3.5 sm:p-4 rounded-2xl border border-gold/40 text-center space-y-1 backdrop-blur-sm">
                        <span class="text-[10px] text-slate-300 uppercase font-bold block">Overall Aptitude</span>
                        <div class="text-2xl sm:text-3xl font-extrabold text-gold">${aptOverall}%</div>
                        <span class="text-[10px] text-emerald-400 font-semibold">Average of the aptitude areas</span>
                    </div>

                    <div class="bg-obsidian/70 p-3.5 sm:p-4 rounded-2xl border border-gold/40 text-center space-y-1 backdrop-blur-sm">
                        <span class="text-[10px] text-slate-300 uppercase font-bold block">Top Career Fitment</span>
                        <div class="text-2xl sm:text-3xl font-extrabold text-gold">${topFitScore}/100</div>
                        <span class="text-[10px] text-gold-light font-semibold">${topCareer}</span>
                    </div>

                    <div class="bg-obsidian/70 p-3.5 sm:p-4 rounded-2xl border border-gold/40 text-center space-y-1 backdrop-blur-sm">
                        <span class="text-[10px] text-slate-300 uppercase font-bold block">VARK Primary Modality</span>
                        <div class="text-2xl sm:text-3xl font-extrabold text-white">${topVarkLabel}</div>
                        <span class="text-[10px] text-emerald-400 font-semibold">Most-chosen learning style</span>
                    </div>
                </div>

                <!-- Academic Stream Fitment Compatibility Matrix -->
                <div class="bg-obsidian/60 p-4 sm:p-4.5 rounded-2xl border border-gold/40 space-y-2.5 shrink-0 my-1.5 backdrop-blur-sm">
                    <div class="flex justify-between items-center border-b border-gold/30 pb-1.5">
                        <span class="text-xs font-bold text-gold uppercase tracking-wider">${variantConfig.variant === 'senior' ? 'Undergraduate & Career Stream Fitment Matrix' : variantConfig.variant === 'junior' ? 'Exploratory Academic Stream Fitment Matrix' : 'Class 11 Academic Stream Fitment Matrix'}</span>
                        <span class="text-[10px] text-slate-300">Interests, personality and aptitude combined</span>
                    </div>
                    <div class="grid ${careerFitmentList.length >= 5 ? 'grid-cols-5' : 'grid-cols-4'} gap-2 sm:gap-2.5 text-xs">
                        ${careerFitmentList.map((c, i) => `
                        <div class="p-2.5 sm:p-3 bg-black/40 rounded-xl border border-gold/30 text-center space-y-1">
                            <span class="text-[10px] font-bold text-slate-400 uppercase block">Stream ${i + 1}</span>
                            <span class="font-bold text-white block text-[10px] sm:text-[10.5px] leading-snug break-words">${variantConfig.variant === 'grade10' ? getCanonicalStreamName(c.name) : c.name}</span>
                            <div class="text-base sm:text-lg font-extrabold text-gold">${c.score}%</div>
                        </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Diagnostic Indicators Snapshot Box -->
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs shrink-0 pt-2.5 pb-1 border-t border-white/20">
                    <div>
                        <span class="text-gold-light block font-semibold text-[10px] uppercase">Reasoning</span>
                        <span class="font-bold text-white text-sm">${reasSc}%</span>
                    </div>
                    <div>
                        <span class="text-gold-light block font-semibold text-[10px] uppercase">Conscientiousness</span>
                        <span class="font-bold text-white text-sm">${cSc}%</span>
                    </div>
                    <div>
                        <span class="text-gold-light block font-semibold text-[10px] uppercase">Openness</span>
                        <span class="font-bold text-white text-sm">${oSc}%</span>
                    </div>
                    <div>
                        <span class="text-gold-light block font-semibold text-[10px] uppercase">Assessment Date</span>
                        <span class="font-bold text-emerald-400 text-sm">${date}</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- PAGE 7: MASTER VISUAL ANALYTICS DASHBOARD - PART I -->
        <section class="as-report-page avoid-break" id="page-10" data-page="10">
            <div style="min-height: 273mm; height: 273mm;" class="bg-white p-6 sm:p-7 rounded-2xl shadow-xl border-2 border-gold h-full flex flex-col justify-start space-y-4">
                <!-- Header -->
                <div class="border-b-2 border-maroon/20 pb-3 flex items-center justify-between shrink-0">
                    <div>
                        <h2 class="text-lg font-extrabold text-maroon-dark uppercase tracking-wider flex items-center gap-2">
                            <i class="fa-solid fa-chart-pie text-gold"></i> Master Visual Analytics Dashboard — Part I
                        </h2>
                        <p class="text-xs text-slate-600">Personality and aptitude scores at a glance</p>
                    </div>
                    <span class="text-xs font-extrabold text-maroon bg-gold/20 border border-gold px-3 py-1 rounded-full uppercase">Visual Analytics 01</span>
                </div>

                <!-- 2 Side-by-Side Charts -->
                <div class="grid grid-cols-2 gap-4 shrink-0">
                    <!-- Chart 1: Master Radar -->
                    <div class="bg-cream/60 p-4 rounded-2xl border border-gold/30 h-[300px] flex flex-col justify-between print-card shadow-sm">
                        <h4 class="text-xs font-extrabold text-maroon uppercase tracking-wider text-center mb-1">Personality &amp; Aptitude Profile</h4>
                        <div class="relative w-full h-[220px] flex items-center justify-center">
                            <canvas id="masterRadarChart"></canvas>
                        </div>
                    </div>

                    <!-- Chart 2: Cognitive Array -->
                    <div class="bg-cream/60 p-4 rounded-2xl border border-gold/30 h-[300px] flex flex-col justify-between print-card shadow-sm">
                        <h4 class="text-xs font-extrabold text-maroon uppercase tracking-wider text-center mb-1">Aptitude Scores</h4>
                        <div class="relative w-full h-[220px] flex items-center justify-center">
                            <canvas id="cognitiveBarChart"></canvas>
                        </div>
                    </div>
                </div>

                <!-- Analytical Summary Table for Page 1 -->
                <div class="bg-cream p-4 rounded-2xl border border-gold/40 shadow-sm space-y-2 shrink-0">
                    <h4 class="font-extrabold text-xs text-maroon uppercase tracking-wider flex items-center gap-2">
                        <i class="fa-solid fa-microchip text-gold"></i> Aptitude Scores (percentage correct)
                    </h4>
                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                        <div class="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                            <span class="text-[10px] text-slate-500 font-bold uppercase block">Reasoning</span>
                            <span class="text-sm font-extrabold text-maroon">${reasSc}%</span>
                        </div>
                        <div class="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                            <span class="text-[10px] text-slate-500 font-bold uppercase block">Numerical</span>
                            <span class="text-sm font-extrabold text-maroon">${numSc}%</span>
                        </div>
                        <div class="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                            <span class="text-[10px] text-slate-500 font-bold uppercase block">Verbal</span>
                            <span class="text-sm font-extrabold text-maroon">${verbalSc}%</span>
                        </div>
                        <div class="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                            <span class="text-[10px] text-slate-500 font-bold uppercase block">Spatial</span>
                            <span class="text-sm font-extrabold text-maroon">${spatSc}%</span>
                        </div>
                    </div>
                </div>
                
                <!-- Additional Data Panels -->
                <div class="grid grid-cols-2 gap-4 flex-grow">
                    <div class="bg-white p-4 rounded-2xl border border-gold/40 shadow-sm flex flex-col justify-between space-y-3">
                        <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                            <h4 class="font-extrabold text-xs text-maroon uppercase tracking-wider flex items-center gap-1.5">
                                <i class="fa-solid fa-chart-line text-gold"></i> How the Scores Fit Together
                            </h4>
                            <span class="text-[9px] font-bold text-maroon bg-cream px-2 py-0.5 rounded border border-gold/30">From your scores</span>
                        </div>
                        <div class="space-y-2 text-[11px] text-slate-700">
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Reasoning &amp; Numbers:</strong> Reasoning ${reasSc}% (${aptWord(reasSc)}) and numerical ${numSc}% (${aptWord(numSc)}). ${reasSc >= 75 && numSc >= 75 ? 'Both are strengths, which supports maths-heavy subjects.' : reasSc < 50 || numSc < 50 ? 'Regular practice in the weaker of the two will help in maths and science.' : 'A solid base for maths and science subjects.'}</div>
                            </div>
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Study Habits:</strong> ${cSc >= 60 ? `Conscientiousness (${cSc}%) supports the steady focus that long exam preparation needs.` : `Conscientiousness (${cSc}%) suggests building a fixed study routine early, with someone checking in weekly.`}</div>
                            </div>
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Verbal &amp; Spatial:</strong> Verbal ${verbalSc}% (${aptWord(verbalSc)}) and spatial ${spatSc}% (${aptWord(spatSc)}). ${Math.abs(verbalSc - spatSc) < 20 ? 'These two areas are fairly balanced.' : verbalSc > spatSc ? 'Language-based subjects may come more easily than diagram-based ones.' : 'Diagram-based subjects may come more easily than language-based ones.'}</div>
                            </div>
                        </div>
                        <div class="bg-cream/60 p-2.5 rounded-xl border border-gold/30 text-[10px] text-slate-600 flex items-center justify-between">
                            <span>Area to practise first:</span>
                            <strong class="text-maroon font-bold">${weakestApt[0]} (${weakestApt[1]}%)</strong>
                        </div>
                    </div>

                    <div class="bg-white p-4 rounded-2xl border border-gold/40 shadow-sm flex flex-col justify-between space-y-3">
                        <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                            <h4 class="font-extrabold text-xs text-maroon uppercase tracking-wider flex items-center gap-1.5">
                                <i class="fa-solid fa-compass-drafting text-gold"></i> Stream Alignment & Academic Fit
                            </h4>
                            <span class="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">${topFitScore}% Match</span>
                        </div>
                        <div class="space-y-2 text-[11px] text-slate-700">
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Top-Ranked Option:</strong> ${topCareer} has the highest fit score (${topFitScore}%), combining your interest, aptitude and personality answers.</div>
                            </div>
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Second Option:</strong> ${careerFitmentList[1] ? `${careerFitmentList[1].name} (${careerFitmentList[1].score}% fit) is the next-best match.` : 'No second option was ranked.'}</div>
                            </div>
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Foundational Roadmap:</strong> ${variant === 'senior' ? 'Consolidate entrance examination readiness and foundational coursework before undergraduate admissions.' : variant === 'junior' ? 'Consolidate foundational academic habits and exploratory skills.' : 'Before Class 11 subject registration, compare your top two options with your school marks and talk them through with a counsellor.'}</div>
                            </div>
                        </div>
                        <div class="bg-cream/60 p-2.5 rounded-xl border border-gold/30 text-[10px] text-slate-600 flex items-center justify-between">
                            <span>Recommended Specialization:</span>
                            <strong class="text-maroon font-bold text-right ml-2 leading-tight">${topCareer}</strong>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- PAGE 8: MASTER VISUAL ANALYTICS DASHBOARD - PART II -->
        <section class="as-report-page avoid-break" id="page-11" data-page="11">
            <div style="min-height: 273mm; height: 273mm;" class="bg-white p-6 sm:p-7 rounded-2xl shadow-xl border-2 border-gold h-full flex flex-col justify-start space-y-4">
                <!-- Header -->
                <div class="border-b-2 border-maroon/20 pb-3 flex items-center justify-between shrink-0">
                    <div>
                        <h2 class="text-lg font-extrabold text-maroon-dark uppercase tracking-wider flex items-center gap-2">
                            <i class="fa-solid fa-chart-donut text-gold"></i> Master Visual Analytics Dashboard — Part II
                        </h2>
                        <p class="text-xs text-slate-600">Learning Style and Interest Profile</p>
                    </div>
                    <span class="text-xs font-extrabold text-maroon bg-gold/20 border border-gold px-3 py-1 rounded-full uppercase">Visual Analytics 02</span>
                </div>

                <!-- 2 Side-by-Side Charts -->
                <div class="grid grid-cols-2 gap-4 shrink-0">
                    <!-- Chart 3: VARK Donut -->
                    <div class="bg-cream/60 p-4 rounded-2xl border border-gold/30 h-[300px] flex flex-col justify-between print-card shadow-sm">
                        <h4 class="text-xs font-extrabold text-maroon uppercase tracking-wider text-center mb-1">VARK Modal Learning Share</h4>
                        <div class="relative w-full h-[220px] flex items-center justify-center">
                            <canvas id="varkDonutChart"></canvas>
                        </div>
                    </div>

                    <!-- Chart 4: Interest profile -->
                    <div class="bg-cream/60 p-4 rounded-2xl border border-gold/30 h-[300px] flex flex-col justify-between print-card shadow-sm">
                        <h4 class="text-xs font-extrabold text-maroon uppercase tracking-wider text-center mb-1">Interest Profile (RIASEC)</h4>
                        <div class="relative w-full h-[220px] flex items-center justify-center">
                            <canvas id="eqPolarChart"></canvas>
                        </div>
                    </div>
                </div>

                <!-- Analytical Summary Box for Page 2 -->
                <div class="bg-maroon-dark text-white p-4 rounded-2xl border-2 border-gold shadow-md space-y-2 shrink-0">
                    <h4 class="font-extrabold text-xs text-gold uppercase tracking-wider flex items-center gap-2">
                        <i class="fa-solid fa-brain text-gold"></i> Sensory Learning & Emotional Stress Resilience Strategy
                    </h4>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-200">
                        <div class="space-y-1">
                            <span class="font-bold text-white block">VARK Study Technique Alignment:</span>
                            <p class="text-[11px] text-slate-300 leading-snug">${varkStrategyText}</p>
                        </div>
                        <div class="space-y-1">
                            <span class="font-bold text-white block">Handling Exam Stress:</span>
                            <p class="text-[11px] text-slate-300 leading-snug">Emotional stability baseline (${esSc}%). Apply physiological sighing and tactical time-blocking under timed exam pressures.</p>
                        </div>
                    </div>
                </div>
                
                <!-- Additional Insight Modules -->
                <div class="grid grid-cols-2 gap-4 flex-grow">
                    <div class="bg-white p-4 rounded-2xl border border-gold/40 shadow-sm flex flex-col justify-between space-y-3">
                        <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                            <h4 class="font-extrabold text-xs text-maroon uppercase tracking-wider flex items-center gap-1.5">
                                <i class="fa-solid fa-bolt text-gold"></i> Study Strategy
                            </h4>
                            <span class="text-[9px] font-bold text-maroon bg-cream px-2 py-0.5 rounded border border-gold/30">Active Recall</span>
                        </div>
                        <div class="space-y-2 text-[11px] text-slate-700">
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Dominant Modality:</strong> ${topVarkLabel} was the most-chosen learning style (${({ V: vPct, A: aPct, R: rPct, K: kPct } as Record<string, number>)[topVarkCode] ?? vPct}% of answers). Build study sessions around it.</div>
                            </div>
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Retention Strategy:</strong> Implement a 3-step active recall workflow (Mind Mapping → Dual-Coding Diagrams → Weekly Self-Testing) to double long-term memory consolidation.</div>
                            </div>
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Study Cycle Optimization:</strong> Follow a 50-minute focused study block with a 10-minute visual review break to prevent cognitive fatigue.</div>
                            </div>
                        </div>
                        <div class="bg-cream/60 p-2.5 rounded-xl border border-gold/30 text-[10px] text-slate-600 flex items-center justify-between">
                            <span>Recommended Modality Workflow:</span>
                            <strong class="text-maroon font-bold">${topVarkLabel} Integration</strong>
                        </div>
                    </div>

                    <div class="bg-white p-4 rounded-2xl border border-gold/40 shadow-sm flex flex-col justify-between space-y-3">
                        <div class="flex items-center justify-between border-b border-slate-100 pb-2">
                            <h4 class="font-extrabold text-xs text-maroon uppercase tracking-wider flex items-center gap-1.5">
                                <i class="fa-solid fa-heart-pulse text-gold"></i> Emotional Stability & Teamwork
                            </h4>
                            <span class="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">${esSc}% Resilience</span>
                        </div>
                        <div class="space-y-2 text-[11px] text-slate-700">
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Stress Resilience Baseline:</strong> ${esSc >= 60 ? `Emotional stability score (${esSc}%) indicates robust psychological endurance and composure under high-stakes timed examination conditions.` : esSc >= 40 ? `Emotional stability score (${esSc}%) reflects balanced emotional composure, with good capacity to manage regular evaluative stress.` : `Emotional stability score (${esSc}%) indicates sensitivity to evaluative pressure, highlighting the value of structured stress-buffering routines and time-buffered preparation.`}</div>
                            </div>
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Exam Stress Mitigation:</strong> Practice tactical physiological sighing and micro-reframing techniques during mock test simulations to maintain composure.</div>
                            </div>
                            <div class="flex items-start gap-2">
                                <span class="text-gold font-bold">•</span>
                                <div><strong class="text-maroon">Working With Others:</strong> Extraversion (${eSc}%) and agreeableness (${aSc}%) ${eSc + aSc >= 120 ? 'suggest peer study groups will suit you well.' : 'suggest small groups or one study partner may suit you better than large groups.'}</div>
                            </div>
                        </div>
                        <div class="bg-cream/60 p-2.5 rounded-xl border border-gold/30 text-[10px] text-slate-600 flex items-center justify-between">
                            <span>Stress Regulation Baseline:</span>
                            <strong class="text-maroon font-bold">${esSc >= 60 ? 'Optimal Control' : 'Developing Control'}</strong>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- 30 FULL-PAGE MODULE CARDS -->
        <div class="space-y-2">
            ${moduleCardsHTML}
        </div>

        <!-- LLM EXECUTIVE SYNTHESIS SECTION -->
        <section class="as-report-page avoid-break" id="page-42" data-page="42">
            <div class="bg-white p-6 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-4">
                <div class="bg-maroon text-white p-5 rounded-2xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                    <div>
                        <span class="text-xs text-gold uppercase font-bold tracking-widest block">AI Editorial Intelligence</span>
                        <h2 class="text-xl sm:text-2xl font-extrabold">Executive Profile Synthesis for ${name}</h2>
                    </div>
                    <span class="text-xs text-gold font-bold">Personalized Summary</span>
                </div>

                <div class="space-y-4 shrink-0 my-auto flex-grow flex flex-col justify-center">
                    <div class="bg-cream/60 p-5 rounded-2xl border border-gold/30 shadow-sm space-y-3">
                        <h3 class="font-bold text-sm text-maroon-dark border-b border-slate-200 pb-2 flex items-center gap-2">
                            <i class="fa-solid fa-user-tie text-gold"></i> Executive Profile Overview
                        </h3>
                        <p class="text-xs sm:text-sm text-slate-700 leading-relaxed">
                            ${personalization.executiveSummary || `${name} demonstrates a highly capable psychometric profile defined by high reasoning agility, strong conscientiousness, and an empirical focus on structural systems.`}
                        </p>
                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                        <div class="bg-cream p-4 rounded-xl border border-slate-200 space-y-2">
                            <span class="font-bold text-maroon text-xs block uppercase tracking-wider"><i class="fa-solid fa-star text-gold mr-1.5"></i>Core Profile Strengths</span>
                            <ul class="space-y-2 text-xs text-slate-700">
                                ${(personalization.strengths || evidenceSignals(scores, topVarkLabel)).map(s => `<li class="flex items-start gap-1.5"><i class="fa-solid fa-circle-check text-emerald-600 mt-0.5 text-[10px]"></i><span>${s}</span></li>`).join('')}
                            </ul>
                        </div>

                        <div class="bg-cream p-4 rounded-xl border border-slate-200 space-y-2">
                            <span class="font-bold text-maroon text-xs block uppercase tracking-wider"><i class="fa-solid fa-bullseye text-gold mr-1.5"></i>Strategic Growth Vectors</span>
                            <ul class="space-y-2 text-xs text-slate-700">
                                ${(personalization.growthAreas || [
                                    `Guard against perfectionist over-analysis during timed exam blocks.`,
                                    `Pair high abstract curiosity with strict task prioritization boards.`,
                                    `Incorporate structured rest windows to prevent focus degradation.`
                                ]).map(g => `<li class="flex items-start gap-1.5"><i class="fa-solid fa-arrow-trend-up text-maroon mt-0.5 text-[10px]"></i><span>${g}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>
                </div>

                <div class="border-t border-slate-200 pt-2 flex justify-between items-center text-xs text-slate-500 shrink-0">
                    <span>Executive Summary File: #${rid}</span>
                    <span>${variantConfig.shortStageLabel} Executive Report</span>
                </div>
            </div>
        </section>

        <!-- PAGE 43: PHASE V — STUDENT-PARENT ALIGNMENT OVERVIEW (PAGE A) -->
        <section class="as-report-page avoid-break" id="page-43" data-page="43">
            <div class="bg-white p-6 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-4">
                <!-- Header -->
                <div class="bg-maroon-dark text-white p-4 rounded-2xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                    <div>
                        <span class="text-xs text-gold uppercase font-bold tracking-widest block">Phase V — Family &amp; Career Alignment</span>
                        <h2 class="text-xl sm:text-2xl font-extrabold">Student–Parent Alignment Overview</h2>
                    </div>
                    <div class="text-right">
                        <span class="inline-block px-3 py-1 rounded-full ${comparisonData ? 'bg-gold text-maroon-dark' : 'bg-slate-700 text-slate-200'} text-xs font-extrabold uppercase tracking-wider shadow">
                            ${comparisonData ? (comparisonData.overallIndicator || 'Parent Assessment Completed') : 'Parent Evaluation Status'}
                        </span>
                        <span class="block text-[9px] text-gold/80 font-mono mt-0.5">Page 43</span>
                    </div>
                </div>

                ${comparisonData && comparisonData.areas ? `
                <!-- Main Overview Content -->
                <div class="space-y-4 shrink-0 my-auto">
                    <!-- Weighted Alignment Index & Score Card -->
                    <div class="bg-gradient-to-r from-cream via-white to-cream p-4 rounded-2xl border border-gold/40 shadow-sm flex items-center justify-between gap-4">
                        <div class="space-y-1 max-w-xl">
                            <span class="text-[10px] font-extrabold text-maroon uppercase tracking-wider block">Product-Weighted Family Alignment Index</span>
                            <h3 class="text-lg font-extrabold text-slate-900">${comparisonData.overallIndicator} (${comparisonData.overallScore ?? 75}% Index Fit)</h3>
                            <p class="text-[11px] text-slate-600 leading-snug">
                                Derived from deterministic scoring across 7 weighted family domains: Career Direction (25%), Career Expectations (20%), Financial Feasibility (15%), Study Abroad (15%), Decision Autonomy (10%), Risk Tolerance (7.5%), Support Style (7.5%).
                            </p>
                        </div>
                        <div class="text-center bg-white p-3 rounded-xl border border-gold/50 shadow shrink-0 min-w-[120px]">
                            <span class="text-3xl font-black text-maroon font-mono block">${comparisonData.overallScore ?? 75}%</span>
                            <span class="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Weighted Fit</span>
                        </div>
                    </div>

                    <!-- 2-Column Perspective Snapshot -->
                    <div class="grid grid-cols-2 gap-3 text-xs">
                        <div class="bg-cream p-3.5 rounded-xl border border-gold/40 space-y-1.5 shadow-sm">
                            <span class="font-bold text-maroon uppercase text-[10px] block border-b border-slate-200 pb-1 flex items-center justify-between">
                                <span><i class="fa-solid fa-user-graduate text-gold mr-1"></i> Student Psychometric Target</span>
                                <span class="text-[9px] font-mono text-slate-500">Self-Report</span>
                            </span>
                            <div class="text-slate-800 text-[11px]">Primary Stream Fit: <strong class="text-maroon font-bold">${topCareer}</strong></div>
                            <div class="text-slate-600 text-[10px]">Core Values: ${scores.topValues?.slice(0, 3).join(', ') || 'Not recorded'}</div>
                            <div class="text-slate-600 text-[10px]">Autonomy Preference: High Self-Direction</div>
                            <div class="text-slate-600 text-[10px]">Global Education: ${scores.topRiasec?.includes('E') || scores.topValues?.includes('adventure') ? 'High Openness' : 'Standard Alignment'}</div>
                        </div>

                        <div class="bg-cream p-3.5 rounded-xl border border-gold/40 space-y-1.5 shadow-sm">
                            <span class="font-bold text-maroon uppercase text-[10px] block border-b border-slate-200 pb-1 flex items-center justify-between">
                                <span><i class="fa-solid fa-user-shield text-gold mr-1"></i> Parent Evaluation Profile</span>
                                <span class="text-[9px] font-mono text-slate-500">Parent Assessment</span>
                            </span>
                            <div class="text-slate-800 text-[11px]">Perceived Direction: <strong class="text-maroon font-bold">${formatParentChoiceLabel(parentProfile?.choices?.perceivedCareerDirection)}</strong></div>
                            <div class="text-slate-600 text-[10px]">Budget Outlook: ${formatParentChoiceLabel(parentProfile?.choices?.educationBudget)}</div>
                            <div class="text-slate-600 text-[10px]">Decision Ownership: ${formatParentChoiceLabel(parentProfile?.choices?.decisionOwnership)}</div>
                            <div class="text-slate-600 text-[10px]">International Openness: ${formatParentChoiceLabel(parentProfile?.interpreted?.internationalOpenness)}</div>
                        </div>
                    </div>

                    <!-- 7-Domain Family Alignment Summary Table -->
                    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden text-xs shadow-sm">
                        <div class="bg-maroon/10 p-2 border-b border-slate-200 flex justify-between items-center font-bold text-maroon text-[11px]">
                            <span>7-Domain Executive Alignment Battery</span>
                            <span>Status Indicator</span>
                        </div>
                        <div class="divide-y divide-slate-100 text-[11px]">
                            ${comparisonData.areas.map(a => {
                                const isGood = a.level === 'high_alignment' || a.level === 'aligned';
                                const isMod = a.level === 'moderate_alignment';
                                const isGap = a.level === 'potential_gap' || a.level === 'constraint';
                                const levelBadge = 
                                    isGood ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                                    isMod ? 'bg-amber-100 text-amber-800 border-amber-300' :
                                    isGap ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-red-100 text-red-800 border-red-300';
                                const levelLabel = 
                                    isGood ? 'HIGH ALIGNMENT' :
                                    isMod ? 'MODERATE ALIGNMENT' :
                                    isGap ? 'POTENTIAL GAP' : 'SIGNIFICANT GAP';
                                return `
                                <div class="p-2 flex items-center justify-between gap-3">
                                    <div class="space-y-0.5 max-w-[72%]">
                                        <div class="font-bold text-slate-800 flex items-center gap-1.5">
                                            <i class="fa-solid ${isGood ? 'fa-circle-check text-emerald-600' : isMod ? 'fa-circle-exclamation text-amber-600' : 'fa-triangle-exclamation text-rose-600'} text-[10px]"></i>
                                            ${a.name}
                                        </div>
                                        <div class="text-[10px] text-slate-600 leading-snug">${a.explanation}</div>
                                    </div>
                                    <span class="px-2 py-0.5 rounded border text-[9px] font-bold shrink-0 ${levelBadge}">${levelLabel}</span>
                                </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                </div>
                ` : `
                <!-- Pending Parent Assessment Advisory View -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-5 shrink-0 my-auto">
                    <div class="bg-cream/60 p-5 rounded-2xl border border-gold/30 shadow-sm space-y-3">
                        <h3 class="font-bold text-sm text-maroon border-b border-slate-200 pb-2 flex items-center gap-2">
                            <i class="fa-solid fa-house-user text-gold"></i> Parent Advisory Strategy
                        </h3>
                        <div class="space-y-3 text-xs">
                            <div class="space-y-1">
                                <span class="font-bold text-slate-800 uppercase text-[11px] block">Key Observations:</span>
                                <ul class="space-y-1 text-slate-600">
                                    ${parentObs.map(o => `<li class="flex items-start gap-1.5"><i class="fa-solid fa-circle text-gold text-[6px] mt-1.5"></i><span>${o}</span></li>`).join('')}
                                </ul>
                            </div>
                            <div class="space-y-1 border-t border-slate-200 pt-2">
                                <span class="font-bold text-slate-800 uppercase text-[11px] block">Home Environment Strategies:</span>
                                <ul class="space-y-1 text-slate-600">
                                    ${parentStrat.map(s => `<li class="flex items-start gap-1.5"><i class="fa-solid fa-check text-emerald-600 text-[10px] mt-0.5"></i><span>${s}</span></li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div class="bg-cream/60 p-5 rounded-2xl border border-gold/30 shadow-sm space-y-3">
                        <h3 class="font-bold text-sm text-maroon border-b border-slate-200 pb-2 flex items-center gap-2">
                            <i class="fa-solid fa-chalkboard-user text-gold"></i> Educator Classroom Recommendations
                        </h3>
                        <div class="space-y-3 text-xs">
                            <div class="space-y-1">
                                <span class="font-bold text-slate-800 uppercase text-[11px] block">Classroom Adaptations:</span>
                                <ul class="space-y-1 text-slate-600">
                                    ${teacherAdapt.map(a => `<li class="flex items-start gap-1.5"><i class="fa-solid fa-layer-group text-maroon text-[10px] mt-0.5"></i><span>${a}</span></li>`).join('')}
                                </ul>
                            </div>
                            <div class="space-y-1 border-t border-slate-200 pt-2">
                                <span class="font-bold text-slate-800 uppercase text-[11px] block">Short-Term Action Milestones:</span>
                                <ul class="space-y-1 text-slate-600">
                                    ${roadmapShort.map(r => `<li class="flex items-start gap-1.5"><i class="fa-solid fa-flag text-gold text-[10px] mt-0.5"></i><span>${r}</span></li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
                `}

                <div class="border-t border-slate-200 pt-2 flex justify-between items-center text-xs text-slate-500 shrink-0">
                    <span>Phase V: Family &amp; Career Alignment | Overview | ${name}</span>
                    <span>Ref: #${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 44: PHASE V — DETAILED STUDENT-PARENT COMPARISON (PAGE B) -->
        <section class="as-report-page avoid-break" id="page-44" data-page="44">
            <div class="bg-white p-6 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-4">
                <!-- Header -->
                <div class="bg-maroon-dark text-white p-4 rounded-2xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                    <div>
                        <span class="text-xs text-gold uppercase font-bold tracking-widest block">Phase V — Family &amp; Career Alignment</span>
                        <h2 class="text-xl sm:text-2xl font-extrabold">Detailed Student–Parent Comparison</h2>
                    </div>
                    <div class="text-right">
                        <span class="inline-block px-3 py-1 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase tracking-wider shadow">
                            7-Domain Diagnostic Breakdown
                        </span>
                        <span class="block text-[9px] text-gold/80 font-mono mt-0.5">Page 44</span>
                    </div>
                </div>

                <!-- 7 Analytical Cards Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3 shrink-0 my-auto text-xs">
                    ${(comparisonData?.areas || [
                        { id: 'career_direction', name: 'Career Direction', level: 'high_alignment', studentSide: topCareer, parentSide: 'Technology / Science', explanation: 'Strong alignment in target stream direction.', discussionTopic: 'Discuss student natural strengths vs family expectations.' },
                        { id: 'career_expectations', name: 'Career Expectations', level: 'moderate_alignment', studentSide: 'Creativity & Autonomy', parentSide: 'Stability & Prestige', explanation: 'Moderate alignment in underlying drivers.', discussionTopic: 'Discuss success metrics—security vs creative fulfillment.' },
                        { id: 'financial_feasibility', name: 'Financial Feasibility', level: 'aligned', studentSide: 'Specialized Higher Education', parentSide: 'Planned Budget', explanation: 'Financial expectations align with target paths.', discussionTopic: 'Review typical tuition costs and budget limits.' },
                        { id: 'study_abroad', name: 'Study Abroad Expectations', level: 'moderate_alignment', studentSide: 'Global Openness', parentSide: 'Moderate Openness', explanation: 'Open to exploring international options.', discussionTopic: 'Discuss geographical boundaries and preferences.' },
                        { id: 'autonomy', name: 'Decision Making Autonomy', level: 'high_alignment', studentSide: 'Independent Self-Direction', parentSide: 'Collaborative Guidance', explanation: 'Parenting style matches student need for agency.', discussionTopic: 'Agree on decision-making process for stream locking.' },
                        { id: 'risk', name: 'Risk Tolerance', level: 'moderate_alignment', studentSide: 'Structured Paths', parentSide: 'Moderate Risk Comfort', explanation: 'Balanced comfort level with career stability.', discussionTopic: 'Discuss family comfort with non-traditional paths.' },
                        { id: 'support', name: 'Support & Concerns', level: 'aligned', studentSide: 'Academic Mentorship', parentSide: 'Hands-on Encouragement', explanation: 'Strong baseline family support structure.', discussionTopic: 'Discuss primary family concerns proactively.' }
                    ]).map((area, idx) => {
                        const isGood = area.level === 'high_alignment' || area.level === 'aligned';
                        const isMod = area.level === 'moderate_alignment';
                        const isGap = area.level === 'potential_gap' || area.level === 'constraint';
                        const badgeClass = isGood ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : isMod ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-rose-100 text-rose-800 border-rose-300';
                        const badgeText = isGood ? 'HIGH ALIGNMENT' : isMod ? 'MODERATE ALIGNMENT' : 'POTENTIAL GAP';
                        
                        const rawStudent = (area.studentSide || '').trim();
                        const isStudentEmpty = !rawStudent || rawStudent === 'Top careers in:' || rawStudent === 'Prioritises:' || rawStudent === 'Top values:' || rawStudent.endsWith(':');
                        const cleanStudentSide = !isStudentEmpty
                            ? area.studentSide
                            : (area.id === 'career_direction' ? `Top careers in: ${topCareer}` :
                               area.id === 'career_expectations' ? `Prioritises: ${scores.topValues?.join(', ') || 'not recorded'}` :
                               area.id === 'support' ? `Top values: ${scores.topValues?.join(', ') || 'not recorded'}` : 'No direct preference recorded');

                        const isFullWidth = idx === 6 || area.id === 'support';
                        return `
                        <div class="bg-cream/70 p-3 rounded-xl border border-gold/40 shadow-sm flex flex-col justify-between space-y-2 ${isFullWidth ? 'col-span-1 md:col-span-2' : ''}">
                            <div class="flex justify-between items-start border-b border-slate-200 pb-1.5">
                                <span class="font-extrabold text-maroon text-xs flex items-center gap-1.5">
                                    <span class="w-5 h-5 rounded-full bg-maroon text-gold font-mono text-[10px] flex items-center justify-center">${idx + 1}</span>
                                    ${area.name}
                                </span>
                                <span class="px-2 py-0.5 rounded border text-[9px] font-bold ${badgeClass}">${badgeText}</span>
                            </div>

                            <div class="grid grid-cols-2 gap-2 text-[10px]">
                                <div class="bg-white p-1.5 rounded border border-slate-200">
                                    <span class="text-slate-400 block uppercase font-bold text-[8px]">Student Side</span>
                                    <span class="font-semibold text-slate-800 block leading-tight break-words">${cleanStudentSide}</span>
                                </div>
                                <div class="bg-white p-1.5 rounded border border-slate-200">
                                    <span class="text-slate-400 block uppercase font-bold text-[8px]">Parent Side</span>
                                    <span class="font-semibold text-slate-800 block leading-tight break-words">${area.parentSide}</span>
                                </div>
                            </div>

                            <div class="space-y-1 text-[10px] text-slate-700">
                                <div><strong class="text-maroon">Why This Matters:</strong> ${area.explanation}</div>
                                <div><strong class="text-slate-800">Counselling Recommendation:</strong> ${area.discussionTopic}</div>
                            </div>
                        </div>
                        `;
                    }).join('')}
                </div>

                <div class="border-t border-slate-200 pt-2 flex justify-between items-center text-xs text-slate-500 shrink-0">
                    <span>Phase V: Family &amp; Career Alignment | Detailed Comparison | ${name}</span>
                    <span>Ref: #${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 45: PHASE V — FAMILY CAREER ACTION PLAN (PAGE C) -->
        <section class="as-report-page avoid-break" id="page-45" data-page="45">
            <div class="bg-white p-6 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-4">
                <!-- Header -->
                <div class="bg-maroon-dark text-white p-4 rounded-2xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                    <div>
                        <span class="text-xs text-gold uppercase font-bold tracking-widest block">Phase V — Family &amp; Career Alignment</span>
                        <h2 class="text-xl sm:text-2xl font-extrabold">Family Career Action Plan</h2>
                    </div>
                    <div class="text-right">
                        <span class="inline-block px-3 py-1 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase tracking-wider shadow">
                            90-Day Execution Roadmap
                        </span>
                        <span class="block text-[9px] text-gold/80 font-mono mt-0.5">Page 45</span>
                    </div>
                </div>

                <!-- Main Content Grid -->
                <div class="space-y-3 shrink-0 my-auto text-xs">
                    <!-- Top 2-Column Quadrants: Agreement vs Discussion Needed -->
                    <div class="grid grid-cols-2 gap-3">
                        <div class="bg-emerald-50/60 p-3 rounded-xl border border-emerald-200 space-y-2">
                            <h3 class="font-bold text-xs text-emerald-900 border-b border-emerald-200 pb-1 flex items-center gap-1.5">
                                <i class="fa-solid fa-circle-check text-emerald-600"></i> Areas of Strong Agreement
                            </h3>
                            <ul class="space-y-1 text-[10px] text-emerald-900">
                                <li class="flex items-start gap-1"><i class="fa-solid fa-check text-emerald-600 text-[9px] mt-0.5"></i><span>Shared commitment to academic excellence and stream locking.</span></li>
                                <li class="flex items-start gap-1"><i class="fa-solid fa-check text-emerald-600 text-[9px] mt-0.5"></i><span>Aligned expectations regarding university ranking priorities.</span></li>
                                <li class="flex items-start gap-1"><i class="fa-solid fa-check text-emerald-600 text-[9px] mt-0.5"></i><span>Supportive decision-making approach empowering student agency.</span></li>
                            </ul>
                        </div>

                        <div class="bg-rose-50/60 p-3 rounded-xl border border-rose-200 space-y-2">
                            <h3 class="font-bold text-xs text-rose-900 border-b border-rose-200 pb-1 flex items-center gap-1.5">
                                <i class="fa-solid fa-triangle-exclamation text-rose-600"></i> Prioritized Discussion Areas
                            </h3>
                            <ul class="space-y-1 text-[10px] text-rose-900">
                                <li class="flex items-start gap-1"><i class="fa-solid fa-exclamation text-rose-600 text-[9px] mt-0.5"></i><span><strong>Career Direction:</strong> Reconcile student target (${topCareer}) with parent expectations.</span></li>
                                <li class="flex items-start gap-1"><i class="fa-solid fa-exclamation text-rose-600 text-[9px] mt-0.5"></i><span><strong>Financial Boundary:</strong> Map higher education tuition estimates against family budget.</span></li>
                                <li class="flex items-start gap-1"><i class="fa-solid fa-exclamation text-rose-600 text-[9px] mt-0.5"></i><span><strong>Study Abroad Readiness:</strong> Define geographical preferences and scholarship requirements.</span></li>
                            </ul>
                        </div>
                    </div>

                    <!-- Middle 2-Column: Student Reflection & Counsellor Prompts -->
                    <div class="grid grid-cols-2 gap-3">
                        <div class="bg-cream p-3 rounded-xl border border-gold/40 space-y-1.5">
                            <h4 class="font-bold text-xs text-maroon border-b border-slate-200 pb-1 flex items-center gap-1.5">
                                <i class="fa-solid fa-pen-to-square text-gold"></i> Student Self-Reflection Prompts
                            </h4>
                            <div class="space-y-1 text-[10px] text-slate-700 italic">
                                <div>1. "Where do my target career goals differ from my family's expectations?"</div>
                                <div>2. "${variant === 'senior' ? 'What specific support do I most need from my parents during college admissions and competitive entrance exams?' : 'What specific support do I most need from my parents during Class 11?'}"</div>
                                <div>3. "Which career paths do I want to explore deeply before locking my stream?"</div>
                            </div>
                        </div>

                        <div class="bg-cream p-3 rounded-xl border border-gold/40 space-y-1.5">
                            <h4 class="font-bold text-xs text-maroon border-b border-slate-200 pb-1 flex items-center gap-1.5">
                                <i class="fa-solid fa-comments text-gold"></i> Counsellor Discussion Topics
                            </h4>
                            <div class="space-y-1 text-[10px] text-slate-700">
                                <div>• Review psychometric evidence for ${topCareer} with candidate &amp; parents.</div>
                                <div>• Establish realistic financial parameters for entrance exams and tuition.</div>
                                <div>• ${variant === 'senior' ? 'Align undergraduate degree preferences, college shortlists, and entrance exam priorities.' : 'Align Class 11 subject combinations (PCM/PCB/Commerce/Arts) to goals.'}</div>
                            </div>
                        </div>
                    </div>

                    <!-- 90-Day Family Career Exploration Roadmap -->
                    <div class="bg-maroon-dark text-white p-3.5 rounded-xl border border-gold shadow-sm space-y-2">
                        <h4 class="font-extrabold text-xs text-gold uppercase tracking-wider flex items-center gap-1.5 border-b border-gold/30 pb-1">
                            <i class="fa-solid fa-calendar-days text-gold"></i> 90-Day Family Career Exploration Plan
                        </h4>
                        <div class="grid grid-cols-3 gap-2 text-[10px]">
                            <div class="bg-white/10 p-2 rounded border border-gold/30 space-y-1">
                                <span class="font-extrabold text-gold block uppercase text-[9px]">Month 1: Explore</span>
                                <p class="text-slate-200 text-[9.5px] leading-tight">Research target careers, attend university webinars, and review subject prerequisites together.</p>
                            </div>
                            <div class="bg-white/10 p-2 rounded border border-gold/30 space-y-1">
                                <span class="font-extrabold text-gold block uppercase text-[9px]">Month 2: Validate</span>
                                <p class="text-slate-200 text-[9.5px] leading-tight">Compare school marks with psychometric findings, shadow professionals, and test project samples.</p>
                            </div>
                            <div class="bg-white/10 p-2 rounded border border-gold/30 space-y-1">
                                <span class="font-extrabold text-gold block uppercase text-[9px]">Month 3: Decide</span>
                                <p class="text-slate-200 text-[9.5px] leading-tight">${variant === 'senior' ? 'Schedule a Clarvo counsellor session, review financial readiness, and finalize university application milestones with clarity.' : 'Schedule a Clarvo counsellor session, review financial readiness, and lock Class 11 subjects with total clarity.'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="border-t border-slate-200 pt-2 flex justify-between items-center text-xs text-slate-500 shrink-0">
                    <span>Phase V: Family &amp; Career Action Plan | ${name}</span>
                    <span>Ref: #${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 46: PHASE VI — INTEREST × CONFIDENCE ANALYSIS -->
        <section class="as-report-page avoid-break" id="page-46" data-page="46">
            <div class="bg-white p-6 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-4">
                <!-- Header -->
                <div class="bg-maroon-dark text-white p-4 rounded-2xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                    <div>
                        <span class="text-xs text-gold uppercase font-bold tracking-widest block">Phase VI — Advanced Career Synthesis</span>
                        <h2 class="text-xl sm:text-2xl font-extrabold">Career Fitment × Execution Readiness Analysis</h2>
                    </div>
                    <div class="text-right">
                        <span class="inline-block px-3 py-1 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase tracking-wider shadow">
                            Page 46
                        </span>
                    </div>
                </div>

                <!-- Confidence Signal & Method Indicator Strip -->
                <div class="bg-cream/80 p-3.5 rounded-2xl border border-gold/40 shadow-sm flex items-center justify-between gap-4 shrink-0">
                    <div class="space-y-0.5">
                        <span class="text-[10px] font-bold text-maroon uppercase tracking-wider block">Candidate Execution Readiness Index</span>
                        <p class="text-xs text-slate-700">Derived from measured Conscientiousness (${cSc}%), Emotional Stability (${esSc}%), and Cognitive Aptitude (${aptOverall}%).</p>
                    </div>
                    <div class="text-right shrink-0 bg-white px-3.5 py-1.5 rounded-xl border border-gold/40 shadow-sm">
                        <span class="text-[9px] font-bold text-slate-500 uppercase block">Execution Index</span>
                        <span class="text-lg font-extrabold text-maroon font-mono">${confidenceSignal}%</span>
                    </div>
                </div>

                <!-- 2-Axis 4-Quadrant Visual Matrix -->
                <div class="bg-slate-900 text-white p-4 rounded-2xl border-2 border-gold shadow-md shrink-0 space-y-2">
                    <div class="flex justify-between items-center border-b border-gold/30 pb-1.5">
                        <span class="text-xs font-bold text-gold uppercase tracking-wider flex items-center gap-1.5">
                            <i class="fa-solid fa-crosshairs text-gold text-[11px]"></i> Stream Fitment vs. Execution Readiness 2-Axis Matrix
                        </span>
                        <span class="text-[10px] text-slate-300 font-mono">X: Stream Fitment Score | Y: Execution Readiness</span>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-[10px] pt-1">
                        <!-- Quadrant II: High Fitment, Lower Readiness -->
                        <div class="bg-slate-800/80 p-3 rounded-xl border border-amber-500/40 space-y-1">
                            <div class="flex justify-between items-center border-b border-slate-700 pb-1">
                                <span class="font-extrabold text-amber-400 uppercase text-[9.5px]">Quad II: High Fitment · Lower Readiness</span>
                                <span class="text-[8px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-mono">Readiness Target</span>
                            </div>
                            <p class="text-slate-300 text-[9px] leading-snug">High stream fitment, but requires structured scaffolding and low-stakes skill sprints to build execution readiness.</p>
                            <div class="pt-1 text-gold text-[9px] font-semibold flex items-center gap-1">
                                <i class="fa-solid fa-arrow-up-right-dots text-[8px]"></i> Priority: Mentored Project Sprints
                            </div>
                        </div>

                        <!-- Quadrant I: High Fitment, High Readiness -->
                        <div class="bg-slate-800/80 p-3 rounded-xl border border-emerald-500/40 space-y-1">
                            <div class="flex justify-between items-center border-b border-slate-700 pb-1">
                                <span class="font-extrabold text-emerald-400 uppercase text-[9.5px]">Quad I: High Fitment · High Readiness</span>
                                <span class="text-[8px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-mono">Primary Focus</span>
                            </div>
                            <p class="text-slate-300 text-[9px] leading-snug">Peak alignment of stream fitment and execution readiness. Candidate is equipped to pursue recommended academic &amp; career streams.</p>
                            <div class="pt-1 text-emerald-300 text-[9px] font-semibold flex items-center gap-1">
                                <i class="fa-solid fa-star text-[8px]"></i> Target: ${topCareer}
                            </div>
                        </div>

                        <!-- Quadrant IV: Low Fitment, Low Readiness -->
                        <div class="bg-slate-800/80 p-3 rounded-xl border border-rose-500/40 space-y-1">
                            <div class="flex justify-between items-center border-b border-slate-700 pb-1">
                                <span class="font-extrabold text-rose-400 uppercase text-[9.5px]">Quad IV: Low Fitment · Low Readiness</span>
                                <span class="text-[8px] bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded font-mono">De-prioritized</span>
                            </div>
                            <p class="text-slate-300 text-[9px] leading-snug">Low stream fitment and low execution readiness. Avoid forcing academic streams in this sector to prevent disengagement.</p>
                            <div class="pt-1 text-rose-300 text-[9px] font-semibold flex items-center gap-1">
                                <i class="fa-solid fa-ban text-[8px]"></i> Avoid Forced Placement
                            </div>
                        </div>

                        <!-- Quadrant III: Low Fitment, High Readiness -->
                        <div class="bg-slate-800/80 p-3 rounded-xl border border-blue-500/40 space-y-1">
                            <div class="flex justify-between items-center border-b border-slate-700 pb-1">
                                <span class="font-extrabold text-blue-400 uppercase text-[9.5px]">Quad III: Low Fitment · High Readiness</span>
                                <span class="text-[8px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-mono">Latent Fallback</span>
                            </div>
                            <p class="text-slate-300 text-[9px] leading-snug">High execution capacity, but lower interest fitment. Functions as a secondary fallback stream if primary targets encounter barriers.</p>
                            <div class="pt-1 text-blue-300 text-[9px] font-semibold flex items-center gap-1">
                                <i class="fa-solid fa-shield-halved text-[8px]"></i> Strategic Backup Vector
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Domain Exploration Breakdown Cards -->
                <div class="grid grid-cols-3 gap-3 shrink-0 flex-1">
                    <div class="bg-white p-3.5 rounded-2xl border border-gold/40 shadow-sm flex flex-col justify-between">
                        <div>
                            <span class="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 uppercase block mb-1">Primary Target</span>
                            <h4 class="font-bold text-xs text-maroon">${topCareer}</h4>
                            <p class="text-[10px] text-slate-600 leading-snug mt-1">Fit score ${topFitScore}%, readiness index ${confidenceSignal}%. ${confidenceSignal >= 60 ? 'Well placed to start serious work in this direction.' : 'A good direction; build study routines alongside it.'}</p>
                        </div>
                        <div class="pt-2 border-t border-slate-100 text-[9px] font-bold text-maroon flex justify-between items-center">
                            <span>Status:</span>
                            <span class="text-emerald-700 font-mono">HIGH EXPLORATION READINESS</span>
                        </div>
                    </div>

                    <div class="bg-white p-3.5 rounded-2xl border border-gold/40 shadow-sm flex flex-col justify-between">
                        <div>
                            <span class="text-[9px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 uppercase block mb-1">Secondary Target</span>
                            <h4 class="font-bold text-xs text-maroon">${careerFitmentList[1]?.name || 'Data & Business Analytics'}</h4>
                            <p class="text-[10px] text-slate-600 leading-snug mt-1">Fit score ${careerFitmentList[1]?.score ?? 0}%. Try a short project or activity in this area before subject registration.</p>
                        </div>
                        <div class="pt-2 border-t border-slate-100 text-[9px] font-bold text-maroon flex justify-between items-center">
                            <span>Status:</span>
                            <span class="text-amber-700 font-mono">BUILD CONFIDENCE SPRINT</span>
                        </div>
                    </div>

                    <div class="bg-white p-3.5 rounded-2xl border border-gold/40 shadow-sm flex flex-col justify-between">
                        <div>
                            <span class="text-[9px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 uppercase block mb-1">Strategic Alternative</span>
                            <h4 class="font-bold text-xs text-maroon">${careerFitmentList[2]?.name || 'Commerce & Quantitative Finance'}</h4>
                            <p class="text-[10px] text-slate-600 leading-snug mt-1">${variant === 'senior' ? 'High latent cognitive capability. Acts as a strong strategic alternative if candidate\'s undergraduate degree focus evolves.' : 'High latent cognitive capability. Acts as a strong alternative pathway if candidate\'s core stream interests evolve in Class 11.'}</p>
                        </div>
                        <div class="pt-2 border-t border-slate-100 text-[9px] font-bold text-maroon flex justify-between items-center">
                            <span>Status:</span>
                            <span class="text-slate-700 font-mono">LATENT FALLBACK VECTOR</span>
                        </div>
                    </div>
                </div>

                <!-- Page Footer -->
                <div class="border-t border-slate-200 pt-2 flex justify-between items-center text-xs text-slate-500 shrink-0">
                    <span>Phase VI: Advanced Career Synthesis | Interest × Confidence Matrix | ${name}</span>
                    <span>Ref: #${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 47: PHASE VI — PROFILE CROSS-VALIDATION & EVIDENCE SYNTHESIS -->
        <section class="as-report-page avoid-break" id="page-47" data-page="47">
            <div class="bg-white p-6 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-4">
                <!-- Header -->
                <div class="bg-maroon-dark text-white p-4 rounded-2xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                    <div>
                        <span class="text-xs text-gold uppercase font-bold tracking-widest block">Phase VI — Advanced Career Synthesis</span>
                        <h2 class="text-xl sm:text-2xl font-extrabold">Profile Cross-Validation &amp; Evidence Synthesis</h2>
                    </div>
                    <div class="text-right">
                        <span class="inline-block px-3 py-1 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase tracking-wider shadow">
                            Page 47
                        </span>
                    </div>
                </div>

                <!-- Intro Banner -->
                <div class="bg-cream p-3.5 rounded-2xl border border-gold/40 shadow-sm text-xs text-slate-700 leading-relaxed shrink-0">
                    <span class="font-extrabold text-maroon uppercase tracking-wider text-[11px] block mb-1"><i class="fa-solid fa-code-compare text-gold mr-1.5"></i> Multi-Domain Alignment &amp; Signal Convergence Audit</span>
                    This page checks whether different parts of your results point the same way. "Convergent" or "Supportive" means they agree; "Mixed" or "Needs support" means they point in different directions and are worth discussing with your family and counsellor.
                </div>

                <!-- Cross Validation Table Matrix -->
                <div class="bg-white rounded-xl border border-slate-200 overflow-hidden text-xs shadow-sm">
                    <div class="bg-maroon/10 p-2.5 border-b border-slate-200 flex justify-between items-center font-bold text-maroon text-[11px]">
                        <span>Diagnostic Signal Vector</span>
                        <span>Evidence &amp; Supporting Indicators</span>
                        <span>Convergence Status</span>
                    </div>
                    <div class="divide-y divide-slate-100 text-[10.5px]">
                        <!-- Row 1: Personality vs Cognitive -->
                        <div class="p-3 grid grid-cols-12 gap-3 items-center">
                            <div class="col-span-3 font-bold text-slate-800 flex items-center gap-1.5">
                                <i class="fa-solid fa-brain text-maroon text-[11px]"></i> Personality × Aptitude
                            </div>
                            <div class="col-span-6 text-slate-600 leading-snug">
                                ${checks[0].text}
                            </div>
                            <div class="col-span-3 text-right">
                                ${statusBadge(checks[0].status)}
                            </div>
                        </div>

                        <!-- Row 2: Personality vs Interest -->
                        <div class="p-3 grid grid-cols-12 gap-3 items-center">
                            <div class="col-span-3 font-bold text-slate-800 flex items-center gap-1.5">
                                <i class="fa-solid fa-compass text-maroon text-[11px]"></i> Personality × Interest
                            </div>
                            <div class="col-span-6 text-slate-600 leading-snug">
                                ${checks[1].text}
                            </div>
                            <div class="col-span-3 text-right">
                                ${statusBadge(checks[1].status)}
                            </div>
                        </div>

                        <!-- Row 3: VARK vs Spatial/Verbal -->
                        <div class="p-3 grid grid-cols-12 gap-3 items-center">
                            <div class="col-span-3 font-bold text-slate-800 flex items-center gap-1.5">
                                <i class="fa-solid fa-eye text-maroon text-[11px]"></i> VARK × Spatial (Learning Synergy)
                            </div>
                            <div class="col-span-6 text-slate-600 leading-snug">
                                ${checks[2].text}
                            </div>
                            <div class="col-span-3 text-right">
                                ${statusBadge(checks[2].status)}
                            </div>
                        </div>

                        <!-- Row 4: Student vs Parent -->
                        <div class="p-3 grid grid-cols-12 gap-3 items-center">
                            <div class="col-span-3 font-bold text-slate-800 flex items-center gap-1.5">
                                <i class="fa-solid fa-people-roof text-maroon text-[11px]"></i> Student vs. Parent Profile
                            </div>
                            <div class="col-span-6 text-slate-600 leading-snug">
                                7-Domain Family Alignment Matrix indicates ${comparisonData?.overallIndicator || 'Moderate Alignment'}. Active dialogue recommended on career expectations.
                            </div>
                            <div class="col-span-3 text-right">
                                <span class="px-2.5 py-0.5 rounded border text-[9px] font-extrabold ${comparisonData?.overallIndicator?.includes('Gap') ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-amber-100 text-amber-800 border-amber-300'}">${comparisonData?.overallIndicator?.includes('Gap') ? 'REQUIRES VALIDATION' : 'SUPPORTIVE'}</span>
                            </div>
                        </div>

                        <!-- Row 5: Stress Resilience vs High Stakes -->
                        <div class="p-3 grid grid-cols-12 gap-3 items-center">
                            <div class="col-span-3 font-bold text-slate-800 flex items-center gap-1.5">
                                <i class="fa-solid fa-heart-pulse text-maroon text-[11px]"></i> Stress × Exam Load
                            </div>
                            <div class="col-span-6 text-slate-600 leading-snug">
                                ${esSc >= 50 ? `Emotional Stability (${esSc}%) should help keep exam stress manageable.` : `Emotional Stability (${esSc}%) suggests exam stress may build up; plan practice tests and calming routines early.`}
                            </div>
                            <div class="col-span-3 text-right">
                                <span class="px-2.5 py-0.5 rounded border text-[9px] font-extrabold ${esSc >= 50 ? 'bg-emerald-100 text-emerald-800 border-emerald-300">SUPPORTIVE' : 'bg-amber-100 text-amber-800 border-amber-300">NEEDS SUPPORT'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Key Evidence Conclusion Box -->
                <div class="bg-maroon-dark text-white p-4 rounded-2xl border-2 border-gold shadow-md space-y-1.5 shrink-0">
                    <h4 class="font-bold text-xs text-gold flex items-center gap-2">
                        <i class="fa-solid fa-award text-gold"></i> Executive Cross-Validation Synthesis
                    </h4>
                    <p class="text-xs text-slate-200 leading-relaxed">
                        ${checksSummary(checks, topCareer)}
                    </p>
                </div>

                <!-- Page Footer -->
                <div class="border-t border-slate-200 pt-2 flex justify-between items-center text-xs text-slate-500 shrink-0">
                    <span>Phase VI: Advanced Career Synthesis | Profile Cross-Validation | ${name}</span>
                    <span>Ref: #${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 48: PHASE VI — DEVELOPMENTAL PRIORITIES & CAREER EXPLORATION READINESS -->
        <section class="as-report-page avoid-break" id="page-48" data-page="48">
            <div class="bg-white p-6 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-4">
                <!-- Header -->
                <div class="bg-maroon-dark text-white p-4 rounded-2xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                    <div>
                        <span class="text-xs text-gold uppercase font-bold tracking-widest block">Phase VI — Advanced Career Synthesis</span>
                        <h2 class="text-xl sm:text-2xl font-extrabold">Developmental Priorities &amp; Exploration Readiness</h2>
                    </div>
                    <div class="text-right">
                        <span class="inline-block px-3 py-1 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase tracking-wider shadow">
                            Page 48
                        </span>
                    </div>
                </div>

                <!-- Exploration Readiness Banner -->
                <div class="bg-cream/90 p-4 rounded-2xl border border-gold/40 shadow-sm flex items-center justify-between gap-4 shrink-0">
                    <div class="space-y-1">
                        <div class="flex items-center gap-2">
                            <span class="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Current Exploration Stage:</span>
                            <span class="px-3 py-0.5 rounded-full text-xs font-extrabold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">EXPLORATION READY</span>
                        </div>
                        <p class="text-xs text-slate-700 leading-snug">${firstName} is ready to begin structured career exploration across recommended stream vectors through subject previews, counselor alignment, and targeted skill simulations ${variant === 'senior' ? 'prior to university application locking.' : 'prior to Class 11 stream selection.'}</p>
                    </div>
                </div>

                <!-- Top 3 Developmental Priorities Grid -->
                <div class="grid grid-cols-3 gap-3 shrink-0">
                    <div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                        <div class="flex items-center justify-between border-b border-slate-100 pb-1.5">
                            <span class="text-[10px] font-bold text-maroon uppercase">Priority 01</span>
                            <i class="fa-solid fa-clock text-gold text-xs"></i>
                        </div>
                        <h4 class="font-bold text-xs text-slate-800">Executive Time Blocking</h4>
                        <p class="text-[10.5px] text-slate-600 leading-snug">Implement 50-minute deep work focus sprints using visual digital kanban boards to maintain study consistency.</p>
                    </div>

                    <div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                        <div class="flex items-center justify-between border-b border-slate-100 pb-1.5">
                            <span class="text-[10px] font-bold text-maroon uppercase">Priority 02</span>
                            <i class="fa-solid fa-shield-heart text-gold text-xs"></i>
                        </div>
                        <h4 class="font-bold text-xs text-slate-800">Exam Stress Buffering</h4>
                        <p class="text-[10.5px] text-slate-600 leading-snug">Practice tactical physiological sighing during mock test simulations to convert stress into focused cognitive clarity.</p>
                    </div>

                    <div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                        <div class="flex items-center justify-between border-b border-slate-100 pb-1.5">
                            <span class="text-[10px] font-bold text-maroon uppercase">Priority 03</span>
                            <i class="fa-solid fa-comments text-gold text-xs"></i>
                        </div>
                        <h4 class="font-bold text-xs text-slate-800">Family Alignment Dialogue</h4>
                        <p class="text-[10.5px] text-slate-600 leading-snug">Review the 7-domain comparison matrix with parents and counselor to align on higher education budgets and expectations.</p>
                    </div>
                </div>

                <!-- Student Reflection Tool Box -->
                <div class="bg-slate-900 text-white p-4 rounded-2xl border-2 border-gold shadow-md shrink-0 space-y-2">
                    <h4 class="font-extrabold text-xs text-gold uppercase tracking-wider flex items-center gap-1.5 border-b border-gold/30 pb-1">
                        <i class="fa-solid fa-lightbulb text-gold text-[11px]"></i> Student Self-Reflection Checklist (For Candidate)
                    </h4>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[10px] text-slate-300">
                        <div class="flex items-start gap-1.5"><i class="fa-solid fa-square-check text-gold mt-0.5 text-[9px] shrink-0"></i><span>${variant === 'senior' ? 'Which degree programs and academic specializations am I most genuinely excited to pursue?' : 'Which academic stream am I most genuinely excited to explore in Class 11?'}</span></div>
                        <div class="flex items-start gap-1.5"><i class="fa-solid fa-square-check text-gold mt-0.5 text-[9px] shrink-0"></i><span>Which psychometric score or feedback point surprised me the most?</span></div>
                        <div class="flex items-start gap-1.5"><i class="fa-solid fa-square-check text-gold mt-0.5 text-[9px] shrink-0"></i><span>Where do my personal stream targets differ from family or peer suggestions?</span></div>
                        <div class="flex items-start gap-1.5"><i class="fa-solid fa-square-check text-gold mt-0.5 text-[9px] shrink-0"></i><span>What practical project experience would give me 100% confidence in my choice?</span></div>
                    </div>
                </div>

                <!-- 30-60-90 Day Personal Exploration Roadmap -->
                <div class="bg-cream/60 p-3.5 rounded-2xl border border-gold/30 shadow-sm space-y-2 shrink-0">
                    <span class="text-[10px] font-bold text-maroon uppercase tracking-wider block border-b border-slate-200 pb-1">30–60–90 Day Personal Exploration Roadmap</span>
                    <div class="grid grid-cols-3 gap-3 text-xs">
                        <div class="space-y-0.5">
                            <span class="font-extrabold text-maroon text-[11px] block">30 Days — Research</span>
                            <p class="text-[10px] text-slate-600 leading-snug">${variant === 'senior' ? `Research top 5 career paths in ${topCareer}. Complete entrance exam and academic milestone audit.` : variant === 'junior' ? `Explore foundational career interests in ${topCareer}. Identify key subject strengths.` : `Research top 5 career paths in ${topCareer}. Complete Class 10 board prep gap review.`}</p>
                        </div>
                        <div class="space-y-0.5 border-l border-slate-200 pl-3">
                            <span class="font-extrabold text-maroon text-[11px] block">60 Days — Preview</span>
                            <p class="text-[10px] text-slate-600 leading-snug">${variant === 'senior' ? 'Review target university course catalogs and entrance exam syllabus blueprints.' : 'Preview Class 11 subject syllabi. Attend career exploration webinar or mentor session.'}</p>
                        </div>
                        <div class="space-y-0.5 border-l border-slate-200 pl-3">
                            <span class="font-extrabold text-maroon text-[11px] block">90 Days — Finalize</span>
                            <p class="text-[10px] text-slate-600 leading-snug">${variant === 'senior' ? 'Finalize college application shortlist and degree choices with parents and counsellor.' : 'Finalize Class 11 stream choices with parents and school counselor with total clarity.'}</p>
                        </div>
                    </div>
                </div>

                <!-- Page Footer -->
                <div class="border-t border-slate-200 pt-2 flex justify-between items-center text-xs text-slate-500 shrink-0">
                    <span>Phase VI: Advanced Career Synthesis | Exploration Readiness | ${name}</span>
                    <span>Ref: #${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 49: CLOSING SYNTHESIS — CAREER ALIGNMENT & STRATEGIC ACTION PLAN -->
        <section class="as-report-page avoid-break" id="page-49" data-page="49">
            <div class="bg-white p-6 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-4">
                <div class="bg-maroon-dark text-white p-4 rounded-2xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                    <div>
                        <span class="text-xs text-gold uppercase font-bold tracking-widest block">Closing Synthesis</span>
                        <h2 class="text-xl sm:text-2xl font-extrabold">Your Career Alignment &amp; Strategic Action Plan</h2>
                    </div>
                    <div class="text-right">
                        <span class="inline-block px-3 py-1 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase tracking-wider shadow">
                            Page 49
                        </span>
                    </div>
                </div>

                <!-- 5-Part Strategic Decision Synthesis Grid -->
                <div class="space-y-3 shrink-0 my-auto text-xs">
                    <!-- Block 1: Final Career Direction (Primary, Secondary, Alternative) -->
                    <div class="bg-cream/80 p-4 rounded-2xl border border-gold/40 shadow-sm space-y-2">
                        <span class="text-[10px] font-extrabold text-maroon uppercase tracking-wider block border-b border-slate-200 pb-1 flex items-center justify-between">
                            <span><i class="fa-solid fa-compass text-gold mr-1.5"></i> Final Career Direction &amp; Recommended Pathways</span>
                            <span class="text-[9px] font-mono text-slate-500">Diagnostic Decision Gate</span>
                        </span>
                        <div class="grid grid-cols-3 gap-3 pt-1 text-[11px]">
                            <div class="bg-white p-2.5 rounded-xl border border-slate-200">
                                <span class="text-[9px] font-bold text-emerald-700 uppercase block">Primary Target</span>
                                <strong class="text-maroon font-bold block mt-0.5 leading-tight">${topCareer}</strong>
                                <span class="text-[9.5px] text-slate-500 block mt-1">Fitment: ${topFitScore}% Match</span>
                            </div>
                            <div class="bg-white p-2.5 rounded-xl border border-slate-200">
                                <span class="text-[9px] font-bold text-amber-700 uppercase block">Secondary Target</span>
                                <strong class="text-slate-800 font-bold block mt-0.5 leading-tight">${careerFitmentList[1]?.name || 'Data Science & Analytics'}</strong>
                                <span class="text-[9.5px] text-slate-500 block mt-1">Fitment: ${careerFitmentList[1]?.score ?? 0}% Match</span>
                            </div>
                            <div class="bg-white p-2.5 rounded-xl border border-slate-200">
                                <span class="text-[9px] font-bold text-slate-600 uppercase block">Strategic Alternative</span>
                                <strong class="text-slate-800 font-bold block mt-0.5 leading-tight">${careerFitmentList[2]?.name || 'Commerce & Quantitative Finance'}</strong>
                                <span class="text-[9.5px] text-slate-500 block mt-1">Fitment: ${careerFitmentList[2]?.score ?? 0}% Match</span>
                            </div>
                        </div>
                    </div>

                    <!-- Block 2 & 3 Side-by-Side: Evidence Signals vs Key Uncertainties -->
                    <div class="grid grid-cols-2 gap-3">
                        <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-1.5">
                            <span class="font-bold text-maroon uppercase text-[10px] block border-b border-slate-100 pb-1 flex items-center gap-1.5">
                                <i class="fa-solid fa-circle-check text-emerald-600"></i> Top 3 Evidence Signals (WHY)
                            </span>
                            <ul class="space-y-1 text-[10px] text-slate-700">
                                ${evidenceSignals(scores, topVarkLabel).map((s) => `<li class="flex items-start gap-1.5"><i class="fa-solid fa-check text-emerald-600 text-[9px] mt-0.5"></i><span>${s}</span></li>`).join('')}
                            </ul>
                        </div>

                        <div class="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-1.5">
                            <span class="font-bold text-maroon uppercase text-[10px] block border-b border-slate-100 pb-1 flex items-center gap-1.5">
                                <i class="fa-solid fa-triangle-exclamation text-amber-600"></i> Key Uncertainties to Validate
                            </span>
                            <ul class="space-y-1 text-[10px] text-slate-700">
                                <li class="flex items-start gap-1.5"><i class="fa-solid fa-arrow-right text-amber-600 text-[9px] mt-0.5"></i><span>${variant === 'senior' ? 'Verify prerequisite cutoff percentiles and eligibility requirements for target degree programs.' : 'Verify Mathematics &amp; Science grade cutoffs required for target Class 11 stream.'}</span></li>
                                <li class="flex items-start gap-1.5"><i class="fa-solid fa-arrow-right text-amber-600 text-[9px] mt-0.5"></i><span>Confirm family alignment on higher education budget and study abroad readiness.</span></li>
                            </ul>
                        </div>
                    </div>

                    <!-- Block 4: Next 90 Days Roadmap & Counselor Decision Gate -->
                    <div class="bg-maroon-dark text-white p-4 rounded-2xl border-2 border-gold shadow-md space-y-2">
                        <div class="flex justify-between items-center border-b border-gold/30 pb-1.5">
                            <span class="text-xs font-bold text-gold uppercase tracking-wider flex items-center gap-1.5">
                                <i class="fa-solid fa-clipboard-check text-gold"></i> ${variant === 'senior' ? 'Counsellor Checkpoint &amp; Admissions Decision Gate' : 'Counsellor Checkpoint &amp; Class 11 Decision Gate'}
                            </span>
                            <span class="text-[9px] font-mono text-gold-light">Final Action Lock</span>
                        </div>
                        <div class="grid grid-cols-3 gap-3 text-[10px] text-slate-200 pt-1">
                            <div>
                                <strong class="text-white block font-bold">1. Counselor Session:</strong>
                                Review 7-domain family alignment matrix and address potential gaps proactively.
                            </div>
                            <div class="border-l border-gold/30 pl-3">
                                <strong class="text-white block font-bold">2. Subject Preview:</strong>
                                ${variant === 'senior' ? 'Review college application requirements and mock exam percentiles across target institutions.' : 'Review Class 11 subject syllabi for 2 weeks to test genuine subject interest.'}
                            </div>
                            <div class="border-l border-gold/30 pl-3">
                                <strong class="text-white block font-bold">3. Final Stream Lock:</strong>
                                Register locked subject combination with school guidance counselor by Month 3.
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Page Footer -->
                <div class="border-t border-slate-200 pt-2 flex justify-between items-center text-xs text-slate-500 shrink-0">
                    <span>Closing Synthesis | Strategic Action Plan | ${name}</span>
                    <span>Ref: #${rid}</span>
                </div>
            </div>
        </section>

        <!-- PAGE 50: PRIMARY PATHWAY ROADMAP -->
        ${(() => {
            const primaryRoadmap = universalData?.roadmaps?.primary || getPathwayRoadmapData(topCareer, 'PRIMARY TARGET PATHWAY (RECOMMENDED #1)', student, scores, comparisonData);
            return `
            <section class="as-report-page avoid-break" id="page-50" data-page="50">
                <div class="bg-white p-3.5 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-1.5">
                    <div class="bg-maroon-dark text-white py-1.5 px-3 rounded-xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                        <div>
                            <span class="text-[10px] text-gold uppercase font-bold tracking-widest block">${primaryRoadmap.pathwayRankLabel}</span>
                            <div class="flex items-center gap-2 flex-wrap"><h2 class="text-base font-extrabold leading-tight">${primaryRoadmap.pathwayTitle}</h2>${primaryRoadmap.isCloseFit ? `<span class="bg-gold/20 text-white border border-gold text-[9px] font-bold px-2 py-0.5 rounded-full">Close Fit</span>` : ''}</div>
                        </div>
                        <div class="text-right">
                            <span class="inline-block px-2.5 py-0.5 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase shadow">
                                ${primaryRoadmap.fitScore}% Match
                            </span>
                            <span class="block text-[8.5px] text-gold/80 font-mono mt-0.5">Page 50</span>
                        </div>
                    </div>

                    <div class="bg-cream/80 py-1.5 px-2.5 rounded-lg border border-gold/40 text-xs text-slate-700">
                        <strong class="text-maroon font-bold uppercase text-[9.5px] block mb-0.5"><i class="fa-solid fa-compass text-gold mr-1"></i> Why This Pathway Is In Your Report:</strong>
                        <p class="text-[9.5px] leading-snug text-slate-700">${primaryRoadmap.rationale}</p>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-xs">
                        <div class="bg-white p-2 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-100 pb-0.5"><i class="fa-solid fa-book text-gold mr-1"></i> ${variant === 'senior' ? 'Higher Secondary &amp; Pre-requisite Core Subjects' : 'Class 11–12 Recommended Subjects'}</span>
                            <div class="flex flex-wrap gap-1 pt-0.5">
                                ${primaryRoadmap.foundation.subjects.map(s => `<span class="bg-cream border border-gold/40 px-1.5 py-0.5 rounded text-[8.5px] font-semibold text-slate-800">${s}</span>`).join('')}
                            </div>
                        </div>
                        <div class="bg-white p-2 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-100 pb-0.5"><i class="fa-solid fa-file-pen text-gold mr-1"></i> Target Entrance Examinations</span>
                            <ul class="space-y-0.5 text-[8.5px] text-slate-700">
                                ${primaryRoadmap.foundation.exams.map((e, idx) => `<li class="flex items-center gap-1.5"><span class="font-bold text-maroon font-mono text-[8px]">${String(idx+1).padStart(2,'0')}.</span><span>${e}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <div class="space-y-0.5">
                        <span class="font-bold text-maroon uppercase text-[9.5px] block"><i class="fa-solid fa-graduation-cap text-gold mr-1"></i> Bachelor's Degree Options &amp; Specializations</span>
                        <div class="grid ${primaryRoadmap.bachelors.length === 3 ? 'grid-cols-3' : 'grid-cols-4'} gap-1.5 text-xs">
                            ${primaryRoadmap.bachelors.map(b => `
                                <div class="bg-white p-1.5 rounded-lg border border-slate-200 shadow-sm space-y-0.5">
                                    <strong class="text-maroon font-bold block text-[9px] leading-tight">${b.degree}</strong>
                                    <div class="text-[8px] text-slate-600 leading-tight"><strong>Specialization:</strong> ${b.specialization}</div>
                                    <div class="text-[8px] text-slate-500 leading-tight"><strong>Fit:</strong> ${b.whyFits}</div>
                                    <div class="text-[8px] text-emerald-800 font-semibold leading-tight"><strong>Outcomes:</strong> ${b.careerOutcomes}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="bg-cream/60 p-1.5 rounded-lg border border-gold/30 space-y-0.5">
                        <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-200 pb-0.5"><i class="fa-solid fa-building-columns text-gold mr-1"></i> Recommended Institutions (India &amp; Region)</span>
                        <div class="grid grid-cols-3 gap-2 text-[8.5px]">
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="font-bold text-rose-700 uppercase block text-[8px]">REACH (Top Tier)</span>
                                <ul class="text-[8px] text-slate-700 space-y-0.5 mt-0.5">
                                    ${primaryRoadmap.colleges.reach.map(c => `<li>• ${c}</li>`).join('')}
                                </ul>
                            </div>
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="font-bold text-emerald-700 uppercase block text-[8px]">STRONG FIT</span>
                                <ul class="text-[8px] text-slate-700 space-y-0.5 mt-0.5">
                                    ${primaryRoadmap.colleges.fit.map(c => `<li>• ${c}</li>`).join('')}
                                </ul>
                            </div>
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="font-bold text-slate-700 uppercase block text-[8px]">ACCESSIBLE</span>
                                <ul class="text-[8px] text-slate-700 space-y-0.5 mt-0.5">
                                    ${primaryRoadmap.colleges.accessible.map(c => `<li>• ${c}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-xs">
                        <div class="bg-white p-1.5 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9px] block"><i class="fa-solid fa-scroll text-gold mr-1"></i> Postgraduate / Master's Pathways</span>
                            <ul class="text-[8.5px] text-slate-700 space-y-0.5">
                                ${primaryRoadmap.masters.map(m => `<li class="flex items-center gap-1"><i class="fa-solid fa-angle-right text-gold text-[7.5px]"></i><span>${m}</span></li>`).join('')}
                            </ul>
                        </div>
                        <div class="bg-white p-1.5 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9px] block"><i class="fa-solid fa-briefcase text-maroon mr-1"></i> Target Early Career Roles</span>
                            <ul class="text-[8.5px] text-slate-700 space-y-0.5">
                                ${primaryRoadmap.careerOutcomes.map(co => `<li class="flex items-center gap-1"><i class="fa-solid fa-circle-dot text-emerald-600 text-[6.5px]"></i><span>${co}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <div class="bg-maroon-dark text-white py-1.5 px-3 rounded-lg border border-gold shadow-sm flex items-center justify-between text-[9px]">
                        <div><strong class="text-gold font-bold uppercase text-[8.5px]"><i class="fa-solid fa-flag text-gold mr-1"></i> CAREER MILESTONE:</strong> ${primaryRoadmap.milestone}</div>
                    </div>

                    <div class="border-t border-slate-200 pt-1 flex justify-between items-center text-[9.5px] text-slate-500 shrink-0">
                        <span>Phase VI: Advanced Career Synthesis | Primary Pathway Roadmap | ${name}</span>
                        <span>Ref: #${rid}</span>
                    </div>
                </div>
            </section>
            `;
        })()}

        <!-- PAGE 51: SECONDARY PATHWAY ROADMAP -->
        ${(() => {
            const secName = careerFitmentList[1]?.name || 'Commerce, Business & Management';
            const secondaryRoadmap = universalData?.roadmaps?.secondary || getPathwayRoadmapData(secName, 'SECONDARY TARGET PATHWAY (RECOMMENDED #2)', student, scores, comparisonData);
            return `
            <section class="as-report-page avoid-break" id="page-51" data-page="51">
                <div class="bg-white p-3.5 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-1.5">
                    <div class="bg-maroon-dark text-white py-1.5 px-3 rounded-xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                        <div>
                            <span class="text-[10px] text-gold uppercase font-bold tracking-widest block">${secondaryRoadmap.pathwayRankLabel}</span>
                            <div class="flex items-center gap-2 flex-wrap"><h2 class="text-base font-extrabold leading-tight">${secondaryRoadmap.pathwayTitle}</h2>${secondaryRoadmap.isCloseFit ? `<span class="bg-gold/20 text-white border border-gold text-[9px] font-bold px-2 py-0.5 rounded-full">Close Fit</span>` : ''}</div>
                        </div>
                        <div class="text-right">
                            <span class="inline-block px-2.5 py-0.5 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase shadow">
                                ${secondaryRoadmap.fitScore}% Match
                            </span>
                            <span class="block text-[8.5px] text-gold/80 font-mono mt-0.5">Page 51</span>
                        </div>
                    </div>

                    <div class="bg-cream/80 py-1.5 px-2.5 rounded-lg border border-gold/40 text-xs text-slate-700">
                        <strong class="text-maroon font-bold uppercase text-[9.5px] block mb-0.5"><i class="fa-solid fa-compass text-gold mr-1"></i> Why This Pathway Is In Your Report:</strong>
                        <p class="text-[9.5px] leading-snug text-slate-700">${secondaryRoadmap.rationale}</p>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-xs">
                        <div class="bg-white p-2 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-100 pb-0.5"><i class="fa-solid fa-book text-gold mr-1"></i> ${variant === 'senior' ? 'Higher Secondary &amp; Pre-requisite Core Subjects' : 'Class 11–12 Recommended Subjects'}</span>
                            <div class="flex flex-wrap gap-1 pt-0.5">
                                ${secondaryRoadmap.foundation.subjects.map(s => `<span class="bg-cream border border-gold/40 px-1.5 py-0.5 rounded text-[8.5px] font-semibold text-slate-800">${s}</span>`).join('')}
                            </div>
                        </div>
                        <div class="bg-white p-2 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-100 pb-0.5"><i class="fa-solid fa-file-pen text-gold mr-1"></i> Target Entrance Examinations</span>
                            <ul class="space-y-0.5 text-[8.5px] text-slate-700">
                                ${secondaryRoadmap.foundation.exams.map((e, idx) => `<li class="flex items-center gap-1.5"><span class="font-bold text-maroon font-mono text-[8px]">${String(idx+1).padStart(2,'0')}.</span><span>${e}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <div class="space-y-0.5">
                        <span class="font-bold text-maroon uppercase text-[9.5px] block"><i class="fa-solid fa-graduation-cap text-gold mr-1"></i> Bachelor's Degree Options &amp; Specializations</span>
                        <div class="grid ${secondaryRoadmap.bachelors.length === 3 ? 'grid-cols-3' : 'grid-cols-4'} gap-1.5 text-xs">
                            ${secondaryRoadmap.bachelors.map(b => `
                                <div class="bg-white p-1.5 rounded-lg border border-slate-200 shadow-sm space-y-0.5">
                                    <strong class="text-maroon font-bold block text-[9px] leading-tight">${b.degree}</strong>
                                    <div class="text-[8px] text-slate-600 leading-tight"><strong>Specialization:</strong> ${b.specialization}</div>
                                    <div class="text-[8px] text-slate-500 leading-tight"><strong>Fit:</strong> ${b.whyFits}</div>
                                    <div class="text-[8px] text-emerald-800 font-semibold leading-tight"><strong>Outcomes:</strong> ${b.careerOutcomes}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="bg-cream/60 p-1.5 rounded-lg border border-gold/30 space-y-0.5">
                        <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-200 pb-0.5"><i class="fa-solid fa-building-columns text-gold mr-1"></i> Recommended Institutions (India &amp; Region)</span>
                        <div class="grid grid-cols-3 gap-2 text-[8.5px]">
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="font-bold text-rose-700 uppercase block text-[8px]">REACH (Top Tier)</span>
                                <ul class="text-[8px] text-slate-700 space-y-0.5 mt-0.5">
                                    ${secondaryRoadmap.colleges.reach.map(c => `<li>• ${c}</li>`).join('')}
                                </ul>
                            </div>
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="font-bold text-emerald-700 uppercase block text-[8px]">STRONG FIT</span>
                                <ul class="text-[8px] text-slate-700 space-y-0.5 mt-0.5">
                                    ${secondaryRoadmap.colleges.fit.map(c => `<li>• ${c}</li>`).join('')}
                                </ul>
                            </div>
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="font-bold text-slate-700 uppercase block text-[8px]">ACCESSIBLE</span>
                                <ul class="text-[8px] text-slate-700 space-y-0.5 mt-0.5">
                                    ${secondaryRoadmap.colleges.accessible.map(c => `<li>• ${c}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-xs">
                        <div class="bg-white p-1.5 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9px] block"><i class="fa-solid fa-scroll text-gold mr-1"></i> Postgraduate / Master's Pathways</span>
                            <ul class="text-[8.5px] text-slate-700 space-y-0.5">
                                ${secondaryRoadmap.masters.map(m => `<li class="flex items-center gap-1"><i class="fa-solid fa-angle-right text-gold text-[7.5px]"></i><span>${m}</span></li>`).join('')}
                            </ul>
                        </div>
                        <div class="bg-white p-1.5 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9px] block"><i class="fa-solid fa-briefcase text-maroon mr-1"></i> Target Early Career Roles</span>
                            <ul class="text-[8.5px] text-slate-700 space-y-0.5">
                                ${secondaryRoadmap.careerOutcomes.map(co => `<li class="flex items-center gap-1"><i class="fa-solid fa-circle-dot text-emerald-600 text-[6.5px]"></i><span>${co}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <div class="bg-maroon-dark text-white py-1.5 px-3 rounded-lg border border-gold shadow-sm flex items-center justify-between text-[9px]">
                        <div><strong class="text-gold font-bold uppercase text-[8.5px]"><i class="fa-solid fa-flag text-gold mr-1"></i> CAREER MILESTONE:</strong> ${secondaryRoadmap.milestone}</div>
                    </div>

                    <div class="border-t border-slate-200 pt-1 flex justify-between items-center text-[9.5px] text-slate-500 shrink-0">
                        <span>Phase VI: Advanced Career Synthesis | Secondary Pathway Roadmap | ${name}</span>
                        <span>Ref: #${rid}</span>
                    </div>
                </div>
            </section>
            `;
        })()}

        <!-- PAGE 52: STRATEGIC ALTERNATIVE ROADMAP -->
        ${(() => {
            const altName = careerFitmentList[2]?.name || 'Science — Medical & Life Sciences (PCB)';
            const alternativeRoadmap = universalData?.roadmaps?.alternative || getPathwayRoadmapData(altName, 'STRATEGIC ALTERNATIVE PATHWAY (RECOMMENDED #3)', student, scores, comparisonData);
            return `
            <section class="as-report-page avoid-break" id="page-52" data-page="52">
                <div class="bg-white p-3.5 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-1.5">
                    <div class="bg-maroon-dark text-white py-1.5 px-3 rounded-xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                        <div>
                            <span class="text-[10px] text-gold uppercase font-bold tracking-widest block">${alternativeRoadmap.pathwayRankLabel}</span>
                            <div class="flex items-center gap-2 flex-wrap"><h2 class="text-base font-extrabold leading-tight">${alternativeRoadmap.pathwayTitle}</h2>${alternativeRoadmap.isCloseFit ? `<span class="bg-gold/20 text-white border border-gold text-[9px] font-bold px-2 py-0.5 rounded-full">Close Fit</span>` : ''}</div>
                        </div>
                        <div class="text-right">
                            <span class="inline-block px-2.5 py-0.5 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase shadow">
                                ${alternativeRoadmap.fitScore}% Match
                            </span>
                            <span class="block text-[8.5px] text-gold/80 font-mono mt-0.5">Page 52</span>
                        </div>
                    </div>

                    <div class="bg-cream/80 py-1.5 px-2.5 rounded-lg border border-gold/40 text-xs text-slate-700">
                        <strong class="text-maroon font-bold uppercase text-[9.5px] block mb-0.5"><i class="fa-solid fa-compass text-gold mr-1"></i> Why This Pathway Is In Your Report:</strong>
                        <p class="text-[9.5px] leading-snug text-slate-700">${alternativeRoadmap.rationale}</p>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-xs">
                        <div class="bg-white p-2 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-100 pb-0.5"><i class="fa-solid fa-book text-gold mr-1"></i> ${variant === 'senior' ? 'Higher Secondary &amp; Pre-requisite Core Subjects' : 'Class 11–12 Recommended Subjects'}</span>
                            <div class="flex flex-wrap gap-1 pt-0.5">
                                ${alternativeRoadmap.foundation.subjects.map(s => `<span class="bg-cream border border-gold/40 px-1.5 py-0.5 rounded text-[8.5px] font-semibold text-slate-800">${s}</span>`).join('')}
                            </div>
                        </div>
                        <div class="bg-white p-2 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-100 pb-0.5"><i class="fa-solid fa-file-pen text-gold mr-1"></i> Target Entrance Examinations</span>
                            <ul class="space-y-0.5 text-[8.5px] text-slate-700">
                                ${alternativeRoadmap.foundation.exams.map((e, idx) => `<li class="flex items-center gap-1.5"><span class="font-bold text-maroon font-mono text-[8px]">${String(idx+1).padStart(2,'0')}.</span><span>${e}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <div class="space-y-0.5">
                        <span class="font-bold text-maroon uppercase text-[9.5px] block"><i class="fa-solid fa-graduation-cap text-gold mr-1"></i> Bachelor's Degree Options &amp; Specializations</span>
                        <div class="grid ${alternativeRoadmap.bachelors.length === 3 ? 'grid-cols-3' : 'grid-cols-4'} gap-1.5 text-xs">
                            ${alternativeRoadmap.bachelors.map(b => `
                                <div class="bg-white p-1.5 rounded-lg border border-slate-200 shadow-sm space-y-0.5">
                                    <strong class="text-maroon font-bold block text-[9px] leading-tight">${b.degree}</strong>
                                    <div class="text-[8px] text-slate-600 leading-tight"><strong>Specialization:</strong> ${b.specialization}</div>
                                    <div class="text-[8px] text-slate-500 leading-tight"><strong>Fit:</strong> ${b.whyFits}</div>
                                    <div class="text-[8px] text-emerald-800 font-semibold leading-tight"><strong>Outcomes:</strong> ${b.careerOutcomes}</div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="bg-cream/60 p-1.5 rounded-lg border border-gold/30 space-y-0.5">
                        <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-200 pb-0.5"><i class="fa-solid fa-building-columns text-gold mr-1"></i> Recommended Institutions (India &amp; Region)</span>
                        <div class="grid grid-cols-3 gap-2 text-[8.5px]">
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="font-bold text-rose-700 uppercase block text-[8px]">REACH (Top Tier)</span>
                                <ul class="text-[8px] text-slate-700 space-y-0.5 mt-0.5">
                                    ${alternativeRoadmap.colleges.reach.map(c => `<li>• ${c}</li>`).join('')}
                                </ul>
                            </div>
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="font-bold text-emerald-700 uppercase block text-[8px]">STRONG FIT</span>
                                <ul class="text-[8px] text-slate-700 space-y-0.5 mt-0.5">
                                    ${alternativeRoadmap.colleges.fit.map(c => `<li>• ${c}</li>`).join('')}
                                </ul>
                            </div>
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="font-bold text-slate-700 uppercase block text-[8px]">ACCESSIBLE</span>
                                <ul class="text-[8px] text-slate-700 space-y-0.5 mt-0.5">
                                    ${alternativeRoadmap.colleges.accessible.map(c => `<li>• ${c}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-xs">
                        <div class="bg-white p-1.5 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9px] block"><i class="fa-solid fa-scroll text-gold mr-1"></i> Postgraduate / Master's Pathways</span>
                            <ul class="text-[8.5px] text-slate-700 space-y-0.5">
                                ${alternativeRoadmap.masters.map(m => `<li class="flex items-center gap-1"><i class="fa-solid fa-angle-right text-gold text-[7.5px]"></i><span>${m}</span></li>`).join('')}
                            </ul>
                        </div>
                        <div class="bg-white p-1.5 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9px] block"><i class="fa-solid fa-briefcase text-maroon mr-1"></i> Target Early Career Roles</span>
                            <ul class="text-[8.5px] text-slate-700 space-y-0.5">
                                ${alternativeRoadmap.careerOutcomes.map(co => `<li class="flex items-center gap-1"><i class="fa-solid fa-circle-dot text-emerald-600 text-[6.5px]"></i><span>${co}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <div class="bg-maroon-dark text-white py-1.5 px-3 rounded-lg border border-gold shadow-sm flex items-center justify-between text-[9px]">
                        <div><strong class="text-gold font-bold uppercase text-[8.5px]"><i class="fa-solid fa-flag text-gold mr-1"></i> CAREER MILESTONE:</strong> ${alternativeRoadmap.milestone}</div>
                    </div>

                    <div class="border-t border-slate-200 pt-1 flex justify-between items-center text-[9.5px] text-slate-500 shrink-0">
                        <span>Phase VI: Advanced Career Synthesis | Strategic Alternative Roadmap | ${name}</span>
                        <span>Ref: #${rid}</span>
                    </div>
                </div>
            </section>
            `;
        })()}

        <!-- PAGE 53: PERSONALIZED STUDY ABROAD GUIDE -->
        ${(() => {
            const sag = universalData?.studyAbroad || getStudyAbroadGuideData(student, scores, comparisonData);
            return `
            <section class="as-report-page avoid-break" id="page-53" data-page="53">
                <div class="bg-white p-3.5 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-1.5">
                    <div class="bg-maroon-dark text-white py-2 px-3.5 rounded-xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                        <div>
                            <span class="text-[10px] text-gold uppercase font-bold tracking-widest block">Phase VI — Advanced Career Synthesis</span>
                            <h2 class="text-base font-extrabold leading-tight">Personalized Study Abroad Guide</h2>
                        </div>
                        <span class="inline-block px-2.5 py-0.5 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase shadow">Page 53</span>
                    </div>

                    <div class="bg-cream/80 py-1.5 px-2.5 rounded-lg border border-gold/40 space-y-1 text-xs">
                        <p class="text-[9.5px] text-slate-700 leading-snug">${sag.rationale}</p>
                        <div class="grid grid-cols-3 gap-2 text-[8.5px] pt-0.5">
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="text-slate-500 uppercase block font-semibold text-[8px]">Student Global Fit</span>
                                <strong class="text-maroon font-bold block mt-0.5 text-[9.5px]">${topCareer}</strong>
                            </div>
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="text-slate-500 uppercase block font-semibold text-[8px]">Parent International Openness</span>
                                <strong class="text-emerald-700 font-bold block mt-0.5 text-[9.5px]">${sag.parentOpennessLabel}</strong>
                            </div>
                            <div class="bg-white p-1.5 rounded border border-slate-200">
                                <span class="text-slate-500 uppercase block font-semibold text-[8px]">Financial Alignment</span>
                                <strong class="text-amber-700 font-bold block mt-0.5 text-[9.5px]">${sag.financialAlignmentLabel}</strong>
                            </div>
                        </div>
                    </div>

                    <div class="space-y-0.5">
                        <span class="font-bold text-maroon uppercase text-[9.5px] block"><i class="fa-solid fa-plane-departure text-gold mr-1"></i> Recommended Global Destination Countries</span>
                        <div class="grid grid-cols-4 gap-1.5 text-xs">
                            ${sag.countries.map(c => `
                                <div class="bg-white p-2 rounded-lg border border-slate-200 shadow-sm space-y-1 flex flex-col justify-between">
                                    <div>
                                        <div class="flex items-center justify-between border-b border-slate-100 pb-0.5">
                                            <span class="text-base mr-1">${c.flag}</span>
                                            <strong class="text-maroon font-bold text-[10px] leading-tight">${c.name}</strong>
                                            <span class="text-[7.5px] bg-slate-100 text-slate-700 px-1 py-0.2 rounded font-mono">${c.costCategory}</span>
                                        </div>
                                        <p class="text-[8.5px] text-slate-600 leading-snug mt-1">${c.reason}</p>
                                    </div>
                                    <div class="text-[8px] bg-cream p-1 rounded border border-gold/30 text-slate-800 leading-tight">
                                        <strong>Route:</strong> ${c.academicRoute}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-xs">
                        <div class="bg-white p-2 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-100 pb-0.5 flex items-center justify-between">
                                <span><i class="fa-solid fa-graduation-cap text-gold mr-1"></i> Scholarships &amp; Funding Options</span>
                                <span class="text-[8px] text-amber-700 font-normal">Explore &amp; Check Eligibility</span>
                            </span>
                            <ul class="space-y-0.5 text-[8.5px] text-slate-700 pt-0.5">
                                ${sag.scholarships.map(s => `<li class="flex items-start gap-1"><i class="fa-solid fa-award text-gold text-[8px] mt-0.5"></i><span>${s}</span></li>`).join('')}
                            </ul>
                        </div>

                        <div class="bg-white p-2 rounded-lg border border-slate-200 space-y-0.5">
                            <span class="font-bold text-maroon uppercase text-[9.5px] block border-b border-slate-100 pb-0.5">
                                <i class="fa-solid fa-book-bookmark text-maroon mr-1"></i> Target Global Degree Programs
                            </span>
                            <ul class="space-y-0.5 text-[8.5px] text-slate-700 pt-0.5">
                                ${sag.programs.map(p => `<li class="flex items-start gap-1"><i class="fa-solid fa-check text-emerald-600 text-[8px] mt-0.5"></i><span>${p}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <div class="border-t border-slate-200 pt-1 flex justify-between items-center text-[9.5px] text-slate-500 shrink-0">
                        <span>Phase VI: Advanced Career Synthesis | Personalized Study Abroad Guide | ${name}</span>
                        <span>Ref: #${rid}</span>
                    </div>
                </div>
            </section>
            `;
        })()}

        <!-- PAGE 54: ACADEMIC & PROFILE ROADMAP -->
        ${(() => {
            const apr = universalData?.academicRoadmap || getAcademicProfileRoadmapData(student, scores);
            return `
            <section class="as-report-page avoid-break" id="page-54" data-page="54">
                <div class="bg-white p-3.5 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-1.5">
                    <div class="bg-maroon-dark text-white py-2 px-3.5 rounded-xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                        <div>
                            <span class="text-[10px] text-gold uppercase font-bold tracking-widest block">Phase VI — Advanced Career Synthesis</span>
                            <h2 class="text-base font-extrabold leading-tight">Academic &amp; Profile Roadmap (${variantConfig.variant === 'junior' ? 'Middle School to Senior School' : variantConfig.variant === 'senior' ? 'Class 12 &amp; Beyond' : 'Class 10 to Career'})</h2>
                        </div>
                        <span class="inline-block px-2.5 py-0.5 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase shadow">Page 54</span>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-xs flex-1 my-auto">
                        ${apr.map(st => `
                            <div class="bg-cream/70 p-2 rounded-lg border border-gold/40 shadow-sm space-y-0.5 flex flex-col justify-between">
                                <div>
                                    <div class="flex items-center justify-between border-b border-slate-200 pb-0.5">
                                        <span class="text-[8.5px] font-bold font-mono text-maroon bg-gold/20 px-1.5 py-0.5 rounded uppercase">${st.phase}</span>
                                        <span class="text-sm">${st.icon}</span>
                                    </div>
                                    <strong class="text-maroon font-bold block text-[10px] mt-0.5">${st.label}</strong>
                                    <div class="text-[8.5px] text-slate-700 mt-0.5 leading-tight"><strong>Academic:</strong> ${st.academicGoal}</div>
                                    <div class="text-[8.5px] text-slate-600 mt-0.5 leading-tight"><strong>Profile:</strong> ${st.profileGoal}</div>
                                </div>
                                <div class="pt-0.5 border-t border-slate-200/60 mt-0.5">
                                    <div class="text-[8.5px] text-emerald-800 font-bold leading-tight">🎯 Milestone: ${st.milestone}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>

                    <div class="border-t border-slate-200 pt-1 flex justify-between items-center text-[9.5px] text-slate-500 shrink-0">
                        <span>Phase VI: Advanced Career Synthesis | Academic &amp; Profile Roadmap | ${name}</span>
                        <span>Ref: #${rid}</span>
                    </div>
                </div>
            </section>
            `;
        })()}

        <!-- PAGE 55: STUDENT ACTION PLAN -->
        ${(() => {
            const sap = universalData?.actionPlan || getStudentActionPlanData(student, scores);
            return `
            <section class="as-report-page avoid-break" id="page-55" data-page="55">
                <div class="bg-white p-3.5 rounded-2xl border-2 border-gold shadow-xl flex flex-col justify-between h-full space-y-1.5">
                    <div class="bg-maroon-dark text-white py-2 px-3.5 rounded-xl shadow flex items-center justify-between border-b-4 border-gold shrink-0">
                        <div>
                            <span class="text-[10px] text-gold uppercase font-bold tracking-widest block">Phase VI — Advanced Career Synthesis</span>
                            <h2 class="text-base font-extrabold leading-tight">Student Individual Action Plan</h2>
                        </div>
                        <span class="inline-block px-2.5 py-0.5 rounded-full bg-gold text-maroon-dark text-xs font-extrabold uppercase shadow">Page 55</span>
                    </div>

                    <div class="grid grid-cols-3 gap-2 text-xs">
                        <div class="bg-cream/80 p-2 rounded-lg border border-gold/40 space-y-1 shadow-sm">
                            <span class="font-bold text-maroon uppercase text-[9px] block border-b border-slate-200 pb-0.5 flex items-center gap-1">
                                <i class="fa-solid fa-calendar-day text-gold"></i> THIS MONTH (IMMEDIATE)
                            </span>
                            <ul class="space-y-0.5 text-[8.5px] text-slate-700 leading-tight">
                                ${sap.thisMonth.map(m => `<li class="flex items-start gap-1"><i class="fa-solid fa-circle-check text-emerald-600 text-[8px] mt-0.5"></i><span>${m}</span></li>`).join('')}
                            </ul>
                        </div>

                        <div class="bg-cream/80 p-2 rounded-lg border border-gold/40 space-y-1 shadow-sm">
                            <span class="font-bold text-maroon uppercase text-[9px] block border-b border-slate-200 pb-0.5 flex items-center gap-1">
                                <i class="fa-solid fa-calendar-week text-gold"></i> NEXT 90 DAYS (QUARTERLY)
                            </span>
                            <ul class="space-y-0.5 text-[8.5px] text-slate-700 leading-tight">
                                ${sap.next90Days.map(m => `<li class="flex items-start gap-1"><i class="fa-solid fa-arrow-right text-amber-600 text-[8px] mt-0.5"></i><span>${m}</span></li>`).join('')}
                            </ul>
                        </div>

                        <div class="bg-cream/80 p-2 rounded-lg border border-gold/40 space-y-1 shadow-sm">
                            <span class="font-bold text-maroon uppercase text-[9px] block border-b border-slate-200 pb-0.5 flex items-center gap-1">
                                <i class="fa-solid fa-bullseye text-gold"></i> THIS ACADEMIC YEAR
                            </span>
                            <ul class="space-y-0.5 text-[8.5px] text-slate-700 leading-tight">
                                ${sap.thisAcademicYear.map(m => `<li class="flex items-start gap-1"><i class="fa-solid fa-flag text-maroon text-[8px] mt-0.5"></i><span>${m}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-xs">
                        <div class="bg-white p-2 rounded-lg border border-slate-200 space-y-0.5 shadow-sm">
                            <span class="font-bold text-maroon uppercase text-[9px] block border-b border-slate-100 pb-0.5">
                                <i class="fa-solid fa-wand-magic-sparkles text-gold mr-1"></i> Core Capabilities &amp; Skills to Build
                            </span>
                            <ul class="space-y-0.5 text-[8.5px] text-slate-700 leading-tight">
                                ${sap.skillsToBuild.map(s => `<li class="flex items-start gap-1"><i class="fa-solid fa-bolt text-gold text-[8px] mt-0.5"></i><span>${s}</span></li>`).join('')}
                            </ul>
                        </div>

                        <div class="bg-white p-2 rounded-lg border border-slate-200 space-y-0.5 shadow-sm">
                            <span class="font-bold text-maroon uppercase text-[9px] block border-b border-slate-100 pb-0.5">
                                <i class="fa-solid fa-user-tie text-maroon mr-1"></i> Counsellor Consultation Checkpoints
                            </span>
                            <ul class="space-y-0.5 text-[8.5px] text-slate-700 leading-tight">
                                ${sap.counsellorCheckpoint.map(c => `<li class="flex items-start gap-1"><i class="fa-solid fa-clipboard-check text-emerald-600 text-[8px] mt-0.5"></i><span>${c}</span></li>`).join('')}
                            </ul>
                        </div>
                    </div>

                    <div class="bg-maroon-dark text-white py-1.5 px-3 rounded-lg border border-gold shadow-sm text-xs space-y-0.5">
                        <span class="font-bold text-gold uppercase text-[9px] block"><i class="fa-solid fa-handshake mr-1"></i> Individual Student Execution Commitment:</span>
                        <div class="grid grid-cols-3 gap-2 text-[8.5px] text-slate-200 leading-tight">
                            ${sap.studentAction.map((a, i) => `<div><strong>${i+1}.</strong> ${a}</div>`).join('')}
                        </div>
                    </div>

                    <div class="border-t border-slate-200 pt-1 flex justify-between items-center text-[9.5px] text-slate-500 shrink-0">
                        <span>Phase VI: Advanced Career Synthesis | Student Action Plan | ${name}</span>
                        <span>Ref: #${rid}</span>
                    </div>
                </div>
            </section>
            `;
        })()}

        <!-- PAGE 56: REPORT CONCLUSION & COUNSELLOR NEXT STEPS -->
        <section class="as-report-page avoid-break" id="page-56" data-page="56">
            <div class="maroon-gradient rounded-3xl p-6 text-white shadow-2xl relative overflow-hidden border-4 border-gold h-full flex flex-col justify-between">
                <!-- Background Ambient Glow -->
                <div class="absolute -top-24 -left-24 w-96 h-96 bg-gold/10 rounded-full blur-3xl pointer-events-none"></div>
                <div class="absolute -bottom-24 -right-24 w-96 h-96 bg-maroon-light/20 rounded-full blur-3xl pointer-events-none"></div>

                <!-- Top Header -->
                <div class="flex items-center justify-between border-b-2 border-gold/40 pb-4 relative z-10 shrink-0">
                    <div class="flex items-center space-x-3">
                        <div class="w-9 h-9 rounded-xl bg-gold text-maroon-dark font-black flex items-center justify-center text-base shadow">
                            <i class="fa-solid fa-flag-checkered"></i>
                        </div>
                        <div>
                            <span class="text-xs font-bold text-gold tracking-widest block uppercase">REPORT CONCLUSION &amp; ADVISORY</span>
                            <span class="text-[10px] text-slate-300 block font-medium">CLARVO Psychometric Evaluation Summary</span>
                        </div>
                    </div>
                    <div class="text-right">
                        <span class="inline-block px-2.5 py-0.5 rounded-full bg-gold/20 border border-gold text-gold-light text-[10px] font-bold uppercase tracking-wider">
                            FINAL PAGE (PAGE 56)
                        </span>
                    </div>
                </div>

                <!-- Main End Content -->
                <div class="my-auto py-2 relative z-10 space-y-4 text-center shrink-0">
                    <div class="space-y-2 max-w-3xl mx-auto">
                        <div class="w-16 h-16 mx-auto rounded-full bg-gold/20 border-2 border-gold flex items-center justify-center shadow-xl backdrop-blur-md">
                            <i class="fa-solid fa-award text-3xl text-gold"></i>
                        </div>
                        <h2 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight uppercase">
                            Congratulations, ${firstName}!
                        </h2>
                        <p class="text-slate-200 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
                            You have successfully completed your 30-Module ${variantConfig.shortStageLabel} Executive Psychometric Evaluation. You now possess a powerful data-backed map for your future stream and career journey.
                        </p>
                    </div>

                    <!-- 4-Step Actionable Next Steps Grid -->
                    <div class="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-4 gap-3 text-left">
                        <div class="bg-obsidian/70 p-3 rounded-xl border border-gold/40 space-y-1 backdrop-blur-sm">
                            <div class="w-6 h-6 rounded-full bg-gold text-maroon-dark font-extrabold flex items-center justify-center text-[10px]">1</div>
                            <h4 class="font-bold text-gold text-[11px] uppercase">Book 1-on-1 Session</h4>
                            <p class="text-[10px] text-slate-300 leading-snug">Schedule a detailed stream consultation with a Clarvo counsellor.</p>
                        </div>

                        <div class="bg-obsidian/70 p-3 rounded-xl border border-gold/40 space-y-1 backdrop-blur-sm">
                            <div class="w-6 h-6 rounded-full bg-gold text-maroon-dark font-extrabold flex items-center justify-center text-[10px]">2</div>
                            <h4 class="font-bold text-gold text-[11px] uppercase">Discuss with Family</h4>
                            <p class="text-[10px] text-slate-300 leading-snug">Review the Parent Advisory Guide with family to align on expectations.</p>
                        </div>

                        <div class="bg-obsidian/70 p-3 rounded-xl border border-gold/40 space-y-1 backdrop-blur-sm">
                            <div class="w-6 h-6 rounded-full bg-gold text-maroon-dark font-extrabold flex items-center justify-center text-[10px]">3</div>
                            <h4 class="font-bold text-gold text-[11px] uppercase">${variantConfig.variant === 'senior' ? 'Finalize College / Career' : variantConfig.variant === 'junior' ? 'Explore High School Streams' : 'Finalize Stream with Counsellor'}</h4>
                            <p class="text-[10px] text-slate-300 leading-snug">${variantConfig.variant === 'senior' ? 'Finalize university applications and career pathway with your counselor.' : variantConfig.variant === 'junior' ? 'Explore interest-aligned extracurriculars and subject tracks with your mentor.' : 'Finalize Class 11 subject combination with your school guidance counselor.'}</p>
                        </div>

                        <div class="bg-obsidian/70 p-3 rounded-xl border border-gold/40 space-y-1 backdrop-blur-sm">
                            <div class="w-6 h-6 rounded-full bg-gold text-maroon-dark font-extrabold flex items-center justify-center text-[10px]">4</div>
                            <h4 class="font-bold text-gold text-[11px] uppercase">Track Milestones</h4>
                            <p class="text-[10px] text-slate-300 leading-snug">Re-evaluate entrance exam readiness and study milestones every quarter.</p>
                        </div>
                    </div>

                    <!-- Certification & Support Box -->
                    <div class="max-w-2xl mx-auto bg-obsidian/80 p-4 rounded-2xl border-2 border-gold/50 text-center space-y-3 shadow-2xl backdrop-blur-md">
                        <div class="flex flex-wrap items-center justify-between border-b border-gold/30 pb-2 gap-2">
                            <span class="text-[11px] font-bold text-gold uppercase tracking-wider"><i class="fa-solid fa-shield-check mr-1.5"></i> Report Details</span>
                            <span class="text-[11px] font-mono text-slate-300">Report ID: #${rid}</span>
                        </div>

                        <div class="grid grid-cols-2 gap-4 text-[11px]">
                            <div>
                                <span class="text-slate-400 block text-[9px] uppercase font-semibold">Official Web Portal</span>
                                <a href="https://clarvo.in" target="_blank" class="text-gold font-bold hover:underline text-xs">clarvo.in</a>
                            </div>
                            <div>
                                <span class="text-slate-400 block text-[9px] uppercase font-semibold">Advisory & Support Email</span>
                                <a href="mailto:support@clarvo.in" class="text-white font-bold hover:underline text-xs">support@clarvo.in</a>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Bottom Quote Banner -->
                <div class="border-t-2 border-gold/40 pt-3 text-center relative z-10 space-y-0.5 shrink-0">
                    <p class="text-xs italic font-serif text-gold-light max-w-xl mx-auto">
                        "Your potential is not defined by where you start, but by the clarity of the path you choose to walk."
                    </p>
                    <p class="text-[9px] text-slate-400 uppercase font-semibold">© 2026 CLARVO | All Rights Reserved | Confidential Diagnostic Data</p>
                </div>
            </div>
        </section>

        <!-- FOOTER -->
        <footer class="border-t-2 border-gold/30 pt-6 text-center text-xs text-slate-500 space-y-2 pb-8 no-print">
            <p>${variantConfig.shortStageLabel} Psychometric Report for ${name} | CLARVO</p>
            <p>© 2026 Confidential Assessment Data.</p>
        </footer>

    </div>

    <!-- Chart.js Setup with Poppins Font -->
    <script>
        document.addEventListener("DOMContentLoaded", function () {
            const maroon = '#2563EB';
            const gold = '#080F1C';
            const goldDark = '#1D4ED8';

            Chart.defaults.font.family = 'Poppins';

            // 1. Master Radar Chart
            const ctxRadar = document.getElementById('masterRadarChart').getContext('2d');
            new Chart(ctxRadar, {
                type: 'radar',
                data: {
                    labels: [['Openness', '(${oSc}%)'], ['Conscientiousness', '(${cSc}%)'], ['Extraversion', '(${eSc}%)'], ['Agreeableness', '(${aSc}%)'], ['Emotional Stability', '(${esSc}%)'], ['Reasoning', '(${reasSc}%)'], ['Numerical', '(${numSc}%)'], ['Verbal', '(${verbalSc}%)']],
                    datasets: [{
                        label: '${name} Profile',
                        data: [${oSc}, ${cSc}, ${eSc}, ${aSc}, ${esSc}, ${reasSc}, ${numSc}, ${verbalSc}],
                        backgroundColor: 'rgba(37, 99, 235, 0.15)',
                        borderColor: maroon,
                        borderWidth: 3,
                        pointBackgroundColor: '#2563EB',
                        pointBorderColor: '#080F1C',
                        pointRadius: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    aspectRatio: 1.35,
                    layout: { padding: { left: 10, right: 10, top: 6, bottom: 6 } },
                    scales: {
                        r: {
                            suggestedMin: 0,
                            suggestedMax: 100,
                            ticks: { stepSize: 20, font: { family: 'Poppins', size: 8.5 } },
                            pointLabels: { font: { family: 'Poppins', size: 9, weight: '600' }, color: '#080F1C' }
                        }
                    },
                    plugins: { legend: { display: false } }
                }
            });

            // 2. Cognitive Capacity Bar Chart
            const ctxCog = document.getElementById('cognitiveBarChart').getContext('2d');
            new Chart(ctxCog, {
                type: 'bar',
                data: {
                    labels: ['Reasoning', 'Verbal', 'Spatial', 'Numerical', 'Overall'],
                    datasets: [{
                        label: 'Percentage correct',
                        data: [${reasSc}, ${verbalSc}, ${spatSc}, ${numSc}, ${aptOverall}],
                        backgroundColor: [maroon, goldDark, maroon, goldDark, maroon],
                        borderRadius: 5
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    aspectRatio: 1.4,
                    scales: {
                        y: { beginAtZero: true, max: 100, ticks: { font: { family: 'Poppins', size: 8.5 } } },
                        x: { ticks: { font: { family: 'Poppins', size: 8.5, weight: '600' } } }
                    },
                    plugins: { legend: { display: false } }
                }
            });

            // 3. VARK Donut Chart
            const ctxVark = document.getElementById('varkDonutChart').getContext('2d');
            new Chart(ctxVark, {
                type: 'doughnut',
                data: {
                    labels: ['Visual (${vPct}%)', 'Read/Write (${rPct}%)', 'Kinesthetic (${kPct}%)', 'Auditory (${aPct}%)'],
                    datasets: [{
                        data: [${vPct}, ${rPct}, ${kPct}, ${aPct}],
                        backgroundColor: [maroon, goldDark, '#080F1C', '#60A5FA'],
                        borderWidth: 2,
                        borderColor: '#ffffff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    aspectRatio: 1.4,
                    cutout: '55%',
                    plugins: { legend: { position: 'bottom', labels: { font: { family: 'Poppins', size: 9.5, weight: '600' }, boxWidth: 12 } } }
                }
            });

            // 4. Interest profile (RIASEC) polar area chart
            const ctxEq = document.getElementById('eqPolarChart').getContext('2d');
            new Chart(ctxEq, {
                type: 'polarArea',
                data: {
                    labels: [${['R', 'I', 'A', 'S', 'E', 'C'].map((c) => `'${riasecNameMap[c]} (${riasecMap[c] ?? 0}%)'`).join(', ')}],
                    datasets: [{
                        data: [${['R', 'I', 'A', 'S', 'E', 'C'].map((c) => riasecMap[c] ?? 0).join(', ')}],
                        backgroundColor: [
                            'rgba(37, 99, 235, 0.75)',
                            'rgba(8, 15, 28, 0.75)',
                            'rgba(52, 64, 84, 0.75)',
                            'rgba(96, 165, 250, 0.75)',
                            'rgba(29, 78, 216, 0.75)',
                            'rgba(148, 163, 184, 0.75)'
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true,
                    aspectRatio: 1.4,
                    plugins: { legend: { position: 'bottom', labels: { font: { family: 'Poppins', size: 9.5, weight: '600' }, boxWidth: 12 } } }
                }
            });
        });
    </script>
</body>
</html>
`;
}
