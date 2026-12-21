# Sprint checks

Pushes to sprint, personal and feature branches and pull requests into sprint or personal branches run the workflow once it exists in the relevant ref. The Ubuntu runner uses Node 22 and the npm lockfile. Installation, type checking, mock-backed tests and Android export run in order. A failed step stops the job. Inspect its log and rerun after fixing the cause.

The workflow has read-only repository access. It uses no deployment secrets, sends no OTPs and publishes no app. A green check cannot establish phone delivery or session restoration on a device.
