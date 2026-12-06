import { getManifest } from "@/lib/data";
import { MockExamWorkspace } from "@/components/MockExamWorkspace";

export default function MockExamPage() {
  const manifest = getManifest();
  return <MockExamWorkspace manifest={manifest} />;
}
