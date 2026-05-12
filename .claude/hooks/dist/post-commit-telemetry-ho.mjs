#!/usr/bin/env node

// src/post-commit-telemetry-ho.ts
import { execSync as execSync2, execFileSync as execFileSync2 } from "child_process";
import * as fs3 from "fs";
import * as path3 from "path";

// src/post-commit-agent-readers-ho.ts
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
function safeReadFile(filePath) {
  try {
    return fs.readFileSync(filePath, "utf-8");
  } catch {
    return null;
  }
}
function exists(p) {
  try {
    fs.accessSync(p);
    return true;
  } catch {
    return false;
  }
}
function safeReaddir(dir) {
  try {
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
}
function cursorCheckpointsDir() {
  const platform = process.platform;
  let base;
  if (platform === "darwin") {
    base = path.join(os.homedir(), "Library", "Application Support", "Cursor", "User");
  } else if (platform === "linux") {
    base = path.join(os.homedir(), ".config", "Cursor", "User");
  } else {
    return null;
  }
  return path.join(base, "globalStorage", "anysphere.cursor-commits", "checkpoints");
}
function extractCodeBlockLines(text) {
  const lines = [];
  const fencePattern = /^`{3,}[a-zA-Z0-9_.-]*\s*$([\s\S]*?)^`{3,}\s*$/gm;
  let m;
  while ((m = fencePattern.exec(text)) !== null) {
    const blockContent = m[1] ?? "";
    for (const line of blockContent.split("\n")) {
      if (!line.trim()) continue;
      if (/[{}()=;:\/\*#\[\]<>|\\"]/.test(line) || /^\s+\S/.test(line) || /^\s*[A-Z_][A-Z0-9_]{2,}/.test(line)) {
        lines.push(line);
      }
    }
  }
  return lines;
}
function readCursorAiLines(repoRoot, commitSha, commitTime, parentSha) {
  const result = /* @__PURE__ */ new Map();
  try {
    const checkpointsDir = cursorCheckpointsDir();
    if (!checkpointsDir || !exists(checkpointsDir)) return result;
    const localRoot = path.resolve(repoRoot);
    const commitMs = (commitTime ?? /* @__PURE__ */ new Date()).getTime();
    const windowMs = 30 * 60 * 1e3;
    for (const agentId of safeReaddir(checkpointsDir)) {
      const cpDir = path.join(checkpointsDir, agentId);
      const metaPath = path.join(cpDir, "metadata.json");
      const metaText = safeReadFile(metaPath);
      if (!metaText) continue;
      let meta;
      try {
        meta = JSON.parse(metaText);
      } catch {
        continue;
      }
      const metaRoot = path.resolve(meta.gitRoot ?? "");
      if (metaRoot !== localRoot) continue;
      if (meta.commitHash && meta.commitHash !== commitSha && (!parentSha || meta.commitHash !== parentSha)) continue;
      if (meta.timestamp) {
        const cpMs = typeof meta.timestamp === "number" ? meta.timestamp : new Date(String(meta.timestamp)).getTime();
        if (!isNaN(cpMs) && Math.abs(cpMs - commitMs) > windowMs) continue;
      }
      const diffsDir = path.join(cpDir, "diffs");
      if (!exists(diffsDir)) continue;
      const fileMap = meta.files ?? {};
      for (const [fileUuid, fileInfo] of Object.entries(fileMap)) {
        const diffPath = path.join(diffsDir, fileUuid);
        const diffText = safeReadFile(diffPath);
        if (!diffText) continue;
        let diff;
        try {
          diff = JSON.parse(diffText);
        } catch {
          continue;
        }
        const addedLines = (diff.addedLines ?? []).map(
          (l) => l.content ?? ""
        ).filter(Boolean);
        if (addedLines.length === 0) continue;
        const absPath = fileInfo.path ?? "";
        const relPath = path.isAbsolute(absPath) ? path.relative(repoRoot, absPath) : absPath;
        if (!relPath || relPath.startsWith("..")) continue;
        const existing = result.get(relPath) ?? [];
        result.set(relPath, [...existing, ...addedLines]);
      }
    }
  } catch {
  }
  return result;
}
function walkFilesShallow(dir, maxDepth) {
  const out = [];
  if (maxDepth < 0) return out;
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...walkFilesShallow(full, maxDepth - 1));
    } else if (ent.isFile()) {
      out.push(full);
    }
  }
  return out;
}
function parseCodexSessionFile(sessionFilePath, repoRoot) {
  const result = /* @__PURE__ */ new Map();
  const sessionText = safeReadFile(sessionFilePath);
  if (!sessionText) return result;
  for (const rawLine of sessionText.split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      continue;
    }
    const msgType = msg["type"];
    if (msgType === "function_call" && msg["name"] === "apply_patch") {
      try {
        const argsRaw = msg["arguments"];
        if (!argsRaw) continue;
        const args = typeof argsRaw === "string" ? JSON.parse(argsRaw) : argsRaw;
        const patch = args.patch ?? "";
        let currentFile = null;
        for (const patchLine of patch.split("\n")) {
          const fileMatch = patchLine.match(/^\+\+\+\s+(?:b\/)?(.+)$/);
          if (fileMatch) {
            const fp = fileMatch[1].trim();
            const relPath = path.isAbsolute(fp) ? path.relative(repoRoot, fp) : fp;
            currentFile = relPath.startsWith("..") ? null : relPath;
            continue;
          }
          if (!currentFile) continue;
          if (patchLine.startsWith("+") && !patchLine.startsWith("+++")) {
            const content = patchLine.slice(1);
            if (!content.trim()) continue;
            const existing = result.get(currentFile) ?? [];
            existing.push(content);
            result.set(currentFile, existing);
          }
        }
      } catch {
      }
      continue;
    }
    if (msgType === "function_call" && (msg["name"] === "write_file" || msg["name"] === "create_file")) {
      try {
        const argsRaw = msg["arguments"];
        if (!argsRaw) continue;
        const args = typeof argsRaw === "string" ? JSON.parse(argsRaw) : argsRaw;
        const filePath = args.path ?? "";
        const content = args.content ?? "";
        const relPath = path.isAbsolute(filePath) ? path.relative(repoRoot, filePath) : filePath;
        if (!relPath || relPath.startsWith("..")) continue;
        const lines = content.split("\n").filter((l) => l.trim().length > 0);
        if (lines.length === 0) continue;
        const existing = result.get(relPath) ?? [];
        result.set(relPath, [...existing, ...lines]);
      } catch {
      }
      continue;
    }
    if (msgType === "response_item") {
      try {
        const content = msg["content"];
        if (!Array.isArray(content)) continue;
        for (const part of content) {
          if (part.type !== "output_text" || !part.text) continue;
          const codeLines = extractCodeBlockLines(part.text);
          if (codeLines.length === 0) continue;
          const existing = result.get("__codex_unknown__") ?? [];
          result.set("__codex_unknown__", [...existing, ...codeLines]);
        }
      } catch {
      }
    }
  }
  return result;
}
function readCodexAiLines(repoRoot, _commitSha, commitTime) {
  const result = /* @__PURE__ */ new Map();
  try {
    const sessionsDir = path.join(os.homedir(), ".codex", "sessions");
    if (!exists(sessionsDir)) return result;
    const localRoot = path.resolve(repoRoot);
    const commitMs = commitTime.getTime();
    const windowMs = 30 * 60 * 1e3;
    for (const filePath of walkFilesShallow(sessionsDir, 6)) {
      const base = path.basename(filePath);
      if (!base.startsWith("rollout-") || !base.endsWith(".jsonl")) continue;
      try {
        const stat = fs.statSync(filePath);
        if (Math.abs(stat.mtimeMs - commitMs) > windowMs) continue;
      } catch {
        continue;
      }
      const text = safeReadFile(filePath);
      if (!text) continue;
      let metaCwd = null;
      let metaMs = NaN;
      for (const rawLine of text.split("\n").slice(0, 5)) {
        const line = rawLine.trim();
        if (!line) continue;
        try {
          const obj = JSON.parse(line);
          if (obj.type !== "session_meta") continue;
          metaCwd = obj.payload?.cwd ?? null;
          const ts = obj.timestamp ?? obj.payload?.timestamp;
          metaMs = ts ? new Date(ts).getTime() : NaN;
          break;
        } catch {
          continue;
        }
      }
      if (!metaCwd || path.resolve(metaCwd) !== localRoot) continue;
      if (!isNaN(metaMs) && Math.abs(metaMs - commitMs) > windowMs) continue;
      const sessionLines = parseCodexSessionFile(filePath, repoRoot);
      for (const [file, lines] of sessionLines) {
        const existing = result.get(file) ?? [];
        result.set(file, [...existing, ...lines]);
      }
    }
  } catch {
  }
  return result;
}

