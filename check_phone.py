"""Plays the home page as an iPhone lays it out, where CSS's 100vh is more than the screen that is seen (Safari's bars), and where the
screen may still change its height while the page loads. A plain test browser has neither. In mallee's screen the koala must sit on its
upper edge as long as the light band above it is seen, and the question must not be cut.

Then the game with quick double taps: from Play through the last leap to Again, tree, About link and button stand on the same pixel in every
frame, also when a finger slips; beside the tree a finger still scrolls. In WebKit and Chromium.

  python3 check_phone.py [folder, default public] [webkit or chromium, default both]      (needs: pip install playwright, playwright install webkit chromium)
"""
import functools, http.server, re, sys, threading, time
from playwright.sync_api import sync_playwright

ROOT = sys.argv[1] if len(sys.argv) > 1 else "public"
# width, height seen, 100vh, how much lower the screen was while the page loaded
PHONES = [(360, 560, 640, 0), (375, 548, 647, 0), (393, 714, 754, 100), (393, 714, 754, -40), (402, 714, 812, 0), (430, 780, 880, 0)]
LOOK = """() => { const a = document.querySelector('#app'), r = a.getBoundingClientRect(), k = [...document.body.children].at(-1).getBoundingClientRect();
  return {open:a.style.transform === 'none', band:Math.round(r.top), end:Math.round(r.bottom), feet:Math.round(k.bottom), card:Math.round(document.querySelector('#card').getBoundingClientRect().bottom)}; }"""

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def docs(web, address):
    page = web.new_page(viewport={"width": 360, "height": 640})
    page.goto(address + "/docs/")
    page.set_default_timeout(5000)
    menu, topics = page.locator(".docs-nav nav"), page.locator(".topics")
    assert not menu.is_visible()
    topics.click()
    assert menu.is_visible()
    topics.click()
    page.keyboard.press("/")
    search = page.locator(".docs-search")
    page.route("**/search.json", lambda route: route.abort(), times=1)
    search.fill("install")
    page.locator(".docs-results .none").wait_for()
    search.fill("worktrees")
    page.locator(".docs-results a").first.wait_for()
    search.fill("")
    search.press("Enter")
    assert page.url == address + "/docs/"
    page.set_viewport_size({"width": 1200, "height": 800})
    assert menu.is_visible() and not topics.is_visible()
    page.close()

def sky_clock(web, address):
    page = web.new_page(viewport={"width": 739, "height": 642}, timezone_id="Asia/Tokyo")
    # 03:00 UTC is noon in Tokyo. Only advance wall time, not the game's clock.
    page.clock.install(time="2026-01-03T03:00:00Z")
    page.goto(address)
    page.wait_for_function("window.hero")
    pixel = "() => Array.from(document.querySelector('#sky').getContext('2d').getImageData(0,0,1,1).data)"
    assert page.evaluate(pixel)[2] > 85
    page.locator("#play").click()
    page.wait_for_function("hero.game?.score().ask === 3")
    page.keyboard.press("ArrowRight")
    page.wait_for_function("hero.game.score().leaves === 1")
    page.locator("#pause").click()
    page.clock.set_system_time(time="2026-01-03T15:00:00Z")
    page.clock.fast_forward(61000)
    assert page.evaluate(pixel)[2] < 45
    assert page.evaluate("hero.game.score().leaves") == 1
    page.close()

def keyboard_game(web, address):
    page = web.new_page(viewport={"width": 1100, "height": 760}, reduced_motion="reduce")
    page.goto(address)
    page.set_default_timeout(5000)
    page.locator("#play").click()
    page.wait_for_function("hero.game?.score().ask === 3")
    page.keyboard.press("Space")
    assert page.locator("#pause").get_attribute("aria-pressed") == "true"
    page.keyboard.press("ArrowRight")
    assert page.evaluate("hero.game.score().at") == 2
    page.keyboard.press("Space")
    page.keyboard.press("ArrowRight")
    page.wait_for_function("hero.game.score().leaves === 1")
    page.keyboard.press("Escape")
    assert page.evaluate("!hero.game && document.activeElement.id === 'play'")
    page.close()

