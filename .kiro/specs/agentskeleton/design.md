# Design — AgentSkeleton (G1)

The skeleton is a set of conventions, not a framework: steering documents
constrain every build; per-app specs record requirements → design → tasks
(Kiro spec workflow); hooks automate the boring checks; MCP wiring documents
which external tools an app may call.

Two apps prove the skeleton:
- **Ledgerline** (pull → normalise → CSV + manifest + citation report)
  proves the "every number cites its source" rule.
- **Watchtower** (poll → hash → compare → status report) proves the
  "change is a first-class event" rule.

Both share the same fetch → hash → write pipeline shape, implemented
independently per app so each stays runnable alone (no shared package to
install, no build step to break).
