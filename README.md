# PawShift — Cat Shelter Volunteer Planner

Recovered application source from the original PawShift starter and corrected App.tsx. The dark status bar improvement is retained and the accidentally pasted terminal command is removed. Expo configuration is reconstructed for SDK 58; this is not a byte-for-byte backup of the laptop or its Git history.

## Run on Windows

Extract the ZIP, open the pawshift-complete folder in VS Code, and use Terminal > New Terminal. Node.js and Expo Go are required. The commands below work in Git Bash and Windows PowerShell.

```bash
npm.cmd install
npm.cmd run typecheck
npm.cmd test
npm.cmd start
```

Scan the terminal QR code in Expo Go on a compatible SDK 58 device on the same network. If dependencies are reported incompatible, use `npx.cmd expo install --fix`. If needed for networking, use `npx.cmd expo start --tunnel`.

Node modules and the original lockfile are not included. Installing dependencies creates a new lockfile. The recovery package's model tests have been executed using the available local TypeScript compiler; the Expo dependency installation and phone rendering must be checked on the laptop.

## Screens and scope

- Day planner: profile, weekly and daily coverage, day selection, all/suitable assignments.
- Assignment: tasks, safety notes, trip information, eligibility and reserve action.
- My schedule: personal reservations, detail access and confirmed cancellation.

The prototype has five simulated profiles, hard-coded data, no backend, and no direct swap workflow. Reservation state resets when the app restarts. Clinic details and authorization are demo assumptions. The status bar correction was visually confirmed in the earlier mobile test. The original laptop test output showed 18 passed and zero failed.

## Submission

Review the code and document your actual design decisions and test evidence in the teacher's nine-section report. Follow course rules on AI assistance and own work. The report and Git history are not included in this recovery archive.

SDK configuration references:
- https://github.com/expo/expo/blob/sdk-58/templates/expo-template-blank-typescript/package.json
- https://docs.expo.dev/versions/v58.0.0/sdk/safe-area-context/
