"""Builds the site from a release of mallee: public/docs/ from its docs/*.md (one page per file, with the sidebar,
"on this page", previous and next, and a search index), the release notes and the released part of the timeline
from docs/releases/, and the version and date from its Git tag. Then it checks every link inside the site.

  python3 build.py [mallee checkout, default ../mallee] [tag, default the newest v*]     (needs: pip install markdown)
"""
import datetime, html, json, pathlib, re, shutil, subprocess, sys, tempfile
import markdown

NAV = [
    ("Getting started", [("index", "Overview"), ("install", "Install"), ("getting-started", "Your first change")]),
    ("Concepts", [("concepts", "How mallee works")]),
    ("Use cases", [("fix-a-bug", "Fix a bug"), ("parallel-work", "Several things at once"), ("compare-agents", "Compare two agents"),
                   ("stacked-changes", "Stacked changes"), ("review-a-pull-request", "Review a pull request"),
                   ("dev-servers", "Keep a dev server running"), ("pick-up-later", "Pick up where you left off"),
                   ("work-on-a-server", "Work on a server")]),
    ("Guides", [("conversations", "Conversations"), ("worktrees", "Worktrees and stacks"), ("review", "Review"),
                ("jobs", "Jobs and popups"), ("browser", "In the browser"), ("apps", "Apps and workflows"), ("remote", "Other machines"), ("customize", "Customize")]),
    ("Reference", [("keys", "Keys"), ("commands", "Commands"), ("client-api", "Client API"),
                   ("efficiency", "Subscription usage"), ("protocol", "Agent connections"), ("files", "Files")]),
    ("Help", [("troubleshooting", "Troubleshooting")]),
]
PAGES = [(slug, title) for _, items in NAV for slug, title in items]
MALLEE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "../mallee")
PUBLIC = pathlib.Path("public")
OUT, LOG = PUBLIC / "docs", PUBLIC / "changelog"
GITHUB = "https://github.com/built-by-koalas/mallee"
SITE = "https://mllee.dev"
LINE = "Run many coding agents, and see which one needs you."

# the timeline's shorter words for releases whose first line is long
SHORT = {
    "v0.7.0": "Build workflows and run them in the terminal or browser",
    "v0.6.5": "Switch models together and resume a lead with its helpers",
    "v0.6.4": "A second click can’t approve the next question",
    "v0.6.3": "The terminal opens in Canvas unless you picked Chat",
    "v0.6.2": "Press Ctrl-K to find a project file in the browser",
    "v0.6.1": "See how much of your plan is left as you pick a model",
    "v0.6.0": "Read a whole thread as one document in Canvas",
    "v0.5.4": "Start a thread with a picture",
    "v0.5.3": "Paste a picture into Claude from the browser",
    "v0.5.2": "Your agents come back after a restart",
    "v0.5.1": "Answer the Inbox from your browser",
    "v0.5.0": "Mallee web replaces the desktop app",
    "v0.4.9": "Check your limits and token usage",
    "v0.4.8": "Choose the agent, model and effort in one place",
    "v0.4.7": "Your current agent stays open until its replacement starts",
    "v0.4.6": "Stop cancels messages waiting to send",
    "v0.4.5": "Mallee comes to the browser",
    "v0.4.4": "Holding Enter won’t approve a request",
    "v0.4.3": "Press Tab to jump to an agent’s question",
    "v0.4.2": "The terminal groups threads by worktree",
    "v0.4.1": "A late answer can’t go to a new question",
    "v0.4.0": "The desktop app comes to the Mac",
    "v0.3.1": "Closing Mallee leaves your agents running",
    "v0.3.0": "A desktop app for Linux",
    "v0.2.0": "Agents on different machines share a sidebar",
    "v0.1.0": "The first Mallee terminal release",
}

# the day a release came out, where that is not the day of its last commit
DAY = {"v0.4.5": "2026-12-23"}

def git(*args): return subprocess.run(["git", "-C", str(MALLEE), *args], check=True, capture_output=True).stdout

def number(tag): return tuple(int(n) for n in tag[1:].split("."))

TAGS = sorted((t for t in git("tag", "-l", "v*").decode().split() if re.fullmatch(r"v\d+\.\d+\.\d+", t)), key=number)
TAG = sys.argv[2] if len(sys.argv) > 2 else TAGS[-1]
EDIT = f"{GITHUB}/blob/main/docs/"

def url(slug): return "/docs/" if slug == "index" else f"/docs/{slug}/"

