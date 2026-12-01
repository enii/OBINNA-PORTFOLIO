// Fit Fight — online play, peer to peer.
// Players meet through the free PeerJS signalling server, then talk directly over WebRTC.
// The first player in a room claims the room's host id; everyone else connects to the host,
// which relays each player's state to the others. If the host leaves, the next player to
// reconnect becomes the host. Up to MAX players per room; a full room sends you to the next one.
const PREFIX = 'fitfight-oo-v1-room-';
const MAX = 12;
const TICK = 1 / 12;

export class Net {
  constructor(handlers) {
    this.h = handlers;                 // { state(msg), leave(id), hit(msg), ko(msg), status(text, n) }
    this.uid = Math.random().toString(36).slice(2, 10);
    this.room = 0;
    this.peer = null;
    this.isHost = false;
    this.clients = new Map();          // host: peerId -> { conn, id }
    this.conn = null;                  // client: connection to the host
    this.players = new Map();          // id -> last hello/state (everyone but me)
    this.me = null;
    this.acc = 0;
    this.closed = false;
    this.retry = 0;
  }

  get online() { return !!(this.isHost ? this.peer?.open : this.conn?.open); }
  get count() { return this.players.size + 1; }

  start(me) {
    this.me = me;
    if (!window.Peer) { this.status('offline'); return; }
    this.connect();
  }

  options() {
    // ?peer=host:port lets you test against your own PeerServer
    const q = new URLSearchParams(location.search).get('peer');
    const o = { debug: 0 };
    if (q) { const [host, port] = q.split(':'); Object.assign(o, { host, port: +port || 9000, path: '/', secure: location.protocol === 'https:' && host !== 'localhost' }); }
    return o;
  }

  status(kind) { this.h.status?.(kind, this.count, this.room); }

  connect() {
    if (this.closed) return;
    this.cleanup();
    this.status('connecting');
    const hostId = PREFIX + this.room;
    const peer = new window.Peer(hostId, this.options());
    this.peer = peer;
    peer.on('open', () => { this.isHost = true; this.retry = 0; this.status('online'); });
    peer.on('connection', (conn) => this.accept(conn));
    peer.on('error', (err) => {
      if (peer !== this.peer) return;
      if (err.type === 'unavailable-id') { peer.destroy(); this.join(hostId); return; }
      this.fail(err);
    });
    peer.on('disconnected', () => { if (peer === this.peer && this.isHost && !peer.destroyed) peer.reconnect(); });
  }

  join(hostId) {
    if (this.closed) return;
    const peer = new window.Peer(undefined, this.options());
    this.peer = peer; this.isHost = false;
    peer.on('open', () => {
      const conn = peer.connect(hostId, { reliable: true, serialization: 'json' });
      this.conn = conn;
      const timer = setTimeout(() => { if (!conn.open) this.fail(new Error('host did not answer')); }, 9000);
      conn.on('open', () => {
        clearTimeout(timer); this.retry = 0; this.lastRx = performance.now();
        conn.send({ t: 'hello', id: this.uid, name: this.me.name, fit: this.me.fit });
        this.status('online');
      });
      conn.on('data', (m) => { this.lastRx = performance.now(); this.onData(m, null); });
      conn.on('close', () => { if (conn === this.conn) this.lost(); });
      conn.on('error', () => { if (conn === this.conn) this.lost(); });
    });
    peer.on('error', (err) => { if (peer === this.peer) this.fail(err); });
  }

  accept(conn) {
    conn.on('open', () => {
      if (this.clients.size >= MAX - 1) { conn.send({ t: 'full' }); setTimeout(() => conn.close(), 300); return; }
      this.clients.set(conn.peer, { conn, id: null, lastRx: performance.now() });
      // tell the newcomer who's here
      const roster = [{ t: 'hello', id: this.uid, name: this.me.name, fit: this.me.fit }];
      for (const p of this.players.values()) roster.push({ t: 'hello', id: p.id, name: p.name, fit: p.fit });
      conn.send({ t: 'roster', list: roster });
    });
    conn.on('data', (m) => { const c = this.clients.get(conn.peer); if (c) c.lastRx = performance.now(); this.onData(m, conn); });
    const gone = () => {
      const c = this.clients.get(conn.peer);
      this.clients.delete(conn.peer);
      if (c?.id) { this.players.delete(c.id); this.h.leave?.(c.id); this.broadcast({ t: 'leave', id: c.id }); this.status('online'); }
    };
    conn.on('close', gone); conn.on('error', gone);
  }

