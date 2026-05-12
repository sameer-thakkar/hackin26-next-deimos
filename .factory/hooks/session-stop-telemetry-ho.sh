#!/bin/bash
# Factory/Droid session flush — Stop hook (same semantics as Claude Code Stop).
export CLAUDE_PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
export HOOK_AGENT="factory" HOOK_SESSION_ID="${FACTORY_SESSION_ID:-$$}"
exec "$(dirname "${BASH_SOURCE[0]}")/../../.claude/hooks/hac-dispatch-ho.sh" session-stop-telemetry-ho '{"result":"continue"}'
