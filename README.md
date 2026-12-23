# Automaton: Gauss Protocol

A browser FPS with PVE co-op and PVP modes. Static files only: no server, database, accounts or secrets. Costs nothing to host.

## Controls
WASD move, mouse aim, left click fire, **Shift** sprint, **Space** jump (press again in the air to **double jump**), **C** crouch (slower, smaller target), **G** throw a **bomb** (3 carried, one recharges every 18 seconds), **F** faction power in PVP, **Tab** scoreboard, face a ladder and hold **W** or **Space** to climb.

## How games are created
- **Opening the bare address** (`https://<you>.github.io/<repo>/`) starts a **private solo game**. Nothing is sent over the network, no connection service is contacted, and nobody else can join. Every visitor gets their own game.
- **INVITE FRIENDS (SHARED GAME)** in the menu creates a random room code, puts it in the address (`.../#k7f3x9qa2m`) and copies the link. Send that link to up to 9 friends.
- **Opening a link that ends in `#code`**, or pasting one into the **JOIN** box on the menu, connects you to that shared game. Codes are 4 to 24 letters, digits or hyphens. A custom code such as `#friday-night` works too, but long random codes are safer because anyone who guesses the code can join.
- The first person in a room is its host. If the host leaves, the next player takes over.

## Deploy for free (GitHub Pages)
1. Put everything in this folder at the **root** of a public repo (`index.html`, `game.js`, `guard.js`, `config.js`, `vendor/`).
2. **Settings > Pages**: deploy from the `main` branch, root folder. Tick **Enforce HTTPS**.
3. Share `https://<you>.github.io/<repo>/`. That is the whole hosting setup: no backend to run.

## What costs nothing, and what the limits are
| Piece | Free option used | Limits |
|---|---|---|
| Website | GitHub Pages | Public repos on the free plan; generous but not unlimited bandwidth. |
| Finding other players (signaling) | Public PeerJS Cloud broker (`0.peerjs.com`) | Free, no uptime guarantee, and can refuse new connections when busy. Solo play does not use it. |
| NAT traversal (STUN) | Google STUN | Free. Works for most home networks. |
| Relay for strict networks (TURN) | **None by default** | Players behind school, office or some mobile networks may be unable to join shared games. Optional free fix below. |

### Optional free TURN relay
Cloudflare Realtime offers a TURN relay with a monthly free allowance (1,000 GB when this README was written; check the current pricing page). TURN credentials must be created through Cloudflare's API, so for a public game use a small Cloudflare Worker to hand out short-lived credentials rather than putting a permanent key in `config.js` (anything in `config.js` is public). Then put the returned `iceServers` into `config.js` and keep the CSP tag as it is.

### Optional: your own PeerJS broker
If the public broker is ever too busy, you can run the open-source PeerJS server yourself on any host you already have, then set `host/port/path/secure` in `config.js` and add its `https://` and `wss://` address to `connect-src` in `index.html`.

## Security summary
| Risk | Protection |
|---|---|
| Script injection through scoreboard or HUD | Numbers are coerced before display; names are letters only; no untrusted text reaches `innerHTML`. |
| Malicious or buggy game data | Every message from other players is whitelisted, type-checked, range-clamped and size-limited, in the relay and again in the game. |
| Fake damage, kills or EMPs | Damage capped at 55 per hit; hits rate-limited and only between opposing factions; kill credit needs a real opposing killer; EMP only from Volt; pickups only within 7 m. |
| Floods | 80 messages per second per player, repeat offenders disconnected, max 14 connections. |
| Compromised CDN | three.js and PeerJS are bundled in `vendor/`. |
| Injected scripts | Content-Security-Policy allows scripts only from your own site. |
| Clickjacking | `guard.js` breaks out of foreign frames. |
| Strangers joining | No shared default room. Only people who have your room code can join. |
| Abusive names | Letters only, profanity filter, unique per room, host can kick. |

Do these yourself: turn on two-factor authentication on GitHub, protect the `main` branch, and never commit secrets. If you expect children or players in regulated regions, get legal advice about privacy. This repo does not provide it.

## Limits
- Peer-to-peer means the host's browser is the game server. A determined cheater with developer tools can still bend rules that run on their own machine. The checks stop attacks on other players, not every cheat.
- `<meta>` CSP cannot send `frame-ancestors` or HSTS headers. Put the site behind Cloudflare or Netlify if you need real headers.

## Third-party files (bundled)
9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2  vendor/three.min.js (three.js r128)
ad5d8870d1e389914f9cba8d35be313c4327c69ee0a221e482e9bf7621136fe5  vendor/peerjs.min.js (PeerJS 1.5.4)

Verify or update with `sha256sum`. Licenses are in `vendor/`.
