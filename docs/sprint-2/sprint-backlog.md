# Sprint 2 | MatchHai discovery and matchrooms

Review date: 2 January 2027. This increment extracts the existing MatchHai implementation from hassannnn13/FYP-ESportsApp at ed173e603ed6a9cca9a7a9b934411821bc78f589. It supersedes the custom room prototype. No sprint-specific matchmaking algorithm has been added.

| Task | Responsibility | Evidence |
| --- | --- | --- |
| S2-01 | Ehteshan Younus, discovery and matching workflow | [Screen flow](matchmaking.md) |
| S2-02 | Ehteshan Younus, rules and review | [Acceptance criteria](user-stories.md) |
| S2-03 | M. Hassan Idrees, original player and room discovery | MatchHai Discover routes, filters and queries |
| S2-04 | M. Hassan Idrees, original matchroom flows | MatchHai room screens, services and Convex sources |
| S2-05 | Hashir Ahmed Khan, build and QA configuration | [Build record](deployment.md) |
| S2-06 | M. Husnain, original tests and evidence | [Test record](qa-checks.md) and [open checks](defects.md) |

Assignments identify review responsibility. The extracted code retains its original source provenance. See the source manifest for the exact Git objects. The root app preserves Sprint 1. Run the Sprint 2 app from the matchhai directory.

## Delivery boundary

Review the scoped player screens on a physical Android device with approved MatchHai QA accounts. Check the member pull requests before merging Sprint-2 into sprint-delivery. Do not use the prototype accounts, screenshots or results as evidence for this extraction.

## Scope correction

Home provides Create, Find Match, Find Players and My Rooms. Profile and the matchroom inbox remain available. Team creation, team challenges, venue browsing, social chat, wallet, schedule and post-match voting are outside this increment. Room-specific slot selection, existing roster lookup, booking and venue controls remain part of MatchHai. The standalone management pages are excluded.

Of 423 files in the earlier extraction, 101 were removed, 305 retain the original Git blob and 17 were adapted for scope. See source-blobs.txt for the delivered hashes and scope-changes.txt for the original hashes and changes. No shared backend changes were deployed.

The final audit removed the global result prompt, unused route builders, social service, roster helpers and unused assets. Room booking and wallet dependencies remain because the original matchroom workflow uses them.
