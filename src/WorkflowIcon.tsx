import { Code2, Database, FolderOpen, Globe, Rocket, Terminal, Zap } from "lucide-react";

export const icons = [
  { name: "rocket", label: "Foguete", Icon: Rocket },
  { name: "code", label: "Código", Icon: Code2 },
  { name: "terminal", label: "Terminal", Icon: Terminal },
  { name: "folder", label: "Pasta", Icon: FolderOpen },
  { name: "database", label: "Banco de dados", Icon: Database },
  { name: "globe", label: "Web", Icon: Globe },
  { name: "zap", label: "Raio", Icon: Zap },
];

export function WorkflowIcon({ icon }: { icon: string }) {
  if (icon.startsWith("data:image/")) return <img src={icon} alt="" />;
  const Icon = icons.find((item) => item.name === icon)?.Icon;
  return Icon ? <Icon size={30} /> : icon ? <span aria-hidden="true">{icon}</span> : <Zap size={30} />;
}
