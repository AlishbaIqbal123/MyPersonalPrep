import {
  BarChart3,
  Brain,
  Briefcase,
  CheckCircle2,
  Cloud,
  Code,
  Code2,
  Compass,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  Layout,
  Lightbulb,
  Network,
  Server,
  Shield,
  ShieldCheck,
} from "lucide-react";

const ICON_MAP = {
  lightbulb: Lightbulb,
  network: Network,
  "git-branch": GitBranch,
  brain: Brain,
  database: Database,
  globe: Globe,
  layers: Layers,
  code: Code,
  "code-2": Code2,
  cpu: Cpu,
  shield: Shield,
  "shield-check": ShieldCheck,
  layout: Layout,
  server: Server,
  sparkles: Compass,
  "bar-chart-3": BarChart3,
  cloud: Cloud,
  "check-circle-2": CheckCircle2,
  briefcase: Briefcase,
} as const;

export function SubjectIcon({
  name,
  className = "h-5 w-5",
  style,
}: {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Code;
  return <Icon className={className} style={style} />;
}
