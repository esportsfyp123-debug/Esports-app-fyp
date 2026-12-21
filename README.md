# Esports FYP · Sprint 1

An Expo SDK 54 player app with email verification, phone OTP, password recovery, authenticated profile editing and a personal dashboard. Better Auth stores sessions through Expo SecureStore. Convex checks both verification flags and derives profile ownership from the authenticated identity.

## Shared QA client

The pinned striped-dog-623 deployment uses its existing users, phoneOtp and storage APIs. Do not deploy the bundled standalone Convex functions to it. Its mail and SMS integrations are shared and can send real messages. Only use controlled recipients. The FYP_DELIVERY settings below apply exclusively to the standalone backend.

Use compatible SDK 54 Expo Go for QA. The native esportsfyp scheme requires approval by the QA owner. After registration, request the email link and refresh verification in the app. Verify a Pakistani mobile number before creating a profile. Existing profiles need a verified phone. The supported game flags are CS2, CS 1.6, Valorant, FC and Tekken. Platform and self-rated skill stay in SecureStore per player on the device.

Run npm start from the sprint checkout with the approved client pin. Do not run backend:dev for shared QA. For password recovery, open the Expo Go link or paste the original email link into the app. Never share reset links or store them in Git.

## Local checks

Open this repository as its own workspace. Use Node 22.13+ and npm. Run commands from the directory containing this README.

```sh
npm ci
npm run typecheck
npm test
npx expo export --platform android
```

Tests use an in-memory Convex database with the Better Auth component and mocked delivery providers. No real messages are sent. Without an approved backend the app shows the development setup screen. An export bundles JavaScript and assets only.

## Optional standalone development backend

1. In the Convex dashboard confirm the deployment is labelled **Development**, belongs to the intended project, and is exclusively reserved for this FYP. A function sync replaces the active function set. Do not use a development deployment relied on by the live product team. Check its data and existing integrations first.
2. Sign in with `npx convex login`. Save any prior anonymous local configuration separately. Copy `.env.example` to `.env.local` and substitute the verified deployment name in all three values. Put the same bare name (without the dev prefix) in `.approved-dev`. Both files are ignored. The pin checks consistency and cannot determine ownership or deployment class by itself.
3. Configure the following **server environment variables** in that development deployment only. Never put secrets in Expo public variables, Git, or screenshots.
4. For a dedicated disposable backend only, follow [the deployment guide](docs/devops/deployment-guide.md) to configure the separate sync pin. Run `npm run backend:dev` to validate the pin and sync once. Avoid raw deployment commands, which bypass the project checks. Stop if Convex requests destructive schema changes or a different target.
5. Use a native development install with the `esportsfyp` URL scheme for verification and reset links. With Android Studio and an emulator or USB device ready, run `npx expo run:android`. For subsequent sessions use `npm start`. Expo Go cannot register this custom scheme. No EAS account or production update channel is linked.

| Server variable | Development value |
| --- | --- |
| FYP_AUTH_SECRET | Fresh random secret of at least 32 characters |
| FYP_DELIVERY | Set to `test` only after reviewing recipients and dedicated keys |
| FYP_EMAILS | Comma-separated controlled test mailboxes |
| FYP_PHONES | Comma-separated controlled mobile numbers in E.164 format |
| FYP_RESEND_KEY, FYP_FROM | Dedicated Resend key and approved sender |
| FYP_VEEVOTECH_HASH, FYP_SENDER | Dedicated SMS API hash and sender ID |

The test switch restricts recipients. The configured providers can still send real messages and charge for delivery. No payment, booking, match, or production integration is required.

## Device acceptance

- Register with an approved test email. Confirm sign-in is blocked before verification. Follow the link on the device, then sign in.
- Request a phone code. Reject incorrect, expired and reused codes. Verify a fresh code within five minutes.
- Complete a profile, change city and games, upload a JPEG under 2 MB and reopen the app. Confirm the session and profile persist.
- Sign out and test a second account. Confirm profiles are separate and case-insensitive duplicate usernames are rejected.
- Change the password, sign out, request recovery and follow the reset link. Verify the old password fails and the new one works.
- Confirm only development records changed. Review the staged file list for credentials and unrelated features before pushing the sprint branch.
