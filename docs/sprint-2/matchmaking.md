# Esports app discovery and room rules

## Player journey

1. Sign in as a player and complete the profile and verification checks.
2. In Discover, select Players. Search by handle and narrow results by game, role, skill, availability, area, platform or competitive intent. Open the player card to view a profile. The query resolves the viewer from the authenticated session.
3. Select Rooms to search by game, format, role, skill, timeline, availability, area and price where applicable. Discover accepts only Rooms and Players. Legacy team and venue segment parameters cannot activate other panels.
4. Create a room from the game selector and form. Use the game-supported format, team slots, location mode, date, duration and applicable venue requirements. Review the details, roster and join controls.
5. Request a slot using the role and target-team selection. Eligible captains review pending requests through the notification and room controls. Verify the roster after a response. Exercise leave, locks and cancellation only on authorized test records.

## Matchmaking rules

- Discovery uses the configured skill tiers and game-specific filters. CS2 includes FACEIT ranges. There is no additional universal numeric eligibility range or separate nearest-rating sorter.
- Game configuration determines team sizes and formats. The slot, reservation and captain rules apply.
- Standard scheduling constants specify a three-day minimum lead, 62-day maximum horizon and a one-day pre-start lock. Walk-ins have separate timing rules. Follow the game and venue controls shown by the app.
- The server checks verified identity, expiry, fullness and join locks. Request responses validate the notification and authorized captain. Scheduled lifecycle transitions use the backend logic.
- The shared QA service is authoritative. Source files included for review do not imply that the live deployment has the same revision.
