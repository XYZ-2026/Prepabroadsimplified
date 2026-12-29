import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LockedMock from '@/components/ExamPrep/LockedMock';
import MockLoader from '@/components/ExamPrep/MockLoader';
import { getExam } from '@/content/examPrep/exams';
import { getMock } from '@/content/examPrep/mocks';
import { ownsKit } from '@/lib/prep-kit-access';

type Props = { params: Promise<{ exam: string; mock: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { exam, mock } = await params;
  return { title: getMock(exam, mock)?.name ?? 'Mock test', robots: { index: false } };
}

export default async function MockTestPage({ params }: Props) {
  const { exam: examId, mock: mockId } = await params;
  const exam = getExam(examId);
  const mock = getMock(examId, mockId);
  if (!exam || !mock) notFound();
  // Decide here: once a mock is passed to MockLoader, its questions are in the browser.
  if (!mock.free && !(await ownsKit(exam.id))) return <LockedMock exam={exam} mock={mock} />;
  return <MockLoader exam={exam} mock={mock} />;
}
