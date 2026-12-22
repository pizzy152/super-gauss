# Automaton: Gauss Protocol

A browser FPS with PVE co-op and PVP modes. Static files only: no server, database, accounts or secrets.

## Deploy (GitHub Pages)
1. Put everything in this folder at the **root** of your repo (`index.html`, `game.js`, `guard.js`, `config.js`, `vendor/`).
2. Repo **Settings > Pages**: deploy from the `main` branch, root folder.
3. Tick **Enforce HTTPS** on the same page.
4. Share your `https://<you>.github.io/<repo>/` address. Opening the bare address creates a **new private room** with a random code in the URL (`#k7f3x9qa2m`). The **SHARE LINK** button copies that full link. Only people with the link can join.

## What is already protected
| Risk | Protection in this build |
|---|---|
| Script injection through the scoreboard or HUD | All numbers are coerced before display; names are letters-only; no untrusted text reaches `innerHTML`. |
| Malicious or buggy game data | Every message from other players is whitelisted, type-checked, range-clamped and size-limited, in the relay and again in the game. |
| Fake damage, kills or EMPs | Damage capped at 55 per hit, hits rate-limited, hits only count between opposing factions, kill credit needs a real opposing killer, EMP only from the Volt faction, pickups only within 7 m. |
| Message floods | 80 messages per second per player; repeat offenders are disconnected. Max 14 connections. Oversized or malformed messages are dropped. |
| Prototype pollution | Only known keys are ever copied; `__proto__` and friends are ignored. |
| Compromised CDN | three.js and PeerJS are **bundled in `vendor/`**; nothing is loaded from third-party script hosts. |
| Injected or remote scripts | A Content-Security-Policy (in `index.html`) allows scripts only from your own site. Game code lives in `game.js`, so no inline scripts are needed. |
| Clickjacking | `guard.js` breaks out of foreign frames. |
| Public default room | No shared room. Each new visit gets a random 10-character private code. |
| Abusive names | Letters only, 2 to 12 long, profanity filter, unique per room. |
| Troublemakers | The host can **KICK** a player from the pause menu (Esc). Kicked players cannot rejoin with the same session. |
| Privacy | Menu notice that peer-to-peer play exposes IP addresses to other players and the connection service. |

## Do these yourself (GitHub account)
- Turn on **two-factor authentication** for your GitHub account.
- **Settings > Branches**: protect `main` (require a pull request, block force-pushes).
- Never commit passwords or API keys. If you use a TURN relay, remember that credentials in `config.js` are public. Use short-lived credentials or a relay service that issues them.
- Add a short privacy note and contact address to your repo README if the game goes public. If you expect children or players in regulated regions, get legal advice. This repo does not provide it.

## Optional: more reliable and more private connections
By default the game uses the free public PeerJS broker (`0.peerjs.com`) and Google STUN. It has no uptime guarantee and some strict networks block peer-to-peer.
- Run your own [PeerJS server](https://github.com/peers/peerjs-server) and/or a TURN relay such as coturn.
- Put their addresses in `config.js` (example inside the file).
- Add your server's `https://` and `wss://` address to `connect-src` in the CSP tag in `index.html`, otherwise the browser will block it.

## Limits you should know about
- This is peer-to-peer. The host's browser is the game server. A determined cheater with browser developer tools can still bend rules that run on their own machine (for example their own aim). The checks above stop the abuses that hurt other players; they cannot make it tamper-proof. For competitive play, move hit decisions to a small authoritative server.
- The 10-player cap and kick list are enforced by the host's page.
- `<meta>` CSP cannot send `frame-ancestors` or HSTS headers. For those, put the site behind Cloudflare or Netlify and add the headers there.

## Third-party files (bundled)
9274bbcec8d96168626c732b5d31c775aa8cfb7eaa0599bec0c175908a2c1ce2  vendor/three.min.js (three.js r128)
ad5d8870d1e389914f9cba8d35be313c4327c69ee0a221e482e9bf7621136fe5  vendor/peerjs.min.js (PeerJS 1.5.4)

Verify or update them with `sha256sum`. Licenses are in `vendor/`.
