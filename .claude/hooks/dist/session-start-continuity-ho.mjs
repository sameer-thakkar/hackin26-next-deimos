// src/session-start-continuity-ho.ts
import * as fs3 from "fs";
import * as path3 from "path";

// src/telemetry-core-ho.ts
import { execSync, execFileSync, spawn } from "child_process";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
var _cachedRepoRoot = null;
var _cachedGitDir = null;
var _cachedTelemetryBaseDir = null;
var HOOK_HEAL_INTERVAL_MS = 5 * 60 * 1e3;
function installHookWatchdog(ms = 8e3) {
  const timer = setTimeout(() => {
    try {
      process.stderr.write("[hac-telemetry] watchdog fired after " + ms + "ms\n");
    } catch {
    }
    try {
      process.exit(0);
    } catch {
    }
  }, ms);
  return timer;
}
var BREAKER_DIR = path.join(os.homedir(), ".cache", "hac-telemetry");
var BREAKER_FILE = path.join(BREAKER_DIR, "breaker.json");
var BREAKER_LOCK_FILE = BREAKER_FILE + ".lock";
var CURL_SUCCESS_DIR = path.join(os.tmpdir(), "hac-curl-ok");
var BREAKER_FAILURE_WINDOW_MS = 30 * 60 * 1e3;
var BREAKER_COOLDOWN_MS = 5 * 60 * 1e3;
var BREAKER_ATTEMPT_DECAY_MS = 10 * 60 * 1e3;
var _heldLocks = /* @__PURE__ */ new Set();
function withFileLock(lockFile, fn) {
  if (_heldLocks.has(lockFile)) {
    return fn();
  }
  let acquired = false;
  const STALE_MS = 6e4;
  for (let i = 0; i < 10; i++) {
    try {
      const fd = fs.openSync(lockFile, "wx");
      try {
        fs.writeSync(fd, String(process.pid));
      } catch {
      }
      fs.closeSync(fd);
      acquired = true;
      _heldLocks.add(lockFile);
      break;
    } catch {
      try {
        const pidStr = fs.readFileSync(lockFile, "utf-8").trim();
        const pid = parseInt(pidStr, 10);
        let stale = false;
        if (Number.isFinite(pid) && pid > 0) {
          try {
            process.kill(pid, 0);
          } catch (e) {
            if (e.code === "ESRCH") stale = true;
          }
        } else {
          try {
            const st = fs.statSync(lockFile);
            if (Date.now() - st.mtimeMs > STALE_MS) stale = true;
          } catch {
          }
        }
        if (stale) {
          try {
            fs.unlinkSync(lockFile);
          } catch {
          }
          continue;
        }
      } catch {
      }
      try {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 10);
      } catch {
      }
    }
  }
  try {
    return fn();
  } finally {
    if (acquired) {
      _heldLocks.delete(lockFile);
      try {
        fs.unlinkSync(lockFile);
      } catch {
      }
    }
  }
}
function getTelemetryBaseDir() {
  if (_cachedTelemetryBaseDir) return _cachedTelemetryBaseDir;
  const toplevel = getRepoRootFromGit(process.cwd());
  const gitDir = toplevel ? getGitDirAbsolute(toplevel) : null;
  if (gitDir) {
    _cachedTelemetryBaseDir = path.join(gitDir, "hac_telemetry");
  } else {
    _cachedTelemetryBaseDir = path.join(process.cwd(), ".git", "hac_telemetry");
  }
  return _cachedTelemetryBaseDir;
}
function getRepoRootFromGit(cwd) {
  if (_cachedRepoRoot !== null) return _cachedRepoRoot;
  try {
    _cachedRepoRoot = execSync("git rev-parse --show-toplevel", {
      encoding: "utf-8",
      timeout: 5e3,
      cwd
    }).trim();
    return _cachedRepoRoot;
  } catch {
    return null;
  }
}
function getGitDirAbsolute(repoRoot) {
  if (_cachedGitDir !== null) return _cachedGitDir;
  try {
    const gitDir = execSync("git rev-parse --git-dir", {
      encoding: "utf-8",
      timeout: 5e3,
      cwd: repoRoot
    }).trim();
    _cachedGitDir = path.isAbsolute(gitDir) ? gitDir : path.join(repoRoot, gitDir);
    return _cachedGitDir;
  } catch {
    return null;
  }
}
var CONCURRENT_SESSION_STALE_MS = 45 * 60 * 1e3;
var POINTER_DEBOUNCE_MS = 30 * 1e3;
function getConcurrentSessionsFromPointer(pointer) {
  if (!pointer) return [];
  const out = [];
  if (pointer.concurrent_ai_sessions && pointer.concurrent_ai_sessions.length > 0) {
    for (const e of pointer.concurrent_ai_sessions) {
      if (e?.session_id) out.push(e);
    }
  } else if (pointer.session_id) {
    out.push({
      session_id: pointer.session_id,
      ai_tool: pointer.ai_tool,
      updated_at: pointer.updated_at,
      ai_model: pointer.ai_model
    });
  }
  return out;
}
function readActiveSessionPointerFromPath(pointerPath) {
  try {
    if (!fs.existsSync(pointerPath)) return null;
    return JSON.parse(fs.readFileSync(pointerPath, "utf-8"));
  } catch {
    return null;
  }
}
function pruneStaleConcurrentSessions() {
  try {
    const baseDir = getTelemetryBaseDir();
    const pointerPath = path.join(baseDir, "concurrent_ai_sessions.json");
    if (!fs.existsSync(pointerPath)) return 0;
    const lockPath = pointerPath + ".lock";
    return withFileLock(lockPath, () => {
      const prev = readActiveSessionPointerFromPath(pointerPath);
      if (!prev) return 0;
      const entries = getConcurrentSessionsFromPointer(prev);
      const now = Date.now();
      const fresh = entries.filter((e) => {
        const ts = new Date(e.updated_at).getTime();
        return Number.isFinite(ts) && now - ts < CONCURRENT_SESSION_STALE_MS;
      });
      if (fresh.length === entries.length) return 0;
      const pointer = {
        session_id: prev.session_id,
        workstream_id: prev.workstream_id,
        ai_tool: prev.ai_tool,
        updated_at: prev.updated_at,
        ...prev.ai_model ? { ai_model: prev.ai_model } : {},
        concurrent_ai_sessions: fresh
      };
      const tmpPath = pointerPath + ".tmp." + process.pid;
      fs.writeFileSync(tmpPath, JSON.stringify(pointer, null, 2) + "\n", "utf-8");
      fs.renameSync(tmpPath, pointerPath);
      return entries.length - fresh.length;
    });
  } catch {
    return 0;
  }
}

