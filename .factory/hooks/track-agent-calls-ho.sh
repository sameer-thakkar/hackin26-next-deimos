#!/bin/bash
# NOTE: Factory fires SubagentStop (not PostToolUse for Task). The shared handler
# expects tool_name="Task" in the payload; SubagentStop may not supply that field,
# causing the handler to exit early. If Factory exposes subagent data differently,
# a Factory-specific adapter or handler branch will be needed.
export CLAUDE_PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
export HOOK_AGENT="factory" HOOK_SESSION_ID="${FACTORY_SESSION_ID:-$$}"
exec "$(dirname "${BASH_SOURCE[0]}")/../../.claude/hooks/hac-dispatch-ho.sh" track-agent-calls-ho '{"result":"continue"}'
