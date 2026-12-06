import { Suspense } from "react";
import { getSolutions } from "@/lib/data";
import { SolutionsHub } from "@/components/SolutionsHub";

export default function SolutionsPage() {
  const data = getSolutions();

  return (
    <Suspense
      fallback={
        <div className="pin-card p-10 text-center text-sm text-[#785E52]">
          Loading engineering case studies...
        </div>
      }
    >
      <SolutionsHub data={data} />
    </Suspense>
  );
}
