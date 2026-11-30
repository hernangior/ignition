export type Locale = "en-US" | "pt-BR";

export function getLocale(): Locale {
  if (typeof window !== "undefined") {
    const stored = window.localStorage.getItem("ignition.locale");
    if (stored === "en-US" || stored === "pt-BR") return stored;
  }
  return "en-US";
}

const messages: Record<Locale, Record<string, string>> = {
  "en-US": {
    "error.invalidPorts": "Enter TCP ports between 1 and 65535, separated by commas.",
    "error.portsAccessible": "There are inaccessible processes on the configured ports; they cannot be stopped safely.",
    "error.processIdentityChanged": "A process identity changed; check the ports again.",
    "error.portsStillInUse": "Processes are still using the configured ports. Execution was not started; check the processes again.",
  },
  "pt-BR": {
    "error.invalidPorts": "Informe portas TCP entre 1 e 65535, separadas por vírgula.",
    "error.portsAccessible": "Há processos inacessíveis nas portas configuradas; não é possível encerrá-los com segurança.",
    "error.processIdentityChanged": "A identidade de um processo mudou; verifique as portas novamente.",
    "error.portsStillInUse": "Ainda há processos nas portas configuradas. A execução não foi iniciada; verifique os processos novamente.",
  },
};

export function translatePure(key: string) {
  return messages[getLocale()][key] ?? messages["en-US"][key] ?? key;
}

export function translateBackendError(message: string) {
  if (getLocale() !== "pt-BR") {
    const translations: Array<[RegExp, string]> = [
      [/Não foi possível vincular a automação/g, "Could not link the automation"],
      [/Não foi possível criar o grupo de processos/g, "Could not create the process group"],
      [/Identificador de execução inválido ou já em uso/g, "Invalid or already-used execution identifier"],
      [/Este botão já está em execução/g, "This button is already running"],
      [/Uma automação deste botão já está em execução/g, "An automation in this button is already running"],
      [/Esta automação já está em execução/g, "This automation is already running"],
      [/Informe um nome e um comando/g, "Enter a name and command"],
      [/O diretório de trabalho não existe ou não é uma pasta/g, "The working directory does not exist or is not a folder"],
      [/Automação não encontrada/g, "Automation not found"],
      [/Ícone inválido ou muito grande/g, "Invalid or oversized icon"],
      [/Informe um nome e adicione pelo menos uma automação/g, "Enter a name and add at least one automation"],
      [/Modo de execução inválido/g, "Invalid execution mode"],
      [/Botão não encontrado/g, "Button not found"],
      [/O botão está em execução/g, "The button is running"],
      [/Esta automação está vinculada a um botão/g, "This automation is linked to a button"],
      [/Remova-a dos botões antes de excluir\.?/g, "Remove it from the buttons before deleting."],
      [/Porta TCP em uso/g, "TCP port in use"],
      [/Execução não encontrada ou já finalizada/g, "Execution not found or already finished"],
      [/Não foi possível interromper a execução/g, "Could not stop the execution"],
      [/Porta TCP inválida/g, "Invalid TCP port"],
      [/A porta não está configurada neste botão/g, "The port is not configured for this button"],
      [/A porta não está configurada nesta automação/g, "The port is not configured for this automation"],
    ];
    let result = message;
    for (const [pattern, replacement] of translations) result = result.replace(pattern, replacement);
    return result;
  }
  return message;
}
