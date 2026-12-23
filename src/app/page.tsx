import { getInterviews, getManifest, getSubjectById } from "@/lib/data";
import { LandingPage, type SubjectPreviewSample } from "@/components/LandingPage";

export default function HomePage() {
  const manifest = getManifest();
  const interviews = getInterviews();

  const samples: Record<string, SubjectPreviewSample> = {};
  for (const subj of manifest) {
    const bundle = getSubjectById(subj.id);
    if (!bundle) continue;
    const sampleCard =
      subj.id === "prog"
        ? bundle.cards.find((c) => c.id === "prog-card-470") ?? bundle.cards[0]
        : bundle.cards[0];
    const sampleMcq = bundle.questions[0];
    if (sampleCard && sampleMcq) {
      samples[subj.id] = {
        card: sampleCard,
        mcq: sampleMcq,
      };
    }
  }

  return (
    <LandingPage
      manifest={manifest}
      roles={interviews.roles}
      totalInterviewQuestions={interviews.questions.length}
      samples={samples}
    />
  );
}
