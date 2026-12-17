'use strict';
/*
 * 访问码闸门：输入访问码后才能进入网站。
 * - 访问码以 SHA-256(盐+码) 形式保存在 auth-config.js，源码里看不到明文。
 * - bindUrl 为空：本地模式，码正确即可进入（可换设备）。
 * - bindUrl 配置后：首次激活把码绑定到当前设备，超限拒绝，可后台停用。
 */
(function () {
  const A = window.AUTH || { salt: '', codes: {}, maxDevices: 1, bindUrl: '' };
  const K = 'mayuan.auth.v1';
  const DEV_K = 'mayuan.dev.v1';
  const $ = id => document.getElementById(id);

  function deviceId() {
    let x = null;
    try { x = localStorage.getItem(DEV_K); } catch (e) {}
    if (!x) {
      x = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
      try { localStorage.setItem(DEV_K, x); } catch (e) {}
    }
    return x;
  }

  async function sha(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function gate(msg) {
    if ($('gate')) { if (msg) $('gate-err').textContent = msg; return; }
    document.body.classList.add('locked');
    const el = document.createElement('div');
    el.id = 'gate';
    el.innerHTML = `
      <style>
        #gate{position:fixed;inset:0;z-index:99;background:#f5f8fc;display:flex;align-items:center;justify-content:center;padding:22px}
        #gate .box{background:#fff;border:1px solid #e4ebf5;border-radius:20px;box-shadow:0 8px 26px #20468414;padding:30px 26px;width:min(400px,100%)}
        #gate .lg{display:flex;align-items:center;gap:12px;margin-bottom:22px}
        #gate .lg svg{width:42px;height:42px}
        #gate .lg b{font-size:22px;letter-spacing:.5px}
        #gate h1{font-size:19px;margin:0 0 8px}
        #gate p{color:#677892;font-size:14px;margin:0 0 18px;line-height:1.6}
        #gate input{width:100%;border:1px solid #d6e1ef;border-radius:11px;padding:14px;font-size:18px;letter-spacing:1px;text-transform:uppercase;background:#fff}
        #gate input:focus{outline:2px solid #2168ec55;border-color:#2168ec}
        #gate button{width:100%;margin-top:14px;background:#2168ec;color:#fff;border-radius:11px;padding:14px;font-size:17px;font-weight:600}
        #gate button:active{opacity:.8}
        #gate .err{color:#c63737;font-size:14px;min-height:20px;margin-top:10px}
        #gate .ft{color:#98a6bb;font-size:12px;margin-top:14px;line-height:1.6}
      </style>
      <div class="box">
        <div class="lg">
          <svg viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="#2168ec"/><path fill="#fff" d="M6 10Q14 9 19 13V32Q13 28 6 29ZM21 13Q27 9 34 10V29Q26 28 21 32Z"/><path stroke="#2168ec" stroke-width="2.3" fill="none" d="M23 20L26 23L32 15"/></svg>
          <b>马原刷题</b>
        </div>
        <h1>请输入访问码</h1>
        <p>访问码由发布者提供。一个访问码仅限本人使用，请勿转发给他人。</p>
        <input id="gate-code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="例如 MY-XXXX-XXXX">
        <button id="gate-go" type="button">进入复习</button>
        <div class="err" id="gate-err">${msg || ''}</div>
        <div class="ft">进度只保存在本机浏览器。换设备前请先在“我的”里导出进度。</div>
      </div>`;
    document.body.appendChild(el);
    const input = $('gate-code');
    const go = async () => {
      const btn = $('gate-go');
      btn.disabled = true; btn.textContent = '验证中…';
      const r = await verify(input.value);
      if (r.ok) {
        el.remove();
        document.body.classList.remove('locked');
      } else {
        $('gate-err').textContent = r.err;
        btn.disabled = false; btn.textContent = '进入复习';
        input.select();
      }
    };
    $('gate-go').addEventListener('click', go);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    setTimeout(() => input.focus(), 60);
  }

  async function verify(raw) {
    const code = (raw || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!code) return { err: '请输入访问码' };
    if (!window.crypto || !crypto.subtle) return { err: '当前浏览器不支持安全校验，请改用 Safari / Chrome 打开' };
    const h = await sha(A.salt + code);
    const rec = A.codes[h];
    if (!rec) return { err: '访问码不正确，请核对后重试' };
    if (rec.off) return { err: '该访问码已停用，请联系发布者' };
    const dev = deviceId();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
    if (saved && saved.h === h && saved.dev === dev) return { ok: true };

    if (A.bindUrl) {
      try {
        const r = await fetch(A.bindUrl, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ code: h, dev, n: rec.n })
        });
        const j = await r.json();
        if (!j || !j.ok) return { err: (j && j.msg) || '设备绑定失败，请联系发布者' };
      } catch (e) {
        return { err: '网络异常，请检查网络后重试' };
      }
    }
    try { localStorage.setItem(K, JSON.stringify({ h, dev, at: Date.now() })); } catch (e) {}
    return { ok: true };
  }

  (async function boot() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
    if (saved && saved.h && A.codes[saved.h] && !A.codes[saved.h].off && saved.dev === deviceId()) return;
    gate();
  })();
})();
