# Running the original MatchHai extraction

Sprint 1 remains at the repository root. For the corrected Sprint 2 mobile app, use the separate matchhai directory. The package keeps the MatchHai auth client, player profiles, room requests, discovery and matchroom routes. Navigation is limited to Sprint 1 and Sprint 2. Its source and tests are copied from the parent commit listed in the backlog. Do not combine the two apps' dependency trees.

## Development client

From the repository root in PowerShell:

```powershell
Set-Location matchhai
npm.cmd ci
$env:EXPO_PUBLIC_CONVEX_URL = "https://striped-dog-623.convex.cloud"
$env:EXPO_PUBLIC_CONVEX_SITE_URL = "https://striped-dog-623.convex.site"
$env:EXPO_PUBLIC_ENV = "development"
npx.cmd expo start --go --lan
```

Use an Expo SDK 54-compatible Android client on the same Wi-Fi. Authenticate with an approved MatchHai QA player and satisfy the existing verification gates. The original native integrations may require a configured development build. No Firebase configuration files, account credentials, local pins or service keys are included.

The target is Shakir Yasin's matchhai-qa project, striped-dog-623. No backend was created or changed for this correction. This is a client extraction with selected original server source for review and isolated testing. The generated API declarations describe the upstream project. Do not deploy this partial backend or synchronize it over shared QA.

## Verification

Run npm run typecheck, npm test -- --runInBand, npm run test:convex -- --testTimeout=60000 and npx expo export --platform android --max-workers 2 in matchhai. See defects.md for the original date-sensitive Jest fixture. The Actions workflow runs these separately from the Sprint 1 checks. No live account or deployment secret is required to bundle.

The source-blobs.txt manifest records the original Git object and relative path for each extracted file. Compare each object ID with git rev-parse HEAD:matchhai/<path> in the integrated checkout. The original app.json is the committed MatchHai version. Uncommitted local app identifiers and EAS edits were excluded.
On 28 December 2026, npm ci, TypeScript and Expo Android export succeeded. The scoped 11.24 MB Hermes bundle contained striped-dog-623. This local export provides build evidence only. No deployment or live device session was performed for the correction.

Android Hermes SHA-256: `99eee8fefa7e7a7b0c5f25d3b436a9f704d466903b9a0828047d5e1a69701e7f`. The completed export used one Metro worker. The original backend remains authoritative. The selected server files are for review and tests only.

The final Android export contained 11,239,815 bytes of Hermes bytecode. The shared QA target was present. No backend deployment was performed.
