/**
 * One place that decides who may get a psychometric report and builds its HTML.
 * Used by the instant PDF route and the background PDF job, so both apply the same
 * access rules and neither can fill gaps with made-up scores.
 */
import { NextResponse, type NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { verifySessionCookie } from '@/lib/auth';
import { getWorkflowState } from '@/lib/assessment-workflow';
import { getOrGenerateReportSnapshot } from '@/lib/report-snapshot-service';
import { injectSampleWatermark } from '@/lib/sample-watermark';
import {
  getSampleStudent,
  SAMPLE_SCORES,
  SAMPLE_PERSONALIZATION,
  SAMPLE_COMPARISON,
  SAMPLE_PARENT_PROFILE,
} from '@/config/sample-report-data.config';
import type { EditorialStudent, EditorialScores } from '@/app/(main)/psychometric-test/class10_editorial_engine';
import type { AlignmentResult } from '@/app/(main)/psychometric-test/comparison-engine';
import { adaptReportData, resolveReportVariant } from '@/app/(main)/psychometric-test/report-engine/adapters';
import { buildUniversalExecutiveHTMLReport } from '@/app/(main)/psychometric-test/class10_html_report_builder';
import { buildUniversalExecutiveSummaryHTMLReport } from '@/app/(main)/psychometric-test/class10_executive_summary_builder';
import { getVariantConfig } from '@/app/(main)/psychometric-test/report-engine/universal-report-schema';
import { bankFor, computeScores, validateAnswers } from '@/app/(main)/psychometric-test/scoring';

export class ReportError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export interface ReportRequest {
  resultId?: string;
  isSample?: boolean;
  variant?: string;
  executive?: boolean;
}

type Claims = Awaited<ReturnType<typeof verifySessionCookie>>;

/** Admins and counsellors may open any result; a student only their own. */
export function canOpenResult(claims: Claims, result: { userId?: string } | undefined): boolean {
  if (!claims || !result) return false;
  return claims.role === 'admin' || claims.role === 'counsellor' || result.userId === claims.uid;
}

/**
 * A sample needs no login. A real report needs a login: admins and counsellors may open
 * any, a student only their own, and only once the parent assessment has unlocked it.
 * Returns the caller's uid (if signed in). Throws ReportError when access is refused.
 */
export async function authorizeReport(req: ReportRequest): Promise<string | undefined> {
  const claims = await verifySessionCookie();
  if (!req.resultId) {
    if (req.isSample) return claims?.uid;
    throw new ReportError(400, 'No assessment result was chosen. Open your result page and try the download again.');
  }
  if (!claims) throw new ReportError(401, 'Please log in to download your report.');
  if (claims.role === 'admin' || claims.role === 'counsellor') return claims.uid;

  const snap = await adminDb.collection('psychometric_results').doc(req.resultId).get();
  if (!canOpenResult(claims, snap.data())) {
    throw new ReportError(403, 'You can only download your own report.');
  }
  if ((await getWorkflowState(req.resultId)) !== 'report_unlocked') {
    throw new ReportError(403, 'Report is locked. Complete the compulsory Parent Psychometric Assessment to unlock.');
  }
  return claims.uid;
}

type Variant = ReturnType<typeof resolveReportVariant>;
type StoredResult = Record<string, any>; // Firestore document, shape varies across older records

/** Stored scores if complete; otherwise recomputed from the saved answers. Never invented. */
export function scoresFromResult(data: StoredResult, variant: Variant): EditorialScores {
  const s = data.scores;
  if (s?.aptitude && s?.personality && Array.isArray(s.careerFitment) && s.careerFitment.length > 0) return s;

  const stream = data.student?.stream;
  const bank = bankFor(variant, stream);
  const answers = validateAnswers(data.answers, bank);
  if (!answers) {
    throw new ReportError(422, 'This report cannot be created because the saved answers are incomplete. Please contact us and we will help.');
  }
  return computeScores(answers, bank, stream, variant);
}

function build(adapted: ReturnType<typeof adaptReportData>, executive?: boolean): string {
  return executive ? buildUniversalExecutiveSummaryHTMLReport(adapted) : buildUniversalExecutiveHTMLReport(adapted);
}

/** Builds the report HTML and the download file name. Call authorizeReport first. */
export async function buildReportHtml(req: ReportRequest): Promise<{ html: string; fileName: string; variant: Variant }> {
  if (!req.resultId) {
    // Samples are fixed demonstration data, identical to the on-screen sample: no AI call.
    const variant = resolveReportVariant(req.variant);
    const student = getSampleStudent(variant === 'senior' ? 'grade12' : variant);
    const adapted = adaptReportData(student, SAMPLE_SCORES, SAMPLE_PERSONALIZATION, SAMPLE_COMPARISON, SAMPLE_PARENT_PROFILE, variant);
    return { html: injectSampleWatermark(build(adapted, req.executive)), fileName: fileNameFor('Sample', variant, req.executive), variant };
  }

  const resultId = req.resultId;
  const [resultSnap, compSnap, parentSnap] = await Promise.all([
    adminDb.collection('psychometric_results').doc(resultId).get(),
    adminDb.collection('assessment_comparisons').doc(resultId).get(),
    adminDb.collection('parent_assessments').doc(resultId).get(),
  ]);
  if (!resultSnap.exists) throw new ReportError(404, 'This assessment result could not be found.');
  const data = resultSnap.data() as StoredResult;
  const profile = data.userId ? (await adminDb.collection('users').doc(data.userId).get()).data() : undefined;

  const studentObj = data.student || data.studentInfo || {};
  const variant = resolveReportVariant(data.assessmentType || data.variant, studentObj.grade);
  const config = getVariantConfig(variant);
  const rawGrade = String(studentObj.grade || profile?.grade || profile?.academicGrade || config.defaultGradeLabel);
  const name = studentObj.name || data.name || profile?.name || 'Candidate';

  const student: EditorialStudent = {
    name,
    grade: /class|grade/i.test(rawGrade) ? rawGrade : `Class ${rawGrade}`,
    age: studentObj.age || (variant === 'junior' ? '13' : variant === 'senior' ? '17' : '15'),
    school: studentObj.school || profile?.currentSchool || profile?.schoolName || '',
    city: studentObj.city || profile?.city || 'India',
    stream: studentObj.stream || profile?.stream || '',
    mathStatus: studentObj.mathStatus || profile?.mathStatus || '',
    subjects: studentObj.subjects || studentObj.subjectCombination || profile?.subjects || '',
    board: studentObj.board || profile?.board || '',
    academicYear: studentObj.academicYear || studentObj.graduationYear || profile?.graduationYear || '',
    graduationYear: studentObj.graduationYear || profile?.graduationYear || '',
    email: studentObj.email || data.email || '',
    date: data.createdAt || data.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    reportId: `${config.reportIdPrefix}-${resultId.substring(0, 6).toUpperCase()}`.replace(/^AS([-_])/i, 'CL$1'),
    parentName: data.parentName || studentObj.parentName || '',
  };

  const scores = scoresFromResult(data, variant);
  const comparisonData = (compSnap.data() as AlignmentResult | undefined) ?? null;
  const { personalization } = await getOrGenerateReportSnapshot({ resultId, student, scores, comparisonData });
  const adapted = adaptReportData(student, scores, personalization, comparisonData, parentSnap.data()?.parentProfile, variant);
  return { html: build(adapted, req.executive), fileName: fileNameFor(name, variant, req.executive), variant };
}

/** Reads the request fields shared by the instant PDF route and the job route. */
export async function parseReportRequest(req: NextRequest): Promise<ReportRequest & { async: boolean }> {
  const body = await req.json().catch(() => ({}));
  const params = new URL(req.url).searchParams;
  return {
    resultId: typeof body.resultId === 'string' && body.resultId ? body.resultId : undefined,
    isSample: body.isSample === true,
    variant: body.variant || body.assessmentType,
    executive: body.reportType === 'executive' || params.get('type') === 'executive',
    async: body.async === true || params.get('async') === 'true',
  };
}

/** Samples are public, so each visitor gets a limited number of PDF renders per hour. */
export function sampleLimit(req: NextRequest, request: ReportRequest): NextResponse | null {
  if (request.resultId) return null;
  const limit = rateLimit(`report-sample:${clientIp(req)}`, 10, 60 * 60 * 1000);
  if (limit.ok) return null;
  return NextResponse.json(
    { success: false, error: 'Too many sample downloads. Please try again in a little while.' },
    { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } },
  );
}

export function reportErrorResponse(error: unknown): NextResponse {
  if (error instanceof ReportError) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.status });
  }
  console.error('[Report] Report generation failed:', error);
  return NextResponse.json({ success: false, error: 'The report could not be created. Please try again.' }, { status: 500 });
}

function fileNameFor(name: string, variant: Variant, executive?: boolean): string {
  const tag = variant === 'junior' ? 'Junior' : variant === 'senior' ? 'Class12' : 'Class10';
  return `${name.replace(/[^a-zA-Z0-9]/g, '_')}_${tag}_${executive ? 'Executive_Career_Summary' : 'Full_Psychometric_Report'}.pdf`;
}
