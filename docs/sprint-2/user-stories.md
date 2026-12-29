# Review scenarios for the original Esports app

| ID | Player goal | Acceptance check |
| --- | --- | --- |
| P4 | Find an opponent | Use the Players segment, search a known handle, filter by game and clear filters. Inspect the returned profile. |
| P5 | Compare skill | Check game-specific skill options and verify the returned profiles against their source ratings. |
| P6 | Host a session | Select a profile game and supported format. Reject invalid dates, then verify the saved title, time and slots for an approved test room. |
| P7 | Request a seat | With a second verified profile, request an available slot. Confirm locked, full and expired rooms reject stale requests. |
| P8 | Decide a request | An authorized captain can accept or decline. Another player cannot make that decision. |
| P9 | Inspect teams | Compare roster and occupied slots against the selected game format and reservation rules. |
| P10 | Manage participation | Verify allowed leave and removal actions and the resulting availability. |
| P11 | Track a session | Verify lifecycle states and disabled actions as the room locks, starts and ends. |

Use authorized QA fixtures for time-sensitive and payment-dependent checks. Do not charge a real payment or modify shared backend code during review.

| Scope check | Acceptance criterion |
| --- | --- |
| P12 | Home offers only the four planned quick actions. Discover shows Rooms and Players even when opened with a legacy team or venue link. |
| P13 | Team creation, challenge creation, team chat and standalone venue URLs cannot open a screen. The inbox excludes non-room actions. |
| P14 | A captain can still use existing rosters, game slots and required venue controls within a room. |