def links(body):
    # links between pages (concepts.md#x, or whole ones from the release notes), and the screenshots, as the site serves them
    body = body.replace(f'href="{GITHUB}/blob/main/docs/', 'href="')
    body = body.replace('href="../', f'href="{GITHUB}/blob/{TAG}/')   # mallee's own files beside its docs
    # Cloudflare hides what looks like an email address, also in a command to copy (relay@relay.example.net)
    body = re.sub(r"<pre>(?:(?!</pre>).)*\w@\w(?:(?!</pre>).)*</pre>", r"<!--email_off-->\g<0><!--/email_off-->", body, flags=re.S)
    body = re.sub(r'href="([a-z-]+)\.md(#[^"]*)?"', lambda m: f'href="{url(m[1])}{m[2] or ""}"', body)
    body = re.sub(r'href="releases/(v[\d.]+)\.md"', r'href="/changelog/\1/"', body)
    return body.replace('src="screens/', 'src="/assets/screens/')

def head(title, description=LINE):
    """The icons and what a shared link shows, the same on every page."""
    t, d = html.escape(title), html.escape(description)
    return f"""<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:image" content="{SITE}/assets/social-card.png">
<meta property="og:image:alt" content="A pixel koala beside the word mallee">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/assets/app.css">"""

def top(here):
    at = lambda name: ' class="acc" aria-current="page"' if name == here else ""
    return f"""<header class="top"><nav class="row menu" aria-label="Site"><a class="brand" href="/"><img src="/assets/koala-small.svg" alt="" class="av-k"> mallee</a><span class="gap"></span><a{at("docs")} href="/docs/">Docs</a><a{at("log")} href="/changelog/">Timeline</a><a href="{GITHUB}">GitHub</a></nav></header>"""

def page(i, slug, title, body, toc):
    side = "".join(
        f'<p class="nav-group">{group}</p><ul>' + "".join(
            f'<li><a href="{url(s)}"{" aria-current=page" if s == slug else ""}>{t}</a></li>' for s, t in items) + "</ul>"
        for group, items in NAV)
    heads = "".join(f'<li><a href="#{t["id"]}">{t["name"]}</a></li>' for t in toc)
    prev = PAGES[i - 1] if i > 0 else None
    nxt = PAGES[i + 1] if i + 1 < len(PAGES) else None
    pager = (f'<a class="prev" href="{url(prev[0])}"><small>Previous</small>{prev[1]}</a>' if prev else "<span></span>") + \
            (f'<a class="next" href="{url(nxt[0])}"><small>Next</small>{nxt[1]}</a>' if nxt else "")
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} — mallee docs</title>
{head(title + " — mallee docs")}
</head>
<body class="page docs">
{top("docs")}
<div class="docs-grid">
<aside class="docs-nav" aria-label="Docs">
<input class="docs-search" type="search" placeholder="Search docs  /" aria-label="Search docs">
<ol class="docs-results" hidden></ol>
<nav>{side}</nav>
</aside>
<main class="docs-body">
{body}
<nav class="pager" aria-label="Pages">{pager}</nav>
<p class="fine"><a href="{EDIT}{slug}.md">Edit this page on GitHub</a></p>
</main>
<aside class="docs-toc" aria-label="On this page">{f'<p class="nav-group">On this page</p><ul>{heads}</ul>' if heads else ""}</aside>
</div>
<script src="/assets/docs.js" defer></script>
</body>
</html>
"""

def releases(docs):
    """Every release up to the tag, newest first: its page from its notes, and its place on the timeline."""
    out = []
    for tag in [t for t in reversed(TAGS) if number(t) <= number(TAG)]:
        # notes/ keeps the text of a release whose notes on GitHub were changed after its tag
        own = pathlib.Path("notes") / f"{tag}.md"
        text = re.sub(r"<!--.*?-->", "", (own if own.exists() else docs / "releases" / f"{tag}.md").read_text(), flags=re.S)
        title, intro, rest = re.match(r"# (.+?)\n+(.+?)\n\n(.*)", text, re.S).groups()
        # notes start a list right under its line, which GitHub allows and this Markdown doesn't
        rest = re.sub(r"(?m)^(?![-\s])(.+)\n(?=- )", r"\1\n\n", rest)
        to_html = lambda t: links(markdown.markdown(t, extensions=["tables", "fenced_code"], tab_length=2))
        first, _, more = intro.partition(". ")
        first = first.rstrip(".")
        if intro.startswith("**") or tag in ("v0.6.5", "v0.7.0"): first, more = SHORT[tag], intro
        day = datetime.date.fromisoformat(DAY.get(tag) or git("log", "-1", "--format=%cs", tag).decode().strip())
        when = f"{day:%b} {day.day}, {day.year}"
        dest = LOG / tag / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        body = re.sub(r"<(/?)h2>", r"<\1h3>", re.sub(r"<(/?)h3>", r"<\1h4>", to_html(rest)))
        dest.write_text(f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title.lower())} — timeline</title>
{head(title.lower(), first + ".")}
</head>
<body class="page">
{top("log")}
<main class="doc">
<div class="loghead"><a class="back" href="/changelog/">← All releases</a></div>
<article class="log">
  <div class="when">{when}<b>{tag}</b></div>
  <h1>{html.escape(first)}</h1>
  {to_html(more) if more else ""}
{body}
  <p class="tl-more"><a href="{GITHUB}/releases/tag/{tag}">Download {tag}</a></p>
</article>
</main>
<footer class="doc-foot">mallee is MIT licensed, built by koalas.</footer>
</body>
</html>
""")
        name = SHORT.get(tag) or to_html(first)[3:-4]
        out.append(f'''<li class="rel{" big" if tag.endswith(".0") else ""}"><p class="v"><b>{tag[1:]}</b> <span>{when}</span></p><div><h2><a href="/changelog/{tag}/">{name}</a></h2></div></li>''')
    return "\n".join(out)

