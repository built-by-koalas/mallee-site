# mallee-site

The website for [mallee](https://github.com/built-by-koalas/mallee), served at [mllee.dev](https://mllee.dev).

- `public/` is the whole site, plain HTML, CSS and JavaScript, served as it is. No build step on the host.
- `public/docs/`, `public/changelog/v*/`, and the released part of the timeline come from the newest release tag of mallee. Don't edit them here: they are written again by the build.
- The plans at the top of `public/changelog/index.html` and the home page's words are written by hand.
- Cloudflare Pages reports a deployment for each commit on `main`, so expect a push to go live.

After a release of mallee, one step takes the screenshots again with the released program (in a made-up home, with a made-up project) and builds the site from the tag:

```sh
python3 release.py v0.4.2         # macOS; needs tmux, and: pip install markdown pillow fonttools
python3 -m http.server -d public  # look at it on http://localhost:8000
```

`python3 build.py ../mallee [tag]` builds without new screenshots. It stops if a docs page is missing from the menu or a link inside the site leads nowhere. A plan on the timeline with `data-release` leaves it when that release is out.

After a change to the home page, `python3 check_phone.py` plays it as an iPhone lays it out, with Safari's bars, and plays the game with quick double taps: nothing may move. Safari's own zoom at two quick taps shows only on an iPhone or in Apple's simulator.

The tree is a game too (`game.js`, fetched once the page stands). `node check_game.mjs` plays its rules without a browser.

The logo is mallee's koala. `node logo/make.mjs` writes its files again from `logo/`.
