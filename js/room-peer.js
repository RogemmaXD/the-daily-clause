/* ---------- Room fallback for sites outside claude.ai (GitHub Pages, a school server, a local file) ----------
   Same interface as the claude.ai room: join(name) gives { presence, onPeers, leave }.
   Players connect straight to the host by WebRTC (PeerJS). The free PeerJS cloud broker only introduces them.
   The host is the hub: it keeps everyone's presence and sends the full list back to all players.
   Set window.DC_PEER_OPTIONS before this loads to use another broker. */
const PeerRoom = (() => {
  const PREFIX = 'dclause-';
  const MAX_PLAYERS = 60, MAX_BYTES = 6000, FLUSH_MS = 120, STALE_MS = (window.DC_PEER_STALE || 45000);
  const options = () => Object.assign({ debug: 0 }, window.DC_PEER_OPTIONS || {});
  const sane = p => { try { return p && typeof p === 'object' && JSON.stringify(p).length <= MAX_BYTES ? p : null; } catch { return null; } };

  function join(name, opts = {}) {
    const hubId = PREFIX + String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
    const asHub = !!opts.hub;
    const subs = new Set();
    let mine = null, alive = true, myId = null, peer = null;
    const table = new Map();          // hub: peer id -> { presence, updatedAt }
    let list = [];                    // what onPeers shows: everyone, with our own entry marked sameTab
    let flushT = null, conn = null, retryT = null, sweepT = null;
    const conns = new Map();          // hub: peer id -> data connection

    const emit = () => { const view = list.map(x => ({ ...x, sameTab: x.peer === myId })); subs.forEach(f => { try { f({ peers: view }); } catch (e) { console.error(e); } }); };
    const rebuild = () => { list = [...table].map(([peerId, v]) => ({ peer: peerId, presence: v.presence, updatedAt: v.updatedAt })); };

    /* ---- hub side ---- */
    function broadcastSoon() {
      if (flushT) return;
      flushT = setTimeout(() => {
        flushT = null; rebuild(); emit();
        const msg = { t: 'peers', list };
        conns.forEach(c => { try { c.open && c.send(msg); } catch {} });
      }, FLUSH_MS);
    }
    function startHub(resolve, reject) {
      peer = new Peer(hubId, options());
      peer.on('open', id => {
        myId = id; table.set(id, { presence: mine, updatedAt: Date.now() }); resolve(api);
        /* A closed tab can take a while to show up as a closed connection: drop players that went silent */
        sweepT = setInterval(() => {
          let changed = false;
          table.forEach((v, k) => { if (k !== myId && Date.now() - v.updatedAt > STALE_MS) { table.delete(k); const c = conns.get(k); conns.delete(k); try { c && c.close(); } catch {} changed = true; } });
          if (changed) broadcastSoon();
        }, 5000);
      });
      peer.on('error', e => { if (!myId) reject(Object.assign(new Error(e.type), { code: e.type === 'unavailable-id' ? 'room_taken' : 'network' })); });
      peer.on('disconnected', () => { if (alive) try { peer.reconnect(); } catch {} });
      peer.on('connection', c => {
        if (conns.size >= MAX_PLAYERS) { c.on('open', () => c.close()); return; }
        c.on('open', () => { conns.set(c.peer, c); c.send({ t: 'peers', list }); });
        c.on('data', m => {
          if (!m || m.t !== 'p') return;
          const p = sane(m.p); if (!p) return;
          table.set(c.peer, { presence: p, updatedAt: Date.now() });
          broadcastSoon();
        });
        const gone = () => { if (conns.get(c.peer) === c) conns.delete(c.peer); if (table.delete(c.peer)) broadcastSoon(); };
        c.on('close', gone); c.on('error', gone);
      });
    }

    /* ---- player side ---- */
    function connect() {
      if (!alive || !peer || peer.destroyed) return;
      if (peer.disconnected) { try { peer.reconnect(); } catch {} }
      const c = peer.connect(hubId, { serialization: 'json', reliable: true });
      conn = c;
      c.on('open', () => { if (mine) c.send({ t: 'p', p: mine }); });
      c.on('data', m => {
        if (!m || m.t !== 'peers' || !Array.isArray(m.list)) return;
        list = m.list.filter(x => x && typeof x.peer === 'string').map(x => ({ peer: x.peer, presence: x.presence || null, updatedAt: num0(x.updatedAt) }));
        emit();
      });
      const lost = () => { if (conn === c) { conn = null; list = []; emit(); schedule(); } };
      c.on('close', lost); c.on('error', lost);
    }
    const num0 = v => (typeof v === 'number' && isFinite(v) ? v : Date.now());
    function schedule() { clearTimeout(retryT); if (alive) retryT = setTimeout(connect, 2500); }
    function startPlayer(resolve, reject) {
      peer = new Peer(undefined, options());
      peer.on('open', id => { myId = id; resolve(api); connect(); });
      peer.on('error', e => {
        if (!myId) return reject(Object.assign(new Error(e.type), { code: 'network' }));
        if (e.type === 'peer-unavailable') { conn = null; schedule(); }
      });
      peer.on('disconnected', () => { if (alive) try { peer.reconnect(); } catch {} });
    }

    const api = {
      presence(p) {
        mine = sane(p);
        if (asHub) { if (myId) { table.set(myId, { presence: mine, updatedAt: Date.now() }); broadcastSoon(); } }
        else if (conn && conn.open) { try { conn.send({ t: 'p', p: mine }); } catch {} }
        return Promise.resolve();
      },
      onPeers(f) { subs.add(f); setTimeout(() => { if (alive && subs.has(f)) { try { f({ peers: list.map(x => ({ ...x, sameTab: x.peer === myId })) }); } catch (e) { console.error(e); } } }, 0); return () => subs.delete(f); },
      leave() {
        alive = false; clearTimeout(flushT); clearTimeout(retryT); clearInterval(sweepT); subs.clear();
        try { conns.forEach(c => c.close()); conn && conn.close(); peer && peer.destroy(); } catch {}
        return Promise.resolve();
      }
    };
    return new Promise((resolve, reject) => {
      if (typeof Peer === 'undefined') return reject(Object.assign(new Error('no_peerjs'), { code: 'no_peerjs' }));
      const timeout = setTimeout(() => { if (!myId) { alive = false; try { peer && peer.destroy(); } catch {} reject(Object.assign(new Error('timeout'), { code: 'timeout' })); } }, 20000);
      const done = f => v => { clearTimeout(timeout); f(v); };
      (asHub ? startHub : startPlayer)(done(resolve), done(reject));
    });
  }
  return { use: () => Promise.resolve({ join }), join };
})();
