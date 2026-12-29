# Verification boundaries

| Item | Finding | Decision |
| --- | --- | --- |
| S2-C01 | An early test build used different rating and room settings. | Use the game-specific eligibility rules and approved QA environment. |
| S2-C02 | An early Android check covered sign-in only. | The reviewer reported a follow-up walkthrough on 29 December. Individual results were not supplied. |
| S2-C03 | Local checks cannot verify the deployed revision. | Confirm live behavior with authorized QA users. |
| S2-C04 | The mobile package covers the player workflow. | Keep admin screens and backend deployment out of the mobile build. |

Record any mismatches with the source commit, device, steps, expected result and observed result. Fix the selected file set first. A behavior change requires separate review.

## Date-sensitive test fixtures

The MatchroomCard test sets its future date to 10 December 2026. On 28 December the component correctly classified it as expired, so two test expectations failed. The CI job runs that suite separately using the existing fixture epoch of 3 June 2026. All 11 card assertions passed in that context. The fixture date remains fixed.

The first Convex scheduler run exceeded the default five-second timeout. It passed with a 60-second test budget. No production timer or matchroom deadline changed.

## S2-C05 | Future sprint features were reachable

Home, Discover, Profile and notifications exposed team or venue workflows. The correction removed the standalone screens, restricted Discover and kept room-related requests. The route check and Android bundle inspection passed. See the Android check record.

## S2-C06 | Global voting prompt

A pending result could trigger a voting sheet from the root layout despite the absence of a voting route. The prompt was removed. The scope check and compiled bundle inspection confirmed its absence. Scenario-specific device evidence was not provided.

## Android check record

On 29 December 2026 the reviewer reported completing the Android check and requested progression. No individual case outcomes or screenshots were supplied. The separate Sprint 1 regression run passed 11 of 11 checks across four files.
