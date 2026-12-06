import { getInterviews, getManifest } from "@/lib/data";
import { HomeDashboard } from "@/components/HomeDashboard";

export default function StudyBoardsPage() {
  const manifest = getManifest();
  const interviews = getInterviews();

  return (
    <HomeDashboard
      manifest={manifest}
      roles={interviews.roles}
      totalInterviewQuestions={interviews.questions.length}
    />
  );
}
