// Cat Pet: corner button that switches the web renderer tier (forward <-> deferred).
// The page picks the tier at load from ?tier=, else localStorage 'ue.<project>.renderer', else the GPU check,
// so a switch stores the other tier and reloads the page without ?tier=.
(() => {
  const meta = document.querySelector('meta[name="ue-project"]');
  const key = 'ue.' + ((meta && meta.content) || 'game') + '.renderer';
  const norm = (t) => { const v = String(t || '').toLowerCase(); return v === 'mobile' ? 'forward' : v; };
  const query = new URLSearchParams(location.search);
  let stored = '';
  try { stored = localStorage.getItem(key) || ''; } catch (e) {}
  let tier = norm(query.get('tier')) || norm(stored) || 'forward';

  const INFO = {
    forward:  { label: 'Forward',  tip: 'Forward: lower graphic for mobile' },
    deferred: { label: 'Deferred', tip: 'Deferred: higher graphic' },
  };

  const css = document.createElement('style');
  css.textContent = `
    #catTier{position:fixed;right:14px;bottom:14px;z-index:2147483000;font:600 13px/1 system-ui,sans-serif;
      color:#fff;background:rgba(20,20,24,.62);border:1px solid rgba(255,255,255,.28);border-radius:18px;
      padding:9px 14px;cursor:pointer;user-select:none;backdrop-filter:blur(4px);transition:background .15s}
    #catTier:hover{background:rgba(40,40,48,.85)}
    #catTier .tip{position:absolute;right:0;bottom:calc(100% + 8px);white-space:nowrap;font-weight:400;
      background:rgba(0,0,0,.85);padding:7px 10px;border-radius:6px;line-height:1.5;opacity:0;pointer-events:none;
      transform:translateY(4px);transition:opacity .15s,transform .15s;text-align:left}
    #catTier:hover .tip{opacity:1;transform:none}
    #catTier .tip b{color:#ffd36b}`;
  document.head.appendChild(css);

  const btn = document.createElement('div');
  btn.id = 'catTier';
  btn.setAttribute('role', 'button');
  const render = () => {
    const cur = INFO[tier] ? tier : 'forward';
    const other = cur === 'forward' ? 'deferred' : 'forward';
    btn.innerHTML = 'Graphics: ' + INFO[cur].label +
      '<span class="tip">' + ['forward', 'deferred'].map((t) => (t === cur ? '<b>' + INFO[t].tip + '</b>' : INFO[t].tip)).join('<br>') +
      '<br><i>Click to switch to ' + INFO[other].label + ' (reloads)</i></span>';
    btn.title = '';
    btn.dataset.other = other;
  };
  render();

  // the RHI reports the tier it really runs (it can fall back)
  window.addEventListener('ue-webgpu-tier', (e) => { const t = norm(e.detail && e.detail.tier); if (INFO[t]) { tier = t; render(); } });

  const swallow = (e) => { e.stopPropagation(); };
  ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'wheel'].forEach((n) => btn.addEventListener(n, swallow));
  btn.addEventListener('click', (e) => {
    e.stopPropagation(); e.preventDefault();
    try { localStorage.setItem(key, btn.dataset.other); } catch (err) {}
    console.log('CATPET TIER_SWITCH ' + tier + ' -> ' + btn.dataset.other);
    const url = new URL(location.href);
    url.searchParams.delete('tier');
    if (url.href === location.href) location.reload(); else location.replace(url.href);
  });

  const add = () => document.body.appendChild(btn);
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
