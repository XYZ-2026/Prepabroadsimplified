import 'server-only';
import { cookies } from 'next/headers';
import type { ExamId } from '@/content/examPrep/types';

/**
 * Which prep kits this visitor has opened. Pages ask here before they send any locked material.
 *
 * There is no payment gateway yet: the mock checkout writes this cookie without taking money, and anyone
 * can use it. When payments go live, read paid orders for the signed-in student here instead.
 */
export const KITS_COOKIE = 'clarvo_mock_kits';

export async function ownedKits(): Promise<string[]> {
  return ((await cookies()).get(KITS_COOKIE)?.value ?? '').split('.').filter(Boolean);
}

export const ownsKit = async (examId: ExamId) => (await ownedKits()).includes(examId);
