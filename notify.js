// vLin Labs notifications. The same file is in Say, Altar, Cedar, Lambfold and Brief: change it in all five.
// The sender lives in the Brief repo (notify/). Until it is switched on, its key is missing and this setting stays hidden.
(() => {
  'use strict';
  const APPS = {
    say: { name: 'Say', rows: [['messages', 'New messages', 'And friend requests']] },
    altar: { name: 'Altar', rows: [['prayers', 'Friends’ prayers', 'Requests, updates and encouragement'], ['daily', 'Daily reminder', 'A time to pray']], time: '20:00' },
    cedar: { name: 'Cedar', rows: [['daily', 'Daily story', 'One reminder a day']], time: '08:00' },
    lambfold: { name: 'Lambfold', rows: [['daily', 'Story time', 'One reminder a day']], time: '19:30' },
    brief: { name: 'Brief', rows: [['daily', 'Daily brief', 'One reminder a day'], ['prices', 'Price alerts', 'For the alerts you set']], time: '08:00' }
  };
  const ZH = {
    'Notifications': '通知', 'Turn on notifications': '開啟通知', 'Turn off on this device': '關閉這部裝置的通知', 'Off': '關', 'On': '開', 'Time': '時間',
    'Daily story': '每日故事', 'Story time': '故事時間', 'One reminder a day': '每天提醒一次', 'Just a moment…': '請稍候……',
    'Sign in first, then you can turn on notifications.': '請先登入，再開啟通知。',
    'To get notifications on iPhone, tap Share in Safari, then Add to Home Screen. Open the app from there and come back here.': '要在 iPhone 上收到通知，請在 Safari 點「分享」，再點「加入主畫面」，然後從主畫面打開應用，回到這裡。',
    'Notifications are blocked for this app. Allow them in your device or browser settings, then come back.': '這個應用的通知已被封鎖。請在裝置或瀏覽器設定中允許，再回到這裡。',
    'A daily reminder, if you want one. It is off until you turn it on.': '想要的話，每天提醒你一次。開啟前不會有任何通知。',
    'Only what you choose. Nothing is sent until you turn this on.': '只會收到你選擇的通知，開啟前不會有任何通知。',
    'They can arrive late, sometimes by an hour or more.': '通知可能會晚到，有時會晚一小時以上。',
    'That did not work. Check your connection and try again.': '沒有成功。請檢查網路連線，再試一次。', 'You’re all set': '設定完成', 'Notifications are on for this device.': '這部裝置已開啟通知。'
  };
  const id = document.currentScript.dataset.app, app = APPS[id], store = 'vlin_notify_' + id;
  const DOCS = 'https://firestore.googleapis.com/v1/projects/vlin-630d0/databases/(default)/documents';
  const zh = () => document.documentElement.lang.startsWith('zh');
  const t = s => zh() && ZH[s] || s;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const iphone = /iPhone|iPad/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const home = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  let key = '', user, mine = null, busy = false, problem = '';
  try { mine = JSON.parse(localStorage.getItem(store)); } catch (_) {}
  const keep = v => { mine = v; try { v ? localStorage.setItem(store, JSON.stringify(v)) : localStorage.removeItem(store); } catch (_) {} };
  const on = () => can && Boolean(mine && user && mine.uid === user.uid && Notification.permission === 'granted');

  function html() {
    if (!key || (!can && !(iphone && !home))) return '';
    const sub = s => `<p class="sub">${t(s)}</p>`;
    let body;
    if (!can) body = sub('To get notifications on iPhone, tap Share in Safari, then Add to Home Screen. Open the app from there and come back here.');
    else if (!user) body = sub('Sign in first, then you can turn on notifications.');
    else if (Notification.permission === 'denied') body = sub('Notifications are blocked for this app. Allow them in your device or browser settings, then come back.');
    else if (!on()) body = sub(app.rows.length > 1 || id === 'say' ? 'Only what you choose. Nothing is sent until you turn this on.' : 'A daily reminder, if you want one. It is off until you turn it on.')
      + `<button type="button" class="btn primary main wide" style="margin-top:12px" data-notify="start"${busy ? ' disabled' : ''}>${t(busy ? 'Just a moment…' : 'Turn on notifications')}</button>`;
    else {
      const seg = k => `<span class="seg" role="group" aria-label="${esc(t(app.rows.find(r => r[0] === k)[1]))}">${[['', 'Off'], ['1', 'On']].map(([v, l]) => `<button type="button" data-notify="set" data-kind="${k}" data-to="${v}" aria-pressed="${Boolean(v) === Boolean(mine.on[k])}">${t(l)}</button>`).join('')}</span>`;
      const clock = v => { const [h, m] = v.split(':'); return new Date(2027, 0, 1, +h, +m).toLocaleTimeString(zh() ? 'zh-TW' : 'en-US', { hour: 'numeric', minute: '2-digit' }); };
      const times = Array.from({ length: 48 }, (_, i) => `${String(i >> 1).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
      body = app.rows.map(([k, name, about]) => `<div class="setting"><div class="grow"><span>${t(name)}</span><p class="sub">${t(about)}</p></div>${seg(k)}</div>${k === 'daily' && mine.on.daily
        ? `<div class="setting"><label for="notifyTime">${t('Time')}</label><select id="notifyTime" data-notify="time" style="min-height:44px;border:0;border-radius:14px;background:var(--soft);color:var(--text);padding:0 12px;font-size:16px">${times.map(v => `<option value="${v}"${v === mine.time ? ' selected' : ''}>${clock(v)}</option>`).join('')}</select></div>` : ''}`).join('')
        + `<p class="sub" style="margin:10px 0 12px">${t('They can arrive late, sometimes by an hour or more.')}</p><button type="button" class="btn wide" data-notify="stop">${t('Turn off on this device')}</button>`;
    }
    return `<h2>${t('Notifications')}</h2><section class="card">${body}<p class="sub" role="status" style="color:var(--danger,var(--down));margin-top:10px"${problem ? '' : ' hidden'}>${t(problem)}</p></section>`;
  }
  function paint() {
    const el = document.getElementById('notify');
    if (!el) return;
    const was = el.contains(document.activeElement) && document.activeElement.dataset, h = html();
    if (el.innerHTML !== h) el.innerHTML = h;
    if (was?.notify) [...el.querySelectorAll('[data-notify]')].find(b => b.dataset.notify === was.notify && b.dataset.kind === was.kind && b.dataset.to === was.to)?.focus();
  }

  /* ---------- this device's record in the person's own account ---------- */
  const value = v => typeof v === 'boolean' ? { booleanValue: v } : typeof v === 'object' ? { mapValue: { fields: fields(v) } } : { stringValue: String(v) };
  const fields = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, value(v)]));
  async function call(method, doc, data) {
    const mask = data ? '?' + Object.keys(data).map(k => 'updateMask.fieldPaths=' + k).join('&') : '';
    const r = await fetch(`${DOCS}/users/${encodeURIComponent(user.uid)}/notify_devices/${doc}${mask}`, {
      method, headers: { Authorization: 'Bearer ' + await user.token(), 'Content-Type': 'application/json' }, ...(data ? { body: JSON.stringify({ fields: fields(data) }) } : {})
    });
    if (!r.ok) throw Error(r.status);
  }
  const worker = async () => await navigator.serviceWorker.getRegistration() || navigator.serviceWorker.ready;
  const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const docId = async url => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(url)))].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
  async function save(next, subscription) {
    const s = subscription.toJSON(), now = new Date(), two = n => String(n).padStart(2, '0');
    // A time that has already passed starts tomorrow.
    const passed = next.time && next.time <= `${two(now.getHours())}:${two(now.getMinutes())}`;
    const doc = await docId(s.endpoint);
    await call('PATCH', doc, { app: id, endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth, on: next.on, time: next.time || '', tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', lang: zh() ? 'zh' : 'en',
      ...(next.time !== mine?.time || next.on.daily !== mine?.on.daily ? { sent: passed ? `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())} ${next.time}` : '' } : {}) });
    keep({ ...next, uid: user.uid, endpoint: s.endpoint, lang: zh() ? 'zh' : 'en', tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
  }
  async function attempt(work) {
    if (busy) return;
    busy = true; problem = ''; paint();
    try { await work(); } catch (e) { console.warn('Notifications:', e); problem = 'That did not work. Check your connection and try again.'; }
    busy = false; paint();
  }
  const start = () => {
    const asked = Notification.requestPermission(); // Right away: Safari only allows it straight from the tap.
    return attempt(async () => {
      if (await asked !== 'granted') return;
      const reg = await worker();
      let sub = await reg.pushManager.getSubscription();
      if (sub && sub.options?.applicationServerKey && btoa(String.fromCharCode(...new Uint8Array(sub.options.applicationServerKey))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') !== key) { await sub.unsubscribe(); sub = null; }
      sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) });
      try { await save({ on: Object.fromEntries(app.rows.map(r => [r[0], true])), time: app.time || '' }, sub); }
      catch (e) { await sub.unsubscribe().catch(() => {}); throw e; }
      reg.showNotification(t('You’re all set'), { body: t('Notifications are on for this device.'), icon: 'icons/' + (/cedar|lambfold/.test(id) ? 'home' : 'icon') + '-192.png', tag: 'hello' }).catch(() => {});
    });
  };
  const change = next => attempt(async () => {
    const sub = await (await worker()).pushManager.getSubscription();
    if (!sub) { keep(null); return; }
    await save({ ...mine, ...next }, sub);
  });
  const stop = () => attempt(async () => {
    const sub = await (await worker()).pushManager.getSubscription(), endpoint = sub?.endpoint || mine.endpoint;
    await sub?.unsubscribe(); // This alone is enough to stop them; the record is then tidied up.
    keep(null);
    await call('DELETE', await docId(endpoint)).catch(() => {});
  });
  // Someone signed out, or someone else signed in: this device must stop getting the first person's notifications.
  // The note is kept until that worked, so an interrupted try is finished the next time the app opens.
  const forget = async () => { try { await (await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription())?.unsubscribe(); keep(null); } catch (_) {} };

  async function check() {
    if (!key || !user || !mine || !can || busy || mine.uid !== user.uid) return;
    const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
    if (!sub || Notification.permission !== 'granted') { keep(null); paint(); return; }
    if (sub.endpoint !== mine.endpoint || mine.lang !== (zh() ? 'zh' : 'en') || mine.tz !== Intl.DateTimeFormat().resolvedOptions().timeZone) await save({ ...mine }, sub).catch(() => {});
  }
  window.VNotify = {
    html, paint,
    // Each app reports who is signed in, once it knows: { uid, token() } or null.
    user(u) { user = u; if (mine && mine.uid !== u?.uid) forget(); paint(); check().catch(() => {}); }
  };
  document.addEventListener('click', e => {
    const b = e.target.closest?.('#notify button[data-notify]');
    if (!b) return;
    if (b.dataset.notify === 'start') start();
    else if (b.dataset.notify === 'stop') stop();
    else change({ on: { ...mine.on, [b.dataset.kind]: Boolean(b.dataset.to) } });
  });
  document.addEventListener('change', e => { if (e.target.id === 'notifyTime') change({ time: e.target.value }); });
  if (can) navigator.serviceWorker.addEventListener('message', e => { if (typeof e.data?.vlinGo === 'string' && e.data.vlinGo[0] === '#') location.hash = e.data.vlinGo; });
  fetch('https://raw.githubusercontent.com/victor-v-lin/Brief/push/key.json').then(r => r.ok ? r.json() : null).then(k => {
    if (!/^[A-Za-z0-9_-]{80,100}$/.test(k?.key || '')) return;
    key = k.key; paint(); check().catch(() => {});
  }).catch(() => {});
})();
