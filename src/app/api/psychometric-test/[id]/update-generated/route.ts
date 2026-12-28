import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { verifySessionCookie } from '@/lib/auth';
import { canOpenResult } from '@/lib/report-request';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const claims = await verifySessionCookie();
    if (!claims) return NextResponse.json({ success: false, message: 'Please log in.' }, { status: 401 });

    const ref = adminDb.collection('psychometric_results').doc(id);
    if (!canOpenResult(claims, (await ref.get()).data())) {
      return NextResponse.json({ success: false, message: 'Result not found' }, { status: 404 });
    }

    const body = await request.json();
    const updateData: Record<string, unknown> = {};
    if (body.careerAbroadData !== undefined) updateData.careerAbroadData = body.careerAbroadData;
    if (body.allCrmData !== undefined) updateData.allCrmData = body.allCrmData;
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ success: true, message: 'Nothing to update' });
    }

    await ref.update(updateData);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating generated data for psychometric result:', error);
    return NextResponse.json({ success: false, message: 'Failed to update result' }, { status: 500 });
  }
}