def fill(path, **parts):
    """The parts of a page written by hand that come from the release, each between its own two comments."""
    text = path.read_text()
    for name, new in parts.items():
        text, n = re.subn(rf"(<!--{name}-->).*?(<!--/{name}-->)", lambda m: m[1] + new + m[2], text, flags=re.S)
        assert n, f"{path} has no <!--{name}-->"
    path.write_text(text)

def check():
    """Every link, picture and #place inside the site leads somewhere, and no docs page is missing from the menu."""
    bad, ids, pages = [], {}, sorted(PUBLIC.rglob("*.html"))
    for f in pages: ids[f] = set(re.findall(r'\bid="([^"]+)"', f.read_text()))
    for f in pages:
        for link in re.findall(r'(?:href|src)="([^"]+)"', f.read_text()):
            if re.match(r"https?:|mailto:", link): continue
            path, _, place = html.unescape(link).partition("#")
            path = path.partition("?")[0]
            to = f if not path else PUBLIC / path.lstrip("/") if path.startswith("/") else f.parent / path
            if to.is_dir(): to = to / "index.html"
            if not to.is_file() or (place and place not in ids.get(to, ())): bad.append(f"{f}: {link}")
    assert not bad, "links that lead nowhere:\n" + "\n".join(bad)

def stamp():
    """Every page links each asset with a fingerprint of its bytes (?v=…): browsers keep assets for hours
    (the domain's cache setting wins over _headers), so a changed file must have a new address."""
    import hashlib
    def v(m):
        f = PUBLIC / m.group(1).lstrip("/")
        return f'{m.group(1)}?v={hashlib.sha1(f.read_bytes()).hexdigest()[:8]}' if f.is_file() else m.group(0)
    for page in PUBLIC.rglob("*.html"):
        text = page.read_text()
        new = re.sub(r'(/assets/[^"?#\s)]+)(\?v=[0-9a-f]+)?', v, text)
        if new != text:
            page.write_text(new)


def main():
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["tar", "x", "-C", tmp], input=git("archive", TAG, "docs"), check=True)
        build(pathlib.Path(tmp) / "docs")
    print(f"mallee {TAG}")

def build(docs):
    left = {f.stem for f in docs.glob("*.md")} ^ {slug for slug, _ in PAGES}
    assert not left, f"the menu (NAV) and {TAG}'s docs differ: {left}"
    shutil.rmtree(OUT, ignore_errors=True)
    for old in LOG.glob("v*"): shutil.rmtree(old)
    # a plan leaves the timeline when its release is out
    log = LOG / "index.html"
    log.write_text(re.sub(r'\n<li class="plan" data-release="(v[\d.]+)">.*?</li>', lambda m: "" if number(m[1]) <= number(TAG) else m[0], log.read_text(), flags=re.S))
    fill(log, releases="\n" + releases(docs))
    index = []
    for i, (slug, title) in enumerate(PAGES):
        md = markdown.Markdown(extensions=["tables", "fenced_code", "toc", "def_list", "attr_list"],
                               extension_configs={"toc": {"toc_depth": "2-3"}})
        body = links(md.convert((docs / f"{slug}.md").read_text()))
        toc = [h for top in md.toc_tokens for h in ([top] if top["level"] > 1 else top["children"])]
        dest = OUT / ("" if slug == "index" else slug) / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(page(i, slug, title, body, toc))
        # one search entry per section: its heading, and its words without tags
        for part in re.split(r'(?=<h[23] id=")', body):
            m = re.match(r'<h[23] id="([^"]+)">(.*?)</h[23]>', part)
            text = re.sub(r"<[^>]+>", " ", part)
            index.append({"page": title, "title": html.unescape(re.sub(r"<[^>]+>", "", m[2])) if m else title,
                          "url": url(slug) + (f"#{m[1]}" if m else ""), "text": html.unescape(" ".join(text.split()))[:600]})
    (OUT / "search.json").write_text(json.dumps(index))
    stamp()
    check()
    print(f"{len(PAGES)} pages, {len(index)} search entries")

if __name__ == "__main__":
    main()
