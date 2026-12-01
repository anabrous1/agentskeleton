# Requirements — AgentSkeleton (G1)

1. The repo SHALL contain a `/.kiro` folder at root with steering, specs,
   hooks, agents and MCP settings, and `/.kiro` SHALL NOT be git-ignored.
2. The repo SHALL contain two separate app folders proving the skeleton is
   reusable: `apps/ledgerline` and `apps/watchtower`.
3. Each app SHALL run with zero dependencies on Node 20+ and SHALL support
   an offline `--fixture` mode producing byte-identical output.
4. Each app SHALL write a manifest with source URL, retrieval time and
   sha256 of the raw payload.
5. The repo SHALL carry an open-source licence (MIT) detectable by GitHub.
6. All submission materials SHALL be in English.
