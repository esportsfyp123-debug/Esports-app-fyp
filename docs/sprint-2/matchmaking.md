# MatchHai discovery and room rules

## Player journey

1. Launch the MatchHai package. Authentication, profile readiness and verification gates come from the original app. Use the player role.
2. In Discover, select Players. Search by handle and narrow results by game, role, skill, availability, area, platform or competitive intent. Open the player card to view a profile. The original query resolves the viewer from the authenticated session.
3. Select Rooms to search by game, format, role, skill, timeline, availability, area and price where applicable. Discover accepts only Rooms and Players. Legacy team and venue segment parameters cannot activate other panels.
4. Create a room from the original game selector and form. Use the game-supported format, team slots, location mode, date, duration and applicable venue requirements. Review the details, roster and join controls.
5. Request a slot using the original role and target-team selection. Eligible captains review pending requests through MatchHai's notification and room controls. Verify the roster after a response. Exercise leave, locks and cancellation only on authorized test records.

## Rules inherited from MatchHai

- Discovery uses the source skill tiers and game-specific filters. CS2 includes FACEIT ranges. There is no additional universal numeric eligibility range or separate nearest-rating sorter.
- Game configuration determines team sizes and formats. The source slot, reservation and captain rules apply. The draft's automatic equal-sum team assignment is absent.
- Standard scheduling constants specify a three-day minimum lead, 62-day maximum horizon and a one-day pre-start lock. Walk-ins have separate timing rules. Follow the game and venue controls shown by the app.
- The original server checks verified identity, expiry, fullness and join locks. Request responses validate the notification and authorized captain. Scheduled lifecycle transitions use the original backend logic.
- The shared QA service is authoritative. Source files included for review do not imply that the live deployment has the same revision.
