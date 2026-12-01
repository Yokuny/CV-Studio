# LESSONS — auto-maintained by scripts/lessons.py

> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next `lessons.py` write.
> Canonical state lives in `.specs/lessons.json`. Edit lessons only via the script.
> promote_threshold=2 distinct features · window_days=45 · quarantine_threshold=2

## Confirmed (load these at Specify/Design)

Corroborated across multiple features. Safe to apply as guidance.

_none_

## Candidates (under observation — do NOT load as guidance yet)

Seen once or not yet corroborated. Tracked, not trusted.

### L-001 — Validate numeric input by shape (number or digit string) before Number(), which turns blanks, booleans, arrays and hex into numbers
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `packages/core` · harmful: 0
- features: job-tracking
- evidence: packages/core/src/jobs.ts parseJob; .specs/features/job-tracking/validation.md gap 1 (packages/core)
- last seen: 2026-12-01T23:29:18Z

### L-002 — Cover acceptance criteria that live in the UI with a Playwright test, not only a manual UAT
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `apps/web` · harmful: 0
- features: job-tracking
- evidence: .specs/features/job-tracking/validation.md gap 2 (ACO-04, ACO-06..08) (apps/web)
- last seen: 2026-12-01T23:29:18Z

### L-003 — When fetching a URL, report a redirect to a different page, since a closed resource often redirects to a listing that still returns 200
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `apps/api` · harmful: 0
- features: job-search
- evidence: .specs/features/job-search/validation.md gap 1; apps/api/scripts/cv.ts jobCheck (apps/api)
- last seen: 2026-12-01T23:29:18Z

### L-004 — A redirect alone does not prove a resource is gone; check the destination for a listing or an error marker
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `apps/api` · harmful: 0
- features: job-search
- evidence: .specs/features/job-search/validation.md gap 1 (redirect on open posting) (apps/api)
- last seen: 2026-12-01T23:32:07Z

## Quarantined (failed when applied — ignore)

A confirmed lesson that recurred alongside failure. Kept for the maintainer to review.

_none_
