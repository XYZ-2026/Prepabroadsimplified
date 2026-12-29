import { cookies } from 'next/headers';
import { getExam } from '@/content/examPrep/exams';
import { isSameOrigin } from '@/lib/rate-limit';
import { KITS_COOKIE, ownedKits } from '@/lib/prep-kit-access';

/** Stands in for a payment. It takes no money and opens the kit in this browser. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: 'Forbidden' }, { status: 403 });
  const body = await request.json().catch(() => null);
  const exam = typeof body?.exam === 'string' ? getExam(body.exam) : undefined;
  if (!exam) return Response.json({ error: 'Unknown prep kit' }, { status: 400 });

  const kits = [...new Set([...(await ownedKits()), exam.id])].join('.');
  (await cookies()).set(KITS_COOKIE, kits, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 365,
  });
  return Response.json({ ok: true });
}
