# Goden vs Titanen

A browser game by Jose: pick a god, titan or monster and beat the enemies, alone or together with a friend.

**Play:** https://arbelaezj-blip.github.io/goden-vs-titanen/

Playing together ("Samen spelen") needs no account. Players with the same play code ("speelcode") find each other, and the devices connect directly (peer to peer, via [Trystero](https://github.com/dmotz/trystero)).

## How it is built

- `index.html` is the whole game, ready to play. GitHub Pages serves it.
- `source/game.html` is the game source. `source/net.js` + `source/core.js` are the multiplayer part.
- To rebuild `index.html`:

```sh
cd source
npm install
npx esbuild net.js --bundle --minify --format=iife --target=es2020 --legal-comments=none --outfile=net.min.js
python3 build.py game.html net.min.js ../index.html
```

`fake.js` is a stand-in for local testing with two tabs (no internet needed).
