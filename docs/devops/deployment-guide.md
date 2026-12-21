# Deployment boundary

Sprint 1 builds JavaScript for inspection only. No workflow may publish a binary, synchronize Convex, or send messages.

A developer testing a separate disposable backend must verify exclusive ownership and confirm that replacing its functions is safe. Set the local client pin and a separate .sync-dev file containing that same dedicated deployment name. The sync helper rejects the shared QA target. Never run raw Convex deployment commands against shared infrastructure.

If a connection is unexpected, stop the client and remove its local pin. Restore the prior local settings and investigate before restarting. Revert code through a PR. Do not reset a shared database.
