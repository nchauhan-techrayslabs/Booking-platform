# Booking platform (creator login + booking flows)

Vite + React 18 + TypeScript, CSS Modules, react-router v6, Vitest. All data is mocked in the browser.

## Run
```
npm install
npm run dev
npm test
```

## Mock credentials
- Existing account: `aanya@example.com` / phone `+91 98765 43210`, password `Aanya@1234`
- New account: `new.creator@example.com`
- OTP code: `482916`
- Taken username: `aanya` (suggestions are offered)
- Uploading a file named `fail.png` fails once, to show the upload-failed state

## Routes
`/` landing, `/auth` sign in, `/auth/otp`, `/auth/password`, `/auth/create`, `/auth/reset`, `/auth/inbox`,
`/onboarding/profile`, `/onboarding/website`, `/app/home`, `/app/bookings`, `/app/availability`

## State previews (query params)
- `/app/bookings?call=soon` join window open, `?call=live` call started
- `?notify=soon` / `?notify=live` on `/app/home` or `/app/bookings` shows the call notification toast

## Notes
- The design's "GET STARTED · 2 STEPS + 2 s OPTIONAL" header text is copied exactly, typo included.
- Desktop layout only.
