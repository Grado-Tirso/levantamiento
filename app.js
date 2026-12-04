/*
  Levantamiento Grado
  App de campo sin servidor: todo se guarda en el teléfono (IndexedDB) y se
  exporta como ZIP o como fotos sueltas desde el menú de compartir.
*/
'use strict';
(() => {
  const VERSION = '1.2.0';
  const LISTAS = window.LISTAS;
  const TAGS = { f: 'FOTO', p: 'PREG', m: 'MED' };
  const FULL_MAX = 2400, FULL_Q = 0.84, THUMB_MAX = 360, THUMB_Q = 0.7;

  const ICON = {
    cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8.3h3.4l1.7-2.5h6.8l1.7 2.5h3.4v11H3.5z"/><circle cx="12" cy="13.5" r="3.7"/></svg>',
    gal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M3.5 16l5-5 4 4 3-3 5 5"/><circle cx="15.5" cy="9" r="1.4"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 12.5l3.6 3.6 7.4-8.2"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 10l4.5 4.5 4.5-4.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>'
  };
  const WORDMARK = 'M26.1 21Q18.5 21 12.8 18.25Q7.1 15.5 3.6 10.5L10.8 3.3Q13.7 6.9 17.4 8.7Q21.1 10.5 26.3 10.5Q32.8 10.5 36.6 7.15Q40.4 3.8 40.4 -2V-13.8L42.3 -24.4L40.4 -35.1V-48H51.4V-2Q51.4 4.9 48.2 10.05Q45 15.2 39.3 18.1Q33.6 21 26.1 21ZM25.6 -1Q19.2 -1 14.05 -4.15Q8.9 -7.3 5.95 -12.8Q3 -18.3 3 -25.1Q3 -31.9 5.95 -37.3Q8.9 -42.7 14.05 -45.85Q19.2 -49 25.6 -49Q31.3 -49 35.6 -46.7Q39.9 -44.4 42.3 -40.35Q44.7 -36.3 44.7 -30.9V-19.1Q44.7 -13.8 42.25 -9.7Q39.8 -5.6 35.5 -3.3Q31.2 -1 25.6 -1ZM27.8 -11.4Q31.8 -11.4 34.8 -13.1Q37.8 -14.8 39.45 -17.85Q41.1 -20.9 41.1 -25Q41.1 -29.1 39.45 -32.15Q37.8 -35.2 34.8 -36.9Q31.8 -38.6 27.8 -38.6Q23.8 -38.6 20.75 -36.9Q17.7 -35.2 16 -32.15Q14.3 -29.1 14.3 -25Q14.3 -21 16 -17.9Q17.7 -14.8 20.75 -13.1Q23.8 -11.4 27.8 -11.4Z M63.6 0V-48H74.6V0ZM74.6 -26.7 70.8 -28.6Q70.8 -37.7 74.85 -43.35Q78.9 -49 87.1 -49Q90.7 -49 93.6 -47.7Q96.5 -46.4 99 -43.5L91.8 -36.1Q90.5 -37.5 88.9 -38.1Q87.3 -38.7 85.2 -38.7Q80.6 -38.7 77.6 -35.8Q74.6 -32.9 74.6 -26.7Z M123 1Q116.5 1 111.25 -2.3Q106 -5.6 102.95 -11.25Q99.9 -16.9 99.9 -23.9Q99.9 -31 102.95 -36.65Q106 -42.3 111.25 -45.65Q116.5 -49 123 -49Q128.5 -49 132.75 -46.65Q137 -44.3 139.5 -40.2Q142 -36.1 142 -30.9V-17.1Q142 -11.9 139.55 -7.8Q137.1 -3.7 132.8 -1.35Q128.5 1 123 1ZM124.8 -9.4Q130.9 -9.4 134.65 -13.5Q138.4 -17.6 138.4 -24Q138.4 -28.3 136.7 -31.6Q135 -34.9 131.95 -36.75Q128.9 -38.6 124.8 -38.6Q120.8 -38.6 117.75 -36.75Q114.7 -34.9 112.95 -31.6Q111.2 -28.3 111.2 -24Q111.2 -19.7 112.95 -16.4Q114.7 -13.1 117.75 -11.25Q120.8 -9.4 124.8 -9.4ZM137.7 0V-12.9L139.6 -24.6L137.7 -36.2V-48H148.7V0Z M181 1Q174.5 1 169.26 -2.3Q164.01 -5.59 160.96 -11.25Q157.9 -16.9 157.9 -23.92Q157.9 -31.05 160.95 -36.67Q164 -42.3 169.23 -45.65Q174.46 -49 181 -49Q186.5 -49 190.75 -46.65Q195 -44.3 197.5 -40.2Q200 -36.1 200 -30.9V-17.1Q200 -11.9 197.55 -7.8Q195.1 -3.7 190.8 -1.35Q186.5 1 181 1ZM182.8 -9.4Q186.9 -9.4 189.94 -11.27Q192.98 -13.13 194.69 -16.42Q196.4 -19.7 196.4 -24Q196.4 -28.34 194.68 -31.61Q192.96 -34.88 189.93 -36.74Q186.9 -38.6 182.85 -38.6Q178.8 -38.6 175.76 -36.73Q172.72 -34.86 170.96 -31.58Q169.2 -28.29 169.2 -24Q169.2 -19.7 170.94 -16.4Q172.68 -13.11 175.77 -11.25Q178.85 -9.4 182.8 -9.4ZM206.7 0H195.7V-12.9L197.6 -24.6L195.7 -36.2V-72H206.7Z M240.9 1Q233.9 1 228.2 -2.35Q222.5 -5.7 219.15 -11.4Q215.8 -17.1 215.8 -24.1Q215.8 -31.1 219.15 -36.7Q222.5 -42.3 228.2 -45.65Q233.9 -49 240.9 -49Q248 -49 253.7 -45.7Q259.4 -42.4 262.75 -36.75Q266.1 -31.1 266.1 -24.1Q266.1 -17.1 262.75 -11.4Q259.4 -5.7 253.7 -2.35Q248 1 240.9 1ZM240.9 -9.6Q245 -9.6 248.15 -11.45Q251.3 -13.3 253.05 -16.6Q254.8 -19.9 254.8 -24.1Q254.8 -28.3 253 -31.5Q251.2 -34.7 248.1 -36.55Q245 -38.4 240.9 -38.4Q236.9 -38.4 233.75 -36.55Q230.6 -34.7 228.85 -31.5Q227.1 -28.3 227.1 -24.1Q227.1 -19.9 228.85 -16.6Q230.6 -13.3 233.75 -11.45Q236.9 -9.6 240.9 -9.6Z';
  const LOGO = '<svg class="logo" viewBox="10.5 10.5 327.2 79" role="img" aria-label="grado">' +
    '<path d="M28.568 24.907 A33 33 0 0 1 75.093 71.432" fill="none" stroke="#CF4F5E" stroke-width="13"/>' +
    '<path d="M71.432 75.093 A33 33 0 0 1 24.907 28.568" fill="none" stroke="#6FA3D8" stroke-width="13"/>' +
    '<path transform="translate(111.5 71.01) scale(0.8404)" fill="#FFFFFF" d="' + WORDMARK + '"/></svg>';

  /* ---------- utilidades ---------- */
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v == null || v === false) continue;
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k === 'html') n.innerHTML = v;
        else if (k === 'value') n.value = v;
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const c of kids.flat(Infinity)) {
      if (c == null || c === false) continue;
      n.append(typeof c === 'object' ? c : String(c));
    }
    return n;
  }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function slug(s, max) {
    const out = String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max || 40).replace(/-+$/, '');
    return out || 'sin-nombre';
  }
  const fmtDay = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  const fmtTime = new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false });
  function day(t) { return fmtDay.format(new Date(t)).replace('.', ''); }
  function time(t) { return fmtTime.format(new Date(t)); }
  function isoDay(t) {
    const d = new Date(t);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function mb(bytes) { const m = bytes / 1048576; return (m < 10 ? m.toFixed(1) : Math.round(m)) + ' MB'; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function ext(type) { return type === 'image/png' ? 'png' : type === 'image/heic' ? 'heic' : type === 'image/webp' ? 'webp' : 'jpg'; }

  let toastEl = null, toastTimer = 0;
  function toast(msg, sticky) {
    if (!toastEl) { toastEl = el('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); document.body.append(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    if (!sticky) toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2800);
  }

  function twoTap(btn, label, confirmLabel, fn) {
    let armed = 0;
    btn.textContent = label;
    btn.addEventListener('click', () => {
      if (armed) {
        clearTimeout(armed); armed = 0;
        btn.classList.remove('armed'); btn.textContent = label;
        fn();
        return;
      }
      btn.classList.add('armed'); btn.textContent = confirmLabel;
      armed = setTimeout(() => { armed = 0; btn.classList.remove('armed'); btn.textContent = label; }, 3500);
    });
    return btn;
  }

  function grow(ta) {
    if (!ta.offsetParent) return;
    ta.style.height = 'auto';
    ta.style.height = (ta.scrollHeight + 2) + 'px';
  }
  function growAll(root) { root.querySelectorAll('textarea').forEach(grow); }

  /* ---------- base de datos ---------- */
  let dbPromise = null;
  function db() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const r = indexedDB.open('grado-levantamiento', 1);
        r.onupgradeneeded = () => {
          const d = r.result;
          if (!d.objectStoreNames.contains('visits')) d.createObjectStore('visits', { keyPath: 'id' });
          if (!d.objectStoreNames.contains('photos')) d.createObjectStore('photos', { keyPath: 'id' }).createIndex('visit', 'visitId');
          if (!d.objectStoreNames.contains('files')) d.createObjectStore('files', { keyPath: 'id' });
        };
        r.onsuccess = () => { const d = r.result; d.onversionchange = () => d.close(); resolve(d); };
        r.onerror = () => reject(r.error);
        r.onblocked = () => reject(new Error('cierra otras ventanas de la app y vuelve a abrirla'));
      });
      dbPromise.catch(() => { dbPromise = null; });
    }
    return dbPromise;
  }
  function reqP(r) { return new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  function txDone(t) {
    return new Promise((res, rej) => {
      t.oncomplete = () => res();
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error || new Error('transacción cancelada'));
    });
  }
  async function dbAll(store) { const d = await db(); return reqP(d.transaction(store).objectStore(store).getAll()); }
  async function dbGet(store, key) { const d = await db(); return reqP(d.transaction(store).objectStore(store).get(key)); }
  async function dbPut(store, val) { const d = await db(); const t = d.transaction(store, 'readwrite'); t.objectStore(store).put(val); return txDone(t); }
  async function photosOf(visitId) { const d = await db(); return reqP(d.transaction('photos').objectStore('photos').index('visit').getAll(visitId)); }
  async function deletePhotos(ids) {
    if (!ids.length) return;
    const d = await db();
    const t = d.transaction(['photos', 'files'], 'readwrite');
    for (const id of ids) { t.objectStore('photos').delete(id); t.objectStore('files').delete(id); }
    return txDone(t);
  }
  async function deleteVisit(id) {
    const ph = await photosOf(id);
    const d = await db();
    const t = d.transaction(['visits', 'photos', 'files'], 'readwrite');
    t.objectStore('visits').delete(id);
    for (const p of ph) { t.objectStore('photos').delete(p.id); t.objectStore('files').delete(p.id); }
    return txDone(t);
  }
  function requestPersist() {
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* sin soporte */ }
  }

  /* ---------- modelo ---------- */
  function listOf(v) { return LISTAS[v.type] || LISTAS.hotel; }
  function areaOf(v, sec) { return listOf(v).areas.find((a) => a.id === sec.area); }
  function newVisit(name, type) {
    const v = { id: uid('v'), name, type, created: Date.now(), updated: Date.now(), exported: 0, secs: [], data: {} };
    normalize(v);
    return v;
  }
  function normalize(v) {
    const out = [], used = new Set();
    for (const a of listOf(v).areas) {
      const mine = v.secs.filter((s) => s.area === a.id);
      if (mine.length) mine.forEach((s) => { out.push(s); used.add(s); });
      else out.push({ key: a.repeat ? a.id + '-' + uid('') : a.id, area: a.id, label: '' });
    }
    v.secs.forEach((s) => { if (!used.has(s)) out.push(s); });
    v.secs = out;
    for (const s of v.secs) if (!v.data[s.key]) v.data[s.key] = { a: {}, s: {}, n: '' };
  }

  let screen = 'home';
  let cur = null;
  let curPhotos = [];
  const thumbURLs = new Map();
  const openSecs = new Set();
  let visitScroll = 0;

  function visibleSecs() { return cur.secs.filter((s) => areaOf(cur, s)); }
  function dataOf(sec) { return cur.data[sec.key] || (cur.data[sec.key] = { a: {}, s: {}, n: '' }); }
  function photosFor(secKey, itemId) {
    return curPhotos.filter((p) => p.sec === secKey && p.item === itemId).sort((a, b) => a.t - b.t);
  }
  function autoDone(sec, it) {
    if (it.k === 'f') return curPhotos.some((p) => p.sec === sec.key && p.item === it.id);
    if (it.k === 'p' || it.k === 'm') return !!(dataOf(sec).a[it.id] || '').trim();
    return false;
  }
  function status(sec, it) {
    const m = dataOf(sec).s[it.id];
    if (m === 'na') return 'na';
    if (m === 'ok') return 'ok';
    if (m === 'no') return 'pend';
    return autoDone(sec, it) ? 'ok' : 'pend';
  }
  function cycle(sec, it) {
    const d = dataOf(sec), st = status(sec, it);
    if (st === 'pend') d.s[it.id] = 'ok';
    else if (st === 'ok') d.s[it.id] = 'na';
    else if (autoDone(sec, it)) d.s[it.id] = 'no';
    else delete d.s[it.id];
  }
  function secCount(sec) {
    const a = areaOf(cur, sec);
    let done = 0, tot = 0;
    if (a) for (const it of a.items) { tot++; if (status(sec, it) !== 'pend') done++; }
    return { done, tot };
  }
  function visitCount() {
    let done = 0, tot = 0;
    for (const s of visibleSecs()) { const c = secCount(s); done += c.done; tot += c.tot; }
    return { done, tot };
  }
  function secTitle(sec) {
    const a = areaOf(cur, sec);
    if (!a) return sec.area;
    if (!a.repeat) return a.title;
    const same = cur.secs.filter((s) => s.area === a.id);
    return a.title + ' ' + (same.indexOf(sec) + 1);
  }
  function secFullTitle(sec) { return secTitle(sec) + (sec.label && sec.label.trim() ? ' (' + sec.label.trim() + ')' : ''); }
  function itemName(sec, itemId) {
    if (itemId === '_libre') return 'Foto libre';
    const a = areaOf(cur, sec);
    const it = a && a.items.find((x) => x.id === itemId);
    return it ? it.t : itemId;
  }

  /* ---------- guardado ---------- */
  let saveTimer = 0;
  function touch() {
    if (!cur) return;
    cur.updated = Date.now();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 400);
  }
  async function saveNow() {
    clearTimeout(saveTimer); saveTimer = 0;
    if (!cur) return;
    const c = visitCount();
    cur.sum = { done: c.done, tot: c.tot, photos: curPhotos.length };
    try { await dbPut('visits', cur); } catch (e) { toast('No se pudo guardar: ' + e.message); }
  }
  function flush() { return saveTimer ? saveNow() : Promise.resolve(); }

  /* ---------- fotos ---------- */
  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('formato no soportado')); };
      img.src = url;
    });
  }
  function drawTo(img, max, q) {
    const iw = img.naturalWidth, ih = img.naturalHeight;
    const s = Math.min(1, max / Math.max(iw, ih));
    const w = Math.max(1, Math.round(iw * s)), h = Math.max(1, Math.round(ih * s));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, 0, 0, w, h);
    return new Promise((resolve, reject) => c.toBlob((b) => {
      c.width = 0; c.height = 0;
      if (b) resolve({ b, w, h }); else reject(new Error('no se pudo comprimir'));
    }, 'image/jpeg', q));
  }
  async function processImage(file) {
    let loaded;
    try { loaded = await loadImage(file); } catch (e) {
      return { full: await file.arrayBuffer(), thumb: null, w: 0, h: 0, type: file.type || 'application/octet-stream' };
    }
    try {
      const full = await drawTo(loaded.img, FULL_MAX, FULL_Q);
      const th = await drawTo(loaded.img, THUMB_MAX, THUMB_Q);
      return { full: await full.b.arrayBuffer(), thumb: await th.b.arrayBuffer(), w: full.w, h: full.h, type: 'image/jpeg' };
    } finally { URL.revokeObjectURL(loaded.url); }
  }
  async function savePhoto(visitId, sec, item, file) {
    const p = await processImage(file);
    const id = uid('f');
    const meta = { id, visitId, sec, item, t: Date.now(), w: p.w, h: p.h, type: p.type, size: p.full.byteLength, thumb: p.thumb };
    const d = await db();
    const t = d.transaction(['photos', 'files'], 'readwrite');
    t.objectStore('files').put({ id, buf: p.full });
    t.objectStore('photos').put(meta);
    await txDone(t);
    return meta;
  }
  function thumbURL(p) {
    if (thumbURLs.has(p.id)) return thumbURLs.get(p.id);
    if (!p.thumb) return '';
    const u = URL.createObjectURL(new Blob([p.thumb], { type: 'image/jpeg' }));
    thumbURLs.set(p.id, u);
    return u;
  }
  function releaseThumbs() { thumbURLs.forEach((u) => URL.revokeObjectURL(u)); thumbURLs.clear(); }

  const camIn = el('input', { type: 'file', accept: 'image/*', capture: 'environment', class: 'file-in', tabindex: '-1', 'aria-hidden': 'true' });
  const galIn = el('input', { type: 'file', accept: 'image/*', multiple: true, class: 'file-in', tabindex: '-1', 'aria-hidden': 'true' });
  document.body.append(camIn, galIn);
  let photoTarget = null;
  function takePhoto(secKey, itemId, fromGallery) {
    photoTarget = { secKey, itemId, visitId: cur.id };
    (fromGallery ? galIn : camIn).click();
  }
  async function onFiles(input) {
    const files = Array.from(input.files || []);
    input.value = '';
    const t = photoTarget;
    if (!files.length || !t || !cur || cur.id !== t.visitId) return;
    const sec = cur.secs.find((s) => s.key === t.secKey);
    if (!sec) return;
    let ok = 0;
    for (let i = 0; i < files.length; i++) {
      toast(files.length > 1 ? 'Guardando foto ' + (i + 1) + ' de ' + files.length : 'Guardando foto', true);
      try {
        const meta = await savePhoto(cur.id, t.secKey, t.itemId, files[i]);
        if (!cur || cur.id !== t.visitId) return;
        curPhotos.push(meta);
        ok++;
        const d = dataOf(sec);
        if (d.s[t.itemId] === 'no') delete d.s[t.itemId];
        refreshTarget(sec, t.itemId);
      } catch (e) {
        toast('No se pudo guardar la foto: ' + e.message);
        return;
      }
    }
    toast(ok === 1 ? 'Foto guardada' : ok + ' fotos guardadas');
    touch();
  }
  camIn.addEventListener('change', () => onFiles(camIn));
  galIn.addEventListener('change', () => onFiles(galIn));

  /* ---------- pantalla encendida ---------- */
  let wakeLock = null, wantWake = false, wakeBtnEl = null;
  async function setWake(on) {
    wantWake = on;
    if (on) {
      try {
        wakeLock = await navigator.wakeLock.request('screen');
        wakeLock.addEventListener('release', () => { wakeLock = null; updateWakeBtn(); });
      } catch (e) {
        wantWake = false;
        toast('Este teléfono no deja mantener la pantalla encendida desde la app.');
      }
    } else if (wakeLock) {
      try { await wakeLock.release(); } catch (e) { /* ya liberado */ }
      wakeLock = null;
    }
    updateWakeBtn();
  }
  function updateWakeBtn() {
    if (wakeBtnEl) wakeBtnEl.textContent = wantWake && wakeLock ? 'Pantalla siempre encendida' : 'Mantener pantalla encendida';
    if (wakeBtnEl) wakeBtnEl.setAttribute('aria-pressed', String(!!(wantWake && wakeLock)));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
    else if (wantWake && !wakeLock && screen !== 'home') setWake(true);
  });
  window.addEventListener('pagehide', () => { flush(); });

  /* ---------- barra superior ---------- */
  function appBar(opts) {
    const kids = [];
    if (opts.back) kids.push(el('a', { class: 'bar-btn', href: opts.back[1], 'aria-label': 'Regresar' }, el('span', { html: ICON.back, style: 'display:inline-flex' }), opts.back[0]));
    if (opts.logo) kids.push(el('span', { html: LOGO, style: 'display:inline-flex' }), el('span', { class: 'bar-app', text: 'Levantamiento' }));
    kids.push(opts.title ? el('span', { class: 'bar-title', text: opts.title }) : el('span', { class: 'spacer' }));
    if (opts.action) kids.push(el('a', { class: 'bar-btn bar-act', href: opts.action[1], text: opts.action[0] }));
    return el('header', { class: 'bar' }, el('div', { class: 'bar-in' }, kids));
  }

  /* ---------- inicio ---------- */
  const app = document.getElementById('app');
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  async function showHome() {
    screen = 'home';
    if (cur) { releaseThumbs(); cur = null; curPhotos = []; openSecs.clear(); }
    if (wakeLock) setWake(false);
    let visits = [];
    try { visits = await dbAll('visits'); } catch (e) { toast('No se pudo leer el teléfono: ' + e.message); }
    visits.sort((a, b) => b.created - a.created);

    let type = 'hotel';
    const nameIn = el('input', { class: 'in', type: 'text', placeholder: 'Nombre del hotel o club', autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'go', 'aria-label': 'Nombre del hotel o club' });
    const segBtns = [['hotel', 'Hotel'], ['club', 'Club']].map(([v, t]) => el('button', { type: 'button', 'aria-pressed': String(v === type), text: t, onclick: () => { type = v; segBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v))); } }));
    segBtns[0].dataset.v = 'hotel'; segBtns[1].dataset.v = 'club';
    async function create() {
      const name = nameIn.value.trim();
      if (!name) { nameIn.classList.add('err'); nameIn.focus(); return; }
      const v = newVisit(name, type);
      cur = v; curPhotos = [];
      const c = visitCount();
      v.sum = { done: c.done, tot: c.tot, photos: 0 };
      cur = null;
      try { await dbPut('visits', v); } catch (e) { toast('No se pudo crear la visita: ' + e.message); return; }
      requestPersist();
      location.hash = '#v-' + encodeURIComponent(v.id);
    }
    nameIn.addEventListener('input', () => nameIn.classList.remove('err'));
    nameIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); create(); } });

    const parts = [];
    if (!standalone) {
      parts.push(el('div', { class: 'note-box' },
        el('b', { text: 'Instálala antes de la visita' }),
        isIOS
          ? 'En Safari toca Compartir y luego "Agregar a inicio". Ábrela una vez desde el ícono con internet y a partir de ahí funciona sin señal. Úsala siempre desde el ícono: lo que guardes aquí en Safari no aparece en el ícono.'
          : 'En el menú del navegador elige "Instalar app" o "Agregar a pantalla de inicio". Ábrela una vez con internet y a partir de ahí funciona sin señal.'));
    }
    parts.push(el('h2', { class: 'h', text: 'Nueva visita' }),
      el('div', { class: 'stack' }, nameIn, el('div', { class: 'seg', role: 'group', 'aria-label': 'Tipo' }, segBtns),
        el('button', { class: 'btn pri wide', type: 'button', text: 'Empezar visita', onclick: create })));

    parts.push(el('h2', { class: 'h', text: 'Visitas en este teléfono' }));
    if (!visits.length) parts.push(el('p', { class: 'empty', text: 'Todavía no hay visitas.' }));
    else {
      parts.push(el('div', null, visits.map((v) => {
        const s = v.sum || { done: 0, tot: 0, photos: 0 };
        const pct = s.tot ? Math.round(s.done / s.tot * 100) : 0;
        return el('a', { class: 'card', href: '#v-' + encodeURIComponent(v.id) },
          el('div', { class: 'card-t', text: v.name }),
          el('div', { class: 'card-m', text: (listOf(v).label) + ', ' + day(v.created) }),
          el('div', { class: 'meter' }, el('i', { style: 'width:' + pct + '%' })),
          el('div', { class: 'card-r' },
            el('span', { text: s.done + ' de ' + s.tot + ' renglones, ' + plural(s.photos || 0, 'foto', 'fotos') }),
            v.exported
              ? el('span', { class: 'muted', text: 'Exportada ' + day(v.exported) + ', ' + time(v.exported) })
              : el('span', { class: (s.photos || s.done) ? 'warn' : 'muted', text: 'Sin exportar' })));
      })));
    }

    const swLine = el('p', { id: 'sw-st', text: offlineText() });
    const storeLine = el('p', { id: 'store-st' });
    parts.push(el('div', { class: 'status' }, swLine, storeLine,
      el('p', { text: 'Las fotos se quedan en este teléfono hasta que las exportes; no se guardan en tu carrete. Versión ' + VERSION + '.' })));

    app.replaceChildren(appBar({ logo: true }), el('main', { class: 'wrap' }, parts));
    window.scrollTo(0, 0);
    if (navigator.storage && navigator.storage.estimate) {
      navigator.storage.estimate().then((e) => { storeLine.textContent = 'Usado en este teléfono: ' + mb(e.usage || 0) + '.'; }).catch(() => {});
    }
  }
  function offlineText() {
    if (!('serviceWorker' in navigator)) return 'Este navegador no permite usar la app sin señal.';
    return navigator.serviceWorker.controller ? 'Lista para usarse sin señal.' : 'Preparando para usarse sin señal. Déjala abierta unos segundos con internet.';
  }

  /* ---------- visita ---------- */
  async function loadVisit(id) {
    if (cur && cur.id === id) return true;
    releaseThumbs(); openSecs.clear();
    let v = null;
    try { v = await dbGet('visits', id); } catch (e) { toast('No se pudo leer la visita: ' + e.message); }
    if (!v) { cur = null; return false; }
    normalize(v);
    cur = v;
    try { curPhotos = await photosOf(id); } catch (e) { curPhotos = []; toast('No se pudieron leer las fotos: ' + e.message); }
    const first = visibleSecs().find((s) => { const c = secCount(s); return c.done < c.tot; });
    if (first) openSecs.add(first.key);
    visitScroll = 0;
    return true;
  }

  function renderVisit() {
    screen = 'visit';
    const progT = el('span', { class: 'prog-t', id: 'prog-t' });
    const meter = el('div', { class: 'meter' }, el('i', { id: 'prog-m' }));
    const progKids = [progT];
    wakeBtnEl = null;
    if ('wakeLock' in navigator) {
      wakeBtnEl = el('button', { class: 'btn sm', type: 'button', onclick: () => setWake(!(wantWake && wakeLock)) });
      progKids.push(wakeBtnEl);
    }
    progKids.push(meter);
    const legend = el('p', { class: 'legend' },
      el('span', { class: 'tag', text: 'FOTO' }), 'tomar foto  ',
      el('span', { class: 'tag', text: 'PREG' }), 'preguntar  ',
      el('span', { class: 'tag', text: 'MED' }), 'medir. ',
      'En cada foto puedes usar la cámara o elegir de la galería. Toca el círculo para marcar hecho o no aplica. Para dictar, usa el micrófono del teclado.');

    const secsEl = el('div', { class: 'secs' });
    const vis = visibleSecs();
    vis.forEach((s, i) => {
      secsEl.append(renderSec(s, i + 1));
      const a = areaOf(cur, s);
      const next = vis[i + 1];
      if (a.repeat && (!next || next.area !== a.id)) secsEl.append(addBtn(a));
    });

    const foot = el('div', { class: 'foot' },
      el('a', { class: 'btn pri wide', href: '#x-' + encodeURIComponent(cur.id), text: 'Ver lo que falta y exportar' }));

    app.replaceChildren(appBar({ back: ['Visitas', '#'], title: cur.name, action: ['Exportar', '#x-' + encodeURIComponent(cur.id)] }),
      el('main', { class: 'wrap' }, el('div', { class: 'prog' }, progKids), legend, secsEl, foot));
    updateWakeBtn();
    updateProgress();
    growAll(app);
  }

  function renderSec(s, n) {
    const a = areaOf(cur, s), d = dataOf(s);
    const isOpen = openSecs.has(s.key);
    const sub = el('small', { class: 'sec-sub', text: (s.label || '').trim() });
    const cnt = el('span', { class: 'sec-c' });
    const head = el('button', { class: 'sec-h', type: 'button', 'aria-expanded': String(isOpen) },
      el('span', { class: 'sec-n', text: String(n) }),
      el('span', { class: 'sec-t' }, el('span', { text: secTitle(s) }), sub),
      cnt,
      el('span', { class: 'chev', html: ICON.chev }));
    const body = el('div', { class: 'sec-b', hidden: !isOpen });
    head.addEventListener('click', () => {
      const opening = body.hidden;
      body.hidden = !opening;
      head.setAttribute('aria-expanded', String(opening));
      if (opening) { openSecs.add(s.key); growAll(body); } else openSecs.delete(s.key);
    });

    if (a.hint) body.append(el('p', { class: 'hint', text: a.hint }));
    if (a.repeat) {
      const inp = el('input', { class: 'in', type: 'text', placeholder: a.labelHint || 'Nombre o ubicación', value: s.label || '', autocapitalize: 'sentences', 'aria-label': 'Nombre o ubicación' });
      inp.addEventListener('input', () => { s.label = inp.value; sub.textContent = inp.value.trim(); touch(); });
      body.append(el('div', { class: 'labelrow' }, inp));
    }
    body.append(el('ul', { class: 'items' }, a.items.map((it) => renderItem(s, it))));

    const note = el('textarea', { class: 'note', rows: '3', placeholder: 'Escribe o dicta', value: d.n || '' });
    note.addEventListener('input', () => { d.n = note.value; grow(note); touch(); });
    const freeBox = el('div', { class: 'thumbs free-th' });
    body.append(el('div', { class: 'free' },
      el('label', { class: 'lbl', text: a.noteLabel || 'Notas de esta área' }), note,
      freeBox,
      el('div', { class: 'free-b' },
        el('button', { class: 'btn sm', type: 'button', onclick: () => takePhoto(s.key, '_libre', false) }, el('span', { class: 'ico', html: ICON.cam }), 'Foto libre'),
        el('button', { class: 'btn sm', type: 'button', onclick: () => takePhoto(s.key, '_libre', true) }, el('span', { class: 'ico', html: ICON.gal }), 'De la galería'))));

    if (a.repeat && cur.secs.filter((x) => x.area === a.id).length > 1) {
      const rm = twoTap(el('button', { class: 'btn sm danger rm', type: 'button' }), a.remove || 'Quitar', 'Toca otra vez: se borran sus datos y fotos', () => removeSec(s));
      body.append(rm);
    }

    const secEl = el('section', { class: 'sec', 'data-key': s.key }, head, body);
    fillThumbs(freeBox, s.key, '_libre', null);
    refreshSecHead(s, secEl);
    return secEl;
  }

  function renderItem(s, it) {
    const li = el('li', { class: 'it k-' + it.k, 'data-id': it.id });
    const st = el('button', { class: 'st', type: 'button', 'aria-label': 'Cambiar estado: hecho, no aplica o pendiente', html: ICON.check });
    st.addEventListener('click', () => { cycle(s, it); refreshItem(s, it.id, true); touch(); });
    const main = el('div', { class: 'it-m' },
      el('p', { class: 'it-t' }, TAGS[it.k] ? el('span', { class: 'tag', text: TAGS[it.k] }) : null, it.t));
    li.append(st, main);
    if (it.k === 'f') {
      const box = el('div', { class: 'thumbs' });
      const cntEl = el('span', { class: 'cnt' });
      const d = dataOf(s);
      const cmt = el('textarea', { class: 'ans cmt', rows: '1', placeholder: 'Comentario', 'aria-label': 'Comentario', value: d.a[it.id] || '' });
      cmt.addEventListener('input', () => { d.a[it.id] = cmt.value; grow(cmt); touch(); });
      main.append(box, cmt);
      li.append(el('div', { class: 'acts' },
        el('button', { class: 'cam', type: 'button', 'aria-label': 'Tomar foto', onclick: () => takePhoto(s.key, it.id, false) },
          el('span', { class: 'ico', html: ICON.cam }), cntEl),
        el('button', { class: 'cam gal', type: 'button', 'aria-label': 'Elegir de la galería', onclick: () => takePhoto(s.key, it.id, true) },
          el('span', { class: 'ico', html: ICON.gal }))));
      fillThumbs(box, s.key, it.id, cntEl);
    } else if (it.k === 'p' || it.k === 'm') {
      const d = dataOf(s);
      const ta = el('textarea', { class: 'ans', rows: '1', placeholder: it.k === 'm' ? 'Valor y unidad' : 'Respuesta', value: d.a[it.id] || '' });
      ta.addEventListener('input', () => {
        const was = !!(d.a[it.id] || '').trim();
        d.a[it.id] = ta.value;
        if (!was && ta.value.trim() && d.s[it.id] === 'no') delete d.s[it.id];
        grow(ta);
        refreshItem(s, it.id, true);
        touch();
      });
      main.append(ta);
    }
    li.dataset.st = status(s, it);
    return li;
  }

  function fillThumbs(box, secKey, itemId, cntEl) {
    if (!box) return;
    const ph = photosFor(secKey, itemId);
    box.replaceChildren(...ph.map((p) => el('button', { class: 'th', type: 'button', 'aria-label': 'Ver foto', onclick: () => viewPhoto(p) },
      el('img', { src: thumbURL(p), alt: '', loading: 'lazy' }))));
    box.hidden = !ph.length;
    if (cntEl) cntEl.textContent = ph.length ? String(ph.length) : '';
  }

  function secEl(s) { return app.querySelector('.sec[data-key="' + CSS.escape(s.key) + '"]'); }
  function refreshTarget(s, itemId) {
    if (itemId === '_libre') {
      const se = secEl(s);
      if (se) fillThumbs(se.querySelector('.free-th'), s.key, '_libre', null);
      if (se) refreshSecHead(s, se);
      updateProgress();
    } else refreshItem(s, itemId, false);
  }
  function refreshItem(s, itemId, skipThumbs) {
    const se = secEl(s);
    if (!se) return;
    const li = se.querySelector('.it[data-id="' + CSS.escape(itemId) + '"]');
    const a = areaOf(cur, s);
    const it = a && a.items.find((x) => x.id === itemId);
    if (li && it) {
      li.dataset.st = status(s, it);
      if (it.k === 'f' && !skipThumbs) fillThumbs(li.querySelector('.thumbs'), s.key, it.id, li.querySelector('.cnt'));
    }
    refreshSecHead(s, se);
    updateProgress();
  }
  function refreshSecHead(s, se) {
    const c = secCount(s);
    const nph = curPhotos.filter((p) => p.sec === s.key).length;
    const cnt = se.querySelector('.sec-c');
    cnt.replaceChildren(document.createTextNode(c.done + ' de ' + c.tot));
    if (nph) cnt.append(el('br'), plural(nph, 'foto', 'fotos'));
    se.classList.toggle('done', c.tot > 0 && c.done === c.tot);
  }
  function updateProgress() {
    const t = document.getElementById('prog-t');
    if (!t) return;
    const c = visitCount();
    t.textContent = c.done + ' de ' + c.tot + ' renglones, ' + plural(curPhotos.length, 'foto', 'fotos');
    const m = document.getElementById('prog-m');
    if (m) m.style.width = (c.tot ? Math.round(c.done / c.tot * 100) : 0) + '%';
  }

  function addBtn(a) {
    return el('button', { class: 'btn add', type: 'button', text: '+ ' + (a.add || 'Agregar otro'), onclick: () => {
      const key = a.id + '-' + uid('');
      const last = cur.secs.map((x) => x.area).lastIndexOf(a.id);
      cur.secs.splice(last + 1, 0, { key, area: a.id, label: '' });
      cur.data[key] = { a: {}, s: {}, n: '' };
      openSecs.add(key);
      touch();
      const y = window.scrollY;
      renderVisit();
      window.scrollTo(0, y);
      const se = app.querySelector('.sec[data-key="' + CSS.escape(key) + '"]');
      if (se) { se.scrollIntoView({ block: 'start' }); window.scrollBy(0, -64); const inp = se.querySelector('.labelrow .in'); if (inp) inp.focus({ preventScroll: true }); }
    } });
  }
  async function removeSec(s) {
    const ids = curPhotos.filter((p) => p.sec === s.key).map((p) => p.id);
    try { await deletePhotos(ids); } catch (e) { toast('No se pudo borrar: ' + e.message); return; }
    ids.forEach((id) => { const u = thumbURLs.get(id); if (u) URL.revokeObjectURL(u); thumbURLs.delete(id); });
    curPhotos = curPhotos.filter((p) => p.sec !== s.key);
    cur.secs = cur.secs.filter((x) => x !== s);
    delete cur.data[s.key];
    openSecs.delete(s.key);
    touch();
    const y = window.scrollY;
    renderVisit();
    window.scrollTo(0, y);
    toast('Se quitó');
  }

  /* ---------- visor ---------- */
  async function viewPhoto(p) {
    let rec = null;
    try { rec = await dbGet('files', p.id); } catch (e) { /* abajo */ }
    if (!rec) { toast('No encontré esa foto.'); return; }
    const url = URL.createObjectURL(new Blob([rec.buf], { type: p.type || 'image/jpeg' }));
    const s = cur.secs.find((x) => x.key === p.sec);
    const a = s && areaOf(cur, s);
    const opts = [['_libre', 'Foto libre']].concat(a ? a.items.filter((i) => i.k === 'f').map((i) => [i.id, i.t]) : []);
    const sel = el('select', { class: 'in', 'aria-label': 'Renglón de la foto' },
      opts.map(([v, t]) => el('option', { value: v, text: t, selected: v === p.item })));
    const close = () => { URL.revokeObjectURL(url); ov.remove(); document.body.classList.remove('viewing'); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    sel.addEventListener('change', async () => {
      const old = p.item;
      p.item = sel.value;
      try { await dbPut('photos', p); } catch (e) { p.item = old; sel.value = old; toast('No se pudo mover: ' + e.message); return; }
      const d = dataOf(s);
      if (d.s[p.item] === 'no') delete d.s[p.item];
      refreshTarget(s, old); refreshTarget(s, p.item);
      touch();
      toast('Foto movida');
    });
    const del = twoTap(el('button', { class: 'btn danger', type: 'button' }), 'Borrar foto', 'Toca otra vez', async () => {
      try { await deletePhotos([p.id]); } catch (e) { toast('No se pudo borrar: ' + e.message); return; }
      const u = thumbURLs.get(p.id); if (u) URL.revokeObjectURL(u); thumbURLs.delete(p.id);
      curPhotos = curPhotos.filter((x) => x !== p);
      close();
      if (s) refreshTarget(s, p.item);
      touch();
      toast('Foto borrada');
    });
    const ov = el('div', { class: 'viewer', role: 'dialog', 'aria-label': 'Foto' },
      el('img', { src: url, alt: '' }),
      el('div', { class: 'viewer-b' },
        el('p', { class: 'viewer-c', text: (s ? secFullTitle(s) : '') + ', ' + time(p.t) }),
        sel,
        el('div', { class: 'row' }, del, el('button', { class: 'btn', type: 'button', text: 'Cerrar', onclick: close }))));
    document.body.append(ov);
    document.body.classList.add('viewing');
    document.addEventListener('keydown', onKey);
  }

  /* ---------- resumen y exportación ---------- */
  function missingList() {
    const out = [];
    for (const s of visibleSecs()) {
      const a = areaOf(cur, s);
      const items = a.items.filter((it) => status(s, it) === 'pend').map((it) => it.t);
      if (items.length) out.push({ title: secFullTitle(s), items });
    }
    return out;
  }
  function summaryText() {
    const c = visitCount();
    const L = [];
    L.push('Levantamiento: ' + cur.name);
    L.push('Tipo: ' + listOf(cur).label);
    L.push('Fecha: ' + day(cur.created) + ', de ' + time(cur.created) + ' a ' + time(cur.updated));
    L.push('Avance: ' + c.done + ' de ' + c.tot + ' renglones, ' + plural(curPhotos.length, 'foto', 'fotos'));
    visibleSecs().forEach((s, i) => {
      const a = areaOf(cur, s), d = dataOf(s);
      L.push('');
      L.push((i + 1) + '. ' + secFullTitle(s).toUpperCase());
      for (const it of a.items) {
        const st = status(s, it);
        const mark = st === 'ok' ? '[x]' : st === 'na' ? '[-]' : '[ ]';
        const nph = it.k === 'f' ? photosFor(s.key, it.id).length : 0;
        L.push(mark + ' ' + it.t + (nph ? ' (' + plural(nph, 'foto', 'fotos') + ')' : '') + (st === 'na' ? ' (no aplica)' : ''));
        const ans = (d.a[it.id] || '').trim();
        if (ans) ans.split('\n').forEach((line) => L.push('    ' + line));
      }
      const nfree = photosFor(s.key, '_libre').length;
      if (nfree) L.push('Fotos libres: ' + nfree);
      if ((d.n || '').trim()) { L.push((a.noteLabel || 'Notas') + ':'); d.n.trim().split('\n').forEach((line) => L.push('    ' + line)); }
    });
    const miss = missingList();
    L.push('');
    L.push('LO QUE FALTÓ');
    if (!miss.length) L.push('Nada pendiente.');
    miss.forEach((m) => L.push(m.title + ': ' + m.items.join('; ')));
    return L.join('\n');
  }
  function photoPlan() {
    const out = [];
    visibleSecs().forEach((s, i) => {
      const a = areaOf(cur, s);
      const folder = [String(i + 1).padStart(2, '0'), slug(secTitle(s)), (s.label || '').trim() ? slug(s.label, 24) : ''].filter(Boolean).join('_');
      const order = a.items.filter((x) => x.k === 'f').map((x) => x.id).concat('_libre');
      const mine = curPhotos.filter((p) => p.sec === s.key);
      const groups = order.map((id) => [id, mine.filter((p) => p.item === id)]);
      groups.push(['_otra', mine.filter((p) => !order.includes(p.item))]);
      for (const [id, list] of groups) {
        list.sort((x, y) => x.t - y.t).forEach((p, k) => {
          const name = (id === '_libre' ? 'libre' : id === '_otra' ? 'otra' : id) + '_' + (k + 1) + '.' + ext(p.type);
          out.push({ p, folder, name, flat: folder + '_' + name, sec: s, item: id });
        });
      }
    });
    return out;
  }
  function dataJSON(plan) {
    const byPhoto = new Map(plan.map((x) => [x.p.id, 'fotos/' + x.folder + '/' + x.name]));
    return {
      app: 'Levantamiento Grado', version: VERSION, exportado: new Date().toISOString(),
      visita: { nombre: cur.name, tipo: listOf(cur).label, inicio: new Date(cur.created).toISOString(), ultima_edicion: new Date(cur.updated).toISOString() },
      secciones: visibleSecs().map((s, i) => {
        const a = areaOf(cur, s), d = dataOf(s);
        return {
          n: i + 1, titulo: secTitle(s), nombre: (s.label || '').trim(),
          renglones: a.items.map((it) => ({
            id: it.id, tipo: TAGS[it.k] || 'CIERRE', texto: it.t,
            estado: { ok: 'hecho', na: 'no aplica', pend: 'pendiente' }[status(s, it)],
            respuesta: it.k !== 'f' ? ((d.a[it.id] || '').trim() || undefined) : undefined,
            comentario: it.k === 'f' ? ((d.a[it.id] || '').trim() || undefined) : undefined,
            fotos: it.k === 'f' ? photosFor(s.key, it.id).map((p) => byPhoto.get(p.id)) : undefined
          })),
          notas: (d.n || '').trim(),
          fotos_libres: photosFor(s.key, '_libre').map((p) => byPhoto.get(p.id))
        };
      }),
      fotos: plan.map((x) => ({ archivo: byPhoto.get(x.p.id), seccion: secFullTitle(x.sec), renglon: itemName(x.sec, x.item), hora: new Date(x.p.t).toISOString(), ancho: x.p.w, alto: x.p.h }))
    };
  }
  async function buildZip(onPct) {
    await flush();
    if (!window.JSZip) throw new Error('falta el componente de ZIP');
    const zip = new window.JSZip();
    const base = slug(cur.name, 48) + '_' + isoDay(cur.created);
    const root = zip.folder(base);
    const plan = photoPlan();
    root.file('resumen.txt', summaryText());
    root.file('datos.json', JSON.stringify(dataJSON(plan), null, 2));
    let i = 0;
    for (const x of plan) {
      const rec = await dbGet('files', x.p.id);
      if (rec) root.file('fotos/' + x.folder + '/' + x.name, rec.buf, { binary: true, date: new Date(x.p.t) });
      i++;
      onPct(Math.round(i / Math.max(1, plan.length) * 40));
    }
    const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' }, (m) => onPct(40 + Math.round(m.percent * 0.6)));
    return new File([blob], base + '.zip', { type: 'application/zip' });
  }
  async function buildLoose(onPct) {
    await flush();
    const plan = photoPlan();
    const files = [];
    let i = 0;
    for (const x of plan) {
      const rec = await dbGet('files', x.p.id);
      if (rec) files.push(new File([rec.buf], x.flat, { type: x.p.type || 'image/jpeg', lastModified: x.p.t }));
      i++;
      onPct(Math.round(i / Math.max(1, plan.length) * 100));
    }
    return files;
  }
  function canShareFiles(files) {
    try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files })); } catch (e) { return false; }
  }
  function download(file) {
    const u = URL.createObjectURL(file);
    const a = el('a', { href: u, download: file.name, style: 'display:none' });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  async function shareFiles(files) {
    if (canShareFiles(files)) {
      try {
        await navigator.share({ files, title: cur.name });
        markExported();
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
        toast('No se abrió el menú de compartir (' + (e && e.message) + '). Se descarga en su lugar.');
      }
    }
    files.forEach(download);
    markExported();
  }
  function markExported() {
    if (!cur) return;
    cur.exported = Date.now();
    touch();
    const dd = document.getElementById('exp-dd');
    if (dd) { dd.textContent = day(cur.exported) + ', ' + time(cur.exported); dd.classList.remove('warn'); }
  }
  function copyText(text, btn) {
    const label = btn.textContent;
    const ok = () => { btn.textContent = 'Copiado'; setTimeout(() => { btn.textContent = label; }, 1600); };
    const fallback = () => {
      const ta = el('textarea', { value: text, readonly: true, style: 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0' });
      document.body.append(ta);
      ta.select(); ta.setSelectionRange(0, text.length);
      let r = false;
      try { r = document.execCommand('copy'); } catch (e) { r = false; }
      ta.remove();
      if (r) ok(); else toast('No se pudo copiar.');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fallback);
    else fallback();
  }

  function renderExport() {
    screen = 'export';
    const c = visitCount();
    const bytes = curPhotos.reduce((s, p) => s + (p.size || 0), 0);
    const miss = missingList();

    const nameIn = el('input', { class: 'in', type: 'text', value: cur.name, 'aria-label': 'Nombre de la visita' });
    nameIn.addEventListener('input', () => { if (nameIn.value.trim()) { cur.name = nameIn.value.trim(); touch(); } });

    const copyBtn = el('button', { class: 'btn wide', type: 'button', text: 'Copiar resumen en texto' });
    copyBtn.addEventListener('click', () => copyText(summaryText(), copyBtn));

    let zipFile = null;
    const zipLabel = 'Preparar ZIP con fotos y resumen';
    const zipBtn = el('button', { class: 'btn pri wide', type: 'button', text: zipLabel });
    zipBtn.addEventListener('click', async () => {
      if (zipFile) { shareFiles([zipFile]); return; }
      zipBtn.disabled = true; zipBtn.textContent = 'Preparando';
      try {
        zipFile = await buildZip((pct) => { zipBtn.textContent = 'Preparando ' + pct + '%'; });
        zipBtn.textContent = (canShareFiles([zipFile]) ? 'Compartir ZIP' : 'Descargar ZIP') + ' (' + mb(zipFile.size) + ')';
      } catch (e) {
        zipBtn.textContent = zipLabel;
        toast('No se pudo preparar el ZIP: ' + e.message);
      } finally { zipBtn.disabled = false; }
    });

    const parts = [
      el('h2', { class: 'h', text: 'Visita' }),
      el('div', { class: 'stack' }, nameIn,
        el('dl', { class: 'kv' },
          el('dt', { text: 'Tipo' }), el('dd', { text: listOf(cur).label }),
          el('dt', { text: 'Fecha' }), el('dd', { text: day(cur.created) + ', de ' + time(cur.created) + ' a ' + time(cur.updated) }),
          el('dt', { text: 'Avance' }), el('dd', { text: c.done + ' de ' + c.tot + ' renglones' }),
          el('dt', { text: 'Fotos' }), el('dd', { text: plural(curPhotos.length, 'foto', 'fotos') + ', ' + mb(bytes) }),
          el('dt', { text: 'Exportada' }), el('dd', { id: 'exp-dd', class: cur.exported ? null : 'warn', text: cur.exported ? day(cur.exported) + ', ' + time(cur.exported) : 'Todavía no' }))),
      el('h2', { class: 'h', text: 'Exportar' }),
      el('div', { class: 'stack' },
        zipBtn,
        el('p', { class: 'small', text: 'El ZIP trae las fotos ordenadas por área, el resumen y un archivo de datos. Desde el menú de compartir guárdalo en Drive o en Archivos, o mándalo por correo.' }))
    ];
    const exportStack = parts[parts.length - 1];

    const sampleFile = (typeof File === 'function') ? new File([''], 'x.jpg', { type: 'image/jpeg' }) : null;
    if (curPhotos.length && sampleFile && canShareFiles([sampleFile])) {
      let loose = null;
      const looseLabel = 'Preparar fotos sueltas';
      const looseBtn = el('button', { class: 'btn wide', type: 'button', text: looseLabel });
      looseBtn.addEventListener('click', async () => {
        if (loose) { shareFiles(loose); return; }
        looseBtn.disabled = true; looseBtn.textContent = 'Preparando';
        try {
          loose = await buildLoose((pct) => { looseBtn.textContent = 'Preparando ' + pct + '%'; });
          looseBtn.textContent = 'Compartir ' + plural(loose.length, 'foto', 'fotos');
        } catch (e) {
          looseBtn.textContent = looseLabel;
          toast('No se pudieron preparar las fotos: ' + e.message);
        } finally { looseBtn.disabled = false; }
      });
      exportStack.append(looseBtn,
        el('p', { class: 'small', text: 'Fotos sueltas sirve para guardarlas en tu carrete o subirlas a una carpeta de Drive. El nombre de cada archivo dice el área y el renglón.' }));
    }
    exportStack.append(copyBtn);
    parts.push(el('h2', { class: 'h', text: 'Lo que falta' }),
      miss.length
        ? el('div', { class: 'miss' }, miss.map((m) => [el('h3', { text: m.title }), el('ul', null, m.items.map((t) => el('li', { text: t })))]))
        : el('p', { class: 'empty', text: 'Nada pendiente.' }));

    const delBtn = twoTap(el('button', { class: 'btn danger wide', type: 'button' }), 'Borrar esta visita y sus fotos', 'Toca otra vez para borrar todo', async () => {
      const id = cur.id;
      clearTimeout(saveTimer); saveTimer = 0;
      try { await deleteVisit(id); } catch (e) { toast('No se pudo borrar: ' + e.message); return; }
      releaseThumbs(); cur = null; curPhotos = [];
      location.hash = '';
      toast('Visita borrada');
    });
    parts.push(el('h2', { class: 'h', text: 'Cuando ya la tengas exportada' }), delBtn);

    app.replaceChildren(appBar({ back: ['Recorrido', '#v-' + encodeURIComponent(cur.id)], title: 'Exportar' }), el('main', { class: 'wrap' }, parts));
    window.scrollTo(0, 0);
  }

  /* ---------- rutas ---------- */
  let routing = Promise.resolve();
  function route() { routing = routing.then(doRoute, doRoute); return routing; }
  async function doRoute() {
    if (screen === 'visit') visitScroll = window.scrollY;
    await flush();
    const h = location.hash;
    let m = h.match(/^#([vx])-(.+)$/);
    if (m) {
      const id = decodeURIComponent(m[2]);
      const wasSame = cur && cur.id === id;
      const ok = await loadVisit(id);
      if (!ok) { toast('No encontré esa visita.'); history.replaceState(null, '', location.pathname); return showHome(); }
      if (m[1] === 'x') return renderExport();
      renderVisit();
      window.scrollTo(0, wasSame ? visitScroll : 0);
      return;
    }
    return showHome();
  }
  window.addEventListener('hashchange', route);

  /* ---------- service worker ---------- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    const hadController = !!navigator.serviceWorker.controller;
    let swReg = null;
    const checkUpdate = () => { if (swReg && navigator.onLine !== false) swReg.update().catch(() => {}); };
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
      .then((r) => { swReg = r; checkUpdate(); })
      .catch((e) => console.warn('sw', e));
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(); });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      const s = document.getElementById('sw-st');
      if (s) s.textContent = offlineText();
      if (hadController) showUpdateBar();
    });
  }
  function showUpdateBar() {
    if (document.getElementById('upd')) return;
    const btn = el('button', { class: 'btn sm', type: 'button', text: 'Actualizar' });
    btn.addEventListener('click', async () => { btn.disabled = true; await flush(); location.reload(); });
    document.body.append(el('div', { class: 'upd', id: 'upd', role: 'status' }, el('span', { text: 'Hay una versión nueva de la app.' }), btn));
    document.body.classList.add('has-upd');
  }

  route();
})();
