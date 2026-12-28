## Independent security review

Public React/Vite client. Review changes that affect browser data, external requests, or the boundary between public assets and private information. Use public source excerpts and synthetic test results.

For changes to these boundaries, use the project role in `.codex/agents/hacker.toml` from a fresh read-only parent session. Before starting, enforce filesystem and network restrictions and exclude production access, secrets, live connectors and write tools. Give the role only the public evidence needed for the review.

Ask a separate reviewer to assess scope and intent for the same revision. Record the actual role, run, revision, scope, evidence and verdict. Keep acceptance on HOLD if isolation or either required review cannot be proven, or if either review reports FAIL or BLOCKED.
