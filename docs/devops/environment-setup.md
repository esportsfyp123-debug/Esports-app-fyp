# Development environment

Use Node 22.13 or newer and run `npm ci` in the sprint checkout. Keep a separate dependency tree. Metro rejects files resolved outside this checkout. A missing local pin shows the setup screen.

For client configuration, use the names in .env.example and put the approved development name in .approved-dev. Keep both local settings and credentials out of Git. Never share a production API key. Verify both URLs against the dashboard before signing in.

Use only authorized disposable accounts on shared QA. Login creates sessions and registration changes records. Use the in-memory suite for automated testing. Never run a backend sync against shared QA.
If Expo reads configuration before loading local settings, run `node --env-file=.env.local node_modules/expo/bin/cli export --platform android` from this checkout. A clean CI checkout has no pin and requires no credentials.
