import { getInterviews, getManifest } from "@/lib/data";
import { LandingPage } from "@/components/LandingPage";

export default function HomePage() {
  const manifest = getManifest();
  const interviews = getInterviews();

  return (
    <LandingPage
      manifest={manifest}
      roles={interviews.roles}
      totalInterviewQuestions={interviews.questions.length}
    />
  );
}
