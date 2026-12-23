"""Plays the home page as an iPhone lays it out, where CSS's 100vh is more than the screen that is seen (Safari's bars), and where the
screen may still change its height while the page loads. A plain test browser has neither. In mallee's screen the koala must sit on its
upper edge as long as the light band above it is seen, and the question must not be cut.

  python3 check_phone.py [folder, default public]      (needs: pip install playwright, playwright install webkit)
"""
import functools, http.server, re, sys, threading
from playwright.sync_api import sync_playwright

ROOT = sys.argv[1] if len(sys.argv) > 1 else "public"
# width, height seen, 100vh, how much lower the screen was while the page loaded
PHONES = [(360, 560, 640, 0), (375, 548, 647, 0), (393, 714, 754, 100), (393, 714, 754, -40), (402, 714, 812, 0), (430, 780, 880, 0)]
LOOK = """() => { const a = document.querySelector('#app'), r = a.getBoundingClientRect(), k = [...document.body.children].at(-1).getBoundingClientRect();
  return {open:a.style.transform === 'none', band:Math.round(r.top), end:Math.round(r.bottom), feet:Math.round(k.bottom), card:Math.round(document.querySelector('#card').getBoundingClientRect().bottom)}; }"""

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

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

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    web = p.webkit.launch(); faults = [play(web, f"http://127.0.0.1:{server.server_port}/", *phone) for phone in PHONES]; web.close()
sys.exit(any(faults))
