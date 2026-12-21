# Development environment

Use Node 22.13 or newer and run `npm ci` in the sprint checkout. Keep a separate dependency tree. Metro rejects files resolved outside this checkout. A missing local pin shows the setup screen.

For client configuration, use the names in .env.example and put the approved development name in .approved-dev. Keep both local settings and credentials out of Git. Never share a production API key. Verify both URLs against the dashboard before signing in.

The shared QA service is reserved for connection checks only. Logging in can create sessions and registering a player changes records. Use the in-memory test suite for this review.
