# Veenew

## A free, p2p, group video call app for the web. No signups. No downloads. Works in all major browsers.

Veenew is built on WebRTC, enabling video, audio, and text communication. Calls use a mesh topology, where each participant connects directly to every other participant. There is no central server handling the media streams, which keeps things private and low-latency. Rooms are limited to 6 people, since every extra participant adds another upload and download stream for everyone else. Chat travels over the same direct connections.

It is a static site with no backend. [Trystero](https://github.com/dmotz/trystero) introduces browsers to each other over public Nostr relays, with the connection details encrypted. When a network blocks direct connections, the encrypted call is relayed through a [Metered](https://www.metered.ca) TURN server.

### Key Features

- **No Sign-up Required:** Join or create video calls instantly without accounts or passwords.
- **Peer-to-Peer WebRTC:** Low-latency direct streaming between participants.
- **Unique Room URLs:** Easily shareable links like `domain/room-id`.
- **Embed Anywhere:** Embed calls on any website or app using an `<iframe>`.
- **Free and Browser-Based:** 100% free, runs in modern browsers with no downloads.

---

### Running it

There is no build step. Serve the files with [http-server](https://www.npmjs.com/package/http-server):

```bash
npm install -g http-server
http-server -p 8000 -c-1 -P "http://localhost:8000/room.html?"
```

Then open <http://localhost:8000>. See [docs/deployment.md](docs/deployment.md) for how to deploy it.

---

### Contributions

Please refer [CONTRIBUTIONS.md](CONTRIBUTIONS.md) for more info.

### LICENSE

[MIT License](LICENSE)
