/* Get Oak clips - bookmark button (WFA). Runs on an Oak National Academy lesson or
   unit page while the teacher is signed in to their own Oak account, lists the song and
   video clips and saves them (one at a time, or a lesson as a zip) for PowerPoint.
   The staff page (index.html) reads this file's text and turns it into the button.
   Nothing is sent anywhere except Oak and Oak's file store (Cloudinary). */
(function () {
  var V = '__VERSION__', ID = 'wfa-oak-clips', SITE = 'https://www.thenational.academy';
  var VT = 'w_1280,q_auto,vc_h264';
  if (!/(^|\.)thenational\.academy$/.test(location.hostname)) {
    alert('Get Oak clips works on the Oak National Academy website.\n\nOpen an Oak lesson (or a unit\'s list of lessons), sign in, then press the button again.');
    return;
  }
  var old = document.getElementById(ID); if (old) old.remove();
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var safe = function (s) { return String(s || '').replace(/[\/:\\*?"<>|]/g, '-').replace(/\s+/g, ' ').trim().replace(/\.+$/, ''); };
  var mmss = function (s) { s = Math.round(s || 0); return s ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : ''; };

  var box = document.createElement('div'); box.id = ID;
  box.innerHTML = '<style>#' + ID + '{position:fixed;top:12px;right:12px;bottom:12px;width:min(460px,calc(100vw - 24px));z-index:2147483647;background:#f4f7f9;color:#0a0101;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.35);font:600 15px/1.4 Nunito,-apple-system,Segoe UI,sans-serif;display:flex;flex-direction:column;overflow:hidden}'
    + '#' + ID + ' *{box-sizing:border-box;font-family:inherit}#' + ID + ' .h{background:#1798d3;color:#fff;padding:10px 14px;display:flex;align-items:center;gap:8px}#' + ID + ' .h b{flex:1;font-size:17px;font-weight:900}'
    + '#' + ID + ' .x{background:#fff;color:#1798d3;border:0;border-radius:8px;font-weight:900;padding:4px 10px;cursor:pointer}#' + ID + ' .b{overflow:auto;padding:10px 14px 30px;flex:1}'
    + '#' + ID + ' .l{background:#fff;border-radius:12px;padding:10px 12px;margin:10px 0;box-shadow:0 1px 3px rgba(0,0,0,.08)}#' + ID + ' .l h3{margin:0 0 6px;font-size:16px;font-weight:900;color:#1798d3}'
    + '#' + ID + ' h4{margin:8px 0 2px;font-size:13px;font-weight:900;color:#5d6b75}#' + ID + ' .c{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid #dde3e8;flex-wrap:wrap}'
    + '#' + ID + ' .t{flex:1 1 160px;min-width:0;font-weight:800}#' + ID + ' .m{font-size:12px;color:#5d6b75}#' + ID + ' button.s{border:0;border-radius:8px;padding:6px 10px;font-weight:800;font-size:13px;cursor:pointer;background:#1798d3;color:#fff;white-space:nowrap}'
    + '#' + ID + ' button.g{background:#fff;color:#1798d3;border:2px solid #1798d3}#' + ID + ' button:disabled{opacity:.6}#' + ID + ' .p{flex:1 1 100%}#' + ID + ' .p audio,#' + ID + ' .p video{width:100%;border-radius:8px}'
    + '#' + ID + ' .n{background:#fff;border-left:4px solid #1798d3;padding:8px 10px;border-radius:8px;margin:8px 0;color:#5d6b75}#' + ID + ' .n.bad{border-color:#d6453d;color:#d6453d;font-weight:800}#' + ID + ' .v{font-size:11px;color:#5d6b75;padding:4px 14px}</style>'
    + '<div class="h"><b>Oak clips</b><button class="x" title="Close">✕</button></div><div class="b"><div class="n">Reading the lesson…</div></div><div class="v">WFA Get Oak clips ' + V + '</div>';
  document.body.appendChild(box);
  var body = box.querySelector('.b');
  box.querySelector('.x').onclick = function () { box.remove(); };
  function say(msg, bad) { body.innerHTML = '<div class="n' + (bad ? ' bad' : '') + '">' + msg + '</div>'; }

  // Oak pages carry their data in self.__next_f.push([1,"..."]) chunks (JSON string literals).
  function payload(html) {
    var out = [], re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g, m;
    while ((m = re.exec(html))) { try { out.push(JSON.parse(m[1])); } catch (e) {} }
    var nd = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (nd) out.push(nd[1]);
    return out.join('');
  }
  // Parse the JSON value that follows "key": in text.
  function after(text, key) {
    var i = text.indexOf('"' + key + '":'); if (i < 0) return null;
    i += key.length + 3;
    var c0 = text[i];
    if (c0 !== '{' && c0 !== '[') { var m = text.slice(i).match(/^(null|true|false|-?\d+(?:\.\d+)?|"(?:[^"\\]|\\.)*")/); return m ? JSON.parse(m[1]) : null; }
    var depth = 0, str = false;
    for (var j = i; j < text.length; j++) {
      var c = text[j];
      if (str) { if (c === '\\') j++; else if (c === '"') str = false; continue; }
      if (c === '"') str = true; else if (c === '{' || c === '[') depth++;
      else if (c === '}' || c === ']') { depth--; if (!depth) { try { return JSON.parse(text.slice(i, j + 1)); } catch (e) { return null; } } }
    }
    return null;
  }
  function get(url) {
    return fetch(url, { credentials: 'include' }).then(function (r) {
      if (!r.ok) { var e = new Error('http ' + r.status); e.status = r.status; throw e; }
      return r.text().then(function (t) { return { html: t, url: r.url }; });
    });
  }

  function lessonUrls() {
    var p = location.pathname.replace(/\/+$/, '');
    var m = p.match(/\/programmes\/([^/]+)\/units\/([^/]+)(?:\/lessons(?:\/([^/]+))?)?/);
    if (m && m[3]) return Promise.resolve([SITE + '/teachers/programmes/' + m[1] + '/units/' + m[2] + '/lessons/' + m[3]]);
    if (m) return get(SITE + '/teachers/programmes/' + m[1] + '/units/' + m[2] + '/lessons').then(function (r) {
      var prog = (r.url.match(/\/programmes\/([^/]+)\/units\//) || [])[1] || m[1];
      var d = payload(r.html), slugs = [], re = /"lessonSlug":"([^"]+)"/g, x;
      while ((x = re.exec(d))) if (slugs.indexOf(x[1]) < 0) slugs.push(x[1]);
      return slugs.map(function (s) { return SITE + '/teachers/programmes/' + prog + '/units/' + m[2] + '/lessons/' + s; });
    });
    m = p.match(/\/lessons\/([^/]+)/);
    if (m) return Promise.resolve([SITE + '/teachers/lessons/' + m[1]]);
    return Promise.resolve(null);
  }

  function readLesson(url) {
    return get(url).catch(function (e) {
      if (e.status === 404 && url.indexOf('/programmes/') > 0) { url = SITE + '/teachers/lessons/' + url.split('/').pop(); return get(url); }
      throw e;
    }).then(function (r) {
      var d = payload(r.html), slug = url.split('/').pop();
      var tm = d.match(new RegExp('"lessonSlug":"' + slug.replace(/[-]/g, '\\-') + '","lessonTitle":"((?:[^"\\\\]|\\\\.)*)"'));
      var title = tm ? JSON.parse('"' + tm[1] + '"') : (after(d, 'lessonTitle') || slug);
      var clips = after(d, 'lessonMediaClips') || {}, outline = (after(d, 'lessonOutline') || []).map(function (o) { return o.lessonOutline || ''; });
      var parts = Object.keys(clips).map(function (k) {
        var n = parseInt(k.replace(/\D/g, ''), 10) || 0;
        var list = (clips[k] || []).slice().sort(function (a, b) { return (+a.order || 0) - (+b.order || 0); }).map(function (c) {
          var mo = c.mediaObject || {}, src = (mo.url || '').replace(/^http:/, 'https:'), ext = mo.format || src.split('.').pop();
          var video = /^(mp4|mov|m4v)$/.test(ext); // Oak stores audio as Cloudinary "video" too, so go by file type
          if (video) { src = src.replace('/upload/', '/upload/' + VT + '/'); ext = 'mp4'; }
          return { title: c.customTitle || 'clip', url: src, ext: ext, video: video, dur: (c.videoObject && c.videoObject.duration) || mo.duration };
        }).filter(function (c) { return c.url; });
        return { n: n, title: n > 0 ? outline[n - 1] || '' : '', clips: list };
      }).sort(function (a, b) { return a.n - b.n; });
      return { url: url, title: title, unit: after(d, 'unitTitle') || 'Oak lessons', order: after(d, 'orderInUnit'), parts: parts, signedOut: d.indexOf('"isSignedIn":false') >= 0 };
    });
  }

  var L = [];
  function fname(p, c, i) { return p.n + '-' + String(i + 1).padStart(2, '0') + ' ' + safe(c.title) + '.' + c.ext; }
  function hand(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); }
  function blob(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }); }

  function draw() {
    var total = 0, h = '';
    L.forEach(function (l) { l.parts.forEach(function (p) { total += p.clips.length; }); });
    if (!total) {
      if (L.some(function (l) { return l.signedOut; })) return say('<b>Sign in to Oak first.</b> Use <b>Sign in</b> at the top of the Oak page (your own free teacher account), then press the bookmark button again.', true);
      return say('This has no songs or video clips to save. Oak only has separate clips for some lessons, such as music.');
    }
    h += '<div class="n"><b>' + esc(L[0].unit) + '</b><br>' + (L.length > 1 ? L.length + ' lessons · ' : '') + total + ' clips. Press <b>Save</b> for one clip or <b>Save all</b> for a whole lesson (a zip file).</div>';
    L.forEach(function (l, li) {
      var n = 0; l.parts.forEach(function (p) { n += p.clips.length; });
      h += '<div class="l"><h3>' + (L.length > 1 && l.order != null ? l.order + '. ' : '') + esc(l.title) + '</h3>' + (n ? '<button class="s" data-z="' + li + '">⬇ Save all ' + n + '</button>' : '<div class="m">No clips in this lesson.</div>');
      l.parts.forEach(function (p, pi) {
        if (!p.clips.length) return;
        h += '<h4>' + (p.n === 0 ? 'Warm-up' : 'Part ' + p.n) + (p.title ? ': ' + esc(p.title) : '') + '</h4>';
        p.clips.forEach(function (c, ci) {
          var id = li + '-' + pi + '-' + ci;
          h += '<div class="c"><button class="s g" data-p="' + id + '">▶</button><div class="t">' + esc(c.title) + '<div class="m">' + (c.video ? 'Video' : 'Audio') + ' ' + mmss(c.dur) + '</div></div><button class="s g" data-s="' + id + '">⬇ Save</button></div>';
        });
      });
      h += '</div>';
    });
    h += '<div class="n">In PowerPoint: <b>Insert → Video</b> (or <b>Audio</b>) <b>→ This Device</b>, then choose the clip from Downloads. Keep the files in school.</div>';
    body.innerHTML = h;
    body.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { play(b); }; });
    body.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { saveOne(b); }; });
    body.querySelectorAll('[data-z]').forEach(function (b) { b.onclick = function () { saveAll(b); }; });
  }
  function at(id) { var a = id.split('-').map(Number), l = L[a[0]], p = l.parts[a[1]]; return { l: l, p: p, c: p.clips[a[2]], i: a[2] }; }
  function play(b) {
    var row = b.parentNode, open = row.querySelector('.p');
    body.querySelectorAll('.p').forEach(function (x) { var m = x.querySelector('audio,video'); if (m) m.pause(); x.remove(); });
    body.querySelectorAll('[data-p]').forEach(function (x) { x.textContent = '▶'; });
    if (open) return;
    var c = at(b.dataset.p).c, d = document.createElement('div'); d.className = 'p';
    d.innerHTML = c.video ? '<video controls playsinline autoplay src="' + esc(c.url) + '"></video>' : '<audio controls autoplay src="' + esc(c.url) + '"></audio>';
    row.appendChild(d); b.textContent = '■';
  }
  function saveOne(b) {
    var x = at(b.dataset.s); b.disabled = true; b.textContent = 'Saving…';
    blob(x.c.url).then(function (bl) { hand(bl, fname(x.p, x.c, x.i)); b.textContent = '✓ Saved'; })
      .catch(function () { b.textContent = 'Try again'; alert('That clip didn\'t download. Check the internet connection and try again.'); })
      .then(function () { b.disabled = false; });
  }

  // Minimal zip writer (no compression), so nothing extra has to load.
  var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc(u8) { var c = -1; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
  function zip(files) {
    var parts = [], cd = [], off = 0, enc = new TextEncoder();
    files.forEach(function (f) {
      var nm = enc.encode(f.name), d = f.data, c = crc(d), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, c, true);
      h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, nm.length, true);
      parts.push(h.buffer, nm, d);
      var e = new DataView(new ArrayBuffer(46));
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint32(16, c, true);
      e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, nm.length, true); e.setUint32(42, off, true);
      cd.push(e.buffer, nm); off += 30 + nm.length + d.length;
    });
    var size = 0; cd.forEach(function (x) { size += x.byteLength; });
    var end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, off, true);
    return new Blob(parts.concat(cd, [end.buffer]), { type: 'application/zip' });
  }
  function saveAll(b) {
    var l = L[+b.dataset.z], folder = safe((l.order != null ? String(l.order).padStart(2, '0') + ' ' : '') + l.title), items = [], files = [], failed = [], done = 0;
    var list = [l.title, l.url, ''];
    l.parts.forEach(function (p) {
      list.push((p.n === 0 ? 'Warm-up' : 'Part ' + p.n) + (p.title ? ' - ' + p.title : ''));
      p.clips.forEach(function (c, i) { items.push({ p: p, c: c, i: i }); list.push('  ' + fname(p, c, i)); });
      list.push('');
    });
    files.push({ name: folder + '/Clip list.txt', data: new TextEncoder().encode(list.join('\r\n')) });
    b.disabled = true; b.textContent = '0 of ' + items.length;
    var work = items.slice();
    function worker() {
      if (!work.length) return Promise.resolve();
      var it = work.shift();
      return blob(it.c.url).then(function (bl) { return bl.arrayBuffer(); })
        .then(function (ab) { files.push({ name: folder + '/' + fname(it.p, it.c, it.i), data: new Uint8Array(ab) }); }, function () { failed.push(it.c.title); })
        .then(function () { done++; b.textContent = done + ' of ' + items.length; return worker(); });
    }
    Promise.all([worker(), worker(), worker()]).then(function () {
      hand(zip(files), folder + '.zip');
      b.textContent = failed.length ? '⚠ Saved, ' + failed.length + ' missing' : '✓ Saved';
      if (failed.length) alert('These clips didn\'t download, so they aren\'t in the zip:\n\n' + failed.join('\n') + '\n\nTry them one at a time with Save.');
    }).catch(function () { b.textContent = 'Try again'; alert('The zip couldn\'t be made. Save the clips one at a time instead.'); })
      .then(function () { b.disabled = false; });
  }

  lessonUrls().then(function (urls) {
    if (!urls) return say('Open an Oak <b>lesson</b>, or a <b>unit\'s list of lessons</b>, then press the button again.', true);
    if (!urls.length) return say('Couldn\'t find any lessons on this page.', true);
    if (urls.length > 30) urls = urls.slice(0, 30);
    var n = 0; say('Reading ' + urls.length + ' lesson' + (urls.length > 1 ? 's' : '') + '…');
    var q = urls.map(function (u, i) { return readLesson(u).then(function (l) { L[i] = l; n++; say('Reading lessons… ' + n + ' of ' + urls.length); }); });
    return Promise.all(q).then(function () { L.sort(function (a, b) { return (a.order || 0) - (b.order || 0); }); draw(); });
  }).catch(function () { say('Couldn\'t read this page from Oak. Reload the page and press the button again.', true); });
})();
