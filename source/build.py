import sys
src, lib, out = sys.argv[1:4]
GATE = """<div id="gate" role="dialog" aria-modal="true" aria-labelledby="gateTitle">
  <form id="gateForm" class="gbox" autocomplete="off">
    <h1 id="gateTitle"><span>Goden</span> vs <em>Titanen</em></h1>
    <label for="gatePw">Wachtwoord</label>
    <input id="gatePw" type="password" autocapitalize="off" spellcheck="false" required>
    <button type="submit">Spelen</button>
    <p id="gateMsg" aria-live="polite"></p>
  </form>
</div>
<style>
body.locked>*:not(#gate){visibility:hidden}
#gate{position:fixed;inset:0;z-index:100;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:16px}
body:not(.locked) #gate{display:none}
.gbox{background:var(--panel);border:2px solid var(--gold);border-radius:16px;padding:22px 18px;width:100%;max-width:360px;display:flex;flex-direction:column;gap:10px;text-align:center}
.gbox h1{font-family:var(--display);font-size:28px;margin:0 0 8px;color:var(--gold)}
.gbox h1 em{font-style:normal;color:var(--violet)}
.gbox label{font-weight:800;color:var(--muted);text-align:left}
.gbox input{font:800 20px var(--body);background:var(--bg);color:var(--ink);border:2px solid #4a4390;border-radius:10px;padding:10px 12px;min-width:0}
.gbox input:focus-visible,.gbox button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.gbox button{font:900 18px var(--body);background:var(--gold);color:#2a1f00;border:none;border-radius:12px;padding:12px;cursor:pointer}
#gateMsg{margin:0;min-height:1.2em;color:#ffd98a;font-weight:700}
</style>
<script>
/* Simple password screen. GitHub Pages has no server, so this keeps casual visitors out; it is not real security. */
(() => {
  const HASH = '@@HASH@@';
  const KEY = 'gvt-ok';
  const ok = () => { document.body.classList.remove('locked'); };
  let saved = ''; try { saved = localStorage.getItem(KEY) || ''; } catch (_) {}
  if (saved === HASH) return;
  document.body.classList.add('locked');
  const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, '0')).join('');
  const pw = document.getElementById('gatePw');
  setTimeout(() => pw.focus(), 50);
  document.getElementById('gateForm').addEventListener('submit', async e => {
    e.preventDefault();
    const h = await sha(pw.value.trim().toLowerCase());
    if (h === HASH) { try { localStorage.setItem(KEY, HASH); } catch (_) {} ok(); }
    else { document.getElementById('gateMsg').textContent = 'Dat is niet goed. Probeer het nog een keer.'; pw.select(); }
  });
})();
</script>
""".replace('@@HASH@@', open(__import__('os').path.join(__import__('os').path.dirname(__file__) or '.', 'gate-hash.txt')).read().strip())

s = open(src).read(); js = open(lib).read()
assert s.startswith('<title>')
marker = '\n<script>\n(() => {'
assert s.count(marker) == 1
net = '\n<script>\n/* Multiplayer: Trystero (MIT license, github.com/dmotz/trystero), peer-to-peer via public Nostr relays */\n' + js.replace('</script', '<\\/script') + '\n</script>'
s = s.replace(marker, net + marker)
head = '''<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#15122b">
<meta name="description" content="Goden vs Titanen: kies een god, titaan of monster en versla de vijanden. Alleen of samen met een vriend.">
'''
# split title/head content (everything before </style>) from body
i = s.index('</style>') + len('</style>')
s = head + s[:i] + '\n</head>\n<body>\n' + s[i:] + '\n</body>\n</html>\n'
s = s.replace('<body>\n', '<body>\n' + GATE, 1)
open(out, 'w').write(s)
