import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import process from "node:process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
const host = process.env.TAURI_DEV_HOST;
const root = fileURLToPath(new URL(".", import.meta.url));
const { version } = JSON.parse(readFileSync(new URL("./src-tauri/tauri.conf.json", import.meta.url), "utf8")) as { version: string };

function latestSourceModification(directory: string): number {
  return Math.max(0, ...readdirSync(directory, { withFileTypes: true }).map((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return latestSourceModification(path);
    return entry.isFile() && /\.(ts|tsx|css|rs)$/.test(entry.name) ? statSync(path).mtimeMs : 0;
  }));
}

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const lastSourceChange = Math.max(latestSourceModification(join(root, "src")), latestSourceModification(join(root, "src-tauri", "src")));
  let lastCodeCommit: string | null = null;
  try {
    lastCodeCommit = execFileSync("git", [
      "log", "-1", "--format=%cI", "--", "src", "src-tauri/src", "src-tauri/Cargo.toml",
      "src-tauri/tauri.conf.json", "vite.config.ts", "package.json", "index.html",
    ], { cwd: root, encoding: "utf8", timeout: 3000, windowsHide: true }).trim() || null;
    if (!lastCodeCommit) console.warn("Data do último commit de código indisponível.");
  } catch (error) {
    console.warn("Não foi possível obter a data do último commit de código:", error);
  }
  return {
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(version),
    __BUILD_DATE__: JSON.stringify(command === "build" ? new Date().toISOString() : null),
    __LAST_CODE_COMMIT__: JSON.stringify(lastCodeCommit),
    __LAST_SOURCE_CHANGE__: JSON.stringify(lastSourceChange ? new Date(lastSourceChange).toISOString() : null),
  },

  // Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
  //
  // 1. prevent Vite from obscuring rust errors
  clearScreen: false,
  // 2. tauri expects a fixed port, fail if that port is not available
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host
      ? {
          protocol: "ws",
          host,
          port: 1421,
        }
      : undefined,
    watch: {
      // 3. tell Vite to ignore watching `src-tauri`
      ignored: ["**/src-tauri/**"],
    },
  },
  };
});
