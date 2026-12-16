# Architect Skill Setup

This document outlines the necessary files and configurations for the architect skill to function correctly. Ensure the following files exist in `/Users/noahday/.config/opencode/skills/architect/`:

1. **`agent-prompt.md`** - Defines the architect's persona, decision-making rules, and ADR writing guidelines
2. **`adr-template.md`** - Contains the standard ADR structure (Summary, Context, Rationale, etc.)
3. **`agent-modes/{mode}.md`** - Four mode files (feature.md, architecture.md, enhancement.md, cross-cutting.md) specifying design approaches
4. **`internal/design-conversation.md`** - Structured setup process with scope validation and staged conversation
5. **`internal/tool-discovery.md`** - Guidelines for tool and community skill discovery
6. **`internal/after-subagent.md`** - Post-ADR completion steps

The base directory should be: `/Users/noahday/.config/opencode/skills/architect/`