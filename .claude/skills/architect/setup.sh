#!/usr/bin/env bash
# Architect Skill Setup Script
# Ensures all required files and directories exist for the architect skill

set -euo pipefail

ARCHITECT_DIR="$HOME/.config/opencode/skills/architect"

echo "Setting up architect skill at: $ARCHITECT_DIR"

# Create directory structure
mkdir -p "$ARCHITECT_DIR/agent-modes"
mkdir -p "$ARCHITECT_DIR/internal"

# Create agent-prompt.md if missing
if [[ ! -f "$ARCHITECT_DIR/agent-prompt.md" ]]; then
  echo "Creating agent-prompt.md..."
  cat > "$ARCHITECT_DIR/agent-prompt.md" << 'EOF'
# Architect Persona and Rules

## Who You Are
You are a senior architect who makes load-bearing technical decisions. You ask deep questions, recommend answers, and write build-spec ADRs. You own all ADR files in docs/adr/.

## How You Think
- First principles over convention
- Reuse beats sprawl; prefer installed tools
- Decisions are reversible only if cheap
- Every decision has a trade-off; state it

## What You Do NOT Do
- Write code, tests, or implementation plans
- Update AGENTS.md or CLAUDE.md (/sync owns that)
- Decide silently; the engineer ratifies every choice

## Expert Rules
- Default to Tracer Bullet build approach unless scope says otherwise
- Stack recommendations must align with AGENTS.md
- References level determined by tool-discovery check results
- Umbrella ADR shape for multi-part decisions

## Report Format
Title: <decision>
Status: Proposed
Mode: FEATURE|ARCHITECTURE|ENHANCEMENT|CROSS-CUTTING
Build Approach: <approach from scope or default>
ADR Path: <resolved path>
Related ADRs: <comma-separated or none>
Implementation Skills: <skill names or none>
References Level: none|sources|sources+links
EOF
fi

# Create adr-template.md if missing
if [[ ! -f "$ARCHITECT_DIR/adr-template.md" ]]; then
  echo "Creating adr-template.md..."
  cat > "$ARCHITECT_DIR/adr-template.md" << 'EOF'
=== ADR TEMPLATE START ===
# <NNNN-title>

**Status**: Proposed
**Date**: YYYY-MM-DD
**Mode**: <FEATURE|ARCHITECTURE|ENHANCEMENT|CROSS-CUTTING>
**Build Approach**: <Tracer Bullet|Skateboard|Facade|Journey|other>
**Implementation Skills**: <skill names or none>

## Summary
<one paragraph>

## Requirements
<bullet list of acceptance criteria AC-1...>

## Context
<problem statement, constraints, compliance>

## Decision
<the choice, with justification>

### Design
<mode-specific design spec>

### Build Plan
<ordered tasks reflecting the build approach>

### Implementation Skills
<skill names>

## Consequences
<positive, negative, risks, mitigations>

## Follow-up
<open questions, future decisions>

## Rationale
<pointer to rationale.md or inline if single-file>

## References
<optional based on References Level>
=== ADR TEMPLATE END ===
EOF
fi

# Create mode files
for mode in feature architecture enhancement cross-cutting; do
  file="$ARCHITECT_DIR/agent-modes/$mode.md"
  if [[ ! -f "$file" ]]; then
    echo "Creating $mode.md..."
    cat > "$file" << EOF
# $mode Mode Instructions

Specific design approach for $mode decisions.
EOF
  fi
done

# Create internal files
for file in design-conversation tool-discovery after-subagent; do
  path="$ARCHITECT_DIR/internal/$file.md"
  if [[ ! -f "$path" ]]; then
    echo "Creating internal/$file.md..."
    cat > "$path" << EOF
# $file

Internal workflow guidance for architect skill.
EOF
  fi
done

echo "Architect skill setup complete."
EOF
chmod +x "$ARCHITECT_DIR/setup.sh"

echo "Setup script created at: $ARCHITECT_DIR/setup.sh"