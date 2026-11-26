// Test-only stand-in for Trystero: tabs in one browser talk over BroadcastChannel.
import { makeNet } from './core.js';
const selfId = Math.random().toString(36).slice(2, 10);
function joinRoom(cfg, name) {
  const bc = new BroadcastChannel('fake-' + name), acts = {}, peers = new Set();
  const room = { onPeerJoin: null, onPeerLeave: null,
    makeAction(t) { const a = { onMessage: null, send: async (d, o = {}) => { const tg = o.target ? [].concat(o.target) : null; bc.postMessage({ k: 'm', f: selfId, t: tg, a: t, d: JSON.parse(JSON.stringify(d)) }); } }; acts[t] = a; return a; },
    leave() { bc.postMessage({ k: 'bye', f: selfId }); bc.close(); } };
  bc.onmessage = ({ data: m }) => {
    if (m.k === 'hi' || m.k === 'hi2') { if (!peers.has(m.f)) { peers.add(m.f); room.onPeerJoin && room.onPeerJoin(m.f); } if (m.k === 'hi') bc.postMessage({ k: 'hi2', f: selfId }); }
    else if (m.k === 'bye') { peers.delete(m.f); room.onPeerLeave && room.onPeerLeave(m.f); }
    else if (m.k === 'm' && (!m.t || m.t.includes(selfId)) && peers.has(m.f)) { const a = acts[m.a]; a && a.onMessage && a.onMessage(m.d, { peerId: m.f }); }
  };
  setTimeout(() => bc.postMessage({ k: 'hi', f: selfId }), 300);
  addEventListener('pagehide', () => bc.postMessage({ k: 'bye', f: selfId }));
  return room;
}
window.GVTNet = makeNet(joinRoom, selfId, 'test');
