# DuAnMaSoi

Multiplayer Werewolf game built with React, TypeScript, Vite, Express, and Socket.IO.

## Requirements

- Node.js 22.12.x
- npm

## Run locally

```sh
npm install
npm run dev
```

The app and Socket.IO server run together at `http://localhost:3000`.

Optional: set `GEMINI_API_KEY` in a local `.env` file to enable AI narration and
text-to-speech. The key is used only by the server.

## Build and run production

```sh
npm install
npm run build
npm start
```

The production server serves the Vite build from `dist/`, handles SPA routes,
and hosts the Socket.IO endpoint on the same origin. `PORT` is read from the
environment (defaults to `3000` for local use).

## Deploy to Render

Create a **Web Service** from this repository with:

- Runtime: Node
- Root Directory: leave blank
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- Health Check Path: `/health`
- Node version: `22.12.0` or later in the Node 22 LTS line

Configure `NODE_ENV=production`. Render supplies `PORT` automatically.
`GEMINI_API_KEY` is optional and only needed for AI narration/TTS.
`DISABLE_HMR` is a local development setting and is not needed on Render.

For persistent user accounts and match history, attach a Render persistent disk
and set `DATA_DIR` to its mount path (for example `/var/data`). Without a disk,
files written by the app can be lost when the service is replaced or restarted.
If the mounted directory is initially empty, the app reads the bundled
`data/users.json` and `data/match-history.json` as fallback seed files; subsequent
updates are written to `DATA_DIR`.

Room state, connected players, authentication tokens, and game timers are
currently held in server memory. They are lost on process restart, and multiple
service instances do not share them. Run one instance for multiplayer; durable
rooms and horizontal scaling require a shared database/message adapter and are
not configured in this project.

Socket.IO accepts same-origin browser connections, which matches the combined
frontend/backend deployment. Cross-origin browser Socket.IO requests are denied.

Voice uses WebRTC and requires a TURN relay for reliable connections between
players on restrictive networks. Configure `TURN_URLS` and `TURN_SHARED_SECRET`
on Render using a TURN service with coturn REST (`use-auth-secret`) enabled.
The server creates short-lived credentials and never sends the shared secret to
the browser. Without these values the app falls back to STUN, which may not work
between some networks.
For a temporary provider-issued credential, use `TURN_URLS`, `TURN_USERNAME`,
and `TURN_CREDENTIAL`; its Unix expiry must be encoded as `vN:<expiry>:` in the
username or supplied through `TURN_CREDENTIAL_EXPIRES_AT`. Such credentials
expire and must be refreshed manually, so this is suitable only for testing.

## Checks

```sh
npm run lint
npm test
npm run build
```
