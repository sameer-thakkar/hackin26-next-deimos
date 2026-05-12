#!/bin/bash
# Pre-Compact Continuity Hook — creates auto-handoff before context compaction.
export CLAUDE_PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
export HOOK_AGENT="factory" HOOK_SESSION_ID="${FACTORY_SESSION_ID:-$$}"
exec "$(dirname "${BASH_SOURCE[0]}")/../../.claude/hooks/hac-dispatch-ho.sh" pre-compact-continuity-ho '{"result":"continue"}'