def copy_command(web, address):
    page = web.new_page(viewport={"width": 390, "height": 844})
    page.goto(address)
    assert page.locator("#first :is(button,a):visible").all_text_contents() == ["Play", "About Mallee"]
    assert page.locator("#play").bounding_box()["y"] < 800
    assert page.locator(".install").bounding_box()["y"] >= 844
    page.locator(".discover").click()
    command = page.locator("#cmd").text_content()
    page.evaluate("() => { navigator.clipboard.writeText = async () => { throw new Error('denied') } }")
    page.locator("#copy").click()
    page.wait_for_function("cmd => getSelection().toString() === cmd", arg=command)
    page.evaluate("() => { navigator.clipboard.writeText = async text => { window.copied = text } }")
    page.locator("#copy").click()
    page.wait_for_function("cmd => window.copied === cmd && document.querySelector('#copy').textContent === 'Copied'", arg=command)
    page.close()

def play(web, address, w, h, vh, late):
    bad, page = [], web.new_page(viewport={"width": w, "height": h - late}, has_touch=True)
    def css(route):
        text = open(f"{ROOT}/assets/site/site.css").read()
        text = re.sub(r"([\d.]+)svh\b", lambda m: f"{float(m[1]) * h / 100}px", text)
        route.fulfill(body=re.sub(r"([\d.]+)vh\b", lambda m: f"{float(m[1]) * vh / 100}px", text), content_type="text/css")
    page.route("**/site.css*", css)
    page.on("pageerror", lambda e: bad.append(f"error: {e}"))
    page.goto(address); page.wait_for_timeout(800); page.set_viewport_size({"width": w, "height": h})
    end, opened = page.evaluate("document.documentElement.scrollHeight") - h, []
    def walk(when, places):
        for y in places:
            page.evaluate(f"scrollTo(0, {y})"); page.wait_for_timeout(50); o = page.evaluate(LOOK)
            if o["open"]: opened.append(y)
            if o["open"] and o["band"] > 40 and abs(o["feet"] - o["band"]) > 12: bad.append(f"{when}, at {y}: the band is {o['band']} high, the koala's feet are at {o['feet']}")
    page.wait_for_function("hero.state === 'ask'", timeout=40000)
    walk("down", range(0, end, 40))
    page.evaluate(f"scrollTo(0, {opened[0] + 20})"); page.wait_for_timeout(300); o = page.evaluate(LOOK)
    if o["card"] > o["end"]: bad.append(f"the question ends at {o['card']}, mallee's screen at {o['end']}")
    for _ in range(2): page.locator("#card .opt").nth(3).click()
    page.wait_for_function("hero.state === 'done'", timeout=20000); page.wait_for_timeout(1500)
    walk("answered, down", range(opened[0], end, 30)); walk("answered, up", range(end, 0, -60))
    page.close(); print(f"{w}x{h}, 100vh {vh}, {late} lower at first: {len(opened)} places,", "good" if not bad else f"{len(bad)} faults"); print(*("  " + b for b in bad[:4]), sep="\n", end="\n" if bad else "")
    return bad

# every frame: where the four stand, and whether the page was zoomed
WATCH = """() => { const at = q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v*100)/100).join(' '); }, was = {}; window.moved = []; window.frames = 0;
  let from; addEventListener('touchstart', e => { from = e.touches[0].clientY; }, {passive:true}); addEventListener('touchend', e => { if (!e.defaultPrevented && Math.abs(e.changedTouches[0].clientY-from) < 10) moved.push('a tap is left to Safari, which zooms at the second one'); });
  (function look() { frames++; for (const [n, v] of [...['#tree', '.discover', '#play'].map(q => [q, at(q)]), ['zoom', String(visualViewport.scale)]]) { if (was[n] !== undefined && was[n] !== v) moved.push(`${n} from ${was[n]} to ${v}`); was[n] = v; } requestAnimationFrame(look); })(); }"""