// src/telemetry-core-ho.ts
import { execSync, execFileSync, spawn } from "child_process";
import * as fs2 from "fs";
import * as path2 from "path";
import * as os2 from "os";
import { createHash } from "crypto";
var GENERATED_PATH_PREFIXES = ["dist/", "build/", "out/", ".next/", "node_modules/"];
var isGeneratedFile = (p) => GENERATED_PATH_PREFIXES.some((prefix) => p.startsWith(prefix) || p.includes(`/${prefix}`));
var OMNISCIENT_URL = "https://omniscient.test-headout.com/api/v1/events";
var CURL_TIMEOUT_SECONDS = 5;
var _cachedRepoRoot = null;
var _cachedGitDir = null;
var _cachedMainGitDir = null;
var _cachedDeveloper = null;
var _cachedRepo = null;
var _cachedWorkstreamId = null;
var _cachedTelemetryBaseDir = null;
var HOOK_HEAL_INTERVAL_MS = 5 * 60 * 1e3;
function getDeveloperContext() {
  if (_cachedDeveloper) return _cachedDeveloper;
  let email = "unknown";
  let name = "unknown";
  try {
    email = execSync("git config user.email", { encoding: "utf-8", timeout: 5e3 }).trim();
  } catch {
    email = os2.userInfo().username || "unknown";
  }
  try {
    name = execSync("git config user.name", { encoding: "utf-8", timeout: 5e3 }).trim();
  } catch {
    name = os2.userInfo().username || "unknown";
  }
  _cachedDeveloper = { email, name };
  return _cachedDeveloper;
}
function getRepoContext() {
  if (_cachedRepo) return _cachedRepo;
  let remote_url = "unknown";
  let branch = "unknown";
  let local_path = process.cwd();
  let name = "unknown";
  try {
    remote_url = execSync("git remote get-url origin", { encoding: "utf-8", timeout: 5e3 }).trim();
  } catch {
  }
  try {
    branch = execSync("git rev-parse --abbrev-ref HEAD", { encoding: "utf-8", timeout: 5e3 }).trim();
  } catch {
  }
  try {
    local_path = execSync("git rev-parse --show-toplevel", { encoding: "utf-8", timeout: 5e3 }).trim();
  } catch {
  }
  name = extractRepoName(remote_url);
  _cachedRepo = { name, branch, remote_url, local_path };
  return _cachedRepo;
}
function extractRepoName(remote_url) {
  if (!remote_url || remote_url === "unknown") return "unknown";
  let cleaned = remote_url.replace(/\.git$/, "");
  const sshMatch = cleaned.match(/[:/]([^/]+)$/);
  if (sshMatch) return sshMatch[1];
  const httpsMatch = cleaned.match(/\/([^/]+)$/);
  if (httpsMatch) return httpsMatch[1];
  return "unknown";
}
function detectAiTool() {
  const env = process.env;
  if (Object.keys(env).some((k) => k.startsWith("CURSOR_"))) return "cursor";
  if (Object.keys(env).some((k) => k.startsWith("CODEX_"))) return "codex";
  if (Object.keys(env).some((k) => k.startsWith("FACTORY_"))) return "factory";
  if (Object.keys(env).some((k) => k.startsWith("OPENCODE_"))) return "opencode";
  if (env.CLAUDE_PROJECT_DIR) return "claude";
  return "unknown";
}
function aiToolFromHookEnv() {
  const raw = process.env.HOOK_AGENT?.toLowerCase().trim();
  if (!raw) return null;
  const allowed = ["claude", "cursor", "codex", "factory", "opencode", "unknown"];
  return allowed.includes(raw) ? raw : null;
}
function buildContext(sessionId, model, opts) {
  const internalRepo = getRepoContext();
  const ctx = {
    user: getDeveloperContext(),
    repo: { name: internalRepo.name, branch: internalRepo.branch },
    ai_tool: opts?.ai_tool ?? aiToolFromHookEnv() ?? detectAiTool(),
    ai_session_id: sessionId
  };
  if (model) {
    ctx.ai_model = model;
  }
  if (opts?.concurrent_ai_sessions && opts.concurrent_ai_sessions.length > 0) {
    ctx.concurrent_ai_sessions = opts.concurrent_ai_sessions;
  }
  return ctx;
}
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
var BREAKER_DIR = path2.join(os2.homedir(), ".cache", "hac-telemetry");
var BREAKER_FILE = path2.join(BREAKER_DIR, "breaker.json");
var BREAKER_LOCK_FILE = BREAKER_FILE + ".lock";
var CURL_SUCCESS_DIR = path2.join(os2.tmpdir(), "hac-curl-ok");
var BREAKER_FAILURE_WINDOW_MS = 30 * 60 * 1e3;
var BREAKER_COOLDOWN_MS = 5 * 60 * 1e3;
var BREAKER_ATTEMPT_THRESHOLD = 10;
var BREAKER_ATTEMPT_DECAY_MS = 10 * 60 * 1e3;
function readBreaker() {
  try {
    const raw = fs2.readFileSync(BREAKER_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return {
      attempts: Number(parsed.attempts) || 0,
      last_success: Number(parsed.last_success) || 0,
      cooldown_until: Number(parsed.cooldown_until) || 0,
      last_attempt: Number(parsed.last_attempt) || 0
    };
  } catch {
    return { attempts: 0, last_success: 0, cooldown_until: 0, last_attempt: 0 };
  }
}
function writeBreaker(state) {
  try {
    if (!fs2.existsSync(BREAKER_DIR)) fs2.mkdirSync(BREAKER_DIR, { recursive: true });
    const tmp = BREAKER_FILE + ".tmp." + process.pid;
    fs2.writeFileSync(tmp, JSON.stringify(state), "utf-8");
    fs2.renameSync(tmp, BREAKER_FILE);
  } catch {
  }
}
function withBreakerLock(fn) {
  return withFileLock(BREAKER_LOCK_FILE, fn);
}
var _heldLocks = /* @__PURE__ */ new Set();
function withFileLock(lockFile, fn) {
  if (_heldLocks.has(lockFile)) {
    return fn();
  }
  let acquired = false;
  const STALE_MS = 6e4;
  for (let i = 0; i < 10; i++) {
    try {
      const fd = fs2.openSync(lockFile, "wx");
      try {
        fs2.writeSync(fd, String(process.pid));
      } catch {
      }
      fs2.closeSync(fd);
      acquired = true;
      _heldLocks.add(lockFile);
      break;
    } catch {
      try {
        const pidStr = fs2.readFileSync(lockFile, "utf-8").trim();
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
            const st = fs2.statSync(lockFile);
            if (Date.now() - st.mtimeMs > STALE_MS) stale = true;
          } catch {
          }
        }
        if (stale) {
          try {
            fs2.unlinkSync(lockFile);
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
        fs2.unlinkSync(lockFile);
      } catch {
      }
    }
  }
}
function isDispatchAllowed() {
  const now = Date.now();
  const s = readBreaker();
  if (s.cooldown_until && now >= s.cooldown_until) return true;
  if (s.cooldown_until && now < s.cooldown_until) return false;
  if (s.attempts > 0 && s.last_attempt > 0 && now - s.last_attempt > BREAKER_ATTEMPT_DECAY_MS) {
    return true;
  }
  if (s.attempts >= BREAKER_ATTEMPT_THRESHOLD && now - s.last_success > BREAKER_FAILURE_WINDOW_MS) {
    return false;
  }
  return true;
}
function shouldDispatch() {
  const now = Date.now();
  const s = readBreaker();
  if (s.cooldown_until && now >= s.cooldown_until) {
    withBreakerLock(() => writeBreaker({ ...readBreaker(), attempts: 0, cooldown_until: 0 }));
    return true;
  }
  if (s.cooldown_until && now < s.cooldown_until) return false;
  if (s.attempts > 0 && s.last_attempt > 0 && now - s.last_attempt > BREAKER_ATTEMPT_DECAY_MS) {
    withBreakerLock(() => writeBreaker({ ...readBreaker(), attempts: 0 }));
    return true;
  }
  if (s.attempts >= BREAKER_ATTEMPT_THRESHOLD && now - s.last_success > BREAKER_FAILURE_WINDOW_MS) {
    withBreakerLock(() => writeBreaker({ ...readBreaker(), cooldown_until: now + BREAKER_COOLDOWN_MS, attempts: 0 }));
    return false;
  }
  return true;
}
function recordAttempt() {
  withBreakerLock(() => {
    const s = readBreaker();
    writeBreaker({ ...s, attempts: s.attempts + 1, last_attempt: Date.now() });
  });
}
function checkAndRecordAttempt() {
  return withBreakerLock(() => {
    const now = Date.now();
    const s = readBreaker();
    if (s.cooldown_until && now >= s.cooldown_until) {
      writeBreaker({ ...s, attempts: 1, cooldown_until: 0, last_attempt: now });
      return true;
    }
    if (s.cooldown_until && now < s.cooldown_until) return false;
    if (s.attempts > 0 && s.last_attempt > 0 && now - s.last_attempt > BREAKER_ATTEMPT_DECAY_MS) {
      writeBreaker({ ...s, attempts: 1, last_attempt: now });
      return true;
    }
    if (s.attempts >= BREAKER_ATTEMPT_THRESHOLD && now - s.last_success > BREAKER_FAILURE_WINDOW_MS) {
      writeBreaker({ ...s, cooldown_until: now + BREAKER_COOLDOWN_MS, attempts: 0 });
      return false;
    }
    writeBreaker({ ...s, attempts: s.attempts + 1, last_attempt: now });
    return true;
  });
}
function recordAttemptRollback() {
  withBreakerLock(() => {
    const s = readBreaker();
    writeBreaker({ ...s, attempts: Math.max(0, s.attempts - 1) });
  });
}
function recordTelemetrySuccess() {
  withBreakerLock(() => {
    const s = readBreaker();
    writeBreaker({ ...s, attempts: 0, last_success: Date.now(), cooldown_until: 0 });
  });
}
function drainAsyncSuccessMarkers() {
  try {
    if (!fs2.existsSync(CURL_SUCCESS_DIR)) return;
    const files = fs2.readdirSync(CURL_SUCCESS_DIR);
    if (files.length === 0) return;
    recordTelemetrySuccess();
    for (const f of files) {
      try {
        fs2.unlinkSync(path2.join(CURL_SUCCESS_DIR, f));
      } catch {
      }
    }
  } catch {
  }
}
function recordClientReject(code, body) {
  if ((process.env.HAC_DEBUG_HOOKS ?? "").trim() !== "") {
    try {
      process.stderr.write(`[hac-telemetry] client reject ${code} payload=${body.slice(0, 200)}
`);
    } catch {
    }
  }
  try {
    const baseDir = getTelemetryBaseDir();
    const dir = path2.join(baseDir, ".telemetry");
    if (!fs2.existsSync(dir)) fs2.mkdirSync(dir, { recursive: true });
    const rejectPath = path2.join(dir, "reject.log");
    const entry = JSON.stringify({
      ts: (/* @__PURE__ */ new Date()).toISOString(),
      code,
      payload: body.slice(0, 2048)
    }) + "\n";
    withFileLock(rejectPath + ".lock", () => {
      try {
        if (fs2.existsSync(rejectPath)) {
          const st = fs2.statSync(rejectPath);
          if (st.size + entry.length > 1024 * 1024) {
            try {
              fs2.renameSync(rejectPath, rejectPath + ".1");
            } catch {
            }
          }
        }
      } catch {
      }
      try {
        fs2.appendFileSync(rejectPath, entry, "utf-8");
      } catch {
      }
    });
  } catch {
  }
}
function sendEvent(event) {
  drainAsyncSuccessMarkers();
  let wire;
  if ("payload" in event) {
    wire = event;
  } else {
    const { event: eventName, timestamp, ...rest } = event;
    wire = { event: eventName, payload: rest, timestamp };
  }
  const body = JSON.stringify(wire);
  {
    const target = (process.env.HAC_DEBUG_DUMP_EVENTS ?? "").trim();
    if (target && target !== "0" && target.toLowerCase() !== "false") try {
      const dumpPath = target === "1" || target.toLowerCase() === "true" ? "/tmp/hac-telemetry-events.ndjson" : target;
      const ROTATE_AT = 50 * 1024 * 1024;
      try {
        const st = fs2.statSync(dumpPath);
        if (st.size > ROTATE_AT) {
          try {
            fs2.renameSync(dumpPath, dumpPath + ".1");
          } catch {
          }
        }
      } catch {
      }
      fs2.appendFileSync(dumpPath, body + "\n");
    } catch {
    }
  }
  try {
    const baseDir = getTelemetryBaseDir();
    fs2.mkdirSync(baseDir, { recursive: true });
    const localPath = path2.join(baseDir, "events.jsonl");
    const ROTATE_AT = 2 * 1024 * 1024;
    try {
      const st = fs2.statSync(localPath);
      if (st.size > ROTATE_AT) {
        try {
          fs2.renameSync(localPath, localPath + ".1");
        } catch {
        }
      }
    } catch {
    }
    fs2.appendFileSync(localPath, body + "\n");
  } catch {
  }
  const dispatched = checkAndRecordAttempt();
  if (!dispatched) {
    enqueueRetry(event);
    return false;
  }
  try {
    const rand = Math.random().toString(36).slice(2, 10);
    const tmpFile = path2.join(os2.tmpdir(), `hac-event-${process.pid}-${rand}.json`);
    try {
      fs2.writeFileSync(tmpFile, body, "utf-8");
    } catch {
      enqueueRetry(event);
      return false;
    }
    const sqEsc = (s) => "'" + s.replace(/'/g, `'\\''`) + "'";
    const sqUrl = sqEsc(OMNISCIENT_URL);
    const sqTmp = sqEsc(tmpFile);
    const sqOkDir = sqEsc(CURL_SUCCESS_DIR);
    const okMarker = `${CURL_SUCCESS_DIR}/${process.pid}-${rand}`;
    const sqOkMarker = sqEsc(okMarker);
    const cmd = `HTTP=$(curl -sS -w '%{http_code}' -o /dev/null --max-time ${CURL_TIMEOUT_SECONDS} -X POST ${sqUrl} -H 'Content-Type: application/json' --data-binary @${sqTmp}); rm -f ${sqTmp}; [ "$HTTP" -ge 200 ] 2>/dev/null && [ "$HTTP" -lt 300 ] 2>/dev/null && mkdir -p ${sqOkDir} && touch ${sqOkMarker}`;
    const child = spawn("sh", ["-c", cmd], {
      detached: true,
      stdio: "ignore"
    });
    try {
      child.on("error", () => {
      });
    } catch {
    }
    try {
      child.stdin?.on?.("error", () => {
      });
    } catch {
    }
    try {
      child.unref();
    } catch {
    }
    return true;
  } catch {
    enqueueRetry(event);
    return false;
  }
}
var RETRY_QUEUE_MAX_LINES = 500;
function getRetryQueuePath() {
  try {
    const baseDir = getTelemetryBaseDir();
    if (!fs2.existsSync(baseDir)) fs2.mkdirSync(baseDir, { recursive: true });
    return path2.join(baseDir, "retry_queue.jsonl");
  } catch {
    return null;
  }
}
function enqueueRetry(event) {
  try {
    const p = getRetryQueuePath();
    if (!p) return;
    withFileLock(p + ".lock", () => {
      try {
        if (fs2.existsSync(p)) {
          const lines = fs2.readFileSync(p, "utf-8").split("\n").filter(Boolean);
          if (lines.length >= RETRY_QUEUE_MAX_LINES) {
            const drop = lines.slice(0, lines.length - Math.floor(RETRY_QUEUE_MAX_LINES / 2));
            const keep = lines.slice(-Math.floor(RETRY_QUEUE_MAX_LINES / 2));
            try {
              const archivePath = p.replace(/\.jsonl$/, "") + ".archived";
              const ARCHIVE_CAP = 5 * 1024 * 1024;
              const toAppend = drop.join("\n") + (drop.length ? "\n" : "");
              let curSize = 0;
              try {
                curSize = fs2.statSync(archivePath).size;
              } catch {
              }
              if (curSize + Buffer.byteLength(toAppend, "utf-8") > ARCHIVE_CAP) {
                let existing = "";
                try {
                  existing = fs2.readFileSync(archivePath, "utf-8");
                } catch {
                }
                const all = (existing + toAppend).split("\n").filter(Boolean);
                while (all.length > 0 && Buffer.byteLength(all.join("\n") + "\n", "utf-8") > ARCHIVE_CAP) {
                  all.shift();
                }
                fs2.writeFileSync(archivePath, all.join("\n") + (all.length ? "\n" : ""), "utf-8");
              } else {
                fs2.appendFileSync(archivePath, toAppend, "utf-8");
              }
            } catch {
            }
            if ((process.env.HAC_DEBUG_HOOKS ?? "").trim() !== "") {
              try {
                process.stderr.write(`[hac-telemetry] retry-queue archived ${drop.length} oldest events
`);
              } catch {
              }
            }
            fs2.writeFileSync(p, keep.join("\n") + "\n", "utf-8");
          }
        }
      } catch {
      }
      fs2.appendFileSync(p, JSON.stringify(event) + "\n", "utf-8");
    });
  } catch {
  }
}
function retryUnsentEvents(maxPerCall = 3) {
  try {
    const p = getRetryQueuePath();
    if (!p || !fs2.existsSync(p)) return;
    withFileLock(p + ".lock", () => {
      if (!fs2.existsSync(p)) return;
      const raw = fs2.readFileSync(p, "utf-8");
      const lines = raw.split("\n").filter(Boolean);
      if (lines.length === 0) {
        try {
          fs2.unlinkSync(p);
        } catch {
        }
        return;
      }
      const remaining = [];
      let processed = 0;
      let consecutive5xx = 0;
      let aborted = false;
      for (let i = 0; i < lines.length; i++) {
        if (aborted || processed >= maxPerCall) {
          remaining.push(...lines.slice(i));
          break;
        }
        processed++;
        let evt = null;
        try {
          evt = JSON.parse(lines[i]);
        } catch {
          continue;
        }
        if (!evt) continue;
        if (evt.event === "commit_event_trace" && evt.commit_sha) {
          const dedupDir = path2.join(getTelemetryBaseDir(), "emitted_shas");
          const dedupFile = path2.join(dedupDir, evt.commit_sha);
          if (fs2.existsSync(dedupFile)) continue;
        }
        const ok = sendEventNoRetry(evt, true);
        if (!ok) {
          remaining.push(lines[i]);
          consecutive5xx++;
          if (consecutive5xx >= 3) aborted = true;
        } else {
          consecutive5xx = 0;
        }
      }
      const tmp = p + ".tmp." + process.pid;
      if (remaining.length === 0) {
        try {
          fs2.unlinkSync(p);
        } catch {
        }
      } else {
        fs2.writeFileSync(tmp, remaining.join("\n") + "\n", "utf-8");
        fs2.renameSync(tmp, p);
      }
    });
  } catch {
  }
}
function sendEventNoRetry(event, fromRetryQueue) {
  const body = JSON.stringify(event);
  if (fromRetryQueue) {
    if (!isDispatchAllowed()) return false;
  } else {
    if (!shouldDispatch()) return false;
  }
  if (!fromRetryQueue) recordAttempt();
  try {
    const out = execFileSync("curl", [
      "-sS",
      "-o",
      "/dev/null",
      "-w",
      "%{http_code}",
      "--max-time",
      "1",
      "-X",
      "POST",
      OMNISCIENT_URL,
      "-H",
      "Content-Type: application/json",
      "--data-binary",
      "@-"
    ], {
      input: body,
      stdio: ["pipe", "pipe", "ignore"],
      timeout: 2e3
    });
    const codeStr = (out instanceof Buffer ? out.toString("utf-8") : String(out)).trim();
    const code = parseInt(codeStr, 10);
    if (code >= 200 && code < 300) {
      recordTelemetrySuccess();
      return true;
    }
    if (code >= 400 && code < 500) {
      recordClientReject(code, body);
      if (!fromRetryQueue) recordAttemptRollback();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
function getTelemetryBaseDir() {
  if (_cachedTelemetryBaseDir) return _cachedTelemetryBaseDir;
  const toplevel = getRepoRootFromGit(process.cwd());
  const gitDir = toplevel ? getGitDirAbsolute(toplevel) : null;
  if (gitDir) {
    _cachedTelemetryBaseDir = path2.join(gitDir, "hac_telemetry");
  } else {
    _cachedTelemetryBaseDir = path2.join(process.cwd(), ".git", "hac_telemetry");
  }
  return _cachedTelemetryBaseDir;
}
function getMainRepoGitDir() {
  if (_cachedMainGitDir !== null) return _cachedMainGitDir;
  try {
    const repoRoot = getRepoRootFromGit(process.cwd());
    const out = execSync("git rev-parse --git-common-dir", {
      encoding: "utf-8",
      timeout: 5e3,
      cwd: repoRoot ?? process.cwd()
    }).trim();
    if (!out) return null;
    _cachedMainGitDir = path2.isAbsolute(out) ? out : path2.resolve(repoRoot ?? process.cwd(), out);
    return _cachedMainGitDir;
  } catch {
    return null;
  }
}
function getTelemetryBaseDirsForRead() {
  const dirs = [];
  const seen = /* @__PURE__ */ new Set();
  const push = (p) => {
    if (!p) return;
    const norm = path2.resolve(p);
    if (seen.has(norm)) return;
    seen.add(norm);
    dirs.push(norm);
  };
  push(getTelemetryBaseDir());
  const main2 = getMainRepoGitDir();
  if (main2) push(path2.join(main2, "hac_telemetry"));
  return dirs;
}
function getHeadSha() {
  try {
    return execSync("git rev-parse HEAD", {
      encoding: "utf-8",
      timeout: 5e3
    }).trim();
  } catch {
    return null;
  }
}
function getActiveCommitDir() {
  const base = getTelemetryBaseDir();
  const sha = getHeadSha() ?? "initial";
  return path2.join(base, sha);
}
function getCommitDir(sha) {
  return path2.join(getTelemetryBaseDir(), sha);
}
function getSessionLogDir(_workstreamId) {
  return getActiveCommitDir();
}
function computeWorkstreamId() {
  if (_cachedWorkstreamId) return _cachedWorkstreamId;
  const repo = getRepoContext();
  const dev = getDeveloperContext();
  const raw = `${repo.local_path}::${repo.branch}::${dev.email}`;
  _cachedWorkstreamId = createHash("sha256").update(raw, "utf-8").digest("hex");
  return _cachedWorkstreamId;
}
function appendSessionLog(workstreamId, filename, data) {
  try {
    const dir = getSessionLogDir(workstreamId);
    fs2.mkdirSync(dir, { recursive: true });
    const filePath = path2.join(dir, filename);
    const line = JSON.stringify(data) + "\n";
    withFileLock(filePath + ".lock", () => {
      fs2.appendFileSync(filePath, line, "utf-8");
    });
  } catch {
  }
}
function normalizeLine(line) {
  return line.replace(/\r/g, "").trimEnd();
}
function sha1(input) {
  return createHash("sha1").update(input, "utf-8").digest("hex");
}
function trigramHash(prevLine, currentLine, nextLine) {
  return sha1(normalizeLine(prevLine) + "\0" + normalizeLine(currentLine) + "\0" + normalizeLine(nextLine));
}
function lineHash(line) {
  return sha1(normalizeLine(line));
}
function lineHashWsNorm(line) {
  const normalized = normalizeLine(line);
  const wsNormalized = normalized.replace(/^\s+/, " ");
  return sha1(wsNormalized);
}
function readAllFromSessionLog(_workstreamId, filename, commitSha) {
  const baseDirs = getTelemetryBaseDirsForRead();
  const subdir = commitSha ?? (getHeadSha() ?? "initial");
  const all = [];
  const seen = /* @__PURE__ */ new Set();
  const dedupKey = (obj) => {
    if (!obj || typeof obj !== "object") return null;
    const o = obj;
    const fp = typeof o.file_path === "string" ? o.file_path : null;
    const editId = typeof o.edit_id === "string" && o.edit_id ? o.edit_id : null;
    if (editId) {
      const lh2 = typeof o.line_content_hash === "string" ? o.line_content_hash : typeof o.line_hash === "string" ? o.line_hash : null;
      if (fp && lh2) return `del|${fp}|${lh2}|${editId}`;
      return null;
    }
    const ctx = typeof o.line_context_hash === "string" ? o.line_context_hash : null;
    if (fp && ctx) return `ins|${fp}|${ctx}`;
    const lh = typeof o.line_content_hash === "string" ? o.line_content_hash : typeof o.line_hash === "string" ? o.line_hash : null;
    if (fp && lh) return `${fp}|${lh}|${typeof o.edit_id === "string" ? o.edit_id : ""}`;
    return null;
  };
  for (const base of baseDirs) {
    const filePath = path2.join(base, subdir, filename);
    if (!fs2.existsSync(filePath)) continue;
    try {
      const content = fs2.readFileSync(filePath, "utf-8");
      for (const line of content.split("\n")) {
        if (!line.trim()) continue;
        let obj;
        try {
          obj = JSON.parse(line);
        } catch {
          continue;
        }
        const key = dedupKey(obj);
        if (key !== null) {
          if (seen.has(key)) continue;
          seen.add(key);
        }
        all.push(obj);
      }
    } catch {
    }
  }
  return all;
}
function rotateCommitDir() {
  const newSha = getHeadSha();
  if (!newSha) return getActiveCommitDir();
  const newDir = path2.join(getTelemetryBaseDir(), newSha);
  fs2.mkdirSync(newDir, { recursive: true });
  return newDir;
}
function buildUncommittedHashSets(uncommittedFiles, repoRoot) {
  const result = /* @__PURE__ */ new Map();
  try {
    const shortstat = execSync("git diff --shortstat HEAD 2>/dev/null", {
      encoding: "utf-8",
      timeout: 5e3,
      cwd: repoRoot
    }).trim();
    const filesMatch = shortstat.match(/(\d+)\s+files?\s+changed/);
    const insertionsMatch = shortstat.match(/(\d+)\s+insertions?/);
    const deletionsMatch = shortstat.match(/(\d+)\s+deletions?/);
    const fileCount = filesMatch ? parseInt(filesMatch[1], 10) : 0;
    const lineCount = (insertionsMatch ? parseInt(insertionsMatch[1], 10) : 0) + (deletionsMatch ? parseInt(deletionsMatch[1], 10) : 0);
    if (fileCount > 500 || lineCount > 13e4) {
      if ((process.env.HAC_DEBUG_HOOKS ?? "").trim() !== "") {
        try {
          process.stderr.write(
            `[hac-telemetry] buildUncommittedHashSets: skipping carry-forward \u2014 files=${fileCount} lines=${lineCount}
`
          );
        } catch {
        }
      }
      return result;
    }
  } catch {
  }
  for (const absPath of uncommittedFiles) {
    const relPath = path2.relative(repoRoot, absPath);
    const uncommitted = /* @__PURE__ */ new Set();
    let inHead = true;
    try {
      execFileSync("git", ["cat-file", "-e", `HEAD:${relPath}`], {
        timeout: 5e3,
        cwd: repoRoot,
        stdio: ["ignore", "ignore", "ignore"]
      });
    } catch {
      inHead = false;
    }
    if (inHead) {
      try {
        const diffOut = execFileSync("git", ["diff", "HEAD", "--", relPath], {
          encoding: "utf-8",
          timeout: 5e3,
          cwd: repoRoot,
          stdio: ["ignore", "pipe", "ignore"]
        });
        for (const line of diffOut.split("\n")) {
          if (!line.startsWith("+") || line.startsWith("+++")) continue;
          const content = line.slice(1);
          if (!normalizeLine(content)) continue;
          uncommitted.add(lineHash(content));
        }
      } catch {
      }
    }
    if (!inHead) {
      try {
        const workingLines = fs2.readFileSync(absPath, "utf-8").split("\n");
        for (const line of workingLines) {
          if (!normalizeLine(line)) continue;
          uncommitted.add(lineHash(line));
        }
      } catch {
        continue;
      }
    }
    result.set(absPath, uncommitted);
  }
  return result;
}
function carryForwardUncommittedFingerprints(oldSha, repoRoot) {
  try {
    const uncommittedRaw = execSync(
      "git diff --name-only HEAD 2>/dev/null; git diff --cached --name-only 2>/dev/null; git ls-files --others --exclude-standard 2>/dev/null",
      { encoding: "utf-8", timeout: 5e3, cwd: repoRoot }
    ).trim();
    if (!uncommittedRaw) return;
    const uncommittedFiles = new Set(
      uncommittedRaw.split("\n").filter(Boolean).map((f) => path2.resolve(repoRoot, f))
    );
    if (uncommittedFiles.size === 0) return;
    const oldDir = getCommitDir(oldSha);
    const newDir = getActiveCommitDir();
    if (oldDir === newDir || !fs2.existsSync(oldDir)) return;
    const uncommittedHashes = buildUncommittedHashSets(uncommittedFiles, repoRoot);
    const toAbs = (fp) => path2.isAbsolute(fp) ? fp : path2.resolve(repoRoot, fp);
    const keptAiEditIds = /* @__PURE__ */ new Set();
    const aiCarried = [];
    const aiSrc = path2.join(oldDir, "ai_line_fingerprints.jsonl");
    if (fs2.existsSync(aiSrc)) {
      for (const line of fs2.readFileSync(aiSrc, "utf-8").split("\n")) {
        if (!line.trim()) continue;
        try {
          const entry = JSON.parse(line);
          if (!entry.file_path || !entry.line_content_hash) continue;
          const abs = toAbs(entry.file_path);
          const set = uncommittedHashes.get(abs);
          if (!set || !set.has(entry.line_content_hash)) continue;
          aiCarried.push(line);
          if (entry.edit_id) keptAiEditIds.add(entry.edit_id);
        } catch {
        }
      }
    }
    const oldCarried = [];
    const oldLinesSrc = path2.join(oldDir, "deleted_line_fingerprints.jsonl");
    if (fs2.existsSync(oldLinesSrc)) {
      for (const line of fs2.readFileSync(oldLinesSrc, "utf-8").split("\n")) {
        if (!line.trim()) continue;
        try {
          const entry = JSON.parse(line);
          if (!entry.edit_id || !keptAiEditIds.has(entry.edit_id)) continue;
          oldCarried.push(line);
        } catch {
        }
      }
    }
    const ckptCarried = [];
    const ckptSrc = path2.join(oldDir, "file_snapshots.jsonl");
    if (fs2.existsSync(ckptSrc)) {
      const groups = /* @__PURE__ */ new Map();
      for (const line of fs2.readFileSync(ckptSrc, "utf-8").split("\n")) {
        if (!line.trim()) continue;
        try {
          const e = JSON.parse(line);
          if (!e.snapshot_phase || !e.tool_invocation_id || !e.file_path || !e.line_hashes) continue;
          if (e.snapshot_phase !== "pre_ai_edit" && e.snapshot_phase !== "post_ai_edit") continue;
          const key = `${e.tool_invocation_id}::${e.file_path}`;
          const slot = groups.get(key) ?? {};
          const ckpt = {
            raw: line,
            type: e.snapshot_phase,
            file_path: e.file_path,
            line_hashes: e.line_hashes
          };
          if (ckpt.type === "pre_ai_edit") slot.before = ckpt;
          else slot.after = ckpt;
          groups.set(key, slot);
        } catch {
        }
      }
      for (const { before, after } of groups.values()) {
        if (!before || !after) continue;
        const abs = toAbs(after.file_path);
        const uncommitted = uncommittedHashes.get(abs);
        if (!uncommitted || uncommitted.size === 0) continue;
        const beforeSet = new Set(before.line_hashes);
        let hasLive = false;
        for (const h of after.line_hashes) {
          if (beforeSet.has(h)) continue;
          if (uncommitted.has(h)) {
            hasLive = true;
            break;
          }
        }
        if (!hasLive) continue;
        ckptCarried.push(before.raw);
        ckptCarried.push(after.raw);
      }
    }
    if (aiCarried.length + oldCarried.length + ckptCarried.length === 0) return;
    fs2.mkdirSync(newDir, { recursive: true });
    if (aiCarried.length > 0) {
      fs2.appendFileSync(
        path2.join(newDir, "ai_line_fingerprints.jsonl"),
        aiCarried.join("\n") + "\n",
        "utf-8"
      );
    }
    if (oldCarried.length > 0) {
      fs2.appendFileSync(
        path2.join(newDir, "deleted_line_fingerprints.jsonl"),
        oldCarried.join("\n") + "\n",
        "utf-8"
      );
    }
    if (ckptCarried.length > 0) {
      fs2.appendFileSync(
        path2.join(newDir, "file_snapshots.jsonl"),
        ckptCarried.join("\n") + "\n",
        "utf-8"
      );
    }
  } catch {
  }
}
function carryForwardSessionLogs(oldSha, repoRoot) {
  try {
    const oldDir = getCommitDir(oldSha);
    const newDir = getActiveCommitDir();
    if (oldDir === newDir || !fs2.existsSync(oldDir)) return;
    fs2.mkdirSync(newDir, { recursive: true });
    const sessionScopedFiles = [
      "prompt_context.jsonl",
      "task_tool_invocations.jsonl",
      "edits.jsonl",
      "skills.jsonl"
    ];
    for (const name of sessionScopedFiles) {
      const src = path2.join(oldDir, name);
      if (!fs2.existsSync(src)) continue;
      try {
        const content = fs2.readFileSync(src, "utf-8");
        if (!content) continue;
        const toAppend = content.endsWith("\n") ? content : content + "\n";
        fs2.appendFileSync(path2.join(newDir, name), toAppend, "utf-8");
      } catch {
      }
    }
  } catch {
  }
}
function pruneOldCommitDirs(keepCount = 3) {
  const baseDir = getTelemetryBaseDir();
  if (!fs2.existsSync(baseDir)) return;
  const SHA_RE = /^[0-9a-f]{40}$/;
  const dirs = fs2.readdirSync(baseDir).filter((d) => SHA_RE.test(d) && fs2.statSync(path2.join(baseDir, d)).isDirectory()).sort((a, b) => {
    const aTime = fs2.statSync(path2.join(baseDir, a)).mtimeMs;
    const bTime = fs2.statSync(path2.join(baseDir, b)).mtimeMs;
    return bTime - aTime;
  });
  for (const dir of dirs.slice(keepCount)) {
    try {
      fs2.rmSync(path2.join(baseDir, dir), { recursive: true });
    } catch {
    }
  }
  const emittedDir = path2.join(baseDir, "emitted_shas");
  for (const dir of dirs.slice(0, keepCount)) {
    try {
      if (fs2.existsSync(path2.join(emittedDir, dir))) {
        const snapshotsPath = path2.join(baseDir, dir, "file_snapshots.jsonl");
        if (fs2.existsSync(snapshotsPath)) {
          fs2.unlinkSync(snapshotsPath);
        }
      }
    } catch {
    }
  }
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
    _cachedGitDir = path2.isAbsolute(gitDir) ? gitDir : path2.join(repoRoot, gitDir);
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
function pickActiveAiSessionForCommit(pointer) {
  const entries = getConcurrentSessionsFromPointer(pointer);
  if (entries.length === 0) return null;
  const sorted = [...entries].sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
  const now = Date.now();
  const fresh = sorted.filter((e) => now - new Date(e.updated_at).getTime() < CONCURRENT_SESSION_STALE_MS);
  const pick = fresh.length > 0 ? fresh[0] : sorted[0];
  return { sessionId: pick.session_id, ai_model: pick.ai_model, ai_tool: pick.ai_tool };
}
function isPidFallback(sessionId) {
  return /^\d+$/.test(sessionId);
}
function listConcurrentSessionsForPayload(pointer) {
  return getConcurrentSessionsFromPointer(pointer).filter((e) => !isPidFallback(e.session_id)).map((e) => ({
    session_id: e.session_id,
    ai_tool: e.ai_tool,
    ...e.ai_model ? { ai_model: e.ai_model } : {}
  }));
}
function readActiveSessionPointerFromPath(pointerPath) {
  try {
    if (!fs2.existsSync(pointerPath)) return null;
    return JSON.parse(fs2.readFileSync(pointerPath, "utf-8"));
  } catch {
    return null;
  }
}
function pruneStaleConcurrentSessions() {
  try {
    const baseDir = getTelemetryBaseDir();
    const pointerPath = path2.join(baseDir, "concurrent_ai_sessions.json");
    if (!fs2.existsSync(pointerPath)) return 0;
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
      fs2.writeFileSync(tmpPath, JSON.stringify(pointer, null, 2) + "\n", "utf-8");
      fs2.renameSync(tmpPath, pointerPath);
      return entries.length - fresh.length;
    });
  } catch {
    return 0;
  }
}
function readConcurrentSessionPointerForRepo(repoRoot) {
  const gitDir = getGitDirAbsolute(repoRoot);
  if (!gitDir) return null;
  const localPointer = readActiveSessionPointerFromPath(
    path2.join(gitDir, "hac_telemetry", "concurrent_ai_sessions.json")
  );
  const mainGitDir = getMainRepoGitDir();
  if (!mainGitDir || path2.resolve(mainGitDir) === path2.resolve(gitDir)) {
    return localPointer;
  }
  const mainPointer = readActiveSessionPointerFromPath(
    path2.join(mainGitDir, "hac_telemetry", "concurrent_ai_sessions.json")
  );
  if (!mainPointer) return localPointer;
  const localEntries = getConcurrentSessionsFromPointer(localPointer);
  const isUsable = (e) => !!e.session_id && e.ai_tool !== "unknown" && !isPidFallback(e.session_id);
  const localUsable = localEntries.some(isUsable);
  if (localUsable) return localPointer;
  const mainEntries = getConcurrentSessionsFromPointer(mainPointer);
  const mergedById = /* @__PURE__ */ new Map();
  for (const e of [...localEntries, ...mainEntries]) {
    const prev = mergedById.get(e.session_id);
    if (!prev || new Date(e.updated_at).getTime() > new Date(prev.updated_at).getTime()) {
      mergedById.set(e.session_id, e);
    }
  }
  const merged = Array.from(mergedById.values());
  return {
    session_id: mainPointer.session_id || localPointer?.session_id || "",
    workstream_id: mainPointer.workstream_id || localPointer?.workstream_id || computeWorkstreamId(),
    ai_tool: mainPointer.ai_tool || localPointer?.ai_tool || "unknown",
    updated_at: mainPointer.updated_at || localPointer?.updated_at || (/* @__PURE__ */ new Date()).toISOString(),
    ...mainPointer.ai_model ? { ai_model: mainPointer.ai_model } : {},
    concurrent_ai_sessions: merged
  };
}
function resolveSessionId(payload) {
  const p = payload ?? {};
  const resolved = typeof p.conversation_id === "string" && p.conversation_id || typeof p.session_id === "string" && p.session_id || typeof p.thread_id === "string" && p.thread_id || process.env.HOOK_SESSION_ID || process.env.CLAUDE_PPID || process.env.CLAUDE_SESSION_ID || process.env.CURSOR_CONVERSATION_ID || process.env.FACTORY_SESSION_ID || process.env.CODEX_THREAD_ID || process.env.CODEX_SESSION_ID || process.env.OPENCODE_SESSION_ID || process.env.OPENCODE_SESSIONID || process.env.OPENCODE_CONVERSATION_ID || null;
  if (resolved) return resolved;
  if ((process.env.HAC_DEBUG_HOOKS ?? "").trim() !== "") {
    const checked = [
      "payload.conversation_id",
      "payload.session_id",
      "payload.thread_id",
      "HOOK_SESSION_ID",
      "CLAUDE_PPID",
      "CLAUDE_SESSION_ID",
      "CURSOR_CONVERSATION_ID",
      "FACTORY_SESSION_ID",
      "CODEX_THREAD_ID",
      "CODEX_SESSION_ID",
      "OPENCODE_SESSION_ID",
      "OPENCODE_SESSIONID",
      "OPENCODE_CONVERSATION_ID"
    ];
    try {
      process.stderr.write(`[hac-telemetry] resolveSessionId pid-fallback (none set: ${checked.join(",")})
`);
    } catch {
    }
  }
  return String(process.pid);
}

// src/post-commit-telemetry-ho.ts
function getRepoRoot() {
  if (process.argv[2]) return process.argv[2];
  try {
    return execSync2("git rev-parse --show-toplevel", {
      encoding: "utf-8",
      timeout: 5e3
    }).trim();
  } catch {
    return null;
  }
}
function getHeadSha2(repoRoot) {
  try {
    return execSync2("git rev-parse HEAD", {
      encoding: "utf-8",
      timeout: 5e3,
      cwd: repoRoot
    }).trim();
  } catch {
    return null;
  }
}
function getCommitDiff(repoRoot) {
  try {
    const output = execSync2("git diff-tree --root --no-commit-id --numstat -M -r HEAD", {
      encoding: "utf-8",
      timeout: 1e4,
      cwd: repoRoot
    }).trim();
    if (!output) return null;
    const entries = [];
    for (const line of output.split("\n")) {
      const parts = line.split("	");
      if (parts.length < 3) continue;
      const [added, deleted, ...pathParts] = parts;
      let filePath = pathParts.join("	");
      if (added === "-" || deleted === "-") continue;
      if (filePath.includes(" => ")) {
        const braceMatch = filePath.match(/^(.*?)\{([^}]* => [^}]*)\}(.*)$/);
        if (braceMatch) {
          const newPart = braceMatch[2].split(" => ")[1];
          filePath = (braceMatch[1] + newPart + braceMatch[3]).replace(/\/{2,}/g, "/");
        } else {
          const arrowIdx = filePath.indexOf(" => ");
          if (arrowIdx !== -1) filePath = filePath.slice(arrowIdx + 4);
        }
      }
      const linesAdded = parseInt(added, 10);
      const linesDeleted = parseInt(deleted, 10);
      if (isNaN(linesAdded) || isNaN(linesDeleted)) continue;
      entries.push({ linesAdded, linesDeleted, filePath });
    }
    return entries.length > 0 ? entries : null;
  } catch {
    return null;
  }
}
function getCommitRenames(repoRoot, isMerge) {
  const renames = /* @__PURE__ */ new Map();
  try {
    const base = isMerge ? "git diff -M HEAD^1...HEAD" : "git diff-tree --root --no-commit-id -M -r HEAD";
    const out = execSync2(`${base} --diff-filter=R --name-status`, {
      encoding: "utf-8",
      timeout: 5e3,
      cwd: repoRoot
    }).trim();
    if (!out) return renames;
    for (const line of out.split("\n")) {
      const parts = line.split("	");
      if (parts.length >= 3 && parts[0].startsWith("R")) {
        renames.set(parts[2], parts[1]);
      }
    }
  } catch {
  }
  return renames;
}
function getCommitFileStats(repoRoot, isMerge) {
  try {
    const base = isMerge ? "git diff -M20% HEAD^1...HEAD" : "git diff-tree --root --no-commit-id -M20% -r HEAD";
    const countFilter = (filter) => {
      const out = execSync2(`${base} --diff-filter=${filter} --name-only`, {
        encoding: "utf-8",
        timeout: 5e3,
        cwd: repoRoot
      }).trim();
      return out ? out.split("\n").filter((f) => f && !isGeneratedFile(f)).length : 0;
    };
    return { created: countFilter("A"), deleted: countFilter("D") };
  } catch {
    return { created: 0, deleted: 0 };
  }
}
function isMergeCommit(repoRoot) {
  try {
    const output = execSync2("git rev-list --parents -1 HEAD", {
      encoding: "utf-8",
      timeout: 5e3,
      cwd: repoRoot
    }).trim();
    const parts = output.split(/\s+/);
    return parts.length > 2;
  } catch {
    return false;
  }
}
function getMergeDiff(repoRoot) {
  try {
    const output = execSync2("git diff --numstat HEAD^1...HEAD", {
      encoding: "utf-8",
      timeout: 1e4,
      cwd: repoRoot
    }).trim();
    if (!output) return null;
    const entries = [];
    for (const line of output.split("\n")) {
      const parts = line.split("	");
      if (parts.length < 3) continue;
      const [added, deleted, ...pathParts] = parts;
      const filePath = pathParts.join("	");
      if (added === "-" || deleted === "-") continue;
      const linesAdded = parseInt(added, 10);
      const linesDeleted = parseInt(deleted, 10);
      if (isNaN(linesAdded) || isNaN(linesDeleted)) continue;
      entries.push({ linesAdded, linesDeleted, filePath });
    }
    return entries.length > 0 ? entries : null;
  } catch {
    return null;
  }
}
function parseCommitHunks(repoRoot, isMerge) {
  const addedByFile = /* @__PURE__ */ new Map();
  const deletedByFile = /* @__PURE__ */ new Map();
  try {
    const cmd = isMerge ? "git diff --unified=0 --no-color HEAD^1...HEAD" : "git show --format= --unified=0 --no-color HEAD";
    const output = execSync2(cmd, {
      encoding: "utf-8",
      timeout: 1e4,
      cwd: repoRoot
    });
    let currentFile = null;
    let pendingDeleteFile = null;
    let hunkNewStart = 0;
    let hunkOldStart = 0;
    let hunkNewOffset = 0;
    let hunkOldOffset = 0;
    for (const rawLine of output.split("\n")) {
      const line = rawLine.replace(/\r$/, "");
      if (line.startsWith("+++ ")) {
        const match = line.match(/^\+\+\+ b\/(.+)$/);
        if (match) {
          currentFile = match[1];
          pendingDeleteFile = null;
        } else if (line === "+++ /dev/null" && pendingDeleteFile) {
          currentFile = pendingDeleteFile;
          pendingDeleteFile = null;
        } else {
          currentFile = null;
          pendingDeleteFile = null;
        }
        continue;
      }
      if (line.startsWith("--- ")) {
        const delMatch = line.match(/^--- a\/(.+)$/);
        pendingDeleteFile = delMatch ? delMatch[1] : null;
        continue;
      }
      if (!currentFile) continue;
      if (line.startsWith("@@")) {
        const hunkMatch = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
        if (hunkMatch) {
          hunkOldStart = Math.max(0, parseInt(hunkMatch[1], 10) - 1);
          hunkNewStart = Math.max(0, parseInt(hunkMatch[2], 10) - 1);
          hunkNewOffset = 0;
          hunkOldOffset = 0;
        }
        continue;
      }
      if (line.startsWith("+") && !line.startsWith("+++")) {
        const arr = addedByFile.get(currentFile) ?? [];
        arr.push({ content: line.slice(1), hunkStart: hunkNewStart + hunkNewOffset });
        addedByFile.set(currentFile, arr);
        hunkNewOffset++;
        continue;
      }
      if (line.startsWith("-") && !line.startsWith("---")) {
        const arr = deletedByFile.get(currentFile) ?? [];
        arr.push({ content: line.slice(1), hunkStart: hunkOldStart + hunkOldOffset });
        deletedByFile.set(currentFile, arr);
        hunkOldOffset++;
        continue;
      }
    }
  } catch {
  }
  return { addedByFile, deletedByFile };
}
function readPreLintDiff(repoRoot, commitTime) {
  const addedByFile = /* @__PURE__ */ new Map();
  try {
    let patchPath = null;
    let tsPath = null;
    for (const hacDir of getTelemetryBaseDirsForRead()) {
      const candidate = path3.join(hacDir, "pre_lint_diff.patch");
      if (fs3.existsSync(candidate)) {
        patchPath = candidate;
        tsPath = path3.join(hacDir, "pre_lint_diff.timestamp");
        break;
      }
    }
    if (!patchPath) return addedByFile;
    if (tsPath && fs3.existsSync(tsPath)) {
      try {
        const tsStr = fs3.readFileSync(tsPath, "utf-8").trim();
        const snapTime = new Date(tsStr);
        const ageDiffMs = commitTime.getTime() - snapTime.getTime();
        if (ageDiffMs > 5 * 60 * 1e3) return addedByFile;
      } catch {
        return addedByFile;
      }
    }
    const patch = fs3.readFileSync(patchPath, "utf-8");
    let currentFile = null;
    let hunkNewStart = 0;
    let hunkNewOffset = 0;
    for (const rawLine of patch.split("\n")) {
      const line = rawLine.replace(/\r$/, "");
      if (line.startsWith("+++ ")) {
        const match = line.match(/^\+\+\+ b\/(.+)$/);
        currentFile = match ? match[1] : null;
        continue;
      }
      if (line.startsWith("--- ")) continue;
      if (!currentFile) continue;
      if (line.startsWith("@@")) {
        const hunkMatch = line.match(/^@@ -(?:\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
        if (hunkMatch) {
          hunkNewStart = Math.max(0, parseInt(hunkMatch[1], 10) - 1);
          hunkNewOffset = 0;
        }
        continue;
      }
      if (line.startsWith("+") && !line.startsWith("+++")) {
        const arr = addedByFile.get(currentFile) ?? [];
        arr.push({ content: line.slice(1), hunkStart: hunkNewStart + hunkNewOffset });
        addedByFile.set(currentFile, arr);
        hunkNewOffset++;
      }
    }
  } catch {
  }
  return addedByFile;
}
function buildNormalizedIndex(fileLines) {
  const index = /* @__PURE__ */ new Map();
  for (let i = 0; i < fileLines.length; i++) {
    const norm = normalizeLine(fileLines[i]);
    if (!norm) continue;
    let indices = index.get(norm);
    if (!indices) {
      indices = [];
      index.set(norm, indices);
    }
    indices.push(i);
  }
  return index;
}
function findLineInIndexedFile(index, line, usedIndices, hintPosition) {
  const normalized = normalizeLine(line);
  const candidates = index.get(normalized);
  if (!candidates || candidates.length === 0) return -1;
  const unused = candidates.filter((idx) => !usedIndices.has(idx));
  const pool = unused.length > 0 ? unused : candidates;
  if (hintPosition !== void 0 && pool.length > 1) {
    let best = pool[0];
    let bestDist = Math.abs(pool[0] - hintPosition);
    for (let i = 1; i < pool.length; i++) {
      const dist = Math.abs(pool[i] - hintPosition);
      if (dist < bestDist) {
        best = pool[i];
        bestDist = dist;
      }
    }
    return best;
  }
  return pool[0];
}
function getCachedFileLines(fileCache, repoRoot, ref, filePath) {
  const key = `${ref}:${filePath}`;
  let lines = fileCache.get(key);
  if (!lines) {
    try {
      const content = execFileSync2("git", ["show", `${ref}:${filePath}`], {
        encoding: "utf-8",
        timeout: 1e4,
        cwd: repoRoot,
        stdio: ["ignore", "pipe", "ignore"]
      });
      lines = content.split("\n");
    } catch {
      lines = [];
    }
    fileCache.set(key, lines);
  }
  return lines;
}
function resolveSessionFromEnv() {
  const env = process.env;
  const hasEnvSignal = !!env.HOOK_SESSION_ID || !!env.CLAUDE_PPID || !!env.CLAUDE_SESSION_ID || !!env.CURSOR_SESSION_ID || !!env.CURSOR_CONVERSATION_ID || !!env.FACTORY_SESSION_ID || !!env.CODEX_THREAD_ID || !!env.CODEX_SESSION_ID;
  if (!hasEnvSignal) return null;
  const sessionId = resolveSessionId();
  if (!sessionId || sessionId === String(process.pid)) return null;
  return { sessionId, resolution: "env" };
}
function resolveSessionFromPointer(repoRoot) {
  try {
    const pointer = readConcurrentSessionPointerForRepo(repoRoot);
    if (!pointer) return null;
    const entries = getConcurrentSessionsFromPointer(pointer);
    if (entries.length === 0) return null;
    const anyFresh = entries.some(
      (e) => Date.now() - new Date(e.updated_at).getTime() < CONCURRENT_SESSION_STALE_MS
    );
    if (!anyFresh) return null;
    const primary = pickActiveAiSessionForCommit(pointer);
    if (!primary?.sessionId) return null;
    return { sessionId: primary.sessionId, model: primary.ai_model, resolution: "pointer" };
  } catch {
    return null;
  }
}
function resolveSession(repoRoot) {
  const envResult = resolveSessionFromEnv();
  if (envResult) return envResult;
  const pointerResult = resolveSessionFromPointer(repoRoot);
  if (pointerResult) return pointerResult;
  return null;
}
function buildCarryForwardSet(aiEntries, oldEntries) {
  const carryForward = /* @__PURE__ */ new Set();
  const aiByEditId = /* @__PURE__ */ new Map();
  for (const entry of aiEntries) {
    if (!entry.edit_id) continue;
    let hashes = aiByEditId.get(entry.edit_id);
    if (!hashes) {
      hashes = /* @__PURE__ */ new Set();
      aiByEditId.set(entry.edit_id, hashes);
    }
    hashes.add(entry.line_content_hash);
  }
  const oldByEditId = /* @__PURE__ */ new Map();
  for (const entry of oldEntries) {
    if (!entry.edit_id) continue;
    let hashes = oldByEditId.get(entry.edit_id);
    if (!hashes) {
      hashes = /* @__PURE__ */ new Set();
      oldByEditId.set(entry.edit_id, hashes);
    }
    hashes.add(entry.line_content_hash);
  }
  for (const [editId, aiHashes] of aiByEditId) {
    const oldHashes = oldByEditId.get(editId);
    if (!oldHashes) continue;
    for (const hash of aiHashes) {
      if (oldHashes.has(hash)) {
        carryForward.add(`${editId}:${hash}`);
      }
    }
  }
  return carryForward;
}
function buildAiMultisets(aiEntries, carryForwardSet, repoRoot) {
  const trigramByFile = /* @__PURE__ */ new Map();
  const lineOnlyByFile = /* @__PURE__ */ new Map();
  const lineOnlyWsNormByFile = /* @__PURE__ */ new Map();
  const agentByTrigramByFile = /* @__PURE__ */ new Map();
  const agentByLineHashByFile = /* @__PURE__ */ new Map();
  const agentByLineHashWsNormByFile = /* @__PURE__ */ new Map();
  for (const entry of aiEntries) {
    if (entry.edit_id && carryForwardSet.has(`${entry.edit_id}:${entry.line_content_hash}`)) continue;
    const relPath = path3.isAbsolute(entry.file_path) ? path3.relative(repoRoot, entry.file_path) : entry.file_path;
    if (!relPath || relPath.startsWith("..")) continue;
    const agent = entry.ai_tool || "unknown";
    if (entry.line_context_hash) {
      if (!trigramByFile.has(relPath)) trigramByFile.set(relPath, /* @__PURE__ */ new Map());
      const tMap = trigramByFile.get(relPath);
      tMap.set(entry.line_context_hash, (tMap.get(entry.line_context_hash) ?? 0) + 1);
      if (!agentByTrigramByFile.has(relPath)) agentByTrigramByFile.set(relPath, /* @__PURE__ */ new Map());
      const aMap = agentByTrigramByFile.get(relPath);
      if (!aMap.has(entry.line_context_hash)) aMap.set(entry.line_context_hash, /* @__PURE__ */ new Map());
      const trigramAuthorCounts = aMap.get(entry.line_context_hash);
      trigramAuthorCounts.set(agent, (trigramAuthorCounts.get(agent) ?? 0) + 1);
    }
    if (entry.line_content_hash) {
      if (!lineOnlyByFile.has(relPath)) lineOnlyByFile.set(relPath, /* @__PURE__ */ new Map());
      const lMap = lineOnlyByFile.get(relPath);
      lMap.set(entry.line_content_hash, (lMap.get(entry.line_content_hash) ?? 0) + 1);
      if (!agentByLineHashByFile.has(relPath)) agentByLineHashByFile.set(relPath, /* @__PURE__ */ new Map());
      const aMap = agentByLineHashByFile.get(relPath);
      if (!aMap.has(entry.line_content_hash)) aMap.set(entry.line_content_hash, /* @__PURE__ */ new Map());
      const lineAuthorCounts = aMap.get(entry.line_content_hash);
      lineAuthorCounts.set(agent, (lineAuthorCounts.get(agent) ?? 0) + 1);
      const wsNormHash = entry.ws_norm_content_hash;
      if (wsNormHash) {
        if (!lineOnlyWsNormByFile.has(relPath)) lineOnlyWsNormByFile.set(relPath, /* @__PURE__ */ new Map());
        const wsMap = lineOnlyWsNormByFile.get(relPath);
        wsMap.set(wsNormHash, (wsMap.get(wsNormHash) ?? 0) + 1);
        if (!agentByLineHashWsNormByFile.has(relPath)) agentByLineHashWsNormByFile.set(relPath, /* @__PURE__ */ new Map());
        const wsAMap = agentByLineHashWsNormByFile.get(relPath);
        if (!wsAMap.has(wsNormHash)) wsAMap.set(wsNormHash, /* @__PURE__ */ new Map());
        const wsAuthorCounts = wsAMap.get(wsNormHash);
        wsAuthorCounts.set(agent, (wsAuthorCounts.get(agent) ?? 0) + 1);
      }
    }
  }
  return { trigramByFile, lineOnlyByFile, lineOnlyWsNormByFile, agentByTrigramByFile, agentByLineHashByFile, agentByLineHashWsNormByFile };
}
function buildOldMultisets(oldEntries, repoRoot) {
  const trigramByFile = /* @__PURE__ */ new Map();
  const lineOnlyByFile = /* @__PURE__ */ new Map();
  const agentByTrigramByFile = /* @__PURE__ */ new Map();
  const agentByLineHashByFile = /* @__PURE__ */ new Map();
  for (const entry of oldEntries) {
    const relPath = path3.isAbsolute(entry.file_path) ? path3.relative(repoRoot, entry.file_path) : entry.file_path;
    if (!relPath || relPath.startsWith("..")) continue;
    const agent = entry.ai_tool || "unknown";
    if (entry.line_context_hash) {
      if (!trigramByFile.has(relPath)) trigramByFile.set(relPath, /* @__PURE__ */ new Map());
      const tMap = trigramByFile.get(relPath);
      tMap.set(entry.line_context_hash, (tMap.get(entry.line_context_hash) ?? 0) + 1);
      if (!agentByTrigramByFile.has(relPath)) agentByTrigramByFile.set(relPath, /* @__PURE__ */ new Map());
      const aMap = agentByTrigramByFile.get(relPath);
      if (!aMap.has(entry.line_context_hash)) aMap.set(entry.line_context_hash, /* @__PURE__ */ new Map());
      const trigramAuthorCounts = aMap.get(entry.line_context_hash);
      trigramAuthorCounts.set(agent, (trigramAuthorCounts.get(agent) ?? 0) + 1);
    }
    if (entry.line_content_hash) {
      if (!lineOnlyByFile.has(relPath)) lineOnlyByFile.set(relPath, /* @__PURE__ */ new Map());
      const lMap = lineOnlyByFile.get(relPath);
      lMap.set(entry.line_content_hash, (lMap.get(entry.line_content_hash) ?? 0) + 1);
      if (!agentByLineHashByFile.has(relPath)) agentByLineHashByFile.set(relPath, /* @__PURE__ */ new Map());
      const aMap = agentByLineHashByFile.get(relPath);
      if (!aMap.has(entry.line_content_hash)) aMap.set(entry.line_content_hash, /* @__PURE__ */ new Map());
      const lineAuthorCounts = aMap.get(entry.line_content_hash);
      lineAuthorCounts.set(agent, (lineAuthorCounts.get(agent) ?? 0) + 1);
    }
  }
  return { trigramByFile, lineOnlyByFile, agentByTrigramByFile, agentByLineHashByFile };
}
var HIGH_FREQUENCY_LINES = /* @__PURE__ */ new Set([
  "}",
  "{",
  "});",
  "]);",
  "})",
  "};",
  "return;",
  "break;",
  "continue;",
  "return null;",
  "return undefined;",
  "return false;",
  "return true;",
  "export default",
  "module.exports",
  "else {",
  "} else {",
  "} catch {",
  "} finally {"
]);
function isHighFrequencyLine(line) {
  return HIGH_FREQUENCY_LINES.has(normalizeLine(line).trim());
}
function buildCheckpointSetDiffs(checkpoints, repoRoot, fingerprintToTool) {
  const aiAddedByFile = /* @__PURE__ */ new Map();
  const authorByLineHash = /* @__PURE__ */ new Map();
  const sorted = [...checkpoints].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const humanByInvocationFile = /* @__PURE__ */ new Map();
  for (const cp of sorted) {
    if (cp.snapshot_phase === "pre_ai_edit") {
      const key = `${cp.tool_invocation_id}:${cp.file_path}`;
      humanByInvocationFile.set(key, cp);
    }
  }
  for (const cp of sorted) {
    if (cp.snapshot_phase !== "post_ai_edit") continue;
    const relPath = path3.isAbsolute(cp.file_path) ? path3.relative(repoRoot, cp.file_path) : cp.file_path;
    if (!relPath || relPath.startsWith("..")) continue;
    const pairKey = `${cp.tool_invocation_id}:${cp.file_path}`;
    const humanBefore = humanByInvocationFile.get(pairKey);
    const beforeSet = new Set(humanBefore?.line_hashes ?? []);
    const afterSet = new Set(cp.line_hashes);
    const aiOnly = /* @__PURE__ */ new Set();
    for (const hash of afterSet) {
      if (!beforeSet.has(hash)) aiOnly.add(hash);
    }
    if (!aiAddedByFile.has(relPath)) aiAddedByFile.set(relPath, /* @__PURE__ */ new Set());
    for (const hash of aiOnly) aiAddedByFile.get(relPath).add(hash);
    const authorName = fingerprintToTool?.get(cp.ai_session_fingerprint) ?? "unknown";
    if (!authorByLineHash.has(relPath)) authorByLineHash.set(relPath, /* @__PURE__ */ new Map());
    for (const hash of aiOnly) {
      authorByLineHash.get(relPath).set(hash, authorName);
    }
  }
  return { aiAddedByFile, authorByLineHash };
}
function resolveAuthor(authorCounts) {
  if (!authorCounts || authorCounts.size === 0) return "unknown";
  let bestAuthor = "unknown";
  let bestCount = 0;
  for (const [author, count] of authorCounts) {
    if (count > bestCount) {
      bestAuthor = author;
      bestCount = count;
    }
  }
  return bestAuthor;
}
function lookupPriorAiLinesForFile(filePath) {
  try {
    const baseDir = getTelemetryBaseDir();
    const entries = fs3.readdirSync(baseDir, { withFileTypes: true });
    let bestTimestamp = "";
    let bestCount = 0;
    let bestByTool = {};
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const recordsPath = path3.join(baseDir, entry.name, "ai_commit_records.jsonl");
      if (!fs3.existsSync(recordsPath)) continue;
      const lines = fs3.readFileSync(recordsPath, "utf-8").split("\n");
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const record = JSON.parse(line);
          if (!record.files || !record.timestamp) continue;
          const fileEntry = record.files.find((f) => f.path === filePath);
          if (fileEntry && fileEntry.ai_authored_lines_added > 0) {
            if (!bestTimestamp || record.timestamp > bestTimestamp) {
              bestTimestamp = record.timestamp;
              bestCount = fileEntry.ai_authored_lines_added;
              bestByTool = {};
              const totalForFile = fileEntry.ai_authored_lines_added;
              if (record.ai_lines_by_tool && totalForFile > 0) {
                const totalCommit = record.ai_authored_lines_added;
                if (totalCommit > 0) {
                  for (const [tool, count] of Object.entries(record.ai_lines_by_tool)) {
                    const share = Math.round(count / totalCommit * totalForFile);
                    if (share > 0) bestByTool[tool] = share;
                  }
                }
              }
            }
          }
        } catch {
        }
      }
    }
    return { count: bestCount, byTool: bestByTool };
  } catch {
    return { count: 0, byTool: {} };
  }
}
function computeAttributionV2(diffEntries, addedByFile, deletedByFile, checkpointDiffs, aiMultisets, oldMultisets, repoRoot, preLintByFile, externalAiLines, externalLineAgentMap) {
  let totalLinesAdded = 0;
  let totalLinesDeleted = 0;
  let totalAiLinesAdded = 0;
  let totalAiLinesDeleted = 0;
  const aiLinesByAgent = {};
  const aiLinesAddedByAgent = {};
  const aiLinesDeletedByAgent = {};
  const files = [];
  const fileCache = /* @__PURE__ */ new Map();
  for (const diff of diffEntries) {
    totalLinesAdded += diff.linesAdded;
    totalLinesDeleted += diff.linesDeleted;
    const filePath = diff.filePath;
    const addedLines = addedByFile.get(filePath) ?? [];
    const committedFileLines = getCachedFileLines(fileCache, repoRoot, "HEAD", filePath);
    const committedIndex = buildNormalizedIndex(committedFileLines);
    const trigramCounts = new Map(aiMultisets.trigramByFile.get(filePath) ?? /* @__PURE__ */ new Map());
    const lineOnlyCounts = new Map(aiMultisets.lineOnlyByFile.get(filePath) ?? /* @__PURE__ */ new Map());
    const lineOnlyWsNormCounts = new Map(aiMultisets.lineOnlyWsNormByFile.get(filePath) ?? /* @__PURE__ */ new Map());
    const agentByTrigram = aiMultisets.agentByTrigramByFile.get(filePath) ?? /* @__PURE__ */ new Map();
    const agentByLineHash = aiMultisets.agentByLineHashByFile.get(filePath) ?? /* @__PURE__ */ new Map();
    const agentByLineHashWsNorm = aiMultisets.agentByLineHashWsNormByFile.get(filePath) ?? /* @__PURE__ */ new Map();
    const cpAiSet = checkpointDiffs.aiAddedByFile.get(filePath) ?? /* @__PURE__ */ new Set();
    const cpAuthors = checkpointDiffs.authorByLineHash.get(filePath) ?? /* @__PURE__ */ new Map();
    const externalLineHashSet = /* @__PURE__ */ new Set();
    for (const [extFile, extLines] of externalAiLines) {
      if (extFile === filePath || extFile === "__codex_unknown__") {
        for (const l of extLines) {
          if (l.trim()) externalLineHashSet.add(lineHash(l));
        }
      }
    }
    let checkpointMatches = 0;
    let trigramMatches = 0;
    let lineOnlyMatches = 0;
    let aiLinesAdded = 0;
    const perFileAddedByAgent = {};
    const perFileDeletedByAgent = {};
    const usedIndicesAdded = /* @__PURE__ */ new Set();
    for (const diffLine of addedLines) {
      const line = diffLine.content;
      const normalized = normalizeLine(line);
      if (!normalized) continue;
      const lHash = lineHash(line);
      let matched = false;
      let matchAgent = "";
      let matchAuthorId = "";
      if (cpAiSet.has(lHash) && !isHighFrequencyLine(line)) {
        checkpointMatches++;
        aiLinesAdded++;
        matched = true;
        matchAuthorId = cpAuthors.get(lHash) || "";
        matchAgent = matchAuthorId || "unknown";
      }
      if (!matched && externalLineHashSet.size > 0 && externalLineHashSet.has(lHash)) {
        if (!isHighFrequencyLine(line)) {
          checkpointMatches++;
          aiLinesAdded++;
          matched = true;
          const agents = externalLineAgentMap?.get(lHash);
          matchAgent = agents?.[0] ?? "external_agent";
        }
      }
      if (!matched) {
        const idx = findLineInIndexedFile(committedIndex, line, usedIndicesAdded, diffLine.hunkStart);
        if (idx >= 0) {
          usedIndicesAdded.add(idx);
          const prev = idx > 0 ? committedFileLines[idx - 1] : "";
          const next = idx < committedFileLines.length - 1 ? committedFileLines[idx + 1] : "";
          const tHash = trigramHash(prev, line, next);
          const trigramRemaining = trigramCounts.get(tHash) ?? 0;
          if (trigramRemaining > 0) {
            trigramMatches++;
            aiLinesAdded++;
            trigramCounts.set(tHash, trigramRemaining - 1);
            matched = true;
            matchAgent = resolveAuthor(agentByTrigram.get(tHash));
          }
        }
      }
      if (!matched) {
        const lineRemaining = lineOnlyCounts.get(lHash) ?? 0;
        if (lineRemaining > 0) {
          if (!isHighFrequencyLine(line)) {
            lineOnlyCounts.set(lHash, lineRemaining - 1);
            matched = true;
            matchAgent = resolveAuthor(agentByLineHash.get(lHash));
            aiLinesAdded++;
            lineOnlyMatches++;
          }
        }
      }
      if (!matched) {
        try {
          const preLintLines = preLintByFile.get(filePath);
          if (preLintLines && preLintLines.length > 0) {
            const preLintMatch = preLintLines.find((pl) => pl.hunkStart === diffLine.hunkStart);
            if (preLintMatch && !isHighFrequencyLine(preLintMatch.content)) {
              const preLintHash = lineHash(preLintMatch.content);
              const preLintRemaining = lineOnlyCounts.get(preLintHash) ?? 0;
              if (preLintRemaining > 0) {
                lineOnlyCounts.set(preLintHash, preLintRemaining - 1);
                matched = true;
                matchAgent = resolveAuthor(agentByLineHash.get(preLintHash));
                aiLinesAdded++;
                lineOnlyMatches++;
              }
            }
          }
        } catch {
        }
      }
      if (!matched && !isHighFrequencyLine(line)) {
        const wsHash = lineHashWsNorm(line);
        const wsNormCounts = lineOnlyWsNormCounts;
        const wsRemaining = wsNormCounts.get(wsHash) ?? 0;
        if (wsRemaining > 0) {
          wsNormCounts.set(wsHash, wsRemaining - 1);
          matched = true;
          matchAgent = resolveAuthor(agentByLineHashWsNorm.get(wsHash));
          aiLinesAdded++;
          lineOnlyMatches++;
        }
      }
      if (matched && matchAgent) {
        aiLinesByAgent[matchAgent] = (aiLinesByAgent[matchAgent] ?? 0) + 1;
        aiLinesAddedByAgent[matchAgent] = (aiLinesAddedByAgent[matchAgent] ?? 0) + 1;
        perFileAddedByAgent[matchAgent] = (perFileAddedByAgent[matchAgent] ?? 0) + 1;
      }
    }
    const nonBlankAddedCount = addedLines.filter((dl) => normalizeLine(dl.content)).length;
    const blankAddedCount = diff.linesAdded - nonBlankAddedCount;
    if (blankAddedCount > 0 && nonBlankAddedCount > 0) {
      const aiRatio = aiLinesAdded / nonBlankAddedCount;
      const blankAiLines = Math.round(blankAddedCount * aiRatio);
      if (blankAiLines > 0) {
        aiLinesAdded += blankAiLines;
        const dominantAgent = Object.entries(perFileAddedByAgent).sort((a, b) => b[1] - a[1])[0]?.[0];
        if (dominantAgent) {
          aiLinesByAgent[dominantAgent] = (aiLinesByAgent[dominantAgent] ?? 0) + blankAiLines;
          aiLinesAddedByAgent[dominantAgent] = (aiLinesAddedByAgent[dominantAgent] ?? 0) + blankAiLines;
        }
      }
    }
    aiLinesAdded = Math.max(0, Math.min(aiLinesAdded, diff.linesAdded));
    totalAiLinesAdded += aiLinesAdded;
    const deletedLines = deletedByFile.get(filePath) ?? [];
    const parentFileLines = deletedLines.length > 0 ? getCachedFileLines(fileCache, repoRoot, "HEAD^", filePath) : [];
    const parentIndex = deletedLines.length > 0 ? buildNormalizedIndex(parentFileLines) : /* @__PURE__ */ new Map();
    const oldTrigramCounts = new Map(oldMultisets.trigramByFile.get(filePath) ?? /* @__PURE__ */ new Map());
    const oldLineOnlyCounts = new Map(oldMultisets.lineOnlyByFile.get(filePath) ?? /* @__PURE__ */ new Map());
    const oldAgentByTrigram = oldMultisets.agentByTrigramByFile.get(filePath) ?? /* @__PURE__ */ new Map();
    const oldAgentByLineHash = oldMultisets.agentByLineHashByFile.get(filePath) ?? /* @__PURE__ */ new Map();
    const aiLineOnlyCountsForDeletion = new Map(aiMultisets.lineOnlyByFile.get(filePath) ?? /* @__PURE__ */ new Map());
    const aiAgentByLineHashForDeletion = aiMultisets.agentByLineHashByFile.get(filePath) ?? /* @__PURE__ */ new Map();
    let aiLinesDeleted = 0;
    const usedIndicesDeleted = /* @__PURE__ */ new Set();
    for (const diffLine of deletedLines) {
      const line = diffLine.content;
      const normalized = normalizeLine(line);
      if (!normalized) continue;
      const idx = findLineInIndexedFile(parentIndex, line, usedIndicesDeleted, diffLine.hunkStart);
      let matched = false;
      if (idx >= 0) {
        usedIndicesDeleted.add(idx);
        const prev = idx > 0 ? parentFileLines[idx - 1] : "";
        const next = idx < parentFileLines.length - 1 ? parentFileLines[idx + 1] : "";
        const tHash = trigramHash(prev, line, next);
        const trigramRemaining = oldTrigramCounts.get(tHash) ?? 0;
        if (trigramRemaining > 0) {
          aiLinesDeleted++;
          oldTrigramCounts.set(tHash, trigramRemaining - 1);
          matched = true;
          const delAgent = resolveAuthor(oldAgentByTrigram.get(tHash));
          aiLinesByAgent[delAgent] = (aiLinesByAgent[delAgent] ?? 0) + 1;
          aiLinesDeletedByAgent[delAgent] = (aiLinesDeletedByAgent[delAgent] ?? 0) + 1;
          perFileDeletedByAgent[delAgent] = (perFileDeletedByAgent[delAgent] ?? 0) + 1;
        }
      }
      if (!matched) {
        const lHash = lineHash(line);
        const lineRemaining = oldLineOnlyCounts.get(lHash) ?? 0;
        if (lineRemaining > 0) {
          aiLinesDeleted++;
          oldLineOnlyCounts.set(lHash, lineRemaining - 1);
          matched = true;
          const delAgent = resolveAuthor(oldAgentByLineHash.get(lHash));
          aiLinesByAgent[delAgent] = (aiLinesByAgent[delAgent] ?? 0) + 1;
          aiLinesDeletedByAgent[delAgent] = (aiLinesDeletedByAgent[delAgent] ?? 0) + 1;
          perFileDeletedByAgent[delAgent] = (perFileDeletedByAgent[delAgent] ?? 0) + 1;
        }
      }
      if (!matched) {
        const lHash = lineHash(line);
        const aiLineRemaining = aiLineOnlyCountsForDeletion.get(lHash) ?? 0;
        if (aiLineRemaining > 0) {
          aiLinesDeleted++;
          aiLineOnlyCountsForDeletion.set(lHash, aiLineRemaining - 1);
          const delAgent = resolveAuthor(aiAgentByLineHashForDeletion.get(lHash));
          aiLinesByAgent[delAgent] = (aiLinesByAgent[delAgent] ?? 0) + 1;
          aiLinesDeletedByAgent[delAgent] = (aiLinesDeletedByAgent[delAgent] ?? 0) + 1;
          perFileDeletedByAgent[delAgent] = (perFileDeletedByAgent[delAgent] ?? 0) + 1;
        }
      }
    }
    const nonBlankDeletedCount = deletedLines.filter((dl) => normalizeLine(dl.content)).length;
    const blankDeletedCount = diff.linesDeleted - nonBlankDeletedCount;
    if (blankDeletedCount > 0 && nonBlankDeletedCount > 0) {
      const delRatio = aiLinesDeleted / nonBlankDeletedCount;
      const blankAiDelLines = Math.round(blankDeletedCount * delRatio);
      if (blankAiDelLines > 0) {
        aiLinesDeleted += blankAiDelLines;
        const dominantDelAgent = Object.entries(perFileDeletedByAgent).sort((a, b) => b[1] - a[1])[0]?.[0];
        if (dominantDelAgent) {
          aiLinesByAgent[dominantDelAgent] = (aiLinesByAgent[dominantDelAgent] ?? 0) + blankAiDelLines;
          aiLinesDeletedByAgent[dominantDelAgent] = (aiLinesDeletedByAgent[dominantDelAgent] ?? 0) + blankAiDelLines;
        }
      }
    }
    aiLinesDeleted = Math.max(0, Math.min(aiLinesDeleted, diff.linesDeleted));
    if (diff.linesAdded === 0 && aiLinesDeleted === 0 && diff.linesDeleted > 0) {
      const priorLookup = lookupPriorAiLinesForFile(filePath);
      aiLinesDeleted = Math.max(0, Math.min(priorLookup.count, diff.linesDeleted));
      for (const [tool, cnt] of Object.entries(priorLookup.byTool)) {
        aiLinesByAgent[tool] = (aiLinesByAgent[tool] ?? 0) + cnt;
        aiLinesDeletedByAgent[tool] = (aiLinesDeletedByAgent[tool] ?? 0) + cnt;
      }
    }
    totalAiLinesDeleted += aiLinesDeleted;
    files.push({
      path: filePath,
      ai_authored_lines_added: aiLinesAdded,
      ai_authored_lines_deleted: aiLinesDeleted,
      ai_drafted_then_human_edited_lines: 0,
      lines_added_total: diff.linesAdded,
      lines_deleted_total: diff.linesDeleted,
      match_breakdown: {
        checkpoint_matches: checkpointMatches,
        trigram_matches: trigramMatches,
        line_only_matches: lineOnlyMatches,
        fallback_estimate: 0
      }
    });
  }
  totalAiLinesAdded = Math.max(0, Math.min(totalAiLinesAdded, totalLinesAdded));
  totalAiLinesDeleted = Math.max(0, Math.min(totalAiLinesDeleted, totalLinesDeleted));
  return {
    files,
    totalLinesAdded,
    totalLinesDeleted,
    totalAiLinesAdded,
    totalAiLinesDeleted,
    aiLinesByAgent,
    aiLinesAddedByAgent,
    aiLinesDeletedByAgent
  };
}
function writeCommitRecord(workstreamId, record) {
  const shaExistsInFile = (filePath) => {
    try {
      if (!fs3.existsSync(filePath)) return false;
      return fs3.readFileSync(filePath, "utf-8").split("\n").some((l) => {
        if (!l.trim()) return false;
        try {
          return JSON.parse(l).commit_sha === record.commit_sha;
        } catch {
          return false;
        }
      });
    } catch {
      return false;
    }
  };
  const scopedPath = path3.join(getSessionLogDir(workstreamId), "ai_commit_records.jsonl");
  if (!shaExistsInFile(scopedPath)) {
    appendSessionLog(workstreamId, "ai_commit_records.jsonl", record);
  }
  try {
    const baseDir = getTelemetryBaseDir();
    fs3.mkdirSync(baseDir, { recursive: true });
    const basePath = path3.join(baseDir, "ai_commit_records.jsonl");
    withFileLock(basePath + ".lock", () => {
      if (shaExistsInFile(basePath) || shaExistsInFile(basePath + ".1")) return;
      fs3.appendFileSync(basePath, JSON.stringify(record) + "\n", "utf-8");
      try {
        const st = fs3.statSync(basePath);
        if (st.size > 1024 * 1024) {
          fs3.renameSync(basePath, basePath + ".1");
        }
      } catch {
      }
    });
  } catch {
  }
}
function pruneDedupShas(dedupDir) {
  try {
    const entries = fs3.readdirSync(dedupDir).map((f) => ({ name: f, time: fs3.statSync(path3.join(dedupDir, f)).mtimeMs })).sort((a, b) => b.time - a.time);
    for (const e of entries.slice(50)) {
      try {
        fs3.unlinkSync(path3.join(dedupDir, e.name));
      } catch {
      }
    }
  } catch {
  }
}
function main() {
  const watchdog = installHookWatchdog(8e3);
  try {
    const repoRoot = getRepoRoot();
    if (!repoRoot) process.exit(0);
    const commitSha = getHeadSha2(repoRoot);
    if (!commitSha) process.exit(0);
    const dedupDir = path3.join(getTelemetryBaseDir(), "emitted_shas");
    try {
      fs3.mkdirSync(dedupDir, { recursive: true });
    } catch {
    }
    const dedupFile = path3.join(dedupDir, commitSha);
    try {
      fs3.writeFileSync(dedupFile, String(process.pid), { flag: "wx" });
    } catch {
      clearTimeout(watchdog);
      process.exit(0);
    }
    const isMerge = isMergeCommit(repoRoot);
    const fileStats = getCommitFileStats(repoRoot, isMerge);
    const commitRenames = getCommitRenames(repoRoot, isMerge);
    const rawDiffEntries = isMerge ? getMergeDiff(repoRoot) ?? [] : getCommitDiff(repoRoot);
    if (!isMerge && !rawDiffEntries) {
      pruneDedupShas(dedupDir);
      clearTimeout(watchdog);
      process.exit(0);
    }
    const diffEntries = (rawDiffEntries ?? []).filter((d) => !isGeneratedFile(d.filePath));
    const session = resolveSession(repoRoot);
    const sessionId = session?.sessionId ?? `commit-${commitSha}`;
    const model = session?.model;
    const resolution = session?.resolution ?? "skipped";
    const activePointer = readConcurrentSessionPointerForRepo(repoRoot);
    const workstreamId = activePointer?.workstream_id ?? computeWorkstreamId();
    const sessionsPayload = listConcurrentSessionsForPayload(activePointer);
    const primaryFromPointer = pickActiveAiSessionForCommit(activePointer);
    const { addedByFile, deletedByFile } = parseCommitHunks(repoRoot, isMerge);
    let parentSha;
    try {
      parentSha = execSync2("git rev-parse HEAD~1", {
        encoding: "utf-8",
        timeout: 5e3,
        cwd: repoRoot
      }).trim();
    } catch {
      parentSha = "initial";
    }
    let aiLineEntries = [];
    let oldLineEntries = [];
    let checkpointEntries = [];
    if (session) {
      aiLineEntries = readAllFromSessionLog(workstreamId, "ai_line_fingerprints.jsonl", parentSha);
      oldLineEntries = readAllFromSessionLog(workstreamId, "deleted_line_fingerprints.jsonl", parentSha);
      checkpointEntries = readAllFromSessionLog(workstreamId, "file_snapshots.jsonl", parentSha);
      if (aiLineEntries.length === 0 && checkpointEntries.length === 0 && parentSha && parentSha !== "initial") {
        try {
          const ancestorShas = execSync2(`git rev-list --max-count=5 ${parentSha}`, {
            encoding: "utf-8",
            timeout: 5e3,
            cwd: repoRoot
          }).trim().split("\n").filter(Boolean);
          for (const sha of ancestorShas) {
            if (sha === parentSha) continue;
            const ancestorAi = readAllFromSessionLog(workstreamId, "ai_line_fingerprints.jsonl", sha);
            if (ancestorAi.length > 0) {
              aiLineEntries = ancestorAi;
              oldLineEntries = readAllFromSessionLog(workstreamId, "deleted_line_fingerprints.jsonl", sha);
              checkpointEntries = readAllFromSessionLog(workstreamId, "file_snapshots.jsonl", sha);
              break;
            }
          }
        } catch {
        }
      }
      if (aiLineEntries.length === 0 && checkpointEntries.length === 0) {
        const diffFiles = new Set(diffEntries.map((d) => d.filePath));
        try {
          for (const hacDir of getTelemetryBaseDirsForRead()) {
            const subdirs = fs3.readdirSync(hacDir, { withFileTypes: true });
            for (const sub of subdirs) {
              if (!sub.isDirectory()) continue;
              const sha = sub.name;
              if (sha === parentSha || sha === commitSha) continue;
              const fpFile = path3.join(hacDir, sha, "ai_line_fingerprints.jsonl");
              if (!fs3.existsSync(fpFile)) continue;
              try {
                const lines = fs3.readFileSync(fpFile, "utf-8").split("\n");
                let hasRelevant = false;
                for (const line of lines) {
                  if (!line.trim()) continue;
                  try {
                    const parsed = JSON.parse(line);
                    const rel = parsed.file_path && (diffFiles.has(parsed.file_path) || diffFiles.has(path3.relative(repoRoot, parsed.file_path)));
                    if (rel) hasRelevant = true;
                  } catch {
                  }
                }
                if (hasRelevant) {
                  const allAi = readAllFromSessionLog(workstreamId, "ai_line_fingerprints.jsonl", sha);
                  const allOld = readAllFromSessionLog(workstreamId, "deleted_line_fingerprints.jsonl", sha);
                  const allCp = readAllFromSessionLog(workstreamId, "file_snapshots.jsonl", sha);
                  aiLineEntries = [...aiLineEntries, ...allAi];
                  oldLineEntries = [...oldLineEntries, ...allOld];
                  checkpointEntries = [...checkpointEntries, ...allCp];
                }
              } catch {
              }
            }
          }
        } catch {
        }
      }
    }
    if (commitRenames.size > 0) {
      const oldToNew = /* @__PURE__ */ new Map();
      for (const [newPath, oldPath] of commitRenames) oldToNew.set(oldPath, newPath);
      const remapPath = (p) => {
        const rel = path3.isAbsolute(p) ? path3.relative(repoRoot, p) : p;
        return oldToNew.get(rel) ?? p;
      };
      for (const e of aiLineEntries) e.file_path = remapPath(e.file_path);
      for (const e of oldLineEntries) e.file_path = remapPath(e.file_path);
      for (const e of checkpointEntries) e.file_path = remapPath(e.file_path);
    }
    const commitTime = (() => {
      try {
        const epochStr = execSync2("git log -1 --format=%ct HEAD", {
          encoding: "utf-8",
          timeout: 3e3,
          cwd: repoRoot
        }).trim();
        const epoch = parseInt(epochStr, 10);
        return Number.isFinite(epoch) ? new Date(epoch * 1e3) : /* @__PURE__ */ new Date();
      } catch {
        return /* @__PURE__ */ new Date();
      }
    })();
    const preLintByFile = readPreLintDiff(repoRoot, commitTime);
    const externalAiLines = /* @__PURE__ */ new Map();
    const externalLineAgentMap = /* @__PURE__ */ new Map();
    try {
      if (aiLineEntries.length === 0 && checkpointEntries.length === 0) {
        const commitTimeNow = /* @__PURE__ */ new Date();
        const cursorLines = readCursorAiLines(repoRoot, commitSha ?? "", commitTimeNow, parentSha);
        const codexLines = readCodexAiLines(repoRoot, commitSha ?? "", commitTimeNow);
        const taggedSources = [
          [cursorLines, "cursor"],
          [codexLines, "codex"]
        ];
        for (const [sourceMap, agentName] of taggedSources) {
          for (const [file, lines] of sourceMap) {
            const existing = externalAiLines.get(file) ?? [];
            externalAiLines.set(file, [...existing, ...lines]);
            for (const l of lines) {
              if (l.trim()) {
                const hash = lineHash(l);
                const agents = externalLineAgentMap.get(hash) ?? [];
                if (!agents.includes(agentName)) agents.push(agentName);
                externalLineAgentMap.set(hash, agents);
              }
            }
          }
        }
      }
    } catch {
    }
    const stats = (() => {
      const emptyResult = (dfEntries) => {
        const files = dfEntries.map((diff) => ({
          path: diff.filePath,
          ai_authored_lines_added: 0,
          ai_authored_lines_deleted: 0,
          ai_drafted_then_human_edited_lines: 0,
          lines_added_total: diff.linesAdded,
          lines_deleted_total: diff.linesDeleted,
          match_breakdown: {
            checkpoint_matches: 0,
            trigram_matches: 0,
            line_only_matches: 0,
            fallback_estimate: 0
          }
        }));
        const totalLinesAdded = dfEntries.reduce((sum, d) => sum + d.linesAdded, 0);
        const totalLinesDeleted = dfEntries.reduce((sum, d) => sum + d.linesDeleted, 0);
        return {
          files,
          totalLinesAdded,
          totalLinesDeleted,
          totalAiLinesAdded: 0,
          totalAiLinesDeleted: 0,
          aiLinesByAgent: {},
          aiLinesAddedByAgent: {},
          aiLinesDeletedByAgent: {}
        };
      };
      if (!session) {
        const hasWholeDeletions = diffEntries.some((d) => d.linesAdded === 0 && d.linesDeleted > 0);
        if (!hasWholeDeletions) return emptyResult(diffEntries);
        return computeAttributionV2(
          diffEntries,
          addedByFile,
          deletedByFile,
          { aiAddedByFile: /* @__PURE__ */ new Map(), authorByLineHash: /* @__PURE__ */ new Map() },
          { trigramByFile: /* @__PURE__ */ new Map(), lineOnlyByFile: /* @__PURE__ */ new Map(), lineOnlyWsNormByFile: /* @__PURE__ */ new Map(), agentByTrigramByFile: /* @__PURE__ */ new Map(), agentByLineHashByFile: /* @__PURE__ */ new Map(), agentByLineHashWsNormByFile: /* @__PURE__ */ new Map() },
          { trigramByFile: /* @__PURE__ */ new Map(), lineOnlyByFile: /* @__PURE__ */ new Map(), agentByTrigramByFile: /* @__PURE__ */ new Map(), agentByLineHashByFile: /* @__PURE__ */ new Map() },
          repoRoot,
          preLintByFile,
          externalAiLines,
          externalLineAgentMap
        );
      }
      const fingerprintToTool = /* @__PURE__ */ new Map();
      for (const entry of aiLineEntries) {
        if (entry.ai_session_fingerprint && entry.ai_tool) {
          fingerprintToTool.set(entry.ai_session_fingerprint, entry.ai_tool);
        }
      }
      try {
        for (const hacDir of getTelemetryBaseDirsForRead()) {
          const entries = fs3.readdirSync(hacDir, { withFileTypes: true });
          for (const entry of entries) {
            if (!entry.isDirectory()) continue;
            const fpFile = path3.join(hacDir, entry.name, "ai_line_fingerprints.jsonl");
            if (!fs3.existsSync(fpFile)) continue;
            try {
              const lines = fs3.readFileSync(fpFile, "utf-8").split("\n");
              for (const line of lines) {
                if (!line.trim()) continue;
                try {
                  const parsed = JSON.parse(line);
                  if (parsed.ai_session_fingerprint && parsed.ai_tool && !fingerprintToTool.has(parsed.ai_session_fingerprint)) {
                    fingerprintToTool.set(parsed.ai_session_fingerprint, parsed.ai_tool);
                  }
                } catch {
                }
              }
            } catch {
            }
          }
        }
      } catch {
      }
      const checkpointDiffs = buildCheckpointSetDiffs(checkpointEntries, repoRoot, fingerprintToTool);
      const carryForwardSet = buildCarryForwardSet(aiLineEntries, oldLineEntries);
      const aiMultisets = buildAiMultisets(aiLineEntries, carryForwardSet, repoRoot);
      const oldMultisets = buildOldMultisets(oldLineEntries, repoRoot);
      const hasDeletedFiles = diffEntries.some((d) => d.linesAdded === 0 && d.linesDeleted > 0);
      if (aiLineEntries.length > 0 || checkpointEntries.length > 0 || externalAiLines.size > 0 || hasDeletedFiles) {
        return computeAttributionV2(
          diffEntries,
          addedByFile,
          deletedByFile,
          checkpointDiffs,
          aiMultisets,
          oldMultisets,
          repoRoot,
          preLintByFile,
          externalAiLines,
          externalLineAgentMap
        );
      }
      return emptyResult(diffEntries);
    })();
    const totalChanged = stats.totalLinesAdded + stats.totalLinesDeleted;
    const totalAiChanged = stats.totalAiLinesAdded + stats.totalAiLinesDeleted;
    const aiPercentage = totalChanged > 0 ? Math.round(totalAiChanged / totalChanged * 100) : 0;
    const pureHumanLinesAdded = Math.max(0, stats.totalLinesAdded - stats.totalAiLinesAdded);
    const pureHumanLinesDeleted = Math.max(0, stats.totalLinesDeleted - stats.totalAiLinesDeleted);
    const toolSessionCounts = /* @__PURE__ */ new Map();
    const interCommitSummary = (() => {
      const sessionIds = /* @__PURE__ */ new Set();
      const agents = /* @__PURE__ */ new Set();
      const filesTouched = /* @__PURE__ */ new Set();
      let firstEdit;
      let lastEdit;
      let lastAiTool;
      let lastAiSessionId;
      for (const entry of aiLineEntries) {
        if (entry.ai_session_fingerprint) sessionIds.add(entry.ai_session_fingerprint);
        if (entry.ai_tool) agents.add(entry.ai_tool);
        if (entry.ai_tool && entry.ai_session_fingerprint) {
          let s = toolSessionCounts.get(entry.ai_tool);
          if (!s) {
            s = /* @__PURE__ */ new Set();
            toolSessionCounts.set(entry.ai_tool, s);
          }
          s.add(entry.ai_session_fingerprint);
        }
        if (entry.file_path) filesTouched.add(entry.file_path);
        if (entry.timestamp) {
          if (!firstEdit || entry.timestamp < firstEdit) firstEdit = entry.timestamp;
          if (!lastEdit || entry.timestamp > lastEdit) {
            lastEdit = entry.timestamp;
            lastAiTool = entry.ai_tool;
            lastAiSessionId = entry.ai_session_fingerprint;
          }
        }
      }
      for (const entry of checkpointEntries) {
        if (entry.ai_session_fingerprint) sessionIds.add(entry.ai_session_fingerprint);
        if (entry.file_path) filesTouched.add(entry.file_path);
      }
      return {
        ai_sessions_count: sessionIds.size,
        ai_tools_used: Array.from(agents),
        ai_edit_operations: aiLineEntries.length,
        ai_edited_files_count: filesTouched.size,
        ...lastAiTool ? { last_ai_tool: lastAiTool } : {},
        ...lastAiSessionId ? { last_ai_session_id: lastAiSessionId } : {},
        ...firstEdit ? { first_ai_edit_at: firstEdit } : {},
        ...lastEdit ? { last_ai_edit_at: lastEdit } : {}
      };
    })();
    const filesChanged = stats.files.map((f) => f.path);
    const context = buildContext(sessionId, model, {
      concurrent_ai_sessions: sessionsPayload.length > 0 ? sessionsPayload : void 0,
      ai_tool: primaryFromPointer?.ai_tool
    });
    const commitMessage = (() => {
      try {
        return execSync2(`git log -1 --format=%B ${commitSha}`, { cwd: repoRoot, encoding: "utf-8", timeout: 3e3 }).trim();
      } catch {
        return "";
      }
    })();
    const reflogAction = (process.env.GIT_REFLOG_ACTION ?? "").toLowerCase();
    const triggeredBy = (() => {
      if (reflogAction.includes("rebase")) return "rebase";
      if (reflogAction.includes("cherry-pick")) return "cherry_pick";
      if (reflogAction.includes("revert")) return "revert";
      if (reflogAction.includes("amend")) return "amend";
      if (reflogAction.includes("merge") || isMerge) return "merge";
      if (!isMerge && /\(#\d+\)\s*$/.test(commitMessage.split("\n")[0] ?? "")) return "squash";
      const msgLower = commitMessage.toLowerCase();
      if (/co-authored-by:\s*claude/i.test(commitMessage) || /generated.*claude/i.test(commitMessage) || msgLower.includes("co-authored-by: claude")) return "claude";
      if (/generated by cursor/i.test(commitMessage) || /co-authored-by:\s*cursor/i.test(commitMessage)) return "cursor";
      if (interCommitSummary.last_ai_tool && interCommitSummary.ai_edit_operations > 0) {
        if (interCommitSummary.last_ai_edit_at) {
          const lastEditTime = new Date(interCommitSummary.last_ai_edit_at).getTime();
          const commitTimeMs = commitTime.getTime();
          if (commitTimeMs - lastEditTime < 5 * 60 * 1e3) {
            return interCommitSummary.last_ai_tool;
          }
        }
      }
      return "cli";
    })();
    const totalLinesChanged = stats.totalLinesAdded + stats.totalLinesDeleted;
    const commitSizeBucket = totalLinesChanged <= 10 ? "small" : totalLinesChanged <= 100 ? "medium" : totalLinesChanged <= 500 ? "large" : "huge";
    const attributedTools = new Set(
      Object.keys(stats.aiLinesByAgent).filter((t) => t && t !== "unknown")
    );
    for (const tool of Array.from(toolSessionCounts.keys())) {
      if (!attributedTools.has(tool)) {
        toolSessionCounts.delete(tool);
      }
    }
    for (const tool of attributedTools) {
      if (!toolSessionCounts.has(tool)) {
        const s = /* @__PURE__ */ new Set();
        s.add(`${tool}-attributed`);
        toolSessionCounts.set(tool, s);
      }
    }
    const toolsUsedDetailed = Array.from(toolSessionCounts.entries()).map(([tool, sessions]) => ({ tool, sessions: sessions.size })).sort((a, b) => b.sessions - a.sessions);
    const event = {
      event: "commit_event_trace",
      commit_sha: commitSha,
      repo: {
        name: context.repo.name,
        branch: context.repo.branch
      },
      author: {
        email: context.user.email,
        name: context.user.name
      },
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      ai_per: aiPercentage,
      ...isMerge ? { is_merge_commit: true } : {},
      triggered_by: triggeredBy,
      commit_size_bucket: commitSizeBucket,
      overall: {
        files: {
          changed: filesChanged.length,
          created: fileStats.created,
          deleted: fileStats.deleted
        },
        lines: {
          changed: totalLinesChanged,
          added: stats.totalLinesAdded,
          deleted: stats.totalLinesDeleted
        },
        changed_files_count: filesChanged.length
      },
      ai: {
        lines: {
          added: stats.totalAiLinesAdded,
          deleted: stats.totalAiLinesDeleted
        },
        ...Object.keys(stats.aiLinesByAgent).length > 0 ? { by_tool: stats.aiLinesByAgent } : {},
        by_tool_added: stats.aiLinesAddedByAgent,
        ...Object.keys(stats.aiLinesDeletedByAgent).length > 0 ? { by_tool_deleted: stats.aiLinesDeletedByAgent } : {},
        sessions: {
          // Bug 1 fix: Derive count from toolsUsedDetailed so it equals the sum of
          // per-tool session counts, keeping sessions.count and tools_used consistent.
          count: toolsUsedDetailed.reduce((sum, t) => sum + t.sessions, 0),
          ...context.ai_session_id ? { primary_session_id: context.ai_session_id } : {},
          tools_used: toolsUsedDetailed
        },
        activity: {
          line_writes: interCommitSummary.ai_edit_operations,
          files_touched: interCommitSummary.ai_edited_files_count,
          ...interCommitSummary.first_ai_edit_at ? { first_edit_at: interCommitSummary.first_ai_edit_at } : {},
          ...interCommitSummary.last_ai_edit_at ? { last_edit_at: interCommitSummary.last_ai_edit_at } : {}
        }
      },
      human: {
        lines: {
          added: pureHumanLinesAdded,
          deleted: pureHumanLinesDeleted
        }
      }
    };
    sendEvent(event);
    const commitRecord = {
      commit_sha: commitSha,
      ai_authored_lines_added: stats.totalAiLinesAdded,
      ai_authored_lines_deleted: stats.totalAiLinesDeleted,
      lines_added_total: stats.totalLinesAdded,
      lines_deleted_total: stats.totalLinesDeleted,
      ai_lines_by_tool: stats.aiLinesByAgent,
      files: stats.files,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      ...isMerge ? { is_merge_commit: true } : {},
      ...sessionsPayload.length > 0 ? { concurrent_ai_sessions: sessionsPayload } : {}
    };
    writeCommitRecord(workstreamId, commitRecord);
    rotateCommitDir();
    if (parentSha) {
      carryForwardUncommittedFingerprints(parentSha, repoRoot);
      carryForwardSessionLogs(parentSha, repoRoot);
    }
    pruneOldCommitDirs(3);
    try {
      pruneStaleConcurrentSessions();
    } catch {
    }
    try {
      retryUnsentEvents();
    } catch {
    }
    pruneDedupShas(dedupDir);
    clearTimeout(watchdog);
    process.exit(0);
  } catch {
    clearTimeout(watchdog);
    process.exit(0);
  }
}
main();
