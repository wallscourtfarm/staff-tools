#!/usr/bin/env python3
"""Checks the web pages before a push.
1. Every changed page has a version number, and it is not the one already on GitHub.
2. No page links to a local file that is not in the repo.
3. Every changed page (or page whose own script changed) opens in a browser without a script error.
The browser can only reach this folder: every request to the internet is blocked, so nothing live is read or changed.
Some pages always complain when blocked, so only errors that the copy on GitHub (origin/main) does not have count.
Changed file names come on standard input. With none, every page is checked (but not for a new version)."""
import functools, http.server, io, os, re, subprocess, sys, tarfile, tempfile, threading
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
VERSION = re.compile(r'\b(?:[A-Z][A-Z0-9]*-)?\d\d\.\d\d\.\d\d[a-z]\b')
NO_VERSION = {'reasoning-papers/src/template.html'}   # not a page: the build script fills it in
ATTR = re.compile(r'<(?:a|link|script|img|iframe|source)\b[^>]*?\s(?:href|src)\s*=\s*(["\'])(.*?)\1', re.I | re.S)
SCRIPT = re.compile(r'(<script\b[^>]*>).*?</script>|<!--.*?-->', re.I | re.S)


def git(*a):
    return subprocess.run(['git', '-C', str(ROOT), *a], capture_output=True, text=True, errors='replace').stdout


def local_links(page):
    """Files of this repo that a page's own HTML points at (links written by scripts are not looked at)."""
    html = SCRIPT.sub(lambda m: m[1] or '', (ROOT / page).read_text(errors='replace'))
    for _, link in ATTR.findall(html):
        u = urlsplit(link.strip())
        if u.scheme or u.netloc or not u.path or re.search(r'[{}$<>+]', link): continue
        path = unquote(u.path)
        yield link, Path(os.path.normpath(ROOT / path.lstrip('/') if path.startswith('/') else (ROOT / page).parent / path))


def load_errors(pages, root):
    from playwright.sync_api import sync_playwright

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base, bad = f'http://127.0.0.1:{srv.server_port}/', {}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for page in pages:
            ctx = browser.new_context(service_workers='block')
            ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith((base, 'data:', 'blob:')) else r.abort())
            tab, errs = ctx.new_page(), []
            tab.on('pageerror', lambda e: errs.append(str(e).splitlines()[0][:200]))
            tab.on('dialog', lambda d: d.dismiss())
            try:
                tab.goto(base + page, wait_until='load', timeout=20000)
                tab.wait_for_timeout(700)
            except Exception as e:
                errs.append('did not open: ' + str(e).splitlines()[0][:200])
            if errs: bad[page] = set(errs)
            ctx.close()
        browser.close()
    srv.shutdown()
    return bad


def main():
    given = [] if sys.stdin.isatty() else [l.strip() for l in sys.stdin if l.strip()]
    pages = [f for f in git('ls-files', '*.html').splitlines() if (ROOT / f).exists()]
    tracked = set(git('ls-files').splitlines())
    folders = {str(p) for f in tracked for p in Path(f).parents}
    changed = [f for f in given if f in pages] if given else pages
    problems = []
    for f in changed:
        if f in NO_VERSION: continue
        now = set(VERSION.findall((ROOT / f).read_text(errors='replace')))
        old = git('show', f'origin/main:{f}') if given else ''
        if not now: problems.append(f'{f}: no version number')
        elif old and old != (ROOT / f).read_text(errors='replace') and now <= set(VERSION.findall(old)):
            problems.append(f'{f}: changed, but the version number was not')
    to_open, moved = set(changed), set(given)
    for f in pages:
        if f in NO_VERSION: continue
        for link, target in local_links(f):
            t = os.path.relpath(target, ROOT)
            if t in moved: to_open.add(f)
            if t not in tracked and t not in folders: problems.append(f'{f}: broken link to {link}')
    to_open = sorted(to_open - NO_VERSION)
    if to_open:
        now = load_errors(to_open, ROOT)
        if now:
            with tempfile.TemporaryDirectory() as d:
                tar = subprocess.run(['git', '-C', str(ROOT), 'archive', 'origin/main'], capture_output=True).stdout
                if tar: tarfile.open(fileobj=io.BytesIO(tar)).extractall(d, filter='data')
                before = load_errors([f for f in now if (Path(d) / f).exists()], d)
            for f, errs in now.items():
                problems += [f'{f}: script error when it opens: {e}' for e in sorted(errs - before.get(f, set()))]
    for p in problems: print('PROBLEM ' + p)
    print(f'{len(pages)} pages checked for links, {len(to_open)} opened, {len(problems)} problems')
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
