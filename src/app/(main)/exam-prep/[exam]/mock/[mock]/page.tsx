import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import MockLoader from '@/components/ExamPrep/MockLoader';
import { getMock } from '@/content/examPrep/mocks';

type Props = { params: Promise<{ exam: string; mock: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { exam, mock } = await params;
  return { title: getMock(exam, mock)?.name ?? 'Mock test', robots: { index: false } };
}

export default async function MockTestPage({ params }: Props) {
  const { exam, mock } = await params;
  if (!getMock(exam, mock)) notFound();
  return <MockLoader examId={exam} mockId={mock} />;
}
