# Defect register

| ID | Impact | Reproduction and evidence | Status |
|---|---|---|---|
| QA-01 | High | An Expo export resolved files outside the sprint directory and included match-room routes. Expected only FYP screens. | Local Metro configuration now rejects external files. Repeat the bundle scan on integrated changes. |
| QA-02 | Release blocker | The FYP queries players.mine while the remediation source has no matching players module. Shared deployment compatibility is unconfirmed. | QA adapter added. Live identity and profile lookup passed. Verified player writes remain pending. Do not sync shared QA. |
| QA-03 | Native builds | Shared QA rejected the esportsfyp scheme with INVALID_ORIGIN. Expo Go protocol requests succeeded. | Open. QA backend owner must approve the native origin before standalone sign-in. |
