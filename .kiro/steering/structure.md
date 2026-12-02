# Structure — AgentSkeleton

```
agentskeleton/
  .kiro/                 # Kiro project files (NEVER git-ignored)
    steering/            # product.md, tech.md, structure.md
    specs/<name>/        # requirements.md, design.md, tasks.md per build
    hooks/               # agent hooks (JSON)
    agents/              # custom agent definitions
    settings/mcp.json    # MCP server wiring
  apps/<name>/           # one folder per app (Skeleton Crew requirement)
    package.json         # name, scripts (start/test), zero deps
    src/index.mjs        # the whole app (small by design)
    test/                # invariant checks
    README.md            # what it does, how to run it
    out/  state/         # generated, git-ignored
  README.md  LICENSE     # repo root
```

Rules:
- New capability = new spec under `.kiro/specs/` first, code second.
- Shared code lives in the skeleton's conventions, not in a shared package:
  each app stays independently runnable.
- Generated output never committed; the manifest is the proof, not the data.
