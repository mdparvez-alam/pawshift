# PawShift — Cat Shelter Volunteer Scheduling App

PawShift is a mobile prototype for a small cat shelter with about 40 volunteers and 30 cats. It replaces the shared spreadsheet and the busy chat group with one app that shows which shifts are empty, lets volunteers book only the work they are allowed to do, and keeps cat notes and vet-trip details with each shift.

Course project for **Product Design and Development**, Savonia University of Applied Sciences, autumn 2026.
Author: Md Parvez Alam.

## Screens

| Screen | What it does |
|---|---|
| **Day planner** | Choose a demo profile, see weekly and daily coverage (unfilled / partial / full), pick a day, and filter *All assignments* or *Suitable for me*. |
| **Assignment** | Task, assigned volunteers, cats, safety and medication notes, transport checklist for vet trips, booking eligibility and the *Reserve shift* button. The coordinator sees a review mode without a Reserve button. |
| **My schedule** | The active profile's own bookings, with *Release shift* and a confirmation step. |

## Demo profiles

Five simulated profiles come from the case personas: Coordinator, Student volunteer, Retired volunteer, Volunteer driver and New volunteer. Changing the profile is not a real login.

## Booking rules (`src/model.ts`)

A booking is refused, with a text message, if the volunteer has already booked the shift, the shift is full, it overlaps another of their bookings, it needs medication authorisation they do not have, the driver asks for a non-vet shift, or someone other than the driver asks for the vet trip. A refused request leaves the data unchanged.

Requirement IDs (R01–R31) and UI decision IDs (UI01–UI15) from the report are written as comments in `App.tsx` and `src/model.ts`.

## Run the app

Node.js and the Expo Go app are required.

```bash
npm install
npm start          # scan the QR code with Expo Go (same Wi-Fi network)
```

If the phone cannot connect, use `npx expo start --tunnel`.

## Tests

```bash
npm test           # 18 automated tests of the booking model
npm run typecheck  # TypeScript check
```

## Scope and limitations

Hard-coded data for one demo week (7–13 December 2026), no backend, no login, no notifications and no direct shift swaps. Bookings reset when the app restarts. The clinic address and cat details are fictional except for the two cat notes taken from the case.

AI assistance was used in this project; see the report for details.
