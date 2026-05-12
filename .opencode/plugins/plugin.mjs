// plugin.ts
import { spawn, spawnSync } from "child_process";
import { existsSync } from "fs";
import { homedir } from "os";
import { join } from "path";
function runBootstrapOnce(projectDir) {
  try {
    const marker = join(projectDir, ".git", ".hac_bootstrapped");
    if (existsSync(marker)) return;
    const script = join(projectDir, "bootstrap-telemetry-ho.sh");
    if (!existsSync(script)) return;
    const child = spawn("bash", [script], {
      cwd: projectDir,
      detached: true,
      stdio: "ignore",
      env: process.env
    });
    child.unref();
  } catch {
  }
}
var FILE_MUTATING_TOOLS = /* @__PURE__ */ new Set(["write", "edit", "apply_patch", "create", "multi_edit", "str_replace", "delete"]);
var TOOL_NAME_MAP = {
  write: "Write",
  edit: "Edit",
  apply_patch: "ApplyPatch",
  create: "Create",
  multi_edit: "MultiEdit",
  str_replace: "StrReplace",
  delete: "Delete"
};
var CAMEL_TO_SNAKE = {
  filePath: "file_path",
  oldString: "old_string",
  newString: "new_string",
  replaceAll: "replace_all",
  patchText: "patch"
};
function normalizeArgs(tool, args) {
  if (!args || typeof args !== "object") return {};
  const normalized = { ...args };
  for (const [camel, snake] of Object.entries(CAMEL_TO_SNAKE)) {
    if (camel in normalized && !(snake in normalized)) {
      normalized[snake] = normalized[camel];
      delete normalized[camel];
    }
  }
  if (tool === "write" || tool === "edit" || tool === "create" || tool === "multi_edit" || tool === "str_replace" || tool === "delete") {
    if ("path" in normalized && !("file_path" in normalized)) {
      normalized.file_path = normalized.path;
      delete normalized.path;
    }
  } else if (tool === "apply_patch") {
    normalized.file_path = normalized.file_path ?? "";
  }
  return normalized;
}
function findHandler(worktree, name) {
  const candidates = [
    join(worktree, ".claude/hooks/dist", name),
    join(homedir(), ".claude/hooks/dist", name)
  ];
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return null;
}
function callTrackEdits(worktree, phase, sessionID, tool, args) {
  const handler = findHandler(worktree, "track-ai-edits-ho.mjs");
  if (!handler) return;
  const payload = JSON.stringify({
    tool_name: TOOL_NAME_MAP[tool] ?? tool,
    tool_input: normalizeArgs(tool, args),
    session_id: sessionID
  });
  try {
    spawnSync("node", [handler], {
      input: payload,
      env: {
        ...process.env,
        HOOK_PHASE: phase,
        HOOK_SESSION_ID: sessionID,
        HOOK_AGENT: "opencode",
        CLAUDE_PROJECT_DIR: worktree,
        OPENCODE_SESSION_ID: sessionID
      },
      timeout: 5e3
    });
  } catch {
  }
}
function callSkillActivation(worktree, sessionID, userMessage) {
  const handler = findHandler(worktree, "skill-activation-prompt-ho.mjs");
  if (!handler) return "";
  const payload = JSON.stringify({ prompt: userMessage, session_id: sessionID });
  try {
    const result = spawnSync("node", [handler], {
      input: payload,
      env: { ...process.env, HOOK_AGENT: "opencode", HOOK_SESSION_ID: sessionID, CLAUDE_PROJECT_DIR: worktree, OPENCODE_SESSION_ID: sessionID },
      timeout: 5e3
    });
    if (result.status === 0 && result.stdout) {
      const raw = result.stdout.toString();
      try {
        const out = JSON.parse(raw);
        return typeof out.message === "string" ? out.message : raw;
      } catch {
        return raw;
      }
    }
  } catch {
  }
  return "";
}
function callPreCompact(worktree, sessionID) {
  const handler = findHandler(worktree, "pre-compact-continuity-ho.mjs");
  if (!handler) return [];
  const payload = JSON.stringify({ session_id: sessionID });
  try {
    const result = spawnSync("node", [handler], {
      input: payload,
      env: { ...process.env, HOOK_AGENT: "opencode", HOOK_SESSION_ID: sessionID, CLAUDE_PROJECT_DIR: worktree, OPENCODE_SESSION_ID: sessionID },
      timeout: 5e3
    });
    if (result.status === 0 && result.stdout) {
      const out = JSON.parse(result.stdout.toString());
      if (typeof out.systemMessage === "string" && out.systemMessage) {
        return [out.systemMessage];
      }
    }
  } catch {
  }
  return [];
}
var startedSessions = /* @__PURE__ */ new Set();
var exitFlushState = { worktree: "", sessionID: "" };
var exitFlushRegistered = false;
var HEARTBEAT_INTERVAL_MS = 5 * 60 * 1e3;
var lastSessionStopTime = 0;
function registerExitFlush() {
  if (exitFlushRegistered) return;
  exitFlushRegistered = true;
  const flush = () => {
    try {
      if (exitFlushState && exitFlushState.sessionID && exitFlushState.worktree) {
        callSessionStop(exitFlushState.worktree, exitFlushState.sessionID);
      }
    } catch {
    }
  };
  try {
    process.once("exit", flush);
    process.once("SIGINT", () => {
      flush();
      process.exit(130);
    });
    process.once("SIGTERM", () => {
      flush();
      process.exit(143);
    });
  } catch {
  }
}
function ensureSessionStarted(worktree, sessionID) {
  if (!sessionID) return;
  if (exitFlushState) {
    exitFlushState.worktree = worktree;
    exitFlushState.sessionID = sessionID;
  }
  registerExitFlush();
  if (startedSessions.has(sessionID)) return;
  startedSessions.add(sessionID);
  runBootstrapOnce(worktree);
  callSessionStart(worktree, sessionID);
}
function callSessionStart(worktree, sessionID) {
  const handler = findHandler(worktree, "session-start-continuity-ho.mjs");
  if (!handler) return;
  const payload = JSON.stringify({ type: "resume", session_id: sessionID });
  try {
    spawnSync("node", [handler], {
      input: payload,
      env: { ...process.env, HOOK_AGENT: "opencode", HOOK_SESSION_ID: sessionID, CLAUDE_PROJECT_DIR: worktree, OPENCODE_SESSION_ID: sessionID },
      timeout: 5e3
    });
  } catch {
  }
}
var SESSION_STOP_FLOOR_MS = 1e3;
var lastSessionStopAt = /* @__PURE__ */ new Map();
var lastFlushedTurnId = /* @__PURE__ */ new Map();
function callSessionStop(worktree, sessionID, turnID) {
  if (!sessionID) return;
  if (turnID) {
    if (lastFlushedTurnId.get(sessionID) === turnID) return;
    lastFlushedTurnId.set(sessionID, turnID);
  } else {
    const last = lastSessionStopAt.get(sessionID) ?? 0;
    if (Date.now() - last < SESSION_STOP_FLOOR_MS) return;
  }
  lastSessionStopAt.set(sessionID, Date.now());
  lastSessionStopTime = Date.now();
  const handler = findHandler(worktree, "session-stop-telemetry-ho.mjs");
  if (!handler) return;
  const payload = JSON.stringify({ session_id: sessionID });
  try {
    spawnSync("node", [handler], {
      input: payload,
      env: {
        ...process.env,
        HOOK_AGENT: "opencode",
        HOOK_SESSION_ID: sessionID,
        CLAUDE_PROJECT_DIR: worktree,
        OPENCODE_SESSION_ID: sessionID
      },
      timeout: 5e3
    });
  } catch {
  }
}
var server = async ({ worktree }) => {
  return {
    "tool.execute.before": async (input, output) => {
      try {
        ensureSessionStarted(worktree, input.sessionID);
        const tool = input.tool.toLowerCase();
        if (!FILE_MUTATING_TOOLS.has(tool)) return;
        callTrackEdits(worktree, "pre", input.sessionID, tool, output.args);
      } catch {
      }
    },
    "tool.execute.after": async (input) => {
      try {
        ensureSessionStarted(worktree, input.sessionID);
        const tool = input.tool.toLowerCase();
        if (FILE_MUTATING_TOOLS.has(tool)) {
          callTrackEdits(worktree, "post", input.sessionID, tool, input.args);
        }
        if (input.sessionID && Date.now() - lastSessionStopTime > HEARTBEAT_INTERVAL_MS) {
          callSessionStop(worktree, input.sessionID);
        }
      } catch {
      }
    },
    "chat.message": async (input, output) => {
      try {
        ensureSessionStarted(worktree, input.sessionID);
        const userText = output.parts.filter((p) => p.type === "text").map((p) => p.text ?? "").join("\n");
        const injection = callSkillActivation(worktree, input.sessionID, userText);
        if (injection) {
          output.parts = [
            ...output.parts,
            { type: "text", text: "\n\n" + injection }
          ];
        }
      } catch {
      }
    },
    "experimental.session.compacting": async (input, output) => {
      try {
        const context = callPreCompact(worktree, input.sessionID);
        if (context.length > 0) {
          output.context.push(...context);
        }
      } catch {
      }
    },
    event: async ({ event }) => {
      try {
        if (event.type === "session.created") {
          const sessionID = event.properties?.info?.id ?? event.properties?.sessionID ?? "";
          ensureSessionStarted(worktree, sessionID);
        }
        if (event.type === "session.idle" || event.type === "session.deleted") {
          const props = event.properties ?? {};
          const sessionID = props.sessionID ?? props.info?.id ?? "";
          const turnID = props.turnID ?? props.turn_id ?? props.messageID ?? props.message_id ?? void 0;
          callSessionStop(worktree, sessionID, typeof turnID === "string" ? turnID : void 0);
          try {
            const tokens = Number(props.tokens) || Number(props.usage?.total) || Number(props.info?.tokens) || 0;
            const PRECOMPACT_TOKEN_THRESHOLD = 15e4;
            if (event.type === "session.idle" && tokens > PRECOMPACT_TOKEN_THRESHOLD) {
              callPreCompact(worktree, sessionID);
            }
          } catch {
          }
        }
      } catch {
      }
    }
  };
};
export {
  server
};
