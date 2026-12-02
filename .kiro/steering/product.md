# Product — AgentSkeleton

AgentSkeleton is a spec-driven skeleton for small, trustworthy AI-agent
apps. The problem it solves: agent apps that fetch public data and report on
it are easy to build but hard to trust — numbers without sources, silent
drift, no proof of what was read or when.

Every app built on this skeleton must satisfy three product rules:

1. **Every number cites its source.** Output files name the exact URL, the
   retrieval timestamp, and a sha256 of the raw payload.
2. **Every run is reproducible.** The same input (or `--fixture`) produces
   byte-identical output. No hidden state, no network surprise in tests.
3. **Change is a first-class event.** Watchers record "unchanged" as loudly
   as "changed"; silence is never mistaken for a healthy run.

Audience: researchers, data teams and agent builders who need auditable
machine-readable evidence from public APIs — the same need the production
research fleets this skeleton was distilled from.
