// What it does: Runs Playwright E2E tests against a local backend, database, Redis, and Firebase Emulator.
// What it owns: Forwarding CLI args to Playwright via the backend local E2E orchestrator.
// What it does NOT do: Start production services or run against remote databases.

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FRONTEND_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BACKEND_RUNNER = path.resolve(FRONTEND_DIR, "..", "cipherwill-backend", "scripts", "run-local-e2e.mjs");
const extraArgs = process.argv.slice(2).join(" ");
const playwrightCmd = extraArgs ? `npx playwright test ${extraArgs}` : "npx playwright test";

const result = spawnSync(
  process.execPath,
  [BACKEND_RUNNER, "--cwd", FRONTEND_DIR, "--exec", playwrightCmd],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_PUBLIC_API_HOST: process.env.NEXT_PUBLIC_API_HOST || "http://localhost:4000/v1/",
      NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL:
        process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_URL || "http://127.0.0.1:9099",
    },
  },
);

process.exit(result.status ?? 1);
