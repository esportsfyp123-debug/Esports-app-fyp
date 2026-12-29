# Sprint 2 verification | 28 December 2026

The scoped package passed TypeScript and the route check across 30 Expo files. The prior full Jest run passed 85 of 87 with the current clock. Two expired fixture expectations failed. The separate rerun passed 76 of 76 with the real clock and 11 of 11 card checks with the clock set to 3 June 2026. The Convex scheduler passed 1 of 1 with a 60-second timeout. See defects.md and the CI workflow for reproduction.

## Physical Android checklist

Use two authorized QA players and dedicated test data. Record device, account role, time and observed result for each case.

| Case | Action | Expected behavior |
| --- | --- | --- |
| A | Sign in, reopen profile, sign out and try a protected route | Profile persists and signed-out access is blocked |
| B | Search by handle, apply and clear game and skill filters | Matching players appear and clearing restores results |
| C | Try invalid dates and incomplete slots, then create a valid room | Invalid submissions fail and the valid room displays its roster |
| D | Request a slot, reject it, then approve a separate valid request | Rejection leaves capacity unchanged and approval fills one slot |
| E | Attempt duplicate, full, locked and unauthorized operations | No extra seats or unauthorized roster changes |
| F | Check skill filters and applicable game requirements with two profiles | Results and eligibility follow the original game rules |

## Scope regression evidence

Run `node scripts/check-sprint2-scope.cjs` from the repository root. The allowlist and static checks passed for 30 route files. The Android bundle includes Discover and room creation. It excludes the team creation, challenge creation and venue detail route keys. On Android, test P12 through P14 in user-stories.md as well as cases A through F. Static checks do not establish device behavior.

## Final automated audit, 29 December 2026

TypeScript, 30-file navigation check, Android export, 76 current-clock Jest cases, 11 fixed-clock card cases and one scheduler case passed. The Android bundle contained discovery and room creation, with no MatchResultGate or standalone team creation, challenge creation or venue detail route keys. These checks do not confirm the physical Android walkthrough.

## Android check record

On 29 December 2026 the reviewer reported completing the Android check and requested progression. No individual case outcomes or screenshots were supplied. The separate Sprint 1 regression run passed 11 of 11 checks across four files.
