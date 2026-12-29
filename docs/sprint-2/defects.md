# Verification boundaries

| Item | Finding | Decision |
| --- | --- | --- |
| S2-C01 | The earlier prototype used a separate rooms API, its own rating range and a dedicated deployment. | Superseded by original MatchHai routes, services and shared QA client configuration. Do not reuse its test accounts or test claims. |
| S2-C02 | A prior Android launch only reached the prototype sign-in screen. | Repeat the full walkthrough on the original app before marking native acceptance complete. |
| S2-C03 | Source equivalence does not establish the revision currently deployed on the shared service. | Check approved QA accounts and live player flows without synchronizing functions. |
| S2-C04 | The extract covers the player path. Admin dashboards, standalone venue-booking workflows, production build credentials and unrelated tools are outside it. | Do not treat this package as the entire upstream product or a backend deployment bundle. |

Record any mismatches with the source commit, device, steps, expected result and observed result. Fix the selected file set first. A behavior change requires separate review.

## Original test fixtures

The MatchroomCard test sets its future date to 10 December 2026. On 28 December the component correctly classified it as expired, so two test expectations failed. The CI job runs that suite separately using the existing fixture epoch of 3 June 2026. All 11 card assertions passed in that context. Upstream tests remain unchanged.

The first Convex scheduler run exceeded the default five-second timeout. It passed with a 60-second test budget. No production timer or matchroom deadline changed.

## S2-C05 | Future sprint features were reachable

Home, Discover, Profile and notifications exposed team or venue workflows. The correction removed the standalone screens, restricted Discover and kept room-related requests. The route check and Android bundle inspection passed. See the Android check record.

## S2-C06 | Global voting prompt

A pending result could trigger a voting sheet from the root layout despite the absence of a voting route. The prompt was removed. The scope check and compiled bundle inspection confirmed its absence. Scenario-specific device evidence was not provided.

## Android check record

On 29 December 2026 the reviewer reported completing the Android check and requested progression. No individual case outcomes or screenshots were supplied. The separate Sprint 1 regression run passed 11 of 11 checks across four files.
