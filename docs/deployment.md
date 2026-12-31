# Running and deploying

Veenew is plain HTML, CSS and JavaScript. There is no build step and nothing to
install: the files in this repo are the site.

## Locally

Serve the files with [http-server](https://www.npmjs.com/package/http-server)
(`npm install -g http-server`), then open <http://localhost:8000>:

```bash
http-server -p 8000 -c-1 -P "http://localhost:8000/room.html?"
```

- `-P` serves `room.html` for paths that match no file, which is what makes room
  URLs work. Keep the `?` at the end, and if you change the port, change it in
  both places.
- `-c-1` turns off caching, so edits show up on refresh.

To test a call, open the same room, e.g. <http://localhost:8000/my-room>, in two
tabs. Browsers only allow the camera on `localhost` or over HTTPS, so a LAN
address like `192.168.x.x` won't work. An internet connection is needed even
locally, because peers find each other through public relays.

## Deploying

Serve the root of this repo from any static host over HTTPS, with no build
command, `index.html` as the index document, and `room.html` as the fallback for
paths that match no file. The fallback is what makes room URLs work: `/my-room`
matches no file, so it is served the room page.

## How peers connect

- **Signalling:** [Trystero](https://github.com/dmotz/trystero) over public Nostr
  relays. `APP_ID` in `assets/js/peer.js` is `veenew-` plus the hostname, which
  keeps rooms apart from other apps and other copies of this one. People can only
  meet if they use the same address, so redirect `www` to the main domain (or the
  other way round).
- **STUN:** Trystero's defaults (Google and Cloudflare), plus `STUN_SERVERS` in
  `assets/js/peer.js`.
- **TURN:** [Metered](https://www.metered.ca), used only when two people can't
  connect directly. `TURN_SERVERS` in `assets/js/peer.js` has the servers and
  credentials. Anyone can read them there, so if you host your own copy, use your
  own, and rotate them if the quota runs out unexpectedly.
- **Room size:** `MAX_USERS` in `assets/js/peer.js`.

## Libraries

The libraries are committed in `assets/vendor`, so the site needs no package
manager. To update one, replace its file:

- **`vue.js`:** `dist/vue.esm-browser.prod.js` from the `vue` package.
- **`unique-names-generator.js`:** `dist/index.modern.js` from its package.
- **`trystero.js`:** ships as many files, so bundle it into one:

  ```bash
  npm install --prefix /tmp/trystero trystero esbuild
  cd /tmp/trystero && echo 'export { joinRoom } from "trystero"' | npx esbuild --bundle --minify --format=esm --outfile=trystero.js
  ```
