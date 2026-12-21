const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { parseEnv } = require("node:util");
const { settings } = require("../deployment.cjs");
const root = path.resolve(__dirname, "..");
const file = path.join(root, ".env.local");
const pin = fs.readFileSync(path.join(root, ".approved-dev"), "utf8").trim();
const values = parseEnv(fs.readFileSync(file, "utf8"));
settings(values, pin);
settings({ ...values, ...process.env }, pin);
if (pin === "striped-dog-623" || !fs.existsSync(path.join(root, ".sync-dev")) ||
    fs.readFileSync(path.join(root, ".sync-dev"), "utf8").trim() !== pin) {
  throw Error("Sync blocked. Only dedicated disposable backends may be synchronized.");
}
const result = spawnSync(
  process.execPath,
  [
    path.join(root, "node_modules", "convex", "bin", "main.js"),
    "dev",
    "--once",
    "--env-file",
    file,
  ],
  { cwd: root, stdio: "inherit" },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
