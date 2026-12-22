# mallee-site

The website for [mallee](https://github.com/built-by-koalas/mallee), served at [mllee.dev](https://mllee.dev).

- `public/` is the whole site, plain HTML, CSS and JavaScript, served as it is. No build step on the host.
- `public/docs/`, `public/changelog/v*/`, the released part of the timeline and the version on the home page come from the newest release tag of mallee. Don't edit them here: they are written again by the build.
- The plans at the top of `public/changelog/index.html` and the home page's words are written by hand.
- Cloudflare Pages reports a deployment for each commit on `main`, so expect a push to go live.

After a release of mallee:

```sh
git -C ../mallee fetch --tags
python3 build.py ../mallee        # needs: pip install markdown; add a tag to build an older release
python3 -m http.server -d public  # look at it on http://localhost:8000
```

The build stops if a docs page is missing from the menu or a link inside the site leads nowhere.

The screenshots in `public/assets/screens/` are taken with the released `mallee`, by that release's own script, in a made-up home with a made-up project:

```sh
MALLEE_SCREENS_LOGOS=1 MALLEE_SCREENS_OUT=$PWD/public/assets/screens python3 ../mallee/design/screens.py path/to/mallee home koala review …
```

The logo is mallee's koala. `node logo/make.mjs` writes its files again from `logo/`.
