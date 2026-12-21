# Sprint 1 test report · 21 December 2026

**Review status — pending device and service checks.** The Windows checkout passed TypeScript and all six Vitest tests across three files. The Android JavaScript export succeeded with Node loading .env.local explicitly. It contained the FYP name, phone verification and profile setup strings. The parent brand and match-room marker were absent.

| Cases | Evidence | Result |
|---|---|---|
| TC-001–008 | In-memory registration, duplicate identity count, malformed email, mock delivery, password and OTP assertions | Passed locally |
| TC-009–011, 014–015 | Profile reads and edits, file boundaries, handle collisions and authorization | Passed locally with synthetic image bytes |
| TC-012 | Session retrieval passed. No cold restart on a device | Pending |
| TC-013 | Sign-out endpoint succeeded. Protected screen navigation after logout remains untested | Partial |

The invalid password warning is expected. Better Auth emitted a rate-limit index warning during expiry testing. Check query performance before load testing. Real delivery, native links, photo rendering and compatibility with shared QA remain unverified. See the [defect register](defect-register.md).
