// Wraps a Trystero-style room into the small "room" shape the game uses
// (peers(), presence(), onPeers(), join(), leave()). Game rooms ride on the
// lobby's existing peer connections, so starting a match needs no new handshake.
export function makeNet(joinRoom, selfId, appId) {
  const quiet = p => { if (p && p.catch) p.catch(() => {}); };
  function lobby(code) {
    const r = joinRoom({ appId }, 'lobby-' + code);
    const others = new Map(), subs = new Map(), cbs = [];
    let mine = null, gone = false;
    const pr = r.makeAction('pr'), sub = r.makeAction('sub');
    const fire = () => { for (const f of cbs) { try { f(); } catch (_) {} } };
    r.onPeerJoin = id => {
      if (!others.has(id)) others.set(id, {});
      if (mine !== null) quiet(pr.send(mine, { target: id }));
      for (const s of subs.values()) s.hello(id);
      fire();
    };
    r.onPeerLeave = id => { others.delete(id); for (const s of subs.values()) s.members.delete(id); fire(); };
    pr.onMessage = (d, m) => { const id = m && m.peerId; if (!id || gone) return; others.set(id, d && typeof d === 'object' ? d : {}); fire(); };
    sub.onMessage = (d, m) => {
      const id = m && m.peerId; if (!id || !d || typeof d !== 'object') return;
      const s = subs.get(d.r); if (!s) return;
      if (d.bye) s.members.delete(id); else s.members.set(id, d.d && typeof d.d === 'object' ? d.d : {});
    };
    function makeSub(name) {
      const members = new Map(); let me = null;
      const s = {
        members,
        hello(id) { if (me !== null) quiet(sub.send({ r: name, d: me }, { target: id })); },
        peers() {
          const out = [{ peer: selfId, sameTab: true, isMe: true, kind: 'viewer', presence: me || {} }];
          for (const [id, p] of members) out.push({ peer: id, sameTab: false, isMe: false, kind: 'viewer', presence: p });
          return out;
        },
        presence(obj) {
          me = obj;
          const t = [...members.keys()];
          if (t.length) quiet(sub.send({ r: name, d: obj }, { target: t }));
          else if (others.size) quiet(sub.send({ r: name, d: obj }));
          return Promise.resolve();
        },
        onPeers() {},
        join: n => api.join(n),
        leave() {
          if (subs.get(name) === s) subs.delete(name);
          if (!gone && others.size) quiet(sub.send({ r: name, bye: 1 }));
          return Promise.resolve();
        },
      };
      return s;
    }
    const api = {
      peers() {
        const out = [{ peer: selfId, sameTab: true, isMe: true, kind: 'viewer', presence: mine || {} }];
        for (const [id, p] of others) out.push({ peer: id, sameTab: false, isMe: false, kind: 'viewer', presence: p });
        return out;
      },
      presence(obj) { mine = obj; if (others.size) quiet(pr.send(obj)); return Promise.resolve(); },
      onPeers(cb) { cbs.push(cb); },
      join(n) { n = String(n); const old = subs.get(n); if (old) old.leave(); const s = makeSub(n); subs.set(n, s); return Promise.resolve(s); },
      leave() { gone = true; cbs.length = 0; others.clear(); subs.clear(); try { quiet(r.leave()); } catch (_) {} return Promise.resolve(); },
    };
    return api;
  }
  return { lobby };
}
