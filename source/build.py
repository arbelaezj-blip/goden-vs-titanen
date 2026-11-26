import sys
src, lib, out = sys.argv[1:4]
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
open(out, 'w').write(s)
