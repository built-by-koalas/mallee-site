"""Brings the whole site to a release of mallee, in one step: takes the screenshots again with the released program,
then builds the site from the tag. Changes nothing here unless every picture was taken.

  python3 release.py v0.4.2 [mallee checkout, default ../mallee] [a mallee program, default the released package]

Runs on macOS; needs tmux, and pip install markdown pillow fonttools.
"""
import concurrent.futures, hashlib, os, pathlib, platform, re, shutil, subprocess, sys, tempfile

TAG = sys.argv[1]
MALLEE = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "../mallee").resolve()
SIZES = {"machines": {"MALLEE_SCREENS_SIZE": "132x50"}}     # at the usual 116x44 its last column is cut
SCREENS = pathlib.Path("public/assets/screens")

def download(to):
    name = f"mallee-macos-{'aarch64' if platform.machine() == 'arm64' else 'x86_64'}"
    for f in (name, f"{name}.sha256"):
        subprocess.run(["curl", "-fsSL", "-o", to / f, f"https://github.com/built-by-koalas/mallee/releases/download/{TAG}/{f}"], check=True)
    assert hashlib.sha256((to / name).read_bytes()).hexdigest() == (to / f"{name}.sha256").read_text().split()[0], "the package doesn't match its .sha256"
    (to / name).chmod(0o755)
    return to / name

def main():
    if subprocess.run(["git", "-C", MALLEE, "rev-parse", "-q", "--verify", f"refs/tags/{TAG}"], stdout=subprocess.DEVNULL).returncode:
        subprocess.run(["git", "-C", MALLEE, "fetch", "-q", "origin", "tag", TAG], check=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp); src = tmp / "src"; out = tmp / "out"; pkg = tmp / "pkg"
        for d in (src, out, pkg): d.mkdir()
        tar = subprocess.run(["git", "-C", MALLEE, "archive", TAG, "docs", "design"], check=True, capture_output=True).stdout
        subprocess.run(["tar", "x", "-C", src], input=tar, check=True)
        assert (src / f"docs/releases/{TAG}.md").exists(), f"{TAG} has no docs/releases/{TAG}.md"
        program = pathlib.Path(sys.argv[3]).resolve() if len(sys.argv) > 3 else download(pkg)
        # its own settings folder: asking for the version must not touch the person's
        said = subprocess.run([program, "--version"], env={"HOME": str(tmp), "PATH": "/usr/bin:/bin"}, capture_output=True, text=True).stdout.partition("\n")[0]
        assert said == f"mallee {TAG[1:]}", f"{program} says {said!r}, not {TAG}"

        used = "".join(f.read_text() for f in src.glob("docs/*.md")) + pathlib.Path("public/index.html").read_text()
        scenes = sorted(set(re.findall(r"screens/([a-z0-9-]+)\.png", used)))
        # The two Chrome captures are reviewed with the tagged docs. The Settings play also draws Find.
        for scene in ("frame-first", "frame-answer"):
            if scene in scenes:
                shutil.copy(src / "docs/screens" / f"{scene}.png", out)
        plays = [s for s in scenes if s not in ("frame-first", "frame-answer", "frame-find")]
        if "frame-find" in scenes and "frame-settings" not in plays: plays.append("frame-settings")
        env = {**os.environ, "MALLEE_SCREENS_LOGOS": "1", "MALLEE_SCREENS_OUT": str(out)}
        # each in a made-up home of its own, so that no scene changes what the next one shows
        take = lambda scene: subprocess.run([sys.executable, "design/screens.py", str(program), scene], cwd=src, env={**env, **SIZES.get(scene, {})}, capture_output=True, text=True)
        missing = lambda: [s for s in scenes if not (out / f"{s}.png").exists()]
        with concurrent.futures.ThreadPoolExecutor(4) as pool: runs = list(pool.map(take, plays))
        if missing(): runs = [take("frame-settings" if scene == "frame-find" else scene) for scene in missing()]      # tmux now and then fails to start
        assert not missing(), f"no picture of {missing()}\n" + "\n".join(r.stdout + r.stderr for r in runs)
        for s in scenes: shutil.copy(out / f"{s}.png", SCREENS)
        print(len(scenes), "screenshots")
    subprocess.run([sys.executable, "build.py", MALLEE, TAG], check=True)
    print("Now look at the pictures, and at the plans at the top of public/changelog/index.html.")

main()
