import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getManifest, getSubjectById } from "@/lib/data";
import { SubjectWorkspace } from "@/components/SubjectWorkspace";

export function generateStaticParams() {
  return getManifest().map((s) => ({ id: s.id }));
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const subject = getSubjectById(id);

  if (!subject) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="pin-card p-10 text-center text-sm text-[#6B5E55]">
          Loading study board...
        </div>
      }
    >
      <SubjectWorkspace subject={subject} />
    </Suspense>
  );
}
