# Esports app | Mobile build and QA

Run the Sprint 1 application from the repository root and the Sprint 2 application from mobile-app. Install dependencies separately.

## Local configuration

Create mobile-app/.env.local with the approved EXPO_PUBLIC_CONVEX_URL and EXPO_PUBLIC_CONVEX_SITE_URL for the shared QA service. Set EXPO_PUBLIC_ENV to development. Use the QA administrator's registered callback scheme for EXPO_PUBLIC_AUTH_SCHEME and the agreed walk-in payment code for EXPO_PUBLIC_ROOM_PAYMENT_MODE. Public variables are included in the client bundle. Keep secrets out of them.

The default app scheme is esportsapp. Shared links use this scheme unless EXPO_PUBLIC_APP_WEB_URL is set. Native builds require the matching Android and iOS service files through ANDROID_GOOGLE_SERVICES_FILE and IOS_GOOGLE_SERVICES_FILE. Use a separately configured EAS project for native distribution.

## PowerShell

```powershell
Set-Location mobile-app
npm.cmd ci
npm.cmd run typecheck
node ../scripts/check-sprint2-scope.cjs
npm.cmd run test:convex -- --testTimeout=60000
npx.cmd expo export --platform android --max-workers 1
npx.cmd expo start --go --lan
```

The CI workflow runs Jest with a controlled date for the room-card tests. Read defects.md for the fixture details. The package manifest lists each relative path and Git blob ID. Compare it with git rev-parse HEAD:mobile-app/<path>.

## Build record

The Sprint 2 delivery passed the Android export, route checks and regression suite. The December 29 review used the shared QA service. The server files support local tests and code review. Do not synchronize this partial set of functions to the shared deployment.
