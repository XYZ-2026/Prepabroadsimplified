'use client';

import React, { useState } from 'react';
import { FileText, Download, ChevronRight, ChevronLeft } from 'lucide-react';
import { Container, SectionHeading, Button } from './primitives';
import { SAMPLE_SCORES, SAMPLE_STUDENT_10 } from '@/config/sample-report-data.config';
import { aptitudeBandLabel } from '@/app/(main)/psychometric-test/class10_report_modules';

// Every number on this preview comes from the same sample student as the downloadable sample report.

interface DossierPage {
  id: string;
  title: string;
  shortLabel: string;
  tagline: string;
}

const DOSSIER_PAGES: DossierPage[] = [
  {
    id: 'aptitude',
    title: 'Aptitude scores',
    shortLabel: 'Aptitude',
    tagline: 'Percentage of questions answered correctly in each aptitude section.',
  },
  {
    id: 'fit',
    title: 'Top-ranked options',
    shortLabel: 'Best-fit options',
    tagline: "How well each option fits the student's interest, aptitude and personality answers.",
  },
  {
    id: 'riasec',
    title: 'Career interests (Holland RIASEC)',
    shortLabel: 'Career interests',
    tagline: "How often the student chose each of Holland's six interest types when it was offered.",
  },
  {
    id: 'roadmap',
    title: 'Action plan from Class 10 to Class 12',
    shortLabel: 'Action plan',
    tagline: 'Year-by-year milestones from stream choice to university applications.',
  },
];

const APTITUDE_AREAS: [string, number, string][] = [
  ['Reasoning', SAMPLE_SCORES.aptitude.reasoning, 'Series, logical statements, arrangements and codes.'],
  ['Numerical', SAMPLE_SCORES.aptitude.numerical, 'Percentages, ratios, equations, averages and word problems.'],
  ['Verbal', SAMPLE_SCORES.aptitude.verbal, 'Vocabulary, analogies, grammar and reading inference.'],
  ['Spatial', SAMPLE_SCORES.aptitude.spatial, 'Picturing shapes, rotations, reflections and 3D objects.'],
];

const RIASEC_INFO: Record<string, [string, string]> = {
  R: ['Realistic', 'Building, repairing and working with tools or machines.'],
  I: ['Investigative', 'Experiments, research and solving problems.'],
  A: ['Artistic', 'Drawing, writing, music, design and performing.'],
  S: ['Social', 'Teaching, caring for and helping people.'],
  E: ['Enterprising', 'Leading, persuading and starting projects.'],
  C: ['Conventional', 'Organising information, records and numbers.'],
};

const TOP_INTERESTS = Object.entries(SAMPLE_SCORES.riasec || {}).sort((a, b) => b[1] - a[1]).slice(0, 3);
const INTEREST_RANK = ['Strongest interest', 'Second interest', 'Third interest'];

const PLAN: [string, string, string][] = [
  ['Class 10', 'Choose a stream with the family', 'Compare the top two options with school marks, try a short project in each, and agree the stream together.'],
  ['Class 11', 'Build skills and explore', 'Start entrance or SAT preparation, take on a mentored research or coding project, and join one related club.'],
  ['Class 12', 'Shortlist and apply', 'Build a balanced university list, write application essays, and file scholarship applications on time.'],
];

function ScoreBar({ value }: { value: number }) {
  return (
    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
      <div className="h-full bg-[#1258DE] rounded-full" style={{ width: `${value}%` }} />
    </div>
  );
}

