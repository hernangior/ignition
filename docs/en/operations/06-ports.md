# Ports

**English** | [Português (Brasil)](../../pt-BR/operations/06-ports.md)

For each automation, configure the TCP ports used by its server. Ignition checks those ports before execution and reports conflicting processes.

| Light theme | Dark theme |
|---|---|
| ![Free ports in the light theme](../../assets/captures/en-US/light/16-free-ports.png) | ![Free ports in the dark theme](../../assets/captures/en-US/dark/16-free-ports.png) |

When no ports are configured, **Configure ports** lists the automations for that button.

| Light theme | Dark theme |
|---|---|
| ![Configure ports in the light theme](../../assets/captures/en-US/light/17-configure-ports.png) | ![Configure ports in the dark theme](../../assets/captures/en-US/dark/17-configure-ports.png) |

An occupied port shows the address, program, and process id. The main action becomes **Stop and start**.

| Light theme | Dark theme |
|---|---|
| ![Occupied port in the light theme](../../assets/captures/en-US/light/18-occupied-port.png) | ![Occupied port in the dark theme](../../assets/captures/en-US/dark/18-occupied-port.png) |

| Light theme | Dark theme |
|---|---|
| ![Stop and start in the light theme](../../assets/captures/en-US/light/19-start-stop-modal.png) | ![Stop and start in the dark theme](../../assets/captures/en-US/dark/19-start-stop-modal.png) |

| Light theme | Dark theme |
|---|---|
| ![Stop process in the light theme](../../assets/captures/en-US/light/20-stop-process-modal.png) | ![Stop process in the dark theme](../../assets/captures/en-US/dark/20-stop-process-modal.png) |

⚠️ Stopping a process requires confirmation: it may belong to another program, and force-stopping it may cause data loss. A process is stopped only after its identity, start time, and port ownership are verified.
