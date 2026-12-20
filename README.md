# mallee-site

The website for [mallee](https://github.com/built-by-koalas/mallee), served at [mllee.dev](https://mllee.dev).

- `public/` is the whole site, plain HTML, CSS and JavaScript, served as it is. No build step on the host.
- `public/docs/` and `public/assets/screens/` are built from mallee's own `docs/`. Don't edit them here: edit the Markdown in mallee, then rebuild.

```sh
python3 build.py ../mallee        # needs: pip install markdown
python3 -m http.server -d public  # look at it on http://localhost:8000
```

The screenshots are taken in mallee with `python3 design/screens.py target/debug/mallee`.
