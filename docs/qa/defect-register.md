# Defect register

| ID | Impact | Reproduction and evidence | Status |
|---|---|---|---|
| QA-01 | High | Original nested Expo export used the parent Metro project and included match-room routes. Expected only FYP screens. | Local Metro configuration now rejects external files. Repeat the bundle scan on integrated changes. |
| QA-02 | Release blocker | The FYP queries players.mine while the remediation source has no matching players module. Shared deployment compatibility is unconfirmed. | Open. Verify contracts against an authorized test environment before a device demo. Do not sync shared QA. |