  onData(m, from) {
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
    if (m.t === 'full') { this.room++; this.connect(); return; }
    if (m.t === 'roster') { for (const p of m.list || []) this.onData(p, null); return; }
    if (m.t === 'leave') { this.players.delete(m.id); this.h.leave?.(m.id); this.status('online'); return; }
    if (typeof m.id !== 'string' || m.id === this.uid) return;
    if (this.isHost && from) {
      const c = this.clients.get(from.peer);
      if (c && !c.id && m.t === 'hello') c.id = m.id;
      if (c && c.id && c.id !== m.id) return;          // no speaking for someone else
    }
    if (m.t === 'hello' || m.t === 's') {
      const fresh = !this.players.has(m.id);
      const prev = this.players.get(m.id) || {};
      this.players.set(m.id, { ...prev, ...m });
      if (fresh) this.status('online');
      this.h.state?.(this.players.get(m.id), fresh);
      if (this.isHost && from) this.broadcast(m, from.peer);
    } else if (m.t === 'hit' || m.t === 'ko') {
      if (m.to === this.uid) { (m.t === 'hit' ? this.h.hit : this.h.ko)?.(m); }
      else if (this.isHost && from) this.sendTo(m.to, m);
    }
  }

  broadcast(m, exceptPeer) {
    for (const [pid, c] of this.clients) if (pid !== exceptPeer && c.conn.open) c.conn.send(m);
  }
  sendTo(id, m) {
    for (const c of this.clients.values()) if (c.id === id && c.conn.open) { c.conn.send(m); return; }
  }
  send(m) {
    if (this.isHost) { if (m.to) { if (m.to !== this.uid) this.sendTo(m.to, m); } else this.broadcast(m); }
    else if (this.conn?.open) this.conn.send(m);
  }

  /** call every frame with my current state */
  tick(dt, state) {
    // heartbeat: everyone sends ~12 times a second, so a long silence means they've gone
    const now = performance.now();
    if (!this.isHost && this.conn?.open && now - this.lastRx > 6000) { const c = this.conn; this.conn = null; c.close(); this.lost(); return; }
    if (this.isHost) for (const c of this.clients.values()) if (now - c.lastRx > 10000) c.conn.close();
    this.acc += dt;
    if (this.acc < TICK || !this.online) return;
    this.acc = 0;
    this.send({ t: 's', id: this.uid, ...state });
  }
  hit(to, msg) { this.send({ t: 'hit', id: this.uid, to, ...msg }); }
  ko(to) { this.send({ t: 'ko', id: this.uid, to }); }
  setMe(me) { this.me = { ...this.me, ...me }; this.send({ t: 'hello', id: this.uid, name: this.me.name, fit: this.me.fit }); }

  lost() {
    // the host went away: drop everyone, then race to become the new host
    for (const id of this.players.keys()) this.h.leave?.(id);
    this.players.clear();
    this.status('connecting');
    setTimeout(() => this.connect(), 300 + Math.random() * 1500);
  }
  fail(err) {
    console.warn('[fitfight] online play:', err?.type || err?.message || err);
    this.cleanup();
    this.retry++;
    this.status(this.retry > 2 ? 'offline' : 'connecting');
    if (!this.closed) setTimeout(() => this.connect(), Math.min(30000, 1500 * 2 ** this.retry));
  }
  cleanup() {
    this.conn?.close(); this.conn = null;
    for (const c of this.clients.values()) c.conn.close();
    this.clients.clear();
    if (this.peer && !this.peer.destroyed) this.peer.destroy();
    this.peer = null; this.isHost = false;
  }
  close() { this.closed = true; this.cleanup(); }
}
