import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const nextPort = Number(process.env.NEXT_DEV_PORT || 3001);
const apiPort = Number(process.env.PORT || 3000);

const next = spawn(process.execPath, [nextBin, "dev", "--hostname", "127.0.0.1", "--port", String(nextPort)], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, PORT: String(nextPort) },
});
const api = spawn(process.execPath, [path.join(root, "server", "index.mjs")], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, PORT: String(apiPort), NEXT_DEV_PORT: String(nextPort), DEV_PROXY: "1" },
});

function stop(code = 0) {
  next.kill("SIGTERM");
  api.kill("SIGTERM");
  process.exit(code);
}

next.on("exit", (code) => stop(code ?? 1));
api.on("exit", (code) => stop(code ?? 1));
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
