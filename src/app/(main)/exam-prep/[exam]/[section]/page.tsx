import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LandingNavbar from '@/components/landing/LandingNavbar';
import LandingFooter from '@/components/landing/LandingFooter';
import KitBar from '@/components/ExamPrep/KitBar';
import SectionStudy from '@/components/ExamPrep/SectionStudy';
import { getExam, sectionUrl } from '@/content/examPrep/exams';
import { lessonKeys, lessonsFor } from '@/content/examPrep/lessons';
import { lockLessons } from '@/content/examPrep/kitInfo';
import { mockSummaries } from '@/content/examPrep/mocks';
import { ownsKit } from '@/lib/prep-kit-access';

type Props = { params: Promise<{ exam: string; section: string }> };

async function find({ params }: Props) {
  const { exam: examId, section: sectionId } = await params;
  const exam = getExam(examId);
  const section = exam?.sections.find((s) => s.id === sectionId);
  return exam && section ? { exam, section } : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const found = await find(props);
  if (!found) return {};
  const { exam, section } = found;
  const title = `${exam.name} ${section.name}: Topics and Lessons`;
  const description = `${exam.name} ${section.name} syllabus: ${section.topics.map((t) => t.name).join(', ')}. ${section.length}.`;
  const url = sectionUrl(exam.id, section.id);
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, type: 'website', images: ['/og-image.png'] } };
}

export default async function ExamSectionPage(props: Props) {
  const found = await find(props);
  if (!found) notFound();
  const { exam, section } = found;
  const owned = await ownsKit(exam.id);
  const lessons = lessonsFor(exam.id, section);
  return (
    <div>
      <LandingNavbar />
      <main className="ep">
        <KitBar exam={exam} sectionId={section.id} lessonKeys={lessonKeys(exam)} />
        <SectionStudy key={`${exam.id}/${section.id}`} exam={exam} section={section} lessons={owned ? lessons : lockLessons(lessons)} mocks={mockSummaries(exam.id)} owned={owned} />
      </main>
      <LandingFooter />
    </div>
  );
}