export default function DeskReportDossier() {
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [downloading, setDownloading] = useState(false);

  const activePage = DOSSIER_PAGES[activePageIdx];
  const overall = SAMPLE_SCORES.aptitude.overall;

  const handleDownloadSamplePDF = async () => {
    try {
      setDownloading(true);
      const res = await fetch('/api/reports/sample-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isSample: true,
          reportType: 'executive',
          assessmentType: 'grade10',
          variant: 'grade10',
          student: {
            name: `${SAMPLE_STUDENT_10.name} (Sample)`,
            grade: SAMPLE_STUDENT_10.grade,
            school: SAMPLE_STUDENT_10.school,
            city: SAMPLE_STUDENT_10.city,
            date: 'Academic Year 2026',
            reportId: 'CLARVO-X10-SAMPLE',
          },
        }),
      });

      if (!res.ok) throw new Error('PDF generation error');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'CLARVO_Sample_Class10_Executive_Report.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 15000);
    } catch {
      window.location.href = '/sample-report?type=grade10';
    } finally {
      setDownloading(false);
    }
  };

  const handlePrevPage = () => {
    setActivePageIdx((prev) => (prev > 0 ? prev - 1 : DOSSIER_PAGES.length - 1));
  };

  const handleNextPage = () => {
    setActivePageIdx((prev) => (prev < DOSSIER_PAGES.length - 1 ? prev + 1 : 0));
  };

  return (
    <section
      id="sample-dossier"
      aria-label="Clarvo sample report preview"
      className="scroll-mt-20 py-16 sm:py-24 bg-[#F5F7FB] border-b border-[#DDE3F0]"
    >
      <Container>
        <div className="max-w-3xl mb-12 sm:mb-16">
          <SectionHeading
            title="See a sample report"
            subtitle="Browse pages from a sample 56-page report, built from a fictional student's answers, before booking a consultation."
          />
        </div>

        <div className="max-w-5xl mx-auto relative">
          {/* Paper stack behind the report */}
          <div className="absolute -inset-2 bg-white/70 rounded-[30px] border border-[#DDE3F0] transform rotate-[0.5deg] pointer-events-none -z-10 shadow-sm" />
          <div className="absolute -inset-1 bg-white/90 rounded-[29px] border border-[#DDE3F0] transform -rotate-[0.3deg] pointer-events-none -z-10 shadow-sm" />

          <div className="bg-white rounded-[26px] sm:rounded-[28px] border border-[#DDE3F0] shadow-[0_24px_60px_-15px_rgba(18,88,222,0.14)] overflow-hidden">
            <div className="bg-[#171822] text-white px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs border-b border-[#262838]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-[#E6EDFF] font-mono font-bold">
                  <FileText className="w-3.5 h-3.5 text-[#1258DE]" aria-hidden="true" />
                  CLARVO SAMPLE REPORT
                </span>
                <span className="hidden sm:inline text-slate-500" aria-hidden="true">|</span>
                <span className="text-slate-300 hidden sm:inline">
                  Student: <strong className="text-white">{SAMPLE_STUDENT_10.name}</strong> ({SAMPLE_STUDENT_10.grade}, fictional)
                </span>
              </div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300 font-bold">
                Sample data
              </span>
            </div>

            <div className="border-b border-[#DDE3F0] bg-[#F5F7FB] px-4 sm:px-8 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar py-2.5">
              <div className="flex items-center gap-2 sm:gap-3" role="tablist" aria-label="Sample report pages">
                {DOSSIER_PAGES.map((page, idx) => {
                  const isActive = activePageIdx === idx;
                  return (
                    <button
                      key={page.id}
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActivePageIdx(idx)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-dmsans font-bold whitespace-nowrap transition-colors duration-200 cursor-pointer flex items-center gap-2 shrink-0 ${
                        isActive
                          ? 'bg-[#1258DE] text-white shadow-[0_4px_12px_rgba(18,88,222,0.25)]'
                          : 'bg-white text-[#5B6275] hover:bg-[#E6EDFF] hover:text-[#1258DE] border border-[#DDE3F0]'
                      }`}
                    >
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#5B6275]'}`}>
                        P0{idx + 1}
                      </span>
                      <span>{page.shortLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                <button
                  onClick={handlePrevPage}
                  className="w-11 h-11 rounded-lg bg-white border border-[#DDE3F0] flex items-center justify-center text-[#5B6275] hover:text-[#1258DE] hover:border-[#1258DE] transition-colors cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextPage}
                  className="w-11 h-11 rounded-lg bg-white border border-[#DDE3F0] flex items-center justify-center text-[#5B6275] hover:text-[#1258DE] hover:border-[#1258DE] transition-colors cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8 lg:p-10 min-h-[420px] flex flex-col justify-between bg-white" role="tabpanel" aria-label={activePage.title}>
              <div className="space-y-6">
                <div className="border-b border-[#DDE3F0] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono font-bold text-[#1258DE]">Page 0{activePageIdx + 1}</span>
                    <h3 className="text-xl sm:text-2xl font-dmsans font-bold text-[#12131C] tracking-tight mt-0.5">{activePage.title}</h3>
                    <p className="text-[13px] text-[#5B6275] mt-0.5 font-dmsans">{activePage.tagline}</p>
                  </div>
                  {activePageIdx === 0 && (
                    <div className="flex items-center gap-2 bg-[#E6EDFF] px-3.5 py-2 rounded-xl border border-[#1258DE]/20 shrink-0 self-start sm:self-auto">
                      <div className="text-right">
                        <div className="text-[10px] font-bold text-[#1258DE] font-dmsans">Overall aptitude</div>
                        <div className="text-[18px] font-black text-[#12131C] font-mono leading-none mt-0.5">{overall}%</div>
                      </div>
                      <span className="text-[11px] font-extrabold text-[#12131C] bg-white px-2 py-0.5 rounded-md border border-[#DDE3F0]">
                        {aptitudeBandLabel(overall)}
                      </span>
                    </div>
                  )}
                </div>

                {activePageIdx === 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {APTITUDE_AREAS.map(([area, score, covers]) => (
                      <div key={area} className="p-4 rounded-xl bg-[#F5F7FB] border border-[#DDE3F0]">
                        <div className="flex justify-between items-center text-xs font-bold mb-1.5">
                          <span className="text-[#12131C]">{area}</span>
                          <span className="text-[#1258DE] font-mono font-black">{score}% correct</span>
                        </div>
                        <ScoreBar value={score} />
                        <p className="text-[12px] text-[#5B6275] mt-2 leading-relaxed">
                          {aptitudeBandLabel(score)}. {covers}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {activePageIdx === 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {SAMPLE_SCORES.careerFitment.slice(0, 4).map((fit, idx) => (
                      <div key={fit.name} className={`p-4 rounded-xl border ${idx === 0 ? 'bg-blue-50/60 border-[#1258DE]/30' : 'bg-[#F5F7FB] border-[#DDE3F0]'}`}>
                        <div className="flex justify-between items-center gap-3 text-xs font-bold mb-1.5">
                          <span className="text-[#12131C] font-dmsans">{fit.name}</span>
                          <span className="text-[#1258DE] font-mono font-black shrink-0">{fit.score}% fit</span>
                        </div>
                        <ScoreBar value={fit.score} />
                        <p className="text-[12px] text-[#5B6275] mt-2 leading-relaxed font-dmsans">
                          {idx === 0 ? 'Top-ranked option for this sample student.' : `Ranked number ${idx + 1}.`}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {activePageIdx === 2 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {TOP_INTERESTS.map(([code, score], idx) => (
                      <div key={code} className="p-4 rounded-xl bg-[#F5F7FB] border border-[#DDE3F0]">
                        <div className="text-xs font-bold uppercase text-[#1258DE] mb-1 font-dmsans">{INTEREST_RANK[idx]}</div>
                        <div className="text-lg font-bold font-dmsans text-[#12131C]">{RIASEC_INFO[code][0]} ({score}%)</div>
                        <p className="text-[12px] text-[#5B6275] mt-1.5 leading-relaxed font-dmsans">{RIASEC_INFO[code][1]}</p>
                      </div>
                    ))}
                  </div>
                )}

                {activePageIdx === 3 && (
                  <div className="space-y-3">
                    {PLAN.map(([year, title, detail]) => (
                      <div key={year} className="p-3.5 rounded-xl bg-[#F5F7FB] border border-[#DDE3F0] flex items-start gap-3">
                        <span className="text-xs font-mono font-bold bg-[#1258DE] text-white px-2.5 py-1 rounded shrink-0">{year}</span>
                        <div>
                          <div className="text-sm font-bold font-dmsans text-[#12131C]">{title}</div>
                          <p className="text-xs text-[#5B6275] mt-0.5 font-dmsans">{detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-8 pt-5 border-t border-[#DDE3F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-[#5B6275] font-dmsans">
                  Page {activePageIdx + 1} of {DOSSIER_PAGES.length} · The full report has 56 pages
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleDownloadSamplePDF}
                    disabled={downloading}
                    icon={<Download className="w-3.5 h-3.5" />}
                  >
                    {downloading ? 'Preparing sample PDF...' : 'Download sample PDF'}
                  </Button>

                  <Button variant="secondary" size="sm" href="/sample-reports">
                    View report gallery
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
