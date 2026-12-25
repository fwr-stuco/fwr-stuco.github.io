"""Crawl the public site on a local static server with Chromium."""

import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
from urllib.parse import urldefrag


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    b = pw.chromium.launch(args=["--no-sandbox"])
    p = b.new_page()
    p.set_default_timeout(2200)
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    base = f"http://127.0.0.1:{server.server_port}/"
    p.goto(base)

    assert p.evaluate(
        """['2027-03-09T00:00Z','2027-04-27T00:49Z','2027-04-27T00:50Z'].map(t=>upcoming(new Date(t))?.id)"""
    ) == ["vision", "future", None]
    todo = {base + "index.html"}
    seen = {}
    links = set()
    while todo:
        url = todo.pop()
        p.goto(url)
        assert p.locator("h1").count() == 1, url
        seen[url] = p.eval_on_selector_all("[id]", "els=>els.map(e=>e.id)")
        for href in p.eval_on_selector_all("a", "els=>els.map(e=>e.href)"):
            if not href.startswith(base):
                continue
            assert "starter-code" not in href and ".pdf" not in href
            target, anchor = urldefrag(href)
            if ".html" in target:
                links.add((target, anchor))
                if target not in seen:
                    todo.add(target)
            else:
                assert p.request.get(target).ok, href
        for w in (1280, 320):
            p.set_viewport_size(dict(width=w, height=740))
            if p.evaluate("document.documentElement.scrollWidth") > w:
                errors.append(("overflow", url, w))
        if "lecture.html?" in url:
            assert p.locator(".loop").count() == int(url.endswith("id=intro"))
            assert p.get_by_role("heading", name="What you’ll learn").count() == 1
            assert p.locator("article .lead").inner_text().strip()
        if url.endswith("/demos.html"):
            descriptions = p.locator(".card p").all_inner_texts()
            assert len(descriptions) == 10
            assert all(len(text.strip()) > 80 and "undefined" not in text for text in descriptions)
            # Simulate an older cached curriculum without the card summaries.
            p.evaluate("""() => {
                for (const guide of Object.values(demoGuides)) delete guide.summary;
                main.innerHTML = demoIndex();
            }""")
            fallback = p.locator(".card p").all_inner_texts()
            assert len(fallback) == 10 and all(text.strip() and "undefined" not in text for text in fallback)
        if "demo.html?" in url:
            assert p.locator('[data-action="present"]').count() == 1
            assert not p.locator('a[href$="#present"]').count()
            assert p.locator("output strong").count() >= 2
            assert p.get_by_role("heading", name="Reading the results").count() == 1
            if "drive" in url:
                p.locator("[data-action=step]").click()
                assert "0.1 s" in p.locator("output").inner_text()
                p.locator("[data-action=play]").click()
                p.get_by_role("button", name="Pause").click()
                p.locator("[data-action=reset]").click()
            initial = p.locator("output").inner_text()
            if "divider" in url:
                assert "512 of 1023" in initial
            if "gears" in url:
                assert "40 rpm" in initial
            for key in ("Home", "End"):
                for slider in p.locator("input").all():
                    slider.press(key)
                assert "NaN" not in p.locator("output").inner_text()
            if "states" in url:
                for e in ("Clear", "Obstacle", "Restart"):
                    p.locator("[data-action=" + e + "]").click()
            p.locator("[data-action=reset]").click()
            assert initial == p.locator("output").inner_text(), url
            p.locator("[data-action=present]").click()
            assert (
                p.locator("canvas").is_visible()
                and not p.locator("header").is_visible()
            )
            p.keyboard.press("Escape")
            assert p.locator("header").is_visible()
    for url, anchor in links:
        if anchor and anchor != "present" and anchor not in seen[url]:
            errors.append((url, anchor))
    print(len(seen), len(links), errors)
    assert not errors and len(seen) == 34

    p.goto(base + "index.html")
    thumbnails = p.locator(".collage img")
    assert thumbnails.count() == 13
    viewer = p.locator(".photo-viewer")
    for width in (320, 1280):
        p.set_viewport_size(dict(width=width, height=750))
        assert thumbnails.evaluate_all("""images => images.every(img =>
            img.naturalWidth && img.alt && getComputedStyle(img).objectFit === 'contain'
        )""")
        p.locator(".collage button").first.click()
        for thumb in thumbnails.all():
            full = viewer.locator("img")
            assert full.get_attribute("alt") == thumb.get_attribute("alt")
            full.evaluate("img => img.decode()")
            assert viewer.evaluate("el => el.scrollWidth <= el.clientWidth")
            p.keyboard.press("ArrowRight")
        p.keyboard.press("ArrowLeft")
        assert viewer.locator("span").inner_text() == "13 of 13"
        p.keyboard.press("Escape")
        assert not viewer.is_visible()

    p.goto(base + "schedule.html")
    assert p.locator(".meeting").count() == 15
    for page in ("index", "labs", "schedule"):
        p.goto(base + page + ".html")
        assert not p.locator("input[type=search]").count()
        for width, height in ((320, 740), (881, 900), (1440, 1400)):
            p.set_viewport_size(dict(width=width, height=height))
            footer = p.locator("footer")
            bottom = footer.evaluate("el => el.getBoundingClientRect().bottom")
            assert abs(bottom - p.evaluate("document.documentElement.scrollHeight")) < 1
            assert bottom >= height - 1
            if width == 1440 and page != "schedule":
                assert abs(bottom - height) < 1
            assert footer.evaluate("el => parseFloat(getComputedStyle(el).paddingLeft) >= 16")
        p.set_viewport_size(dict(width=320, height=740))
        p.locator("#menu-button").click()
        assert p.locator("#nav-links").is_visible()
        assert "Search" not in p.locator("#nav-links").inner_text()
        p.keyboard.press("Escape")
        assert not p.locator("#nav-links").is_visible()
    p.goto(base + "demo.html?id=pid#present")
    assert not p.locator("header").is_visible()
    p.keyboard.press("Escape")
    assert p.locator("header").is_visible()
    assert not errors, errors
    retina = b.new_page(device_scale_factor=2, viewport={"width": 1280, "height": 900})
    for demo in ("segmentation", "odometry", "drive", "pid"):
        retina.goto(base + "demo.html?id=" + demo)
        initial = retina.locator("output").inner_text()
        for width in (1280, 390, 1024):
            retina.set_viewport_size(dict(width=width, height=900))
            retina.wait_for_function("""() => {
                const canvas = document.querySelector('canvas');
                return canvas.width === Math.max(720, Math.ceil(canvas.getBoundingClientRect().width * devicePixelRatio));
            }""", timeout=3000)
            assert retina.locator("output").inner_text() == initial
    server.shutdown()
