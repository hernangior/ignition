import { Code2, Database, FolderOpen, Globe, Rocket, Terminal, Zap } from "lucide-react";

export const icons = [
  { name: "rocket", labelKey: "icon.rocket", Icon: Rocket },
  { name: "code", labelKey: "icon.code", Icon: Code2 },
  { name: "terminal", labelKey: "icon.terminal", Icon: Terminal },
  { name: "folder", labelKey: "icon.folder", Icon: FolderOpen },
  { name: "database", labelKey: "icon.database", Icon: Database },
  { name: "globe", labelKey: "icon.globe", Icon: Globe },
  { name: "zap", labelKey: "icon.zap", Icon: Zap },
];

export function ItemIcon({ icon }: { icon: string }) {
  if (icon.startsWith("data:image/")) return <img src={icon} alt="" />;
  const Icon = icons.find((item) => item.name === icon)?.Icon;
  return Icon ? <Icon size={30} /> : icon ? <span aria-hidden="true">{icon}</span> : <Zap size={30} />;
}
