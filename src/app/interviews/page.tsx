import { Suspense } from "react";
import { getInterviews } from "@/lib/data";
import { InterviewHub } from "@/components/InterviewHub";

export default function InterviewsPage() {
  const data = getInterviews();

  return (
    <Suspense
      fallback={
        <div className="pin-card p-10 text-center text-sm text-[#6B5E55]">
          Loading interview hub...
        </div>
      }
    >
      <InterviewHub data={data} />
    </Suspense>
  );
}
