# Acceptance criteria

| Story | Accept when |
|---|---|
| P1 | Invalid emails and duplicate accounts cannot create a second identity. Unverified players cannot use profiles. Wrong, expired and reused codes fail. |
| P2 | A valid password opens the registered account. An incorrect one fails. The session survives an app restart, sign-out ends it, and a recovery link allows a new password. |
| P3 | A player can create and edit only their own profile. Handles are case-insensitively unique. Reject invalid photos and images over 2 MB. |

Use simulated messages in automation. Record real delivery and device checks separately.
