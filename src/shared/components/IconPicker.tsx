import type { ChangeEvent } from "react";
import { useTranslation } from "../i18n";
import { icons, ItemIcon } from "./ItemIcon";

type Props = {
  icon: string;
  onChange: (icon: string) => void;
  onError: (message: string) => void;
};

export function IconPicker({ icon, onChange, onError }: Props) {
  const t = useTranslation();
  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 512_000) {
      onError(t("icon.invalidType"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
        onError("");
      }
    };
    reader.onerror = () => onError(t("icon.readError"));
    reader.readAsDataURL(file);
  }

  return <div className="icon-picker">
    {icons.map(({ name, labelKey, Icon }) => { const label = t(labelKey); return <button key={name} type="button" aria-label={label} title={label} aria-pressed={icon === name} className={icon === name ? "picked" : ""} onClick={() => onChange(name)}><Icon size={19} /></button>; })}
    {icon.startsWith("data:") && <div className="chosen-image"><ItemIcon icon={icon} /></div>}
    <label className="upload-button">{t("icon.useImage")}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseImage} /></label>
  </div>;
}
