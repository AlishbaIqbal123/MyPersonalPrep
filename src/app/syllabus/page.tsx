import { getSyllabus } from "@/lib/data";
import { SyllabusTracker } from "@/components/SyllabusTracker";

export default function SyllabusPage() {
  const syllabus = getSyllabus();
  return <SyllabusTracker syllabus={syllabus} />;
}
