#!/bin/bash
# Factory/Droid Signal Telemetry — handles file_edit and shell_exec signals.
# HOOK_SIGNAL is set inline in settings.json ("HOOK_SIGNAL=file_edit ...").
export CLAUDE_PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)}"
export HOOK_SESSION_ID="${FACTORY_SESSION_ID:-$$}" HOOK_AGENT="factory"
exec "$(dirname "${BASH_SOURCE[0]}")/../../.claude/hooks/hac-dispatch-ho.sh" signal-telemetry-ho '{"result":"continue"}'
