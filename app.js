/* ClipForm — workout clip vault & gym tracker. Design: Stitch "ClipForm Design System". */
(function () {
'use strict';

/* ================= constants ================= */
const PARTS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Glutes', 'Core', 'Full body', 'Cardio', 'Mobility'];
const UPPER = ['Chest', 'Back', 'Shoulders', 'Arms'], LOWER = ['Legs', 'Glutes'];
const COVER = { Chest: 'img/chest.webp', Back: 'img/back.webp', Legs: 'img/legs.webp', Shoulders: 'img/shoulders.webp' };
const ICON = { Chest: 'sports_gymnastics', Back: 'rowing', Legs: 'directions_run', Shoulders: 'accessibility_new', Arms: 'fitness_center', Glutes: 'airline_seat_recline_normal', Core: 'self_improvement', 'Full body': 'sprint', Cardio: 'monitor_heart', Mobility: 'sports_martial_arts' };
const PLAT = {
  tiktok: { name: 'TikTok', icon: 'music_note' },
  instagram: { name: 'Instagram', icon: 'photo_camera' },
  facebook: { name: 'Facebook', icon: 'groups' },
  youtube: { name: 'YouTube', icon: 'smart_display' },
  red: { name: 'RedNote', icon: 'menu_book' },
  file: { name: 'My video', icon: 'videocam' },
  link: { name: 'Link', icon: 'link' }
};
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAYS_LONG = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/* class snippets taken from the Stitch components */
const C = {
  btnP: 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change ease-state-change',
  btnS: 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change',
  icon: 'inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container transition-colors duration-state-change ease-state-change shrink-0',
  chipOn: 'inline-flex items-center justify-center min-h-[36px] px-4 py-1.5 rounded-full bg-light-primary text-light-on-primary shrink-0 transition-colors duration-state-change ease-state-change',
  chipOff: 'inline-flex items-center justify-center min-h-[36px] px-4 py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container shrink-0 transition-colors duration-state-change ease-state-change',
  card: 'w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant',
  input: 'w-full min-h-[44px] px-3.5 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary',
  pill: 'inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-light-inverse-surface text-light-inverse-on-surface',
  h1: 'font-headline text-headline-md text-light-on-surface',
  hl: 'font-headline text-headline-lg text-light-on-surface',
  sub: 'font-body text-body-sm text-light-on-surface-variant tabular-nums',
  lab: 'font-label text-label-lg text-light-on-surface',
  mono: 'font-mono text-mono-sm tabular-nums'
};

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ms = (n, extra = '') => `<span class="material-symbols-outlined ${extra}" aria-hidden="true">${n}</span>`;
const fmt = s => { s = Math.max(0, Math.round(+s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const fmt2 = s => { s = Math.max(0, Math.ceil(+s || 0)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
const kg = n => (Math.round(n * 10) / 10).toLocaleString();
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => ymd(new Date());
const dayIdx = (d = new Date()) => (d.getDay() + 6) % 7;
const weekStart = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - dayIdx(x)); return x; };
const safeUrl = u => /^https:\/\//i.test(u || '') ? u : '';
function toast(t) { const e = $('#toast'); e.textContent = t; e.style.opacity = 1; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.opacity = 0, 2400); }

/* ================= storage ================= */
const KEY = 'clipform.v1';
const S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
S.clips = S.clips || []; S.routines = S.routines || []; S.logs = S.logs || []; S.rest = S.rest || 90; S.parts = S.parts || []; S.alias = S.alias || {};
if (!S.partList) S.partList = [...PARTS, ...S.parts.filter(p => !PARTS.includes(p))];
const base = p => S.alias[p] || p;
const allParts = () => { const extra = S.clips.map(c => c.part).filter(p => p && !S.partList.includes(p)); return [...S.partList, ...new Set(extra)]; };
function save() { if (window.__cfSync) window.__cfSync.schedule(); try { localStorage.setItem(KEY, JSON.stringify({ clips: S.clips, routines: S.routines, logs: S.logs, rest: S.rest, parts: S.parts, partList: S.partList, alias: S.alias, gym: S.gym || null })); } catch (e) { toast('Storage full — export a backup'); } }
const getClip = id => S.clips.find(c => c.id === id);

/* video files (for RedNote / screen recordings) live in IndexedDB */
const IDB = {
  db: null,
  open() { return this.db || (this.db = new Promise((res, rej) => { const r = indexedDB.open('clipform', 1); r.onupgradeneeded = () => r.result.createObjectStore('videos'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); })); },
  async put(k, blob) { const d = await this.open(); return new Promise((res, rej) => { const t = d.transaction('videos', 'readwrite'); t.objectStore('videos').put(blob, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); },
  async get(k) { const d = await this.open(); return new Promise((res) => { const r = d.transaction('videos').objectStore('videos').get(k); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); }); },
  async del(k) { const d = await this.open(); return new Promise((res) => { const t = d.transaction('videos', 'readwrite'); t.objectStore('videos').delete(k); t.oncomplete = res; t.onerror = res; }); }
};
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ================= link parsing ================= */
function parseLink(raw) {
  const m = String(raw || '').match(/https?:\/\/[^\s"'<>]+/i);
  const url = m ? m[0].replace(/[),.;!?。，]+$/, '').replace(/^http:/i, 'https:') : '';
  const o = { url, platform: url ? 'link' : '', vid: '' };
  if (!url) return o;
  let r;
  if (/tiktok\.com/i.test(url)) { o.platform = 'tiktok'; r = url.match(/\/(?:video|photo)\/(\d{8,})/) || url.match(/player\/v1\/(\d{8,})/) || url.match(/[?&]item_id=(\d{8,})/); if (r) o.vid = r[1]; }
  else if (/youtube\.com|youtu\.be/i.test(url)) { o.platform = 'youtube'; r = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/); if (r) o.vid = r[1]; const t = url.match(/[?&]t=(\d+)/); if (t) o.t = +t[1]; }
  else if (/instagram\.com|instagr\.am/i.test(url)) { o.platform = 'instagram'; r = url.match(/\/(p|reel|reels|tv)\/([\w-]+)/); if (r) o.vid = (r[1] === 'reels' ? 'reel' : r[1]) + '/' + r[2]; }
  else if (/facebook\.com|fb\.watch|fb\.com/i.test(url)) { o.platform = 'facebook'; o.vid = fbId(url); }
  else if (/xiaohongshu\.com|xhslink\.com|rednote/i.test(url)) { o.platform = 'red'; }
  return o;
}
function fbId(u) { const m = String(u).match(/\/(?:reel|reels|videos|watch\/live|v)\/(\d{6,})/) || String(u).match(/[?&](?:v|video_id)=(\d{6,})/) || String(u).match(/\/videos\/[^/?#]+\/(\d{6,})/); return m ? m[1] : ''; }
const fbHref = id => 'https://www.facebook.com/watch/?v=' + id;
/* Facebook "Share → Copy link" gives facebook.com/share/r/… or fb.watch/…; follow it to the real video id */
const fbCache = {};
function deepDecode(t) { for (let i = 0; i < 3; i++) { try { const n = decodeURIComponent(t); if (n === t) break; t = n; } catch (e) { break; } } return t.replace(/\\\//g, '/'); }
async function resolveFb(u) {
  if (fbCache[u]) return fbCache[u];
  const out = { id: '', mp4: '' };
  try {
    const j = await getJSON('https://api.microlink.io/?video=true&url=' + encodeURIComponent(u));
    const d = (j && j.data) || {}, all = deepDecode(JSON.stringify(j));
    out.id = fbId(d.url || '') || fbId(all) || ((all.match(/(?:video_id|videoId|v)["=:\s]+"?(\d{10,})/) || [])[1] || '');
    const v = d.video && d.video.url; if (safeUrl(v) && /\.mp4|fbcdn|video/i.test(v)) out.mp4 = v;
  } catch (e) {}
  return (fbCache[u] = out);
}
const directCache = {};
async function resolveDirect(u) {
  if (directCache[u] !== undefined) return directCache[u];
  let mp4 = '', img = '';
  try {
    const j = await getJSON('https://api.microlink.io/?video=true&url=' + encodeURIComponent(u));
    const d = (j && j.data) || {};
    mp4 = safeUrl(d.video && d.video.url) || ''; img = safeUrl(d.image && d.image.url) || '';
    if (!mp4) { const all = deepDecode(JSON.stringify(j)); mp4 = (all.match(/https:\/\/[^"'\s]+?\.(?:xhscdn|xiaohongshu)\.com\/[^"'\s]+?(?:\.mp4|stream\/[^"'\s]+)/) || [])[0] || ''; }
  } catch (e) {}
  return (directCache[u] = { mp4, img });
}
async function getJSON(u) { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); }
/* Fill in id / title / thumbnail using the platforms' public oEmbed endpoints. */
async function enrich(p) {
  const out = {};
  try {
    if (p.platform === 'tiktok') {
      let j;
      try { j = await getJSON('https://www.tiktok.com/oembed?url=' + encodeURIComponent(p.url)); }
      catch (e) { j = await getJSON('https://noembed.com/embed?url=' + encodeURIComponent(p.url)); }
      if (j) {
        out.vid = p.vid || j.embed_product_id || ((j.html || '').match(/data-video-id="(\d+)"/) || [])[1] || '';
        out.title = j.title; out.author = j.author_name ? '@' + String(j.author_unique_id || j.author_name).replace(/^@/, '') : ''; out.thumb = j.thumbnail_url;
      }
    } else if (p.platform === 'youtube' && p.vid) {
      out.thumb = `https://i.ytimg.com/vi/${p.vid}/hqdefault.jpg`;
      try { const j = await getJSON('https://noembed.com/embed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + p.vid)); out.title = j.title; out.author = j.author_name; } catch (e) {}
    }
  } catch (e) {}
  return out;
}

/* ================= in-app player ================= */
let ytReady = null;
function loadYT() {
  if (ytReady) return ytReady;
  ytReady = new Promise(res => {
    if (window.YT && window.YT.Player) return res();
    const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
  });
  return ytReady;
}
const isPortrait = c => ['tiktok', 'instagram'].includes(c.platform) || (c.platform === 'youtube' && /shorts\//.test(c.url)) || (c.platform === 'facebook' && /reel|\/share\/r\//.test(c.url));

/* Mounts a player for clip `c` into `box`. opts: {loop, start, end, onTime(t,dur), onReady(dur)}
   Returns {seek, play, pause, time(), dur(), canSeek, destroy, setLoop, setRange} */
/* start with sound; if the browser refuses, play muted and show a one-tap "Sound on" button */
function soundOn(v, wrap) {
  if (!v.autoplay) return;
  v.muted = false; v.autoplay = false;
  const p = v.play(); if (!p || !p.catch) return;
  p.catch(() => {
    v.muted = true; v.play().catch(() => {});
    const b = document.createElement('button'); b.type = 'button'; b.className = 'absolute top-3 right-3 z-10 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm';
    b.innerHTML = ms('volume_up', 'text-[16px]') + 'Sound on'; b.onclick = e => { e.stopPropagation(); v.muted = false; v.play().catch(() => {}); b.remove(); };
    wrap.appendChild(b);
  });
}
let fbReady = null;
function loadFB() {
  if (fbReady) return fbReady;
  fbReady = new Promise((res, rej) => {
    if (window.FB && window.FB.XFBML) return res(window.FB);
    window.fbAsyncInit = () => { try { FB.init({ xfbml: false, version: 'v19.0' }); res(FB); } catch (e) { rej(e); } };
    const s = document.createElement('script'); s.src = 'https://connect.facebook.net/en_US/sdk.js'; s.async = true; s.crossOrigin = 'anonymous'; s.onerror = () => { fbReady = null; rej(); }; document.head.appendChild(s);
  });
  return fbReady;
}
function mountPlayer(box, c, opts = {}) {
  let st = +opts.start || 0, en = +opts.end || 0, loop = opts.loop !== false, t = 0, d = 0, dead = false;
  const api = { canSeek: false, time: () => t, dur: () => d, seek() {}, play() {}, pause() {}, rate() {}, destroy() { dead = true; }, setLoop(v) { loop = v; }, setRange(a, b) { st = +a || 0; en = +b || 0; } };
  const tick = (ct, dur) => { t = ct; if (dur) d = dur; if (loop && en && ct >= en - 0.15) api.seek(st); opts.onTime && opts.onTime(ct, d); };
  box.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'relative w-full overflow-hidden rounded-md bg-light-inverse-surface mx-auto';
  const mh = opts.maxH || 64, portrait = () => { wrap.style.aspectRatio = '9/16'; wrap.style.maxHeight = mh + 'vh'; wrap.style.maxWidth = `calc(${mh}vh * 9 / 16)`; };
  if (isPortrait(c)) portrait();
  else wrap.style.aspectRatio = '16/9';
  box.appendChild(wrap);
  const frame = (src, allow) => { const f = document.createElement('iframe'); f.src = src; f.className = 'absolute inset-0 w-full h-full border-0'; f.allow = allow || 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true; f.setAttribute('playsinline', ''); wrap.appendChild(f); return f; };
  const fallback = (msg) => {
    wrap.style.aspectRatio = '16/9'; wrap.style.maxHeight = ''; wrap.style.maxWidth = '';
    wrap.innerHTML = `<div class="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-light-inverse-on-surface">${ms('videocam_off', 'text-[32px]')}<p class="font-body text-body-md">${msg}</p></div>`;
  };

  const playDirect = (src, failMsg) => {
    wrap.innerHTML = ''; if (isPortrait(c)) portrait(); else wrap.style.aspectRatio = '16/9';
    const v = document.createElement('video'); v.src = src; v.playsInline = true; v.controls = true; v.autoplay = !!opts.autoplay; v.muted = !!opts.muted; v.preload = 'metadata'; v.className = 'absolute inset-0 w-full h-full object-contain bg-black';
    v.setAttribute('referrerpolicy', 'no-referrer');
    v.onloadedmetadata = () => { d = v.duration; if (v.videoWidth < v.videoHeight) portrait(); v.currentTime = st; opts.onReady && opts.onReady(d); };
    v.ontimeupdate = () => tick(v.currentTime, v.duration); v.onended = () => { if (loop) { v.currentTime = st; v.play(); } };
    v.onerror = () => fallback(failMsg);
    wrap.appendChild(v); soundOn(v, wrap);
    Object.assign(api, { canSeek: true, seek: x => { v.currentTime = x; }, play: () => v.play().catch(() => {}), pause: () => v.pause(), rate: r => v.playbackRate = r, destroy() { dead = true; v.pause(); v.removeAttribute('src'); } });
  };
  if (c.platform === 'file' || c.hasFile) {
    IDB.get(c.id).then(blob => {
      if (dead) return;
      if (!blob) return fallback('Video file not on this device. Attach it again from Edit.');
      const v = document.createElement('video'); const url = URL.createObjectURL(blob);
      v.src = url; v.playsInline = true; v.controls = true; v.autoplay = !!opts.autoplay; v.muted = !!opts.muted; v.className = 'absolute inset-0 w-full h-full object-contain bg-black';
      v.onloadedmetadata = () => { d = v.duration; if (v.videoWidth < v.videoHeight) portrait(); v.currentTime = st; opts.onReady && opts.onReady(d); };
      v.ontimeupdate = () => tick(v.currentTime, v.duration);
      v.onended = () => { if (loop) { v.currentTime = st; v.play(); } };
      wrap.appendChild(v); soundOn(v, wrap);
      Object.assign(api, { canSeek: true, seek: x => { v.currentTime = x; }, play: () => v.play().catch(() => {}), pause: () => v.pause(), rate: r => v.playbackRate = r, destroy() { dead = true; v.pause(); URL.revokeObjectURL(url); } });
    });
    return api;
  }
  if (c.platform === 'youtube' && c.vid) {
    const div = document.createElement('div'); div.className = 'absolute inset-0 w-full h-full'; wrap.appendChild(div);
    let p, poll;
    loadYT().then(() => {
      if (dead) return;
      p = new YT.Player(div, { videoId: c.vid, width: '100%', height: '100%', playerVars: { start: Math.floor(st), playsinline: 1, rel: 0, modestbranding: 1, autoplay: opts.autoplay ? 1 : 0, mute: opts.muted ? 1 : 0 },
        events: {
          onReady: () => { if (!opts.muted) { try { p.unMute(); p.setVolume(100); if (opts.autoplay) p.playVideo(); } catch (e) {} } d = p.getDuration(); opts.onReady && opts.onReady(d); poll = setInterval(() => { if (!dead && p.getCurrentTime) tick(p.getCurrentTime(), p.getDuration()); }, 250); },
          onStateChange: e => { if (e.data === 0 && loop) { p.seekTo(st, true); p.playVideo(); } }
        } });
      const f = wrap.querySelector('iframe'); if (f) { f.className = 'absolute inset-0 w-full h-full border-0'; }
      Object.assign(api, { canSeek: true, seek: x => p.seekTo(x, true), play: () => p.playVideo(), pause: () => p.pauseVideo(), rate: r => p.setPlaybackRate(r), destroy() { dead = true; clearInterval(poll); try { p.destroy(); } catch (e) {} } });
    });
    return api;
  }
  if (c.platform === 'tiktok' && c.vid) {
    const q = 'autoplay=' + (opts.autoplay ? 1 : 0) + '&loop=0&controls=1&progress_bar=1&play_button=1&volume_control=1&fullscreen_button=1&timestamp=1&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0';
    const f = frame(`https://www.tiktok.com/player/v1/${encodeURIComponent(c.vid)}?${q}`);
    const send = (type, value) => { try { f.contentWindow.postMessage({ type, value, 'x-tiktok-player': true }, '*'); } catch (e) {} };
    const onMsg = e => {
      if (e.source !== f.contentWindow) return;
      let m = e.data; if (typeof m === 'string') { try { m = JSON.parse(m); } catch (x) { return; } }
      if (!m || !m['x-tiktok-player']) return;
      if (m.type === 'onPlayerReady') { if (st) send('seekTo', st); if (!opts.muted) send('unMute'); if (opts.autoplay) send('play'); opts.onReady && opts.onReady(0); }
      if (m.type === 'onCurrentTime' && m.value) tick(+m.value.currentTime || 0, +m.value.duration || 0);
      if (m.type === 'onStateChange' && m.value === 0 && loop) { send('seekTo', st); send('play'); }
    };
    addEventListener('message', onMsg);
    Object.assign(api, { canSeek: true, seek: x => send('seekTo', x), play: () => send('play'), pause: () => send('pause'), destroy() { dead = true; removeEventListener('message', onMsg); } });
    return api;
  }
  if (c.platform === 'tiktok') { fallback('Couldn’t read this TikTok short link. In TikTok, open the video → Share → Copy link, or paste the full tiktok.com/@user/video/… link.'); return api; }
  if (c.platform === 'instagram' && c.vid) { frame(`https://www.instagram.com/${c.vid}/embed/`); return api; }
  if (c.platform === 'facebook') {
    const plain = id => frame(`https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(fbHref(id))}&show_text=false&autoplay=${opts.autoplay ? 'true' : 'false'}&mute=0`);
    /* Facebook's video player kit: lets us switch sound on, jump to the start mark and loop the section */
    const play = id => {
      const host = document.createElement('div'); host.className = 'absolute inset-0 flex items-center justify-center overflow-hidden';
      const vid = 'fbv' + uid(); host.innerHTML = `<div id="${vid}" class="fb-video" data-href="${esc(fbHref(id))}" data-width="auto" data-show-text="false" data-allowfullscreen="true" data-autoplay="${opts.autoplay ? 'true' : 'false'}" data-lazy="false"></div>`;
      wrap.appendChild(host);
      let done = false, poll;
      const giveUp = setTimeout(() => { if (!done && !dead) { host.remove(); plain(id); } }, 9000);
      loadFB().then(FB => {
        if (dead) return;
        const sub = msg => {
          if (msg.type !== 'video' || msg.id !== vid || done) return;
          done = true; clearTimeout(giveUp); const pl = msg.instance;
          const ifr = host.querySelector('iframe'); if (ifr) { ifr.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture'); ifr.style.maxWidth = '100%'; }
          try { if (!opts.muted) { pl.unmute(); pl.setVolume(1); } if (st) pl.seek(st); if (opts.autoplay) pl.play(); } catch (e) {}
          poll = setInterval(() => { if (dead) return clearInterval(poll); try { tick(pl.getCurrentPosition(), pl.getDuration()); } catch (e) {} }, 300);
          pl.subscribe && pl.subscribe('finishedPlaying', () => { if (loop) { pl.seek(st); pl.play(); } });
          Object.assign(api, { canSeek: true, time: () => { try { return pl.getCurrentPosition(); } catch (e) { return t; } }, seek: x => pl.seek(x), play: () => { pl.unmute(); pl.play(); }, pause: () => pl.pause(), destroy() { dead = true; clearInterval(poll); } });
          opts.onReady && opts.onReady(pl.getDuration ? pl.getDuration() : 0);
        };
        FB.Event.subscribe('xfbml.ready', sub);
        FB.XFBML.parse(host);
      }).catch(() => { if (!done) { clearTimeout(giveUp); host.remove(); plain(id); } });
      const prevDestroy = api.destroy; api.destroy = () => { dead = true; clearInterval(poll); clearTimeout(giveUp); prevDestroy && prevDestroy(); };
    };
    if (c.vid && /^\d+$/.test(c.vid)) { play(c.vid); return api; }
    fallback('Opening Facebook link…');
    resolveFb(c.url).then(({ id, mp4 }) => {
      if (dead) return;
      if (!id && mp4) { playDirect(mp4, 'Facebook blocked this video from playing outside its app. Attach a screen recording of it in Edit instead.'); return; }
      if (id) { const s0 = getClip(c.id); if (s0) { s0.vid = id; save(); } if (draft && draft.id === c.id) draft.vid = id; c.vid = id; wrap.innerHTML = ''; if (isPortrait(c)) portrait(); else wrap.style.aspectRatio = '16/9'; play(id); }
      else fallback('Couldn’t open this Facebook short link. Tap “Open original in Facebook”, copy the address it lands on (facebook.com/reel/… or /videos/…), then paste it in Edit clip. Private or group videos can’t play outside Facebook — attach a screen recording instead.');
    });
    return api;
  }
  if (c.platform === 'red') {
    fallback('Opening RedNote video…');
    resolveDirect(c.url).then(({ mp4, img }) => {
      if (dead) return;
      if (img) saveCoverFrom(c.id, img);
      if (mp4) playDirect(mp4, 'RedNote blocked this video from playing outside its app. Save it (or screen-record it) and attach it in Edit — it will then play and loop here.');
      else fallback('Couldn’t open this RedNote video. Save it (or screen-record it) and attach it in Edit — it will then play and loop here.');
    });
    return api;
  }
  fallback('This link can’t be played in-app. Attach the video file in Edit to watch it here.');
  return api;
}

/* ================= derived data ================= */
function lastSets(clipId) { for (const l of [...S.logs].sort((a, b) => b.ts - a.ts)) { const e = l.entries.find(x => x.clipId === clipId); if (e && e.sets.length) return e.sets; } return null; }
function lastKg(clipId) { const s = lastSets(clipId); return s ? Math.max(...s.map(x => +x.kg || 0)) : null; }
function targetFor(clipId) { for (const r of S.routines) { const i = r.items.find(i => i.clipId === clipId); if (i) return i; } return null; }
const segLen = c => (c.end ? c.end - (c.start || 0) : 0);
function thumbFor(c) { return hasStatic(c) ? c.thumb : (COVER[base(c.part)] || ''); }
/* ---------- video covers ----------
   1) a saved picture (YouTube thumbnail, your own cover photo, or one grabbed once from the link)
   2) otherwise the platform's own player, paused, shows its cover inside the card */
const hasStatic = c => { if (!c.thumb && c.platform === 'youtube' && c.vid) c.thumb = `https://i.ytimg.com/vi/${c.vid}/hqdefault.jpg`; return !!(c.thumb && (c.thumb.startsWith('data:') || (c.platform === 'youtube' && safeUrl(c.thumb)))); };
function shrinkImage(blob, w = 480) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(blob), im = new Image();
    im.onload = () => { const k = Math.min(1, w / im.width), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u); try { res(cv.toDataURL('image/jpeg', 0.7)); } catch (e) { rej(e); } };
    im.onerror = () => { URL.revokeObjectURL(u); rej(); }; im.src = u;
  });
}
async function grabCover(url) {
  try {
    const r = await fetch('https://api.microlink.io/?embed=image.url&url=' + encodeURIComponent(url));
    if (!r.ok) return '';
    const b = await r.blob(); if (!/^image\//.test(b.type)) return '';
    return await shrinkImage(b);
  } catch (e) { return ''; }
}
/* keep a cover for a clip: try to store the picture itself; if the site blocks that, remember its address */
async function saveCoverFrom(id, imgUrl) {
  const c = getClip(id); if (!c || hasStatic(c)) return;
  let data = '';
  try { const r = await fetch(imgUrl, { referrerPolicy: 'no-referrer' }); if (r.ok) { const b = await r.blob(); if (/^image\//.test(b.type)) data = await shrinkImage(b); } } catch (e) {}
  if (!data) data = await grabCover(c.url);
  const cur = getClip(id); if (!cur) return;
  if (data) cur.thumb = data; else cur.thumbUrl = imgUrl;
  cur.coverTried = 1; save();
}
let coverQueue = Promise.resolve();
function ensureCover(c) {
  if (hasStatic(c) || c.coverTried || !safeUrl(c.url) || !['tiktok', 'instagram', 'facebook', 'red'].includes(c.platform)) return;
  c.coverTried = 1;
  coverQueue = coverQueue.then(async () => {
    const img = await grabCover(c.url);
    const cur = getClip(c.id); if (!cur) return;
    cur.coverTried = 1;
    if (img) { cur.thumb = img; save(); $$(`[data-cover="${c.id}"]`).forEach(el => { el.innerHTML = `<img src="${img}" alt="" class="w-full h-full object-cover">`; }); }
    else save();
  });
}
function previewSrc(c) {
  if (c.platform === 'tiktok' && c.vid) return `https://www.tiktok.com/player/v1/${encodeURIComponent(c.vid)}?controls=0&progress_bar=0&play_button=0&volume_control=0&fullscreen_button=0&timestamp=0&loop=0&autoplay=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0`;
  if (c.platform === 'instagram' && c.vid) return `https://www.instagram.com/${c.vid}/embed/`;
  if (c.platform === 'facebook' && /^\d+$/.test(c.vid || '')) return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(fbHref(c.vid))}&show_text=false&autoplay=false`;
  return '';
}
/* big card picture: saved image, else live paused preview (lazy), else body-part placeholder */
function coverMedia(c) {
  const ph = `<div class="absolute inset-0 flex items-center justify-center bg-light-surface-container-high text-light-primary">${ms(ICON[base(c.part)] || 'fitness_center', 'text-[32px]')}</div>`;
  if (hasStatic(c)) return `<div data-cover="${c.id}" class="absolute inset-0"><img src="${esc(c.thumb)}" alt="" loading="lazy" class="w-full h-full object-cover"></div>`;
  if (safeUrl(c.thumbUrl)) return `<div data-cover="${c.id}" class="absolute inset-0">${ph}<img src="${esc(c.thumbUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer" class="absolute inset-0 w-full h-full object-cover" onerror="this.remove()"></div>`;
  ensureCover(c);
  const src = previewSrc(c);
  return `<div data-cover="${c.id}" class="absolute inset-0">${ph}${src ? `<div class="absolute inset-0 overflow-hidden pointer-events-none" data-live="${esc(src)}" data-plat="${c.platform}"></div>` : ''}</div>`;
}
let liveObs = null;
function mountLive(root = document) {
  if (!('IntersectionObserver' in window)) return;
  liveObs = liveObs || new IntersectionObserver(es => es.forEach(e => {
    const el = e.target;
    if (e.isIntersecting && !el.firstChild) {
      const f = document.createElement('iframe'), p = el.dataset.plat;
      f.src = el.dataset.live; f.loading = 'lazy'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true'); f.setAttribute('scrolling', 'no');
      f.className = 'absolute left-0 w-full border-0 pointer-events-none';
      if (p === 'tiktok') { f.style.aspectRatio = '9/16'; f.style.top = '50%'; f.style.transform = 'translateY(-50%)'; }
      else if (p === 'instagram') { f.style.height = '200%'; f.style.top = '-54px'; }
      else { f.style.height = '100%'; f.style.top = '0'; }
      el.appendChild(f);
    } else if (!e.isIntersecting && el.firstChild && e.boundingClientRect.top > innerHeight * 3 || (!e.isIntersecting && el.firstChild && e.boundingClientRect.bottom < -innerHeight * 3)) { el.innerHTML = ''; }
  }), { rootMargin: '300px 0px' });
  root.querySelectorAll('[data-live]').forEach(el => liveObs.observe(el));
}
async function pickCover(id) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
  inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const c = getClip(id); c.thumb = await shrinkImage(f); c.coverTried = 1; save(); closeSheet(); toast('Cover updated'); route(); } catch (e) { toast('Couldn’t read that picture'); } };
  inp.click();
}
function thumbImg(c, cls) {
  const src = thumbFor(c);
  const fb = COVER[base(c.part)] || '';
  return src ? `<img src="${esc(src)}" alt="" loading="lazy" class="${cls}" ${fb && src !== fb ? `onerror="this.onerror=null;this.src='${fb}'"` : ''}>`
    : `<div class="${cls} flex items-center justify-center bg-light-surface-container-high text-light-primary">${ms(ICON[base(c.part)] || 'fitness_center', 'text-[28px]')}</div>`;
}
const weekLogs = (off = 0) => { const s = weekStart().getTime() - off * 7 * 864e5; return S.logs.filter(l => l.ts >= s && l.ts < s + 7 * 864e5); };
function todaysRoutine() { const d = dayIdx(); return S.routines.find(r => (r.days || []).includes(d)) || null; }
function nextRoutine() { const d = dayIdx(); for (let k = 0; k < 7; k++) { const r = S.routines.find(r => (r.days || []).includes((d + k) % 7)); if (r) return { r, k }; } return S.routines[0] ? { r: S.routines[0], k: -1 } : null; }
const estMin = r => Math.max(10, Math.round(r.items.reduce((a, i) => a + (+i.sets || 3) * 2.5, 0) / 5) * 5);

/* ================= chrome: header / nav ================= */
function headerBrand(right = '') {
  return `<div class="flex items-center gap-gutter-sm"><div class="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center">${ms('content_cut', 'text-[20px]')}</div><h1 class="${C.h1}">ClipForm</h1></div><div class="flex items-center gap-gutter-sm">${right}</div>`;
}
function headerBack(title, sub, right = '', backTo = '#library') {
  return `<div class="flex items-center gap-gutter-sm min-w-0"><a href="${backTo}" data-back aria-label="Back" class="${C.icon}">${ms('arrow_back', 'text-[20px]')}</a><div class="min-w-0"><h1 class="${C.h1} truncate">${esc(title)}</h1>${sub ? `<p class="${C.sub} truncate">${esc(sub)}</p>` : ''}</div></div>${right}`;
}
function nav(active) {
  const it = [['library', 'video_library', 'Library'], ['routines', 'fitness_center', 'Routines'], ['add', 'add_circle', 'Add'], ['progress', 'monitoring', 'Progress']];
  return `<nav aria-label="Primary navigation" class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-sm pt-gutter-sm grid grid-cols-4 gap-gutter-xs" style="padding-bottom:max(8px,env(safe-area-inset-bottom))">${it.map(([k, i, l]) => `<a href="#${k}" ${k === active ? 'aria-current="page"' : ''} class="flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-md ${k === active ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-on-surface'}"><span class="material-symbols-outlined text-[22px]" ${k === active ? `style="font-variation-settings:'FILL' 1"` : ''}>${i}</span><span class="font-label text-label-sm">${l}</span></a>`).join('')}</nav>`;
}
const footBar = inner => `<footer class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-page-margin pt-gutter-md flex items-center justify-between gap-gutter-md" style="padding-bottom:max(12px,env(safe-area-inset-bottom))">${inner}</footer>`;

/* ================= router ================= */
let player = null, ui = { part: 'all', q: '', searching: false, prog: 'all', gymTab: 'sets' };
function killPlayer() { if (player) { player.destroy(); player = null; } }
function go(h) { if (location.hash === h) route(); else location.hash = h; }
function route() {
  killPlayer(); closeSheet(true);
  const h = (location.hash || '#library').slice(1);
  const [v, arg] = h.split('/');
  window.scrollTo(0, 0);
  if (v === 'add') return viewAdd(arg ? decodeURIComponent(arg) : null);
  if (v === 'edit') return viewAdd(null, arg);
  if (v === 'gym') return S.gym ? viewGym() : go('#routines');
  if (v === 'routines') return viewRoutines();
  if (v === 'progress') return viewProgress();
  return viewLibrary();
}
addEventListener('hashchange', route);
const R = { hdr: () => $('#hdr'), view: () => $('#view'), foot: () => $('#foot') };

/* ================= LIBRARY ================= */
function viewLibrary() {
  R.hdr().innerHTML = headerBrand(`${Sync.cfg ? `<button type="button" data-act="backup" aria-label="Sync" class="${C.icon} ${Sync.state === 'on' ? 'text-light-secondary' : ''}">${ms(syncIcon(), 'text-[20px]')}</button>` : ''}<button type="button" data-act="search" aria-label="Search saved clips" class="${C.icon}">${ms(ui.searching ? 'close' : 'search', 'text-[20px]')}</button>`);
  const nr = nextRoutine();
  let banner = '';
  if (S.gym) {
    const g = S.gym, n = g.ex.reduce((a, e) => a + e.sets.filter(s => s.done).length, 0);
    banner = `<section aria-label="Workout in progress"><article class="w-full rounded-lg bg-light-surface-container-low border border-light-primary p-gutter-lg flex flex-col gap-gutter-md"><div class="flex flex-col gap-gutter-xs"><span class="font-label text-label-sm text-light-primary uppercase">Workout in progress</span><h2 class="${C.h1}">${esc(g.name)}</h2><p class="${C.sub}">Exercise ${g.cur + 1} of ${g.ex.length} · ${n} sets logged</p></div><a href="#gym" class="${C.btnP} w-full">${ms('play_arrow', 'text-[18px]')}<span class="font-label text-label-lg">Resume workout</span></a></article></section>`;
  } else if (nr) {
    const r = nr.r, done = weekLogs().filter(l => l.routineId === r.id).length, per = (r.days || []).length || 1, isToday = nr.k === 0;
    banner = `<section aria-label="Today's scheduled routine"><article class="w-full rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
      <header class="flex items-start justify-between gap-gutter-sm"><div class="flex flex-col gap-gutter-xs">
        <span class="font-label text-label-sm text-light-secondary uppercase">${isToday ? 'Today’s routine' : nr.k > 0 ? 'Next · ' + DAYS_LONG[(dayIdx() + nr.k) % 7] : 'Routine'}</span>
        <h2 class="${C.h1}">${esc(r.name)}</h2><p class="${C.sub}">${r.items.length} clipped exercises · ~${estMin(r)} min</p></div>
        <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">${ms('check_circle', 'text-[14px]')}<span class="font-label text-label-sm tabular-nums">${done}/${per} wk</span></span></header>
      <footer><button type="button" data-start="${r.id}" class="${C.btnP} w-full">${ms('play_arrow', 'text-[18px]')}<span class="font-label text-label-lg">Start ${esc(r.name)}</span></button></footer></article></section>`;
  }
  const counts = {}; S.clips.forEach(c => counts[c.part] = (counts[c.part] || 0) + 1);
  const parts = allParts().filter(p => counts[p]);
  if (ui.part !== 'all' && !counts[ui.part]) ui.part = 'all';
  const q = ui.q.toLowerCase();
  const list = S.clips.filter(c => (ui.part === 'all' || c.part === ui.part) && (!q || [c.title, c.part, c.notes, c.author, (PLAT[c.platform] || {}).name].join(' ').toLowerCase().includes(q))).sort((a, b) => b.created - a.created);
  R.view().innerHTML = `
    <section aria-label="Quick save video link" class="flex flex-col gap-gutter-sm">
      ${ui.searching ? `<label class="relative flex items-center">${ms('search', 'text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none')}<input id="q" type="search" value="${esc(ui.q)}" placeholder="Search exercise, cue or creator" class="${C.input} pl-10"></label>` : ''}
      <form id="quick" class="flex items-center gap-gutter-sm">
        <label class="flex-1 relative flex items-center">${ms('link', 'text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none')}<input id="quickUrl" type="text" inputmode="url" autocomplete="off" placeholder="Paste TikTok, IG, YT, RedNote..." class="${C.input} pl-10 pr-3 py-2"></label>
        <button class="${C.btnP} px-4 py-2 shrink-0"><span class="font-label text-label-lg">Clip</span></button>
      </form>
      <p class="font-body text-body-sm text-light-on-surface-variant">TikTok, Instagram, Facebook, YouTube &amp; RedNote</p>
    </section>
    ${Sync.cfg && Sync.state === 'signedout' ? `<section class="rounded-lg bg-light-secondary-container/40 border border-light-outline-variant p-gutter-md flex items-center gap-gutter-md">${ms('devices', 'text-[24px] text-light-secondary')}<p class="flex-1 font-body text-body-md">Sync this device with your phone/desktop</p><button type="button" data-act="signin" class="${C.btnP} px-4 py-2 shrink-0"><span class="font-label text-label-lg">Sign in</span></button></section>` : ''}
    ${banner}
    <section aria-label="Saved exercise clips by body part" class="flex flex-col gap-gutter-lg">
      <div class="flex items-center justify-between"><h2 class="${C.h1}">Saved Clips</h2><span class="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">${list.length} ${list.length === 1 ? 'clip' : 'clips'}</span></div>
      ${S.clips.length ? `<div class="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar -mx-page-margin px-page-margin" role="group" aria-label="Filter by body part">
        ${['all', ...parts].map(p => `<button type="button" data-part="${esc(p)}" aria-pressed="${ui.part === p}" class="${ui.part === p ? C.chipOn : C.chipOff}"><span class="font-label text-label-lg">${p === 'all' ? 'All' : esc(p)}</span></button>`).join('')}</div>` : ''}
      <div class="grid grid-cols-1 gap-gutter-lg">${list.map(clipCard).join('') || (S.clips.length ? `<p class="${C.sub}">No clips match.</p>` : emptyLibrary())}</div>
    </section>`;
  R.foot().innerHTML = nav('library');
  mountLive(R.view());
  $('#quick').onsubmit = e => { e.preventDefault(); const v = $('#quickUrl').value.trim(); go('#add/' + encodeURIComponent(v || '')); };
  const qi = $('#q'); if (qi) { qi.oninput = () => { ui.q = qi.value; const pos = qi.selectionStart; viewLibrary(); const n = $('#q'); n.focus(); n.setSelectionRange(pos, pos); }; }
}
function clipCard(c) {
  const p = PLAT[c.platform] || PLAT.link, t = targetFor(c.id), lk = lastKg(c.id), len = segLen(c);
  const meta = [c.part, t ? `${t.sets} × ${t.reps}` : '', lk ? `Last ${kg(lk)} kg` : ''].filter(Boolean).join(' · ');
  return `<article class="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col hover:border-light-primary transition-colors duration-state-change ease-state-change">
    <button type="button" data-watch="${c.id}" class="relative aspect-video w-full bg-light-surface-container overflow-hidden text-left" aria-label="Play ${esc(c.title)}">
      ${coverMedia(c)}
      <div class="absolute top-3 left-3 ${C.pill}">${ms(p.icon, 'text-[14px]')}<span class="font-label text-label-sm">${p.name}</span></div>
      <div class="absolute bottom-3 right-3 ${C.pill}">${ms('content_cut', 'text-[14px]')}<span class="${C.mono}">${len ? fmt(len) : 'Full'}</span></div>
    </button>
    <div class="p-gutter-lg flex items-center justify-between gap-gutter-md">
      <button type="button" data-watch="${c.id}" class="flex flex-col gap-gutter-xs text-left min-w-0"><h3 class="font-title text-title-md text-light-on-surface">${esc(c.title)}</h3><p class="${C.sub}">${esc(meta)}</p></button>
      <div class="flex items-center gap-1 shrink-0"><button type="button" data-more="${c.id}" aria-label="Clip options" class="w-10 h-10 rounded-full flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container">${ms('more_vert', 'text-[20px]')}</button>
      <button type="button" data-watch="${c.id}" aria-label="Play" class="w-10 h-10 flex items-center justify-center text-light-primary">${ms('play_circle', 'text-[26px]')}</button></div>
    </div></article>`;
}
function emptyLibrary() {
  return `<div class="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
    <h3 class="font-title text-title-md">Save your first clip</h3>
    <ol class="flex flex-col gap-gutter-sm font-body text-body-md text-light-on-surface-variant list-decimal pl-5">
      <li>In TikTok, Instagram, Facebook, YouTube or RedNote tap <b>Share → Copy link</b>.</li>
      <li>Paste it in the box above and tap <b>Clip</b>.</li>
      <li>Drag start and end to keep only the useful part, pick the body part, save.</li>
      <li>Group clips into a routine and log your sets at the gym.</li></ol>
    <p class="font-body text-body-sm text-light-on-surface-variant">On Android, install ClipForm (browser menu → Add to Home screen) and it appears in the Share menu of those apps.</p></div>`;
}

/* ================= WATCH (sheet) ================= */
function openSheet(html) {
  const s = $('#sheet');
  s.innerHTML = `<div class="w-full max-w-[430px] max-h-[94vh] overflow-y-auto bg-light-surface rounded-t-xl p-page-margin pb-8 flex flex-col gap-gutter-lg" style="padding-bottom:max(24px,env(safe-area-inset-bottom))">${html}</div>`;
  s.classList.remove('hidden'); s.classList.add('flex'); document.body.style.overflow = 'hidden';
}
function closeSheet(silent) { const s = $('#sheet'); if (s.classList.contains('hidden')) return; if (sheetPlayer) { sheetPlayer.destroy(); sheetPlayer = null; } s.classList.add('hidden'); s.classList.remove('flex'); s.innerHTML = ''; document.body.style.overflow = ''; }
let sheetPlayer = null; const retried = {};
function watch(id) {
  const c = getClip(id); if (!c) return;
  const p = PLAT[c.platform] || PLAT.link, cues = (c.notes || '').split('\n').map(s => s.trim()).filter(Boolean);
  openSheet(`<div class="flex items-center justify-between gap-gutter-sm"><div class="min-w-0"><h2 class="${C.hl}">${esc(c.title)}</h2><p class="${C.sub}">${esc(c.part)} · Saved from ${p.name}${c.author ? ' · ' + esc(c.author) : ''}</p></div><button type="button" data-close aria-label="Close" class="${C.icon}">${ms('close', 'text-[20px]')}</button></div>
    <div id="wp"></div>
    <div class="flex items-center gap-gutter-sm flex-wrap">${c.end ? `<span class="${C.pill}">${ms('repeat', 'text-[14px]')}<span class="${C.mono}">${fmt(c.start || 0)} – ${fmt(c.end)}</span></span>` : ''}<span id="wpNote" class="${C.sub}"></span></div>
    ${cues.length ? `<article class="${C.card} p-gutter-lg flex flex-col gap-gutter-sm"><h3 class="font-title text-title-md">Key clip cues</h3><ul class="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">${cues.map(x => `<li>• ${esc(x)}</li>`).join('')}</ul></article>` : ''}
    <div class="grid grid-cols-2 gap-gutter-sm"><a href="#edit/${c.id}" class="${C.btnS}">${ms('content_cut', 'text-[18px]')}<span class="font-label text-label-lg">Edit clip</span></a><button type="button" data-addto="${c.id}" class="${C.btnS}">${ms('playlist_add', 'text-[18px]')}<span class="font-label text-label-lg">Add to routine</span></button></div>
    <button type="button" data-delclip="${c.id}" class="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full text-light-error font-label text-label-lg">${ms('delete', 'text-[18px]')}Delete clip</button>
    ${safeUrl(c.url) ? `<a href="${esc(c.url)}" target="_blank" rel="noopener" class="font-label text-label-sm text-light-on-surface-variant text-center underline">Open original in ${p.name}</a>` : ''}`);
  if (!hasStatic(c) && !retried[c.id]) { retried[c.id] = 1; c.coverTried = 0; ensureCover(c); }
  sheetPlayer = mountPlayer($('#wp'), c, { start: c.start, end: c.end, loop: true, autoplay: true });
  const note = $('#wpNote');
  if (c.end && ['instagram', 'facebook'].includes(c.platform)) note.textContent = `${p.name} doesn’t allow jumping to a time — scrub to ${fmt(c.start || 0)}.`;
}

/* ================= ADD / EDIT ================= */
let draft = null;
function viewAdd(prefill, editId) {
  ui.editParts = false;
  const ex = editId ? getClip(editId) : null;
  if (editId && !ex) return go('#library');
  draft = ex ? JSON.parse(JSON.stringify(ex)) : { id: uid(), url: '', platform: '', vid: '', title: '', part: ui.part !== 'all' ? ui.part : 'Chest', start: 0, end: 0, notes: '', thumb: '', author: '', created: Date.now() };
  draft.dur = draft.dur || 0;
  const rt = S.routines.find(r => r.items.some(i => i.clipId === draft.id));
  draft.routine = rt ? rt.id : (S.routines[0] && !ex ? '' : '');
  draft.newFile = null;
  R.hdr().innerHTML = headerBack(ex ? 'Edit clip' : 'Trim & Save Clip', '', `<div class="flex items-center gap-gutter-sm shrink-0"><span id="platPill" class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0"></span>${ex ? `<button type="button" data-act="delclip" aria-label="Delete clip" class="${C.icon} text-light-error">${ms('delete', 'text-[20px]')}</button>` : ''}</div>`, '#library');
  R.view().innerHTML = `
    <section aria-label="Source video link" class="flex flex-col gap-gutter-sm">
      <label class="flex flex-col gap-1.5 w-full"><span class="${C.lab}">Imported video</span>
        <div class="flex items-center gap-gutter-sm"><div class="relative flex items-center flex-1">${ms('link', 'text-[18px] text-light-on-surface-variant absolute left-3.5 pointer-events-none')}<input id="fUrl" type="text" inputmode="url" autocomplete="off" placeholder="Paste a TikTok, IG, FB, YouTube or RedNote link" value="${esc(draft.url)}" class="${C.input} pl-10"></div>
        <button type="button" data-act="paste" aria-label="Paste link" class="${C.icon}">${ms('content_paste', 'text-[20px]')}</button></div></label>
      <p id="fHint" class="font-body text-body-sm text-light-on-surface-variant"></p>
      <label class="inline-flex items-center gap-1 text-light-primary font-label text-label-lg cursor-pointer w-fit">${ms('upload', 'text-[18px]')}<span id="fileLbl">${draft.hasFile ? 'Replace attached video' : 'Or attach a video file (RedNote, screen recording)'}</span><input id="fFile" type="file" accept="video/*" hidden></label>
    </section>
    <section aria-label="Clip trimmer" class="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-md">
      <div id="fPlayer"><div class="aspect-video w-full rounded-md bg-light-surface-container flex items-center justify-center text-light-on-surface-variant">${ms('smart_display', 'text-[40px]')}</div></div>
      <div class="flex flex-col gap-gutter-sm">
        <div class="flex items-center justify-between gap-2"><span class="${C.lab}">Keep relevant section</span><span id="durPill" class="font-mono text-mono-sm text-light-secondary tabular-nums"></span></div>
        <div id="track" class="relative h-10 rounded-md bg-light-surface-container border border-light-outline-variant overflow-hidden"><div class="absolute inset-y-[7px] left-2 right-2 rounded-sm bg-light-surface-container-high"></div><div id="trackSel" class="absolute inset-y-[5px] rounded-sm bg-light-primary-container border-2 border-light-primary flex items-center justify-between px-1.5"><span class="w-1 h-3 rounded-full bg-light-on-primary"></span><span class="w-1 h-3 rounded-full bg-light-on-primary"></span></div><div id="trackHead" class="absolute inset-y-0 w-0.5 bg-light-inverse-surface hidden"></div></div>
        <div class="grid grid-cols-2 gap-gutter-md">
          <div class="flex flex-col gap-1"><span class="font-label text-label-sm text-light-on-surface-variant">Start (sec)</span><input id="rS" type="range" min="0" max="60" step="1" class="accent-light-primary w-full"><div class="flex items-center justify-between"><span id="lS" class="${C.mono} text-light-on-surface"></span><button type="button" data-act="setS" class="hidden font-label text-label-sm text-light-primary set-now">Use current</button></div></div>
          <div class="flex flex-col gap-1"><span class="font-label text-label-sm text-light-on-surface-variant">End (sec)</span><input id="rE" type="range" min="0" max="60" step="1" class="accent-light-primary w-full"><div class="flex items-center justify-between"><span id="lE" class="${C.mono} text-light-on-surface"></span><button type="button" data-act="setE" class="hidden font-label text-label-sm text-light-primary set-now">Use current</button></div></div>
        </div>
        <p id="trimNote" class="font-body text-body-sm text-light-on-surface-variant"></p>
      </div>
    </section>
    <section aria-label="Exercise classification" class="flex flex-col gap-gutter-lg">
      <label class="flex flex-col gap-1.5 w-full"><span class="${C.lab}">Exercise name</span><input id="fTitle" type="text" value="${esc(draft.title)}" placeholder="e.g. Incline Dumbbell Press" class="${C.input}"></label>
      <div class="flex flex-col gap-gutter-sm"><div class="flex items-center justify-between"><span class="${C.lab}">Body part</span><button type="button" id="editPartsBtn" data-act="editparts" class="font-label text-label-lg text-light-primary">${ui.editParts ? 'Done' : 'Edit list'}</button></div><div id="fParts" class="flex flex-wrap gap-gutter-sm" role="group" aria-label="Select body part">${partChips()}</div><p id="partsHint" class="font-body text-body-sm text-light-on-surface-variant ${ui.editParts ? '' : 'hidden'}">Tap a part to rename it (your clips and history update too), or × to remove it from the list.</p></div>
      <label class="flex flex-col gap-1.5 w-full"><span class="${C.lab}">Form cues <span class="font-body text-body-sm text-light-on-surface-variant">(one per line)</span></span><textarea id="fNotes" rows="3" placeholder="Tuck elbows 45°&#10;Pause 1s at the stretch" class="${C.input}">${esc(draft.notes)}</textarea></label>
      <div class="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
        <span class="font-label text-label-sm text-light-on-surface-variant">Add to routine</span>
        <div class="flex items-center gap-gutter-sm">
          <select id="fRoutine" class="flex-1 min-h-[44px] rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-title text-title-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"><option value="">None</option>${S.routines.map(r => `<option value="${r.id}" ${draft.routine === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}<option value="__new">+ New routine…</option></select>
          <input id="fSets" inputmode="numeric" aria-label="Sets" value="${esc((targetFor(draft.id) || {}).sets || 3)}" class="w-12 min-h-[44px] rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center font-mono text-mono-md">
          <span class="font-mono text-mono-md">×</span>
          <input id="fReps" aria-label="Reps" value="${esc((targetFor(draft.id) || {}).reps || 10)}" class="w-14 min-h-[44px] rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center font-mono text-mono-md">
        </div>
      </div>
      ${ex ? `<button type="button" data-act="delclip" class="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full text-light-error font-label text-label-lg">${ms('delete', 'text-[18px]')}Delete clip</button>` : ''}
    </section>`;
  R.foot().innerHTML = footBar(`<button type="button" data-act="saveclip" class="${C.btnP} w-full"><span id="saveLbl" class="font-label text-label-lg">Save clip</span></button>`);
  const url = $('#fUrl');
  url.addEventListener('input', () => { clearTimeout(url.t); url.t = setTimeout(() => linkChanged(url.value), 350); });
  $('#fFile').onchange = e => e.target.files[0] && fileChosen(e.target.files[0]);
  $('#rS').oninput = () => { draft.start = +$('#rS').value; if (draft.end && draft.start >= draft.end) draft.end = Math.min(draft.start + 1, +$('#rE').max); syncTrim(); player && player.canSeek && player.seek(draft.start); };
  $('#rE').oninput = () => { draft.end = +$('#rE').value; if (draft.end <= draft.start) draft.start = Math.max(0, draft.end - 1); syncTrim(); player && player.canSeek && player.seek(Math.max(draft.start, draft.end - 2)); };
  $('#fTitle').oninput = () => draft.title = $('#fTitle').value;
  $('#fNotes').oninput = () => draft.notes = $('#fNotes').value;
  $('#fRoutine').onchange = e => { if (e.target.value === '__new') { const n = (prompt('Routine name', 'Upper Push A') || '').trim(); if (n) { const r = { id: uid(), name: n, days: [], items: [] }; S.routines.push(r); save(); e.target.insertAdjacentHTML('afterbegin', ''); const o = document.createElement('option'); o.value = r.id; o.textContent = n; e.target.insertBefore(o, e.target.lastElementChild); e.target.value = r.id; } else e.target.value = ''; } draft.routine = e.target.value; };
  if (ex) { reloadPlayer(); syncTrim(); updateMeta(); }
  else if (prefill) { url.value = prefill; linkChanged(prefill); }
  else { syncTrim(); updateMeta(); setTimeout(() => url.focus(), 50); }
}
function partChips() {
  const ed = ui.editParts;
  return allParts().map(p => `<button type="button" ${ed ? `data-renpart="${esc(p)}"` : `data-fpart="${esc(p)}"`} aria-pressed="${draft.part === p}" class="${draft.part === p && !ed ? C.chipOn : C.chipOff}${ed ? ' pr-2 gap-1 border-dashed' : ''}">${ed ? ms('edit', 'text-[16px] opacity-70') : ''}<span class="font-label text-label-lg">${esc(p)}</span>${ed ? `<span data-delpart="${esc(p)}" role="button" aria-label="Remove ${esc(p)}" class="w-7 h-7 -mr-1 rounded-full flex items-center justify-center text-light-error">${ms('close', 'text-[16px]')}</span>` : ''}</button>`).join('')
    + (ed ? '' : `<button type="button" data-act="addpart" class="inline-flex items-center justify-center gap-1 min-h-[36px] px-4 py-1.5 rounded-full border border-dashed border-light-primary text-light-primary shrink-0">${ms('add', 'text-[18px]')}<span class="font-label text-label-lg">Add body part</span></button>`);
}
function renamePart(oldN, newN) {
  const ex = allParts().find(p => p.toLowerCase() === newN.toLowerCase() && p !== oldN);
  if (ex && !confirm(`“${ex}” already exists. Merge “${oldN}” into it?`)) return false;
  const target = ex || newN;
  S.partList = ex ? S.partList.filter(p => p !== oldN) : S.partList.map(p => p === oldN ? target : p);
  if (!S.partList.includes(target)) S.partList.push(target);
  S.clips.forEach(c => { if (c.part === oldN) c.part = target; });
  S.logs.forEach(l => l.entries.forEach(e => { if (e.part === oldN) e.part = target; }));
  if (!S.alias[target]) S.alias[target] = base(oldN); delete S.alias[oldN];
  S.parts = S.parts.map(p => p === oldN ? target : p);
  if (draft && draft.part === oldN) draft.part = target;
  if (ui.part === oldN) ui.part = target;
  save(); return true;
}
function redrawParts() { const el = $('#fParts'); if (el) el.innerHTML = partChips(); const b = $('#editPartsBtn'); if (b) b.textContent = ui.editParts ? 'Done' : 'Edit list'; const h = $('#partsHint'); if (h) h.classList.toggle('hidden', !ui.editParts); syncTrim(); }
function updateMeta() {
  const p = PLAT[draft.platform];
  const pill = $('#platPill'); if (pill) pill.innerHTML = p ? `${ms(p.icon, 'text-[14px]')}<span class="font-label text-label-sm">${p.name}</span>` : '';
  if (pill) pill.classList.toggle('hidden', !p);
  const h = $('#fHint'); if (!h) return;
  const raw = $('#fUrl').value.trim();
  h.textContent = !raw ? '' : !draft.url ? 'No link found — paste the full https:// link.' :
    draft.platform === 'red' ? 'RedNote has no official player, so ClipForm plays the video file directly. If it won’t load, attach the saved video below.' :
    draft.platform === 'tiktok' && !draft.vid ? 'Reading TikTok link…' : '';
}
async function linkChanged(raw) {
  const p = parseLink(raw);
  if (p.url === draft.url && draft.platform) return;
  Object.assign(draft, { url: p.url, platform: p.url ? p.platform : (draft.hasFile ? 'file' : ''), vid: p.vid || '', thumb: draft.hasFile ? draft.thumb : '', author: '' });
  if (p.t && !draft.start) draft.start = p.t;
  updateMeta(); reloadPlayer();
  if (!p.url) return;
  const info = await enrich(p);
  if (draft.url !== p.url) return;
  if (info.vid && !draft.vid) { draft.vid = info.vid; reloadPlayer(); }
  if (info.thumb) draft.thumb = info.thumb;
  if (!hasStatic(draft) && ['tiktok', 'instagram', 'facebook', 'red'].includes(draft.platform)) { grabCover(p.url).then(img => { if (img && draft && draft.url === p.url) { draft.thumb = img; draft.coverTried = 1; } }); }
  if (info.author) draft.author = info.author;
  if (info.title && !$('#fTitle').value.trim()) { const t = info.title.replace(/#\S+/g, '').replace(/\s+/g, ' ').trim().slice(0, 60); if (t) { $('#fTitle').value = t; draft.title = t; } }
  updateMeta();
  if (draft.platform === 'tiktok' && !draft.vid) reloadPlayer();
}
async function fileChosen(f) {
  if (f.size > 300 * 1048576) return toast('Video is over 300 MB');
  draft.newFile = f; draft.hasFile = true; if (!draft.url) draft.platform = 'file';
  $('#fileLbl').textContent = 'Attached: ' + f.name.slice(0, 32);
  try { draft.thumb = await frameThumb(f); } catch (e) {}
  reloadPlayer(); updateMeta();
}
function frameThumb(file) {
  return new Promise((res, rej) => {
    const v = document.createElement('video'), u = URL.createObjectURL(file); v.muted = true; v.playsInline = true; v.src = u;
    v.onloadeddata = () => { v.currentTime = Math.min(1, v.duration / 3); };
    v.onseeked = () => { const c = document.createElement('canvas'), w = 360, h = Math.round(w * v.videoHeight / v.videoWidth) || 200; c.width = w; c.height = h; c.getContext('2d').drawImage(v, 0, 0, w, h); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.6)); };
    v.onerror = () => rej();
  });
}
function reloadPlayer() {
  killPlayer();
  const box = $('#fPlayer'); if (!box) return;
  if (!draft.platform) { box.innerHTML = `<div class="aspect-video w-full rounded-md bg-light-surface-container flex items-center justify-center text-light-on-surface-variant">${ms('smart_display', 'text-[40px]')}</div>`; return; }
  const c = Object.assign({}, draft);
  if (draft.newFile) {
    /* preview a freshly picked file directly */
    box.innerHTML = '<div class="relative w-full rounded-md overflow-hidden bg-black" style="aspect-ratio:16/9"></div>';
    const wrap = box.firstChild, v = document.createElement('video'), u = URL.createObjectURL(draft.newFile);
    v.src = u; v.controls = true; v.playsInline = true; v.className = 'absolute inset-0 w-full h-full object-contain';
    v.onloadedmetadata = () => { if (v.videoWidth < v.videoHeight) { wrap.style.aspectRatio = '9/16'; wrap.style.maxHeight = '46vh'; wrap.style.margin = '0 auto'; wrap.style.maxWidth = 'calc(46vh*9/16)'; } setDur(v.duration); v.currentTime = draft.start || 0; };
    v.ontimeupdate = () => { onT(v.currentTime); if (draft.end && v.currentTime >= draft.end) v.currentTime = draft.start || 0; };
    wrap.appendChild(v);
    player = { canSeek: true, time: () => v.currentTime, seek: x => v.currentTime = x, destroy() { v.pause(); URL.revokeObjectURL(u); } };
    $$('.set-now').forEach(b => b.classList.remove('hidden'));
    return;
  }
  player = mountPlayer(box, c, { maxH: 46, start: draft.start, end: draft.end, loop: true, onReady: d => { if (d) setDur(d); $$('.set-now').forEach(b => b.classList.toggle('hidden', !(player && player.canSeek))); }, onTime: (t, d) => { if (d && Math.round(d) !== Math.round(draft.dur || 0)) setDur(d); onT(t); } });
  $$('.set-now').forEach(b => b.classList.toggle('hidden', !player.canSeek));
  syncTrim();
}
function onT(t) { const h = $('#trackHead'); if (!h || !draft.dur) return; h.classList.remove('hidden'); h.style.left = `calc(8px + (100% - 16px) * ${Math.min(1, t / draft.dur)})`; if (player) player.lastT = t; }
function setDur(d) { draft.dur = Math.round(d); if (!draft.end || draft.end > draft.dur) draft.end = draft.end ? Math.min(draft.end, draft.dur) : 0; syncTrim(); }
function syncTrim() {
  const max = draft.dur || Math.max(draft.end || 0, 180);
  const rS = $('#rS'), rE = $('#rE'); if (!rS) return;
  rS.max = max; rE.max = max; rS.value = draft.start || 0; rE.value = draft.end || max;
  $('#lS').textContent = fmt(draft.start || 0); $('#lE').textContent = draft.end ? fmt(draft.end) : 'End';
  const e = draft.end || max, len = Math.round(e - (draft.start || 0));
  const sel = $('#trackSel'); sel.style.left = `calc(8px + (100% - 16px) * ${(draft.start || 0) / max})`; sel.style.width = `calc((100% - 16px) * ${Math.max(0.03, (e - (draft.start || 0)) / max)})`;
  $('#durPill').textContent = draft.end ? `${len}s${draft.dur ? ' of ' + fmt(draft.dur) : ''}` : (draft.dur ? 'Full ' + fmt(draft.dur) : 'Full video');
  $('#saveLbl').textContent = `Save ${draft.end ? len + 's ' : ''}clip to ${draft.part}`;
  const n = $('#trimNote');
  if (n) n.textContent = !draft.platform ? 'Paste a link to load the video, then drag Start and End.' :
    ['instagram', 'facebook'].includes(draft.platform) ? `${PLAT[draft.platform].name} doesn’t report the video length or let apps jump to a time. Set your marks; they show beside the video when you play it.` :
    draft.platform === 'tiktok' || draft.platform === 'youtube' || draft.platform === 'file' || draft.platform === 'red' ? 'Play the video and tap “Use current” to set start and end exactly. The clip loops between them.' : '';
}
async function saveClip() {
  draft.title = ($('#fTitle').value || '').trim(); draft.notes = $('#fNotes').value.trim();
  if (!draft.url && !draft.hasFile) return toast('Paste a video link or attach a video');
  if (!draft.title) { $('#fTitle').focus(); return toast('Name the exercise'); }
  if (draft.newFile) { try { await IDB.put(draft.id, draft.newFile); } catch (e) { return toast('Couldn’t store the video on this device'); } }
  const c = { id: draft.id, url: draft.url, platform: draft.platform || 'file', vid: draft.vid, title: draft.title, part: draft.part, start: +draft.start || 0, end: +draft.end || 0, dur: draft.dur || 0, notes: draft.notes, thumb: draft.thumb, author: draft.author, hasFile: !!draft.hasFile, coverTried: draft.coverTried || 0, created: draft.created || Date.now() };
  if (c.platform === 'file' && c.url) c.platform = parseLink(c.url).platform;
  const i = S.clips.findIndex(x => x.id === c.id); if (i >= 0) S.clips[i] = c; else S.clips.push(c);
  /* routine membership */
  const rid = $('#fRoutine').value, sets = +$('#fSets').value || 3, reps = $('#fReps').value.trim() || '10';
  S.routines.forEach(r => { if (r.id !== rid) return; const it = r.items.find(x => x.clipId === c.id); if (it) { it.sets = sets; it.reps = reps; } else r.items.push({ clipId: c.id, sets, reps }); });
  save(); toast(`Saved to ${c.part}`); ui.part = 'all'; go('#library');
}

/* ================= ROUTINES ================= */
function viewRoutines() {
  R.hdr().innerHTML = headerBrand(`<button type="button" data-act="newroutine" aria-label="New routine" class="${C.icon}">${ms('add', 'text-[20px]')}</button>`);
  const wl = weekLogs(), td = dayIdx(), ws = weekStart().getTime();
  const sched = new Set(); S.routines.forEach(r => (r.days || []).forEach(d => sched.add(d)));
  const doneDays = new Set(wl.map(l => dayIdx(new Date(l.ts))));
  const planned = sched.size, completed = [...sched].filter(d => doneDays.has(d)).length;
  const strip = DAYS.map((d, i) => {
    const r = S.routines.find(r => (r.days || []).includes(i));
    let cls = 'bg-light-surface-container text-light-on-surface-variant', inner = `<span class="${C.mono}">–</span>`;
    if (doneDays.has(i)) { cls = 'bg-light-secondary text-light-on-secondary'; inner = ms('check', 'text-[16px]'); }
    else if (i === td && r) { cls = 'bg-light-primary text-light-on-primary'; inner = ms('bolt', 'text-[16px]'); }
    else if (r && i > td) { cls = 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant'; inner = `<span class="${C.mono}">${r.items.length}</span>`; }
    else if (i === td) { cls = 'bg-light-surface-container-lowest text-light-primary border border-light-primary'; }
    return `<div class="flex flex-col items-center gap-1 py-2 rounded-md ${cls}" title="${DAYS_LONG[i]}${r ? ' · ' + esc(r.name) : ''}"><span class="font-label text-label-sm">${d[0]}</span>${inner}</div>`;
  }).join('');
  const sorted = [...S.routines].sort((a, b) => order(a) - order(b));
  function order(r) { const ds = r.days || []; if (!ds.length) return 99; return Math.min(...ds.map(d => (d - td + 7) % 7)); }
  R.view().innerHTML = `
    <section aria-label="Weekly schedule overview" class="flex flex-col gap-gutter-md">
      <div class="flex items-center justify-between gap-gutter-sm"><div class="flex flex-col gap-gutter-xs"><h2 class="${C.hl}">Weekly Routines</h2><p class="${C.sub}">${planned ? `${completed} of ${planned} sessions completed this week` : 'Set training days on a routine to plan your week'}</p></div>
        ${planned ? `<span class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container shrink-0">${ms('calendar_month', 'text-[14px]')}<span class="font-label text-label-sm">${planned}-Day Split</span></span>` : ''}</div>
      <div class="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md grid grid-cols-7 gap-gutter-xs" aria-label="This week">${strip}</div>
    </section>
    <section aria-label="Training splits" class="flex flex-col gap-gutter-lg">
      <div class="flex items-center justify-between"><h3 class="${C.h1}">Your Splits</h3><button type="button" data-act="newroutine" class="inline-flex items-center gap-1 text-light-primary font-label text-label-lg hover:underline">${ms('add', 'text-[18px]')}<span>New routine</span></button></div>
      ${sorted.map(r => routineCard(r, td, wl)).join('') || `<div class="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"><h3 class="font-title text-title-md">No routines yet</h3><p class="${C.sub}">${S.clips.length ? 'Bundle your saved clips into a Push, Pull or Legs day.' : 'Save a few clips first, then group them here.'}</p><button type="button" data-act="${S.clips.length ? 'newroutine' : 'goadd'}" class="${C.btnP}">${ms('add', 'text-[18px]')}<span class="font-label text-label-lg">${S.clips.length ? 'Create routine' : 'Save a clip'}</span></button></div>`}
    </section>`;
  R.foot().innerHTML = nav('routines');
  void ws;
}
function routineCard(r, td, wl) {
  const items = r.items.map(i => ({ ...i, c: getClip(i.clipId) })).filter(i => i.c);
  const isToday = (r.days || []).includes(td);
  const doneLog = wl.filter(l => l.routineId === r.id).sort((a, b) => b.ts - a.ts)[0];
  const nextD = (r.days || []).map(d => (d - td + 7) % 7).sort((a, b) => a - b)[0];
  let label;
  if (isToday && !(doneLog && ymd(new Date(doneLog.ts)) === today())) label = `<span class="font-label text-label-sm text-light-primary uppercase">Up today · ${DAYS_LONG[td]}</span>`;
  else if (doneLog) label = `<div class="flex items-center gap-1.5"><span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container">${ms('check_circle', 'text-[14px]')}<span class="font-label text-label-sm">Done ${DAYS[dayIdx(new Date(doneLog.ts))]}</span></span></div>`;
  else if (nextD != null) label = `<span class="font-label text-label-sm text-light-on-surface-variant uppercase">Scheduled · ${DAYS_LONG[(td + nextD) % 7]}</span>`;
  else label = `<span class="font-label text-label-sm text-light-on-surface-variant uppercase">Any day</span>`;
  const hot = isToday && !(doneLog && ymd(new Date(doneLog.ts)) === today());
  const first = items[0] && items[0].c;
  return `<article class="w-full rounded-lg bg-light-surface-container-lowest border ${hot ? 'border-light-primary' : 'border-light-outline-variant'} p-gutter-lg flex flex-col gap-gutter-md">
    <header class="flex items-start justify-between gap-gutter-sm"><div class="flex flex-col gap-gutter-xs min-w-0">${label}<h4 class="${C.h1}">${esc(r.name)}</h4><p class="${C.sub}">${items.length} clipped exercises · ~${estMin(r)} min${(r.days || []).length ? ' · ' + r.days.slice().sort().map(d => DAYS[d]).join(', ') : ''}</p></div>
      ${first ? thumbImg(first, 'w-16 h-12 rounded-sm object-cover border border-light-outline-variant shrink-0') : ''}</header>
    ${items.length ? `<ul class="flex flex-col gap-gutter-xs border-t border-light-outline-variant pt-gutter-sm">${items.map(i => `<li class="flex items-center justify-between gap-gutter-sm"><span class="font-body text-body-md text-light-on-surface truncate">${esc(i.c.title)}</span><span class="${C.mono} text-light-on-surface-variant shrink-0">${esc(i.sets)}×${esc(i.reps)}${segLen(i.c) ? ' · ' + fmt(segLen(i.c)) : ''}</span></li>`).join('')}</ul>` : `<p class="${C.sub}">No exercises yet — tap Edit to add clips.</p>`}
    <footer class="flex items-center gap-gutter-sm">
      <button type="button" data-start="${r.id}" class="${hot ? C.btnP : C.btnS} flex-1" ${items.length ? '' : 'disabled'}>${hot ? ms('play_arrow', 'text-[18px]') : ''}<span class="font-label text-label-lg">${hot ? 'Start ' + esc(r.name) : doneLog ? 'Train again' : 'Start now'}</span></button>
      <button type="button" data-editr="${r.id}" aria-label="Edit routine" class="${C.icon}">${ms('edit', 'text-[20px]')}</button></footer></article>`;
}
let rdraft = null;
function routineSheet(id, addClip) {
  const r = id ? S.routines.find(x => x.id === id) : null;
  rdraft = r ? JSON.parse(JSON.stringify(r)) : { id: uid(), name: '', days: [], items: [] };
  if (addClip && !rdraft.items.some(i => i.clipId === addClip)) rdraft.items.push({ clipId: addClip, sets: 3, reps: '10' });
  drawRoutineSheet(!!r);
}
function drawRoutineSheet(existing) {
  const sel = new Set(rdraft.items.map(i => i.clipId));
  openSheet(`<div class="flex items-center justify-between"><h2 class="${C.hl}">${existing ? 'Edit routine' : 'New routine'}</h2><button type="button" data-close aria-label="Close" class="${C.icon}">${ms('close', 'text-[20px]')}</button></div>
    <label class="flex flex-col gap-1.5"><span class="${C.lab}">Name</span><input id="rName" value="${esc(rdraft.name)}" placeholder="Upper Push A" class="${C.input}"></label>
    <div class="flex flex-col gap-gutter-sm"><span class="${C.lab}">Training days</span><div class="grid grid-cols-7 gap-gutter-xs">${DAYS.map((d, i) => `<button type="button" data-rday="${i}" aria-pressed="${rdraft.days.includes(i)}" class="py-2 rounded-md font-label text-label-sm ${rdraft.days.includes(i) ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container text-light-on-surface-variant'}">${d}</button>`).join('')}</div></div>
    <div class="flex flex-col gap-gutter-sm"><span class="${C.lab}">Exercises · sets × reps</span>
      ${rdraft.items.map((it, k) => { const c = getClip(it.clipId); if (!c) return ''; return `<div class="rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm flex items-center gap-gutter-sm"><div class="flex-1 min-w-0"><p class="font-title text-title-md truncate">${esc(c.title)}</p><p class="${C.sub}">${esc(c.part)}</p></div><input data-rsets="${k}" inputmode="numeric" value="${esc(it.sets)}" aria-label="Sets" class="w-11 min-h-[40px] rounded-md bg-light-surface-container-low border border-light-outline-variant text-center font-mono text-mono-md"><span class="font-mono">×</span><input data-rreps="${k}" value="${esc(it.reps)}" aria-label="Reps" class="w-12 min-h-[40px] rounded-md bg-light-surface-container-low border border-light-outline-variant text-center font-mono text-mono-md"><button type="button" data-rup="${k}" aria-label="Move up" class="w-9 h-9 flex items-center justify-center text-light-on-surface-variant">${ms('arrow_upward', 'text-[18px]')}</button><button type="button" data-rrm="${k}" aria-label="Remove" class="w-9 h-9 flex items-center justify-center text-light-on-surface-variant">${ms('close', 'text-[18px]')}</button></div>`; }).join('') || `<p class="${C.sub}">Tick clips below to add them.</p>`}</div>
    <div class="flex flex-col gap-gutter-sm"><span class="${C.lab}">Add from library</span><div class="flex flex-col gap-gutter-xs max-h-[38vh] overflow-y-auto">${S.clips.map(c => `<label class="flex items-center gap-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-sm"><input type="checkbox" data-rpick="${c.id}" ${sel.has(c.id) ? 'checked' : ''} class="w-5 h-5 rounded text-light-primary focus:ring-light-primary">${thumbImg(c, 'w-12 h-9 rounded-sm object-cover')}<span class="flex-1 min-w-0"><span class="block font-title text-title-md truncate">${esc(c.title)}</span><span class="${C.sub}">${esc(c.part)}</span></span></label>`).join('') || `<p class="${C.sub}">Your library is empty.</p>`}</div></div>
    <div class="flex items-center gap-gutter-sm">${existing ? `<button type="button" data-act="delroutine" class="${C.btnS} text-light-error">${ms('delete', 'text-[18px]')}</button>` : ''}<button type="button" data-act="saveroutine" class="${C.btnP} flex-1"><span class="font-label text-label-lg">Save routine</span></button></div>`);
}
function syncR() { const n = $('#rName'); if (!n) return; rdraft.name = n.value; $$('[data-rsets]').forEach(e => rdraft.items[+e.dataset.rsets].sets = +e.value || 1); $$('[data-rreps]').forEach(e => rdraft.items[+e.dataset.rreps].reps = e.value || '10'); }
function addToSheet(clipId) {
  if (!S.routines.length) return routineSheet(null, clipId);
  openSheet(`<div class="flex items-center justify-between"><h2 class="${C.hl}">Add to routine</h2><button type="button" data-close aria-label="Close" class="${C.icon}">${ms('close', 'text-[20px]')}</button></div>
    <div class="flex flex-col gap-gutter-sm">${S.routines.map(r => `<button type="button" data-addr="${r.id}" data-clip="${clipId}" class="${C.btnS} justify-between"><span class="font-label text-label-lg">${esc(r.name)}</span><span class="${C.mono} text-light-on-surface-variant">${r.items.length} ex</span></button>`).join('')}
    <button type="button" data-newwith="${clipId}" class="${C.btnP}">${ms('add', 'text-[18px]')}<span class="font-label text-label-lg">New routine</span></button></div>`);
}

/* ================= GYM ================= */
let restEnd = 0, restTot = 0, restTimer = null;
function startGym(rid) {
  const r = S.routines.find(x => x.id === rid); if (!r) return;
  const items = r.items.filter(i => getClip(i.clipId)); if (!items.length) return toast('Add exercises to this routine first');
  if (S.gym && S.gym.ex.some(e => e.sets.some(s => s.done)) && S.gym.rid !== rid && !confirm('Discard the workout in progress?')) return;
  S.gym = { rid: r.id, name: r.name, t0: Date.now(), cur: 0, ex: items.map(i => { const prev = lastSets(i.clipId) || [], n = Math.max(1, +i.sets || 3); return { clipId: i.clipId, target: i.reps, prev, sets: Array.from({ length: n }, (_, k) => ({ kg: prev[k] ? prev[k].kg : (prev.length ? prev[prev.length - 1].kg : ''), reps: prev[k] ? prev[k].reps : (parseInt(i.reps) || ''), done: false })) }; }) };
  save(); closeSheet(); go('#gym');
}
function viewGym() {
  const g = S.gym, e = g.ex[g.cur], c = getClip(e.clipId) || { title: 'Removed clip', part: '', platform: 'link' };
  const p = PLAT[c.platform] || PLAT.link, done = e.sets.filter(s => s.done).length, act = e.sets.findIndex(s => !s.done);
  const nx = g.ex[g.cur + 1], nc = nx && getClip(nx.clipId);
  R.hdr().innerHTML = headerBack(g.name, `Exercise ${g.cur + 1} of ${g.ex.length} · ${c.part}`, `<button type="button" data-act="restcycle" aria-label="Rest timer, tap to change length" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">${ms('timer', 'text-[16px]')}<span id="restT" class="${C.mono}">${fmt2(S.rest)}</span></button>`, '#routines');
  $('[data-back]').dataset.exitgym = '1';
  const cues = (c.notes || '').split('\n').map(s => s.trim()).filter(Boolean);
  R.view().innerHTML = `
    <section aria-label="Looping exercise clip" class="flex flex-col gap-gutter-md">
      <div id="gp" class="rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface-container"></div>
      <div class="flex items-center gap-gutter-sm flex-wrap">${c.end ? `<span class="${C.pill}">${ms('repeat', 'text-[14px]')}<span class="${C.mono}">${fmt(c.start || 0)} – ${fmt(c.end)}</span></span>` : ''}
        <button type="button" data-act="loop" class="${C.pill} px-3 py-1.5">${ms(g.paused ? 'play_arrow' : 'pause', 'text-[16px]')}<span class="font-label text-label-sm">${g.paused ? 'Paused' : 'Looping'}</span></button>
        ${c.end && ['instagram', 'facebook'].includes(c.platform) ? `<span class="${C.sub}">Scrub to ${fmt(c.start || 0)}</span>` : ''}</div>
      <div class="flex items-start justify-between gap-gutter-sm"><div class="flex flex-col gap-gutter-xs min-w-0"><h2 class="${C.hl}">${esc(c.title)}</h2><p class="font-body text-body-sm text-light-on-surface-variant">Saved from ${p.name}${c.author ? ' · ' + esc(c.author) : ''} · Target ${esc(e.sets.length)} × ${esc(e.target || '—')}</p></div>
        <span class="font-mono text-mono-md text-light-secondary tabular-nums shrink-0">${done}/${e.sets.length} sets</span></div>
    </section>
    <section aria-label="Workout tracking and form cues">
      <div role="tablist" class="grid grid-cols-2 p-1 rounded-full bg-light-surface-container border border-light-outline-variant">
        ${[['sets', 'Sets & Reps'], ['cues', 'Form Cues']].map(([k, l]) => `<button role="tab" type="button" data-gtab="${k}" aria-selected="${ui.gymTab === k}" class="min-h-[36px] px-4 py-1.5 rounded-full ${ui.gymTab === k ? 'bg-light-surface-container-lowest text-light-on-surface' : 'text-light-on-surface-variant hover:text-light-on-surface'}"><span class="font-label text-label-lg">${l}</span></button>`).join('')}</div>
      ${ui.gymTab === 'sets' ? `<div class="pt-gutter-lg flex flex-col gap-gutter-sm">
        ${e.sets.map((s, k) => { const on = k === act; return `<div class="rounded-md ${s.done ? 'bg-light-surface-container-low border border-light-outline-variant' : on ? 'bg-light-surface-container-lowest border border-light-primary' : 'bg-light-surface-container-lowest border border-light-outline-variant'} px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
          <span class="font-mono text-mono-md ${on ? 'text-light-primary' : 'text-light-on-surface-variant'} tabular-nums w-8">S${k + 1}</span>
          <label class="flex items-baseline gap-1"><input data-kg="${k}" inputmode="decimal" value="${esc(s.kg)}" placeholder="${e.prev[k] ? esc(e.prev[k].kg) : '0'}" aria-label="Set ${k + 1} weight" class="w-16 p-0 border-0 bg-transparent text-right font-mono text-mono-md text-light-on-surface tabular-nums focus:ring-0"><span class="font-mono text-mono-md">kg</span></label>
          <label class="flex items-baseline gap-1"><input data-reps="${k}" inputmode="numeric" value="${esc(s.reps)}" placeholder="${esc(parseInt(e.target) || 0)}" aria-label="Set ${k + 1} reps" class="w-10 p-0 border-0 bg-transparent text-right font-mono text-mono-md text-light-on-surface tabular-nums focus:ring-0"><span class="font-mono text-mono-md">reps</span></label>
          <button type="button" data-done="${k}" aria-pressed="${s.done}" aria-label="Log set ${k + 1}" class="w-10 h-10 rounded-full flex items-center justify-center ${s.done ? 'bg-light-secondary text-light-on-secondary' : 'bg-light-surface-container text-light-on-surface border border-light-outline-variant'}">${ms('check', 'text-[20px]')}</button></div>`; }).join('')}
        <div class="flex items-center justify-between pt-1"><button type="button" data-act="addset" class="inline-flex items-center gap-1 text-light-primary font-label text-label-lg">${ms('add', 'text-[18px]')}Add set</button>${e.prev.length ? `<span class="${C.sub}">Last time: ${e.prev.map(s => `${kg(s.kg)}×${s.reps}`).join(', ')}</span>` : ''}</div>
      </div>` : `<div class="pt-gutter-lg"><article class="${C.card} p-gutter-lg flex flex-col gap-gutter-sm"><header class="flex items-center justify-between"><h3 class="font-title text-title-md">Key Clip Cues</h3>${c.end ? `<span class="${C.mono} text-light-on-surface-variant">${fmt(c.start || 0)} – ${fmt(c.end)}</span>` : ''}</header>
        ${cues.length ? `<ul class="flex flex-col gap-gutter-xs font-body text-body-md text-light-on-surface-variant">${cues.map(x => `<li>• ${esc(x)}</li>`).join('')}</ul>` : `<p class="${C.sub}">No cues saved. Add them via Edit clip.</p>`}
        <a href="#edit/${c.id}" class="font-label text-label-lg text-light-primary">Edit cues</a></article></div>`}
      <button type="button" data-act="discard" class="w-full mt-gutter-lg min-h-[44px] font-label text-label-lg text-light-on-surface-variant">Discard workout</button>
    </section>`;
  R.foot().innerHTML = footBar(`<div class="flex flex-col min-w-0">${g.cur > 0 ? `<button type="button" data-act="prevx" class="text-left font-label text-label-sm text-light-primary">‹ Previous</button>` : ''}<span class="font-label text-label-sm text-light-on-surface-variant">${nc ? `Up next (${g.cur + 2}/${g.ex.length})` : 'Last exercise'}</span><span class="font-title text-title-md text-light-on-surface truncate">${nc ? esc(nc.title) : 'Finish & save workout'}</span></div>
    ${nc ? `<button type="button" data-act="nextx" class="${C.btnP} px-4 py-2 shrink-0 gap-1"><span class="font-label text-label-lg">Next</span>${ms('arrow_forward', 'text-[18px]')}</button>` : `<button type="button" data-act="finish" class="inline-flex items-center justify-center gap-1 min-h-[44px] px-4 py-2 rounded-full bg-light-secondary text-light-on-secondary shrink-0">${ms('flag', 'text-[18px]')}<span class="font-label text-label-lg">Finish</span></button>`}`);
  player = mountPlayer($('#gp'), c, { maxH: 46, start: c.start, end: c.end, loop: true, autoplay: !g.paused, muted: false });
  tickRest();
}
function tickRest() {
  clearInterval(restTimer);
  const f = () => { const el = $('#restT'); if (!el) return clearInterval(restTimer); const left = (restEnd - Date.now()) / 1000; if (left <= 0) { el.textContent = fmt2(S.rest); if (restEnd) { restEnd = 0; try { navigator.vibrate && navigator.vibrate([250, 120, 250]); } catch (e) {} beep(); toast('Rest over — next set'); } return clearInterval(restTimer); } el.textContent = fmt2(left); };
  f(); if (restEnd) restTimer = setInterval(f, 250);
}
let actx = null;
function beep() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.35); } catch (e) {} }
function finishGym() {
  const g = S.gym;
  const entries = g.ex.map(e => { const c = getClip(e.clipId) || {}; return { clipId: e.clipId, title: c.title || '', part: c.part || '', sets: e.sets.filter(s => s.done && +s.reps > 0).map(s => ({ kg: +s.kg || 0, reps: +s.reps })) }; }).filter(e => e.sets.length);
  if (!entries.length) { if (!confirm('No sets logged. Discard this workout?')) return; S.gym = null; save(); return go('#routines'); }
  const vol = entries.reduce((a, e) => a + e.sets.reduce((b, s) => b + s.kg * s.reps, 0), 0);
  S.logs.push({ id: uid(), ts: Date.now(), date: today(), mins: Math.max(1, Math.round((Date.now() - g.t0) / 60000)), routineId: g.rid, name: g.name, entries, volume: vol });
  S.gym = null; restEnd = 0; save(); toast(`Workout saved · ${kg(vol)} kg`); go('#progress');
}

/* ================= PROGRESS ================= */
function viewProgress() {
  R.hdr().innerHTML = headerBrand(`<button type="button" data-act="backup" aria-label="Sync and backup" class="${C.icon}">${ms(syncIcon(), 'text-[20px]')}</button>`);
  const now = new Date(), mk = ymd(now).slice(0, 7), L = [...S.logs].sort((a, b) => b.ts - a.ts);
  const month = L.filter(l => l.date.startsWith(mk));
  const thisW = weekLogs(), lastW = weekLogs(1);
  const filt = e => ui.prog === 'all' || (ui.prog === 'upper' ? UPPER : LOWER).includes(base(e.part));
  const volOf = logs => logs.reduce((a, l) => a + l.entries.filter(filt).reduce((b, e) => b + e.sets.reduce((x, s) => x + s.kg * s.reps, 0), 0), 0);
  const wv = volOf(thisW), lv = volOf(lastW);
  const weeks = []; for (let i = 5; i >= 0; i--) weeks.push(volOf(weekLogs(i)));
  const mx = Math.max(1, ...weeks);
  let streak = 0; for (let i = 0; i < 104; i++) { if (weekLogs(i).length) streak++; else if (i > 0) break; }
  const fmtV = v => v >= 1000 ? (v / 1000).toFixed(1) + 't' : Math.round(v) + ' kg';
  /* PRs: best set by weight (then reps) per clip, with improvement over the previous best */
  const pr = {};
  [...S.logs].sort((a, b) => a.ts - b.ts).forEach(l => l.entries.forEach(e => e.sets.forEach(s => {
    const k = e.clipId, cur = pr[k];
    if (!cur) pr[k] = { kg: s.kg, reps: s.reps, ts: l.ts, prev: null, part: e.part, title: e.title };
    else if (s.kg > cur.kg || (s.kg === cur.kg && s.reps > cur.reps)) pr[k] = { kg: s.kg, reps: s.reps, ts: l.ts, prev: { kg: cur.kg, reps: cur.reps }, part: e.part, title: e.title };
  })));
  const prs = Object.entries(pr).sort((a, b) => b[1].ts - a[1].ts).slice(0, 6);
  R.view().innerHTML = `
    <section aria-label="Training summary" class="flex flex-col gap-gutter-md">
      <div class="flex items-center justify-between gap-gutter-sm"><h2 class="${C.hl}">Progress</h2>${streak ? `<span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container">${ms('trending_up', 'text-[14px]')}<span class="font-label text-label-sm tabular-nums">${streak}-wk streak</span></span>` : ''}</div>
      <div class="grid grid-cols-2 gap-gutter-md items-stretch">
        <article class="h-full ${C.card} p-gutter-lg flex flex-col gap-gutter-xs"><span class="font-label text-label-sm text-light-on-surface-variant">Sessions (${now.toLocaleDateString(undefined, { month: 'short' })})</span><span class="font-headline text-display-lg-mobile text-light-on-surface tabular-nums">${month.length}</span><span class="font-body text-body-sm text-light-secondary tabular-nums">+${thisW.length} this week</span></article>
        <article class="h-full ${C.card} p-gutter-lg flex flex-col gap-gutter-xs"><span class="font-label text-label-sm text-light-on-surface-variant">Weekly Volume</span><span class="font-headline text-display-lg-mobile text-light-on-surface tabular-nums">${fmtV(wv)}</span><span class="font-body text-body-sm ${wv >= lv ? 'text-light-secondary' : 'text-light-error'} tabular-nums">${lv ? (wv >= lv ? '+' : '') + ((wv - lv) / lv * 100).toFixed(1) + '% vs last wk' : 'No data last week'}</span></article>
      </div>
    </section>
    <section aria-label="Weekly training volume chart" class="${C.card} p-gutter-lg flex flex-col gap-gutter-md">
      <div class="flex items-center justify-between gap-gutter-sm"><div class="flex flex-col"><h3 class="font-title text-title-md text-light-on-surface">6-Week Volume</h3><span class="font-body text-body-sm text-light-on-surface-variant">${{ all: 'All muscle groups', upper: 'Chest, back, shoulders, arms', lower: 'Legs & glutes' }[ui.prog]}</span></div>
        <div class="flex items-center gap-gutter-xs" role="group">${['all', 'upper', 'lower'].map(k => `<button type="button" data-prog="${k}" aria-pressed="${ui.prog === k}" class="px-2.5 py-1 rounded-full font-label text-label-sm ${ui.prog === k ? 'bg-light-primary text-light-on-primary' : 'bg-light-surface-container text-light-on-surface-variant'}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div></div>
      <div class="grid grid-cols-6 gap-gutter-sm items-end h-36 pt-gutter-md">${weeks.map((v, i) => `<div class="flex flex-col items-center gap-gutter-xs h-full justify-end" title="${Math.round(v)} kg"><span class="font-mono text-[10px] text-light-on-surface-variant tabular-nums">${v ? fmtV(v).replace(' kg', '') : ''}</span><div class="w-full rounded-sm ${i === 5 ? 'bg-light-primary' : 'bg-light-secondary-container'}" style="height:${Math.max(2, v / mx * 100)}%"></div><span class="font-mono text-mono-sm ${i === 5 ? 'text-light-primary' : 'text-light-on-surface-variant'} tabular-nums">${i === 5 ? 'Now' : 'W' + (i + 1)}</span></div>`).join('')}</div>
    </section>
    <section aria-label="Strength personal records" class="flex flex-col gap-gutter-md">
      <div class="flex items-center justify-between"><h3 class="${C.h1}">Clipped PRs</h3><span class="font-body text-body-sm text-light-on-surface-variant">Best logged set</span></div>
      <div class="flex flex-col gap-gutter-sm">${prs.map(([id, p]) => { const c = getClip(id) || { part: p.part, title: p.title, platform: 'link' }; const dl = p.prev ? (p.kg > p.prev.kg ? `+${kg(p.kg - p.prev.kg)} kg` : `+${p.reps - p.prev.reps} reps`) : 'First log'; return `<button type="button" ${getClip(id) ? `data-watch="${id}"` : ''} class="${C.card} p-gutter-md flex items-center justify-between gap-gutter-md text-left hover:border-light-primary transition-colors duration-state-change ease-state-change"><div class="flex items-center gap-gutter-md min-w-0">${thumbImg(c, 'w-14 h-10 rounded-sm object-cover border border-light-outline-variant shrink-0')}<div class="flex flex-col min-w-0"><span class="font-title text-title-md text-light-on-surface truncate">${esc(c.title)}</span><span class="font-body text-body-sm text-light-on-surface-variant">${esc(c.part)} · ${(PLAT[c.platform] || PLAT.link).name}${segLen(c) ? ' ' + fmt(segLen(c)) : ''}</span></div></div><div class="flex flex-col items-end shrink-0"><span class="font-mono text-mono-md text-light-on-surface tabular-nums">${kg(p.kg)} × ${p.reps}</span><span class="font-mono text-mono-sm text-light-secondary tabular-nums">${dl}</span></div></button>`; }).join('') || `<p class="${C.sub}">Finish a workout to see your best lifts here.</p>`}</div>
    </section>
    <section aria-label="Recent completed workouts" class="flex flex-col gap-gutter-md">
      <h3 class="${C.h1}">Recent Sessions</h3>
      <div class="flex flex-col gap-gutter-sm">${L.slice(0, 8).map(l => `<div class="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex items-center justify-between gap-gutter-md"><div class="flex flex-col min-w-0"><span class="font-title text-title-md text-light-on-surface">${esc(l.name)}</span><span class="font-body text-body-sm text-light-on-surface-variant">${new Date(l.ts).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · ${l.mins} min · ${l.entries.length} exercises</span></div><div class="flex items-center gap-1 shrink-0"><span class="font-mono text-mono-md text-light-on-surface tabular-nums">${Math.round(l.volume).toLocaleString()} kg</span><button type="button" data-dellog="${l.id}" aria-label="Delete session" class="w-9 h-9 flex items-center justify-center text-light-on-surface-variant">${ms('delete', 'text-[18px]')}</button></div></div>`).join('') || `<p class="${C.sub}">Nothing logged yet.</p>`}</div>
    </section>`;
  R.foot().innerHTML = nav('progress');
}
function backupSheet() {
  const nf = S.clips.filter(c => c.hasFile).length;
  openSheet(`<div class="flex items-center justify-between"><h2 class="${C.hl}">Sync &amp; backup</h2><button type="button" data-close aria-label="Close" class="${C.icon}">${ms('close', 'text-[20px]')}</button></div>
    <section class="${C.card} p-gutter-lg flex flex-col gap-gutter-md"><h3 class="font-title text-title-md">Sync across devices</h3><div id="syncBox" class="flex flex-col gap-gutter-md"></div></section>
    <h3 class="font-title text-title-md">Backup file</h3>
    <p class="font-body text-body-md text-light-on-surface-variant">Export a backup to move them to another phone or keep them safe (save it to Google Drive).${nf ? ` ${nf} attached video file${nf > 1 ? 's are' : ' is'} not included — re-attach on the new device.` : ''}</p>
    <button type="button" data-act="export" class="${C.btnP}">${ms('download', 'text-[18px]')}<span class="font-label text-label-lg">Export backup (.json)</span></button>
    <button type="button" data-act="import" class="${C.btnS}">${ms('upload', 'text-[18px]')}<span class="font-label text-label-lg">Restore from backup</span></button>
    <p class="${C.sub}">${S.clips.length} clips · ${S.routines.length} routines · ${S.logs.length} sessions${nf ? ` · Attached video files stay on the device they were added on.` : ''}</p><p class="${C.sub} text-center">ClipForm version 13</p>`);
  renderSyncBox();
}

/* ================= events ================= */
document.addEventListener('click', async e => {
  const b = e.target.closest('button,a'); if (!b) { if (e.target.id === 'sheet') closeSheet(); return; }
  const d = b.dataset;
  if ('close' in d) return closeSheet();
  if (d.exitgym && S.gym) { e.preventDefault(); return go('#routines'); }
  if (d.watch) return watch(d.watch);
  if (d.more) { const c = getClip(d.more); return openSheet(`<div class="flex items-center justify-between"><h2 class="${C.h1}">${esc(c.title)}</h2><button type="button" data-close aria-label="Close" class="${C.icon}">${ms('close', 'text-[20px]')}</button></div><a href="#edit/${c.id}" class="${C.btnS}">${ms('content_cut', 'text-[18px]')}<span class="font-label text-label-lg">Edit / re-trim clip</span></a><button type="button" data-addto="${c.id}" class="${C.btnS}">${ms('playlist_add', 'text-[18px]')}<span class="font-label text-label-lg">Add to routine</span></button><button type="button" data-cover-pick="${c.id}" class="${C.btnS}">${ms('add_photo_alternate', 'text-[18px]')}<span class="font-label text-label-lg">Set cover photo</span></button><button type="button" data-delclip="${c.id}" class="${C.btnS} text-light-error">${ms('delete', 'text-[18px]')}<span class="font-label text-label-lg">Delete clip</span></button>`); }
  if (d.coverPick) return pickCover(d.coverPick);
  if (d.delclip) { if (!confirm('Delete this clip?')) return; delClip(d.delclip); closeSheet(); toast('Clip deleted'); return route(); }
  if (d.addto) { closeSheet(); return addToSheet(d.addto); }
  if (d.addr) { const r = S.routines.find(x => x.id === d.addr); if (!r.items.some(i => i.clipId === d.clip)) r.items.push({ clipId: d.clip, sets: 3, reps: '10' }); save(); closeSheet(); toast('Added to ' + r.name); return route(); }
  if (d.newwith) { closeSheet(); return routineSheet(null, d.newwith); }
  if (d.part) { ui.part = d.part; return viewLibrary(); }
  if (d.start) return startGym(d.start);
  if (d.editr) return routineSheet(d.editr);
  const dp = e.target.closest('[data-delpart]');
  if (dp) { const p = dp.dataset.delpart, n = S.clips.filter(c => c.part === p).length; if (!confirm(n ? `${n} clip${n > 1 ? 's use' : ' uses'} “${p}”. Remove it from the list? Those clips keep the tag until you change them.` : `Remove “${p}” from the list?`)) return; S.partList = S.partList.filter(x => x !== p); S.parts = S.parts.filter(x => x !== p); save(); return redrawParts(); }
  if (d.renpart) { const o = d.renpart, n = (prompt(`Rename “${o}” to:`, o) || '').trim().replace(/\s+/g, ' ').slice(0, 24); if (!n || n === o) return; if (renamePart(o, n)) { toast('Renamed to ' + n); redrawParts(); } return; }
  if (dp) { const p = dp.dataset.delpart, n = S.clips.filter(c => c.part === p).length; if (n && !confirm(`${n} clip${n > 1 ? 's use' : ' uses'} “${p}”. Remove it from the list? Those clips keep their tag.`)) return; S.parts = S.parts.filter(x => x !== p); save(); if (draft && draft.part === p && !n) draft.part = 'Chest'; return redrawParts(); }
  if (d.fpart) { draft.part = d.fpart; return redrawParts(); }
  if (d.rday != null) { syncR(); const i = +d.rday; rdraft.days = rdraft.days.includes(i) ? rdraft.days.filter(x => x !== i) : [...rdraft.days, i]; return drawRoutineSheet(S.routines.some(r => r.id === rdraft.id)); }
  if (d.rrm != null) { syncR(); rdraft.items.splice(+d.rrm, 1); return drawRoutineSheet(S.routines.some(r => r.id === rdraft.id)); }
  if (d.rup != null) { syncR(); const k = +d.rup; if (k > 0) [rdraft.items[k - 1], rdraft.items[k]] = [rdraft.items[k], rdraft.items[k - 1]]; return drawRoutineSheet(S.routines.some(r => r.id === rdraft.id)); }
  if (d.gtab) { ui.gymTab = d.gtab; return viewGym(); }
  if (d.prog) { ui.prog = d.prog; return viewProgress(); }
  if (d.dellog) { if (!confirm('Delete this session?')) return; S.logs = S.logs.filter(l => l.id !== d.dellog); save(); return viewProgress(); }
  if (d.done != null && S.gym) { const s = S.gym.ex[S.gym.cur].sets[+d.done]; s.done = !s.done; if (s.done) { restTot = S.rest; restEnd = Date.now() + S.rest * 1000; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (x) {} } save(); return viewGymKeepPlayer(); }
  const a = d.act; if (!a) return;
  if (a === 'search') { ui.searching = !ui.searching; if (!ui.searching) ui.q = ''; viewLibrary(); const q = $('#q'); q && q.focus(); return; }
  if (a === 'paste') { try { const t = await navigator.clipboard.readText(); $('#fUrl').value = t; linkChanged(t); } catch (x) { toast('Long-press the box and tap Paste'); $('#fUrl').focus(); } return; }
  if (a === 'setS' && player) { draft.start = Math.floor(player.time ? player.time() : player.lastT || 0); if (draft.end && draft.end <= draft.start) draft.end = 0; return syncTrim(); }
  if (a === 'setE' && player) { draft.end = Math.ceil(player.time ? player.time() : player.lastT || 0); if (draft.end <= draft.start) { draft.end = 0; toast('End must be after start'); } return syncTrim(); }
  if (a === 'saveclip') return saveClip();
  if (a === 'editparts') { ui.editParts = !ui.editParts; return redrawParts(); }
  if (a === 'addpart') { const n = (prompt('New body part (e.g. Forearms, Calves, Traps)') || '').trim().replace(/\s+/g, ' ').slice(0, 24); if (!n) return; const ex = allParts().find(p => p.toLowerCase() === n.toLowerCase()); const name = ex || n.charAt(0).toUpperCase() + n.slice(1); if (!ex) { S.parts.push(name); S.partList.push(name); save(); } draft.part = name; redrawParts(); return toast(ex ? `${name} selected` : `${name} added`); }
  if (a === 'delclip') { if (!confirm('Delete this clip?')) return; delClip(draft.id); toast('Clip deleted'); return go('#library'); }
  if (a === 'goadd') return go('#add');
  if (a === 'newroutine') return routineSheet();
  if (a === 'saveroutine') { syncR(); rdraft.name = rdraft.name.trim(); if (!rdraft.name) { $('#rName').focus(); return toast('Name the routine'); } const i = S.routines.findIndex(r => r.id === rdraft.id); if (i >= 0) S.routines[i] = rdraft; else S.routines.push(rdraft); save(); closeSheet(); toast('Routine saved'); return route(); }
  if (a === 'delroutine') { if (!confirm('Delete this routine? Logged sessions stay.')) return; S.routines = S.routines.filter(r => r.id !== rdraft.id); save(); closeSheet(); return route(); }
  if (a === 'restcycle') { const opts = [60, 90, 120, 180, 45]; S.rest = opts[(opts.indexOf(S.rest) + 1) % opts.length]; save(); if (!restEnd) $('#restT').textContent = fmt2(S.rest); toast('Rest ' + fmt2(S.rest)); return; }
  if (a === 'loop' && S.gym) { S.gym.paused = !S.gym.paused; save(); if (player) { S.gym.paused ? player.pause() : (player.seek && player.seek(getClip(S.gym.ex[S.gym.cur].clipId).start || 0), player.play()); } b.innerHTML = `${ms(S.gym.paused ? 'play_arrow' : 'pause', 'text-[16px]')}<span class="font-label text-label-sm">${S.gym.paused ? 'Paused' : 'Looping'}</span>`; return; }
  if (a === 'addset' && S.gym) { const x = S.gym.ex[S.gym.cur], l = x.sets[x.sets.length - 1] || {}; x.sets.push({ kg: l.kg || '', reps: l.reps || '', done: false }); save(); return viewGymKeepPlayer(); }
  if (a === 'nextx' && S.gym) { S.gym.cur++; ui.gymTab = 'sets'; save(); killPlayer(); window.scrollTo(0, 0); return viewGym(); }
  if (a === 'prevx' && S.gym) { S.gym.cur = Math.max(0, S.gym.cur - 1); save(); killPlayer(); window.scrollTo(0, 0); return viewGym(); }
  if (a === 'finish') return finishGym();
  if (a === 'discard') { if (!confirm('Discard this workout? Logged sets will be lost.')) return; S.gym = null; restEnd = 0; save(); return go('#routines'); }
  if (a === 'backup') return backupSheet();
  if (a === 'signin') return Sync.signIn();
  if (a === 'signout') return Sync.signOut();
  if (a === 'syncnow') { if (!Sync.live) return toast('Sign in first'); for (const c of COLS) Sync.last[c] = {}; Sync.lastSet = ''; await Sync.push(); renderSyncBox(); return toast(Sync.state === 'on' ? 'Everything on this device is synced' : 'Sync failed — check your connection'); }
  if (a === 'export') { const blob = new Blob([JSON.stringify({ app: 'ClipForm', v: 1, at: new Date().toISOString(), clips: S.clips, routines: S.routines, logs: S.logs, parts: S.parts, partList: S.partList, alias: S.alias }, null, 1)], { type: 'application/json' }); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = `clipform-backup-${today()}.json`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 3000); return toast('Backup downloaded'); }
  if (a === 'import') return $('#importFile').click();
});
/* re-render gym panel without reloading the video */
function viewGymKeepPlayer() {
  const gp = $('#gp'), keep = gp && gp.firstChild, pl = player; player = null;
  viewGym(); killPlayer();
  if (keep) { const n = $('#gp'); n.innerHTML = ''; n.appendChild(keep); player = pl; } else player = pl;
}
document.addEventListener('input', e => {
  if (!S.gym) return; const t = e.target, x = S.gym.ex[S.gym.cur];
  if (t.dataset.kg != null) { x.sets[+t.dataset.kg].kg = t.value; save(); }
  if (t.dataset.reps != null) { x.sets[+t.dataset.reps].reps = t.value; save(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.rpick) { syncR(); const id = t.dataset.rpick; if (t.checked) rdraft.items.push({ clipId: id, sets: 3, reps: '10' }); else rdraft.items = rdraft.items.filter(i => i.clipId !== id); return drawRoutineSheet(S.routines.some(r => r.id === rdraft.id)); }
});
$('#importFile').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const j = JSON.parse(await f.text()); if (!j.clips) throw 0;
    const merge = (a, b) => { const m = new Map(a.map(x => [x.id, x])); b.forEach(x => m.set(x.id, x)); return [...m.values()]; };
    S.clips = merge(S.clips, j.clips); S.routines = merge(S.routines, j.routines || []); S.logs = merge(S.logs, j.logs || []); S.parts = [...new Set([...S.parts, ...(j.parts || [])])]; if (j.partList) S.partList = [...new Set([...S.partList, ...j.partList])]; Object.assign(S.alias, j.alias || {});
    save(); closeSheet(); toast(`Restored ${j.clips.length} clips`); route();
  } catch (x) { toast('That file isn’t a ClipForm backup'); }
};
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
function delClip(id) { S.clips = S.clips.filter(c => c.id !== id); S.routines.forEach(r => r.items = r.items.filter(i => i.clipId !== id)); IDB.del(id).catch(() => {}); save(); }

/* ================= cloud sync (Firebase: Google sign-in + Firestore) ================= */
const COLS = ['clips', 'routines', 'logs'];
const clean = x => JSON.parse(JSON.stringify(x));
const settingsOf = () => clean({ partList: S.partList, alias: S.alias, parts: S.parts, rest: S.rest });
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
function refreshView() {
  if ($('#sheet').classList.contains('flex')) { if ($('#syncBox')) renderSyncBox(); return; }
  const v = (location.hash || '#library').slice(1).split('/')[0];
  if (v === '' || v === 'library') viewLibrary(); else if (v === 'routines') viewRoutines(); else if (v === 'progress') viewProgress();
}
const Sync = window.__cfSync = {
  cfg: window.CLIPFORM_FIREBASE && window.CLIPFORM_FIREBASE.apiKey ? window.CLIPFORM_FIREBASE : null,
  user: null, db: null, auth: null, live: false, unsubs: [], last: { clips: {}, routines: {}, logs: {} }, lastSet: '', timer: null, quiet: false, state: 'off',
  async init() {
    if (!this.cfg) return;
    try {
      const v = 'https://www.gstatic.com/firebasejs/10.12.2/';
      await loadScript(v + 'firebase-app-compat.js');
      await Promise.all([loadScript(v + 'firebase-auth-compat.js'), loadScript(v + 'firebase-firestore-compat.js')]);
      firebase.initializeApp(this.cfg);
      this.auth = firebase.auth(); this.db = firebase.firestore();
      try { await this.db.enablePersistence({ synchronizeTabs: true }); } catch (e) {}
      this.auth.getRedirectResult().catch(e => toast(e.message || 'Sign-in failed'));
      this.auth.onAuthStateChanged(u => this.onUser(u));
    } catch (e) { this.state = 'error'; refreshView(); }
  },
  signIn() {
    if (!this.auth) return toast(this.cfg ? 'Sync is still loading — try again in a moment' : 'Sync isn’t set up yet');
    const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    return this.auth.signInWithPopup(p).catch(e => {
      if (e && /popup-blocked|operation-not-supported|web-storage-unsupported/.test(e.code || '')) return this.auth.signInWithRedirect(p);
      if (e && e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') toast(e.message || 'Sign-in failed');
    });
  },
  signOut() { if (this.auth && confirm('Sign out? Your clips stay on this device; changes stop syncing until you sign in again.')) this.auth.signOut(); },
  col(c) { return this.db.collection('users').doc(this.user.uid).collection(c); },
  home() { return this.db.collection('users').doc(this.user.uid); },
  async onUser(u) {
    this.unsubs.forEach(f => f()); this.unsubs = []; this.live = false; this.user = u;
    this.state = u ? 'syncing' : 'signedout'; refreshView();
    if (!u) return;
    try {
      const [snaps, home] = await Promise.all([Promise.all(COLS.map(c => this.col(c).get())), this.home().get()]);
      const firstHere = !LS2.get('cf_merged_' + u.uid);
      COLS.forEach((c, i) => {
        const cloud = snaps[i].docs.map(d => d.data());
        if (firstHere) { const ids = new Set(cloud.map(x => x.id)); S[c] = [...cloud, ...S[c].filter(x => !ids.has(x.id))]; }
        else S[c] = cloud;
        this.last[c] = {}; cloud.forEach(x => this.last[c][x.id] = JSON.stringify(x));
      });
      const cs = home.exists && home.data().settings;
      if (cs) {
        if (firstHere) { S.partList = [...new Set([...(cs.partList || []), ...S.partList])]; S.alias = Object.assign({}, S.alias, cs.alias || {}); S.parts = [...new Set([...(cs.parts || []), ...S.parts])]; }
        else { S.partList = cs.partList || S.partList; S.alias = cs.alias || {}; S.parts = cs.parts || []; S.rest = cs.rest || S.rest; }
        this.lastSet = JSON.stringify(cs);
      }
      LS2.set('cf_merged_' + u.uid, 1);
      this.live = true; this.quiet = true; save(); this.quiet = false;
      await this.push();
      COLS.forEach(c => this.unsubs.push(this.col(c).onSnapshot(sn => {
        if (sn.metadata.hasPendingWrites) return;
        S[c] = sn.docs.map(d => d.data()); this.last[c] = {}; S[c].forEach(x => this.last[c][x.id] = JSON.stringify(x));
        this.quiet = true; save(); this.quiet = false; refreshView();
      }, () => { this.state = 'error'; refreshView(); })));
      this.unsubs.push(this.home().onSnapshot(d => {
        if (d.metadata.hasPendingWrites || !d.exists || !d.data().settings) return;
        const cs2 = d.data().settings, js = JSON.stringify(cs2); if (js === this.lastSet) return;
        this.lastSet = js; S.partList = cs2.partList || S.partList; S.alias = cs2.alias || {}; S.parts = cs2.parts || []; S.rest = cs2.rest || S.rest;
        this.quiet = true; save(); this.quiet = false; refreshView();
      }));
      this.state = 'on'; refreshView();
    } catch (e) { this.state = 'error'; refreshView(); toast('Sync error: ' + (e.code || e.message || 'unknown')); }
  },
  schedule() { if (!this.live || this.quiet) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 400); },
  async push() {
    if (!this.live) return;
    try {
      let batch = this.db.batch(), n = 0; const flush = async () => { if (n) { await batch.commit(); batch = this.db.batch(); n = 0; } };
      for (const c of COLS) {
        const now = {};
        for (const x of S[c]) {
          const o = clean(x); const js = JSON.stringify(o); now[x.id] = js;
          if (this.last[c][x.id] !== js) { batch.set(this.col(c).doc(x.id), o); if (++n >= 400) await flush(); }
        }
        for (const id of Object.keys(this.last[c])) if (!(id in now)) { batch.delete(this.col(c).doc(id)); if (++n >= 400) await flush(); }
        this.last[c] = now;
      }
      const st = settingsOf(), sj = JSON.stringify(st);
      if (sj !== this.lastSet) { batch.set(this.home(), { settings: st, updated: Date.now() }, { merge: true }); n++; this.lastSet = sj; }
      await flush(); this.lastPush = Date.now();
      if (this.state !== 'on') { this.state = 'on'; }
    } catch (e) { this.state = 'error'; toast('Couldn’t sync: ' + (e.code || e.message)); }
  }
};
const LS2 = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
function syncIcon() { return !Sync.cfg ? 'cloud_off' : Sync.state === 'on' ? 'cloud_done' : Sync.state === 'syncing' ? 'cloud_sync' : Sync.state === 'error' ? 'cloud_alert' : 'cloud_off'; }
function renderSyncBox() {
  const b = $('#syncBox'); if (!b) return;
  const u = Sync.user;
  b.innerHTML = !Sync.cfg ? `<p class="font-body text-body-md text-light-on-surface-variant">Sync isn’t switched on for this app yet.</p>`
    : u ? `<div class="flex items-center gap-gutter-md">${u.photoURL ? `<img src="${esc(u.photoURL)}" alt="" class="w-10 h-10 rounded-full">` : ms('account_circle', 'text-[40px]')}<div class="flex-1 min-w-0"><p class="font-title text-title-md truncate">${esc(u.displayName || 'Signed in')}</p><p class="${C.sub} truncate">${esc(u.email || '')}</p></div><span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container shrink-0">${ms(syncIcon(), 'text-[14px]')}<span class="font-label text-label-sm">${Sync.state === 'on' ? 'Synced' : Sync.state === 'error' ? 'Error' : 'Syncing…'}</span></span></div>
      <p class="${C.sub}">This device: ${S.clips.length} clips · ${S.routines.length} routines · ${S.logs.length} workouts${Sync.lastPush ? ' · last synced ' + new Date(Sync.lastPush).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</p>
      <p class="font-body text-body-sm text-light-on-surface-variant">Sign in with the same Google account on your phone and desktop — clips, routines, workouts and body parts stay the same on both.</p>
      <button type="button" data-act="syncnow" class="${C.btnS}">${ms('sync', 'text-[18px]')}<span class="font-label text-label-lg">Sync now</span></button>
      <button type="button" data-act="signout" class="${C.btnS}"><span class="font-label text-label-lg">Sign out</span></button>`
    : `<p class="font-body text-body-md text-light-on-surface-variant">Sign in with Google on each device to keep your phone and desktop in sync automatically.</p><button type="button" data-act="signin" class="${C.btnP}">${ms('login', 'text-[18px]')}<span class="font-label text-label-lg">Sign in with Google</span></button>`;
}

/* ================= boot ================= */
/* Android share-target: ClipForm receives ?url= / ?text= from the share sheet */
const sp = new URLSearchParams(location.search);
const shared = sp.get('url') || sp.get('text') || sp.get('title');
if (shared) { history.replaceState(null, '', location.pathname + '#add/' + encodeURIComponent(shared)); }
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !S.gym && !$('#sheet').classList.contains('flex')) location.reload(); });
}
if (S.gym && !location.hash) location.hash = '#gym';
route();
Sync.init();
})();
