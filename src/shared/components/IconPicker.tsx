import type { ChangeEvent } from "react";
import { icons, ItemIcon } from "./ItemIcon";

type Props = {
  icon: string;
  onChange: (icon: string) => void;
  onError: (message: string) => void;
};

export function IconPicker({ icon, onChange, onError }: Props) {
  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 512_000) {
      onError("Escolha uma imagem PNG, JPEG ou WebP de até 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
        onError("");
      }
    };
    reader.onerror = () => onError("Não foi possível ler a imagem selecionada.");
    reader.readAsDataURL(file);
  }

  return <div className="icon-picker">
    {icons.map(({ name, label, Icon }) => <button key={name} type="button" aria-label={label} title={label} aria-pressed={icon === name} className={icon === name ? "picked" : ""} onClick={() => onChange(name)}><Icon size={19} /></button>)}
    {icon.startsWith("data:") && <div className="chosen-image"><ItemIcon icon={icon} /></div>}
    <label className="upload-button">Usar imagem<input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseImage} /></label>
  </div>;
}
