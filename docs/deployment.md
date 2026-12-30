# Running and deploying

Veenew is a static site. `npm run build` writes everything to `dist/`, and any
static host can serve it, as long as unknown paths fall back to `room.html`.

## Locally

Needs [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev        # http://localhost:8000, reloads as you edit
npm run build      # production build in dist/
npm run preview    # serve that build on http://localhost:8000
```

To test a call, open the same room, e.g. <http://localhost:8000/my-room>, in two
tabs. Browsers only allow the camera on `localhost` or over HTTPS, so a LAN
address like `192.168.x.x` won't work. An internet connection is needed even
locally, because peers find each other through public relays.

## DigitalOcean App Platform

[.do/app.yaml](../.do/app.yaml) describes the app as a single static site that
redeploys on every push to `main`. Create it with
[doctl](https://docs.digitalocean.com/reference/doctl/):

```bash
doctl apps create --spec .do/app.yaml
```

Or in the control panel, create an app from the GitHub repo as a **Static Site** with:

| Setting           | Value           |
| ----------------- | --------------- |
| Build command     | `npm run build` |
| Output directory  | `dist`          |
| Index document    | `index.html`    |
| Catchall document | `room.html`     |

The catchall is what makes room URLs work: `/my-room` matches no file, so it is
served the room page.

Add your domain under the app's **Settings → Domains**. HTTPS is automatic.

## How peers connect

- **Signalling:** [Trystero](https://github.com/dmotz/trystero) over public Nostr
  relays. `APP_ID` in `src/peer.js` keeps rooms apart from other apps on the
  same relays; change it if you host your own copy.
- **STUN:** Trystero's defaults (Google and Cloudflare).
- **TURN:** none. Two people behind strict firewalls or NATs may not be able to
  connect. To fix that, pass a hosted TURN provider as `turnConfig` to
  `joinRoom` in `src/peer.js`.
- **Room size:** `MAX_USERS` in `src/peer.js`.