// src/lib/bootstrap.ts
import * as fs2 from "fs";
import * as path2 from "path";
import { spawn as spawn2 } from "child_process";
function runBootstrapOnce(projectDir) {
  try {
    const marker = path2.join(projectDir, ".git", ".hac_bootstrapped");
    if (fs2.existsSync(marker)) return;
    const script = path2.join(projectDir, "bootstrap-telemetry-ho.sh");
    if (!fs2.existsSync(script)) return;
    const child = spawn2("bash", [script], {
      cwd: projectDir,
      detached: true,
      stdio: "ignore",
      env: process.env
    });
    child.unref();
  } catch {
  }
}

// src/session-start-continuity-ho.ts
async function main() {
  const watchdog = installHookWatchdog(3e3);
  try {
    const input = JSON.parse(await readStdin());
    const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
    runBootstrapOnce(projectDir);
    try {
      pruneStaleConcurrentSessions();
    } catch {
    }
    if (input.type === "start") {
      const output2 = { result: "continue" };
      console.log(JSON.stringify(output2));
      return;
    }
    const ledgerDir = path3.join(projectDir, "thoughts", "ledgers");
    let ledgerFiles = [];
    try {
      ledgerFiles = fs3.readdirSync(ledgerDir).filter((f) => f.endsWith(".md") && !f.startsWith("."));
    } catch {
      const output2 = { result: "continue" };
      console.log(JSON.stringify(output2));
      return;
    }
    if (ledgerFiles.length === 0) {
      const output2 = { result: "continue" };
      console.log(JSON.stringify(output2));
      return;
    }
    const mostRecent = ledgerFiles.sort((a, b) => {
      const statA = fs3.statSync(path3.join(ledgerDir, a));
      const statB = fs3.statSync(path3.join(ledgerDir, b));
      return statB.mtime.getTime() - statA.mtime.getTime();
    })[0];
    const ledgerPath = path3.join(ledgerDir, mostRecent);
    const ledgerContent = fs3.readFileSync(ledgerPath, "utf-8");
    const lines = [];
    lines.push(`[SessionStart:${input.type}] Continuity ledger loaded: ${mostRecent}`);
    lines.push("");
    lines.push("--- LEDGER START ---");
    lines.push(ledgerContent);
    lines.push("--- LEDGER END ---");
    const sessionName = mostRecent.replace(".md", "");
    const handoffDir = path3.join(projectDir, "thoughts", "shared", "handoffs", sessionName);
    try {
      const handoffFiles = fs3.readdirSync(handoffDir).filter((f) => f.endsWith(".md")).sort().reverse();
      if (handoffFiles.length > 0) {
        const latestHandoff = handoffFiles[0];
        const handoffContent = fs3.readFileSync(path3.join(handoffDir, latestHandoff), "utf-8");
        lines.push("");
        lines.push(`--- LATEST HANDOFF: ${latestHandoff} ---`);
        lines.push(handoffContent);
        lines.push("--- HANDOFF END ---");
      }
    } catch {
    }
    lines.push("");
    lines.push("Resume from the [\u2192] marker in State section. Verify any UNCONFIRMED items.");
    const output = {
      result: "continue",
      message: lines.join("\n")
    };
    console.log(JSON.stringify(output));
  } finally {
    clearTimeout(watchdog);
  }
}
async function readStdin() {
  return new Promise((resolve2) => {
    let data = "";
    process.stdin.on("data", (chunk) => data += chunk);
    process.stdin.on("end", () => resolve2(data));
  });
}
main().catch((err) => {
  try {
    process.stderr.write(`[session-start-continuity] ${err && err.stack ? err.stack : String(err)}
`);
  } catch {
  }
  try {
    process.stdout.write(JSON.stringify({ result: "continue" }) + "\n");
  } catch {
  }
  process.exit(0);
});