SIZES = [(390, 844), (393, 852), (430, 932), (360, 640)]

def drag(page, x, y, dy):
    cdp = page.context.new_cdp_session(page); point = lambda y: [{"x": x, "y": y}]
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": point(y)})
    for i in range(1, 7): cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": point(y + dy * i / 6)}); page.wait_for_timeout(16)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); page.wait_for_timeout(150); return page.evaluate("scrollY")

def stands(web, address, name):
    """All sizes side by side in one browser: a game each, tapped twice at once, now left, now right, until it is over, and once more."""
    pages, bad = [], []
    for w, h in SIZES:
        page = web.new_context(viewport={"width": w, "height": h}, has_touch=True, **({"is_mobile": True} if name == "chromium" else {})).new_page()
        page.on("pageerror", lambda e: bad.append(f"error: {e}")); page.goto(address); pages.append(page)
    for page in pages: page.wait_for_function("window.hero?.state === 'ask' && hero.S[0].un === 1", timeout=40000); page.evaluate(WATCH); page.locator("#play").tap()
    for page in pages: page.wait_for_function("hero.game")
    end, turn = time.time() + 60, -1
    while time.time() < end:
        turn += 1
        left = [q for q in pages if q.evaluate("hero.game && !hero.game.score().over")]
        if not left: break
        for q in left:
            size = q.viewport_size; x, y = size["width"] * (.12 if turn % 2 else .88), size["height"] * .3
            if turn == 4: q.evaluate("scrollTo(0, 30)")          # a finger that slips
            if turn == 6: q.evaluate("scrollTo(0, 0)")
            if turn == 8 and name == "chromium" and drag(q, x, y, -60): bad.append(f"{size['width']}: a swipe on the tree scrolls the page away")
            for _ in range(2): q.touchscreen.tap(x, y)
        left[0].wait_for_timeout(120)
    for q in pages:
        size = f"{q.viewport_size['width']}x{q.viewport_size['height']}"; q.wait_for_timeout(900)
        again = q.locator("#play, #score button").filter(has_text="Again")
        if not q.evaluate("hero.game"): bad.append(f"{size}: the game was gone before its end")
        elif not q.evaluate("hero.game.score().over"): bad.append(f"{size}: the game stood still")
        else:
            again.tap(); q.wait_for_timeout(300)
            if q.evaluate("hero.game.score().over"): bad.append(f"{size}: Again doesn't begin")
        moved, frames = q.evaluate("[moved, frames]")
        if frames < 60: bad.append(f"{size}: only {frames} frames seen")
        bad += [f"{size}: {len(moved)} moves, {m}" for m in moved[:2]]
        if name == "chromium" and not drag(q, 60, q.evaluate("document.querySelector('#play').getBoundingClientRect().y + 20"), -60): bad.append(f"{size}: a swipe beside the tree doesn't scroll")
        q.context.close()
    print(f"{name}, a game with double taps:", "good" if not bad else f"{len(bad)} faults", *("\n  " + b for b in bad)); return bad

class TestServer(http.server.ThreadingHTTPServer):
    request_queue_size = 64  # Four phone pages load their scripts and icons together.

server = TestServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
faults, asked = [], sys.argv[2:] or ["webkit", "chromium"]
with sync_playwright() as p:
    for name in asked:
        web = getattr(p, name).launch(); address = f"http://127.0.0.1:{server.server_port}/"
        sky_clock(web, address)
        keyboard_game(web, address)
        docs(web, address)
        copy_command(web, address)
        if name == "webkit": faults += [play(web, address, *phone) for phone in PHONES]
        faults.append(stands(web, address, name)); web.close()
sys.exit(any(faults))
