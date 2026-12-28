import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { verifySessionCookie } from '@/lib/auth';
import { 
  getStudentPsychometricAccess, 
  normalizeGrade, 
  resolveAssessmentVariant, 
  formatGradeLabel 
} from '@/lib/psychometric-access-policy';
import { bankFor, computeScores, validateAnswers } from '@/app/(main)/psychometric-test/scoring';

const FORM_OF_VARIANT: Record<string, string> = { JUNIOR_7_9: 'junior', CLASS_10: 'grade10', SENIOR_12: 'senior' };

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { student, narrative, assessmentType, answers: rawAnswers } = data;

    // Check if the user is logged in
    const claims = await verifySessionCookie();
    if (!claims) {
      return NextResponse.json({ 
        success: false, 
        error: 'Unauthorized: You must be logged in to submit an assessment.' 
      }, { status: 401 });
    }

    let userName = student?.name || 'Candidate';
    let userGrade: string | null = null;
    let userRole = 'student';
    let userToolAccess: any = null;

    // Check claims directly for admin/counsellor accounts
    if (claims.admin === true || claims.role === 'admin') {
      userRole = 'admin';
    } else if (claims.email?.startsWith('counsellor') || claims.role === 'counsellor') {
      userRole = 'counsellor';
    }

    try {
      const userDoc = await adminDb.collection('users').doc(claims.uid).get();
      if (userDoc.exists) {
        const uData = userDoc.data();
        userName = uData?.name || claims.name || student?.name || 'Candidate';
        userGrade = uData?.grade || uData?.academicGrade || null;
        if (uData?.role) {
          userRole = uData.role;
        }
        userToolAccess = uData?.toolAccess || null;
      } else {
        userName = claims.name || student?.name || 'Candidate';
      }
      userName = (student?.name || userName).trim();
    } catch (error) {
      console.warn('Error fetching user profile for assessment authorization:', error);
    }

    // Fallback: If student has not set grade in profile yet, infer from student.grade submitted with test
    if (!userGrade && student?.grade) {
      userGrade = normalizeGrade(student.grade);
    }

    // Backend Grade-Based Access Authorization Check
    const access = getStudentPsychometricAccess(userGrade, userToolAccess, userRole);
    if (!access.canAccess(assessmentType)) {
      console.warn(`[SECURITY] Access denied for user=${claims.uid} grade=${userGrade} requested=${assessmentType}`);
      return NextResponse.json({
        success: false,
        error: `Access Denied: This assessment is not authorized for your academic grade (${access.gradeLabel}).`,
        eligibleVariant: access.eligibleVariant,
        eligibleTestName: access.eligibleTestName,
        eligibleHref: access.eligibleHref,
      }, { status: 403 });
    }

    // Canonical grade at time of attempt (IMMUTABLE)
    const canonicalGradeAtAttempt = access.grade || normalizeGrade(student?.grade) || '10';
    const canonicalVariant = resolveAssessmentVariant(assessmentType) || 'CLASS_10';

    // Scores are recomputed here from the raw answers: the browser's own numbers are never stored.
    const form = FORM_OF_VARIANT[canonicalVariant] || 'grade10';
    const questions = bankFor(form, student?.stream);
    const answers = validateAnswers(rawAnswers, questions);
    if (!answers) {
      return NextResponse.json({
        success: false,
        error: 'Your answers could not be saved because some questions are unanswered. Please go back and answer every question.',
      }, { status: 400 });
    }
    const scores = computeScores(answers, questions, student?.stream, form);

    let testName = 'Psychometric Assessment';
    if (canonicalVariant === 'JUNIOR_7_9') testName = 'Junior Psychometric Test';
    else if (canonicalVariant === 'CLASS_10') testName = 'Grade 10 Psychometric Test';
    else if (canonicalVariant === 'SENIOR_12') testName = 'Grade 11/12 Psychometric Test';

    // Prepare full immutable document
    const finalDocument = {
      type: 'psychometric',
      testName,
      assessmentType: canonicalVariant,
      variant: canonicalVariant,
      academicGradeAtAttempt: canonicalGradeAtAttempt,
      gradeLabelAtAttempt: formatGradeLabel(canonicalGradeAtAttempt),
      student: {
        ...student,
        name: userName,
        grade: canonicalGradeAtAttempt,
        gradeLabel: formatGradeLabel(canonicalGradeAtAttempt),
      },
      scores,
      narrative,
      questions,
      answers,
      userId: claims.uid,
      createdAt: new Date().toISOString(),
    };

    // Resilient persistence (Firestore + memory cache fallback)
    let docId = `res_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    try {
      const docRef = await adminDb.collection('psychometric_results').add(finalDocument);
      docId = docRef.id;

      await adminDb.collection('assessment_workflow').doc(docId).set({
        resultId: docId,
        studentId: claims.uid,
        state: 'parent_pending',
        updatedAt: new Date().toISOString()
      });
    } catch (dbErr: any) {
      console.warn('[Submit Route] Firestore persistence fallback:', dbErr?.message || dbErr);
    }

    // Always mirror to global memory cache
    try {
      const gCache = ((globalThis as any).__psychometricResultsCache = (globalThis as any).__psychometricResultsCache || new Map());
      gCache.set(docId, { id: docId, ...finalDocument });
    } catch {}

    // Pre-generate reportSnapshot ONCE on submit using academicGradeAtAttempt
    try {
      const { getOrGenerateReportSnapshot } = await import('@/lib/report-snapshot-service');
      await getOrGenerateReportSnapshot({
        resultId: docId,
        student: {
          name: userName,
          grade: formatGradeLabel(canonicalGradeAtAttempt),
          age: student?.age || (canonicalGradeAtAttempt === '11' || canonicalGradeAtAttempt === '12' ? '17' : canonicalGradeAtAttempt === '7' || canonicalGradeAtAttempt === '8' || canonicalGradeAtAttempt === '9' ? '13' : '15'),
          school: student?.school || '',
          city: student?.city || 'India',
          stream: student?.stream || '',
          email: student?.email || '',
          date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
          reportId: `CL-${canonicalGradeAtAttempt}-${docId.substring(0, 6).toUpperCase()}`,
        },
        scores,
      });
    } catch (rsErr) {
      console.warn('[Submit Route] Initial reportSnapshot generation warning:', rsErr);
    }

    const isAdmin = userRole === 'admin' || userRole === 'counsellor';
    const reportLocked = !isAdmin;
    const redirectUrl = reportLocked
      ? `/parent-assessment?resultId=${docId}`
      : `/psychometric-test?resultId=${docId}`;

    return NextResponse.json({ 
      success: true, 
      resultId: docId,
      reportLocked,
      isAdmin,
      redirectUrl
    });
  } catch (error) {
    console.error('Error submitting psychometric test:', error);
    return NextResponse.json({ success: false, message: 'Failed to submit test' }, { status: 500 });
  }
}
