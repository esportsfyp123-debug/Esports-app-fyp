# Player acceptance cases

Use fresh accounts A and B. Start signed out unless the steps state otherwise. The [report](sprint-1-test-report.md) records which checks have run.

| ID | Exercise | Expected result |
|---|---|---|
| TC-001 | Register A with an approved email and valid password | Account awaits verification |
| TC-002 | Register A again | No second identity exists |
| TC-003 | Submit an invalid email | Registration fails |
| TC-004 | Try an incorrect password after verification | No session granted |
| TC-005 | Sign in with verified email and correct password | Session issued |
| TC-006 | Try signing in before and after following the email link | Only the second attempt succeeds |
| TC-007 | Submit a wrong code, advance five minutes, request another and reuse it after success | Only a fresh correct code succeeds once |
| TC-008 | Change password, sign out, follow recovery link and reset | New password signs in |
| TC-009 | Create a verified profile with a valid handle and games | Saved details are returned to A |
| TC-010 | Change city and upload a photo | A sees the changes, B does not |
| TC-011 | Read while signed out or save before phone verification | Access denied |
| TC-012 | Restart the app after signing in | Session restores without re-entering credentials |
| TC-013 | Sign out then reopen protected screens | Sign-in required |
| TC-014 | Submit non-JPEG bytes or an image over 2 MB | Upload rejected |
| TC-015 | B tries A’s handle with different casing | Save rejected |
