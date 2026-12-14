# The Daily Clause

An interactive English grammar game for Cambridge C1 Advanced practice, with a mascot called Inky.

- 40 official questions in four parts: Parts of Speech, Verb Tenses, Active/Passive and Error Detection
- 168 questions in total, 25 topics with explanations, and a Present to the class mode
- Rush mode with 25 grammar microgames and a tutorial for each
- Use of English mock exam (Parts 1 to 4)
- Solo, teams on one screen and Rush work offline in any browser
- Online rooms (Classic, Teams, Race, Survival) work on any website, including GitHub Pages

## How online rooms work here

The teacher's screen is the host. Students open the same page on their phones, type the 4-letter code and connect directly to the host with WebRTC ([PeerJS](https://peerjs.com), bundled in `js/vendor`). The free PeerJS cloud broker only introduces the devices. It sees room codes, not answers or names.

- Everyone needs internet. Some school networks block video calls (WebRTC), which blocks rooms too.
- The host must keep its page open. If the host reloads, students rejoin by pressing Rejoin.
- To use your own broker, set `window.DC_PEER_OPTIONS = { host, port, path, secure }` before `js/room-peer.js` loads. The `peer` package on npm is the server.

## Run it

Open `index.html` in a browser, or serve the folder:

    python3 -m http.server 8000

## Publish on GitHub Pages

1. Settings, Pages, Source: Deploy from a branch
2. Branch: `main`, folder: `/ (root)`
