// CatRoom intro shell (IntroShellScript = shell/intro.js).
// The loading cover plays shell/intro.mp4: the cat lying with its back to the camera, only the tail sweeping. The game starts in
// the same pose (BP_PetCat bStartLying, ABP_PetCat bIntroLying), so when the cover lifts the picture carries on.
// The video is letterboxed 16:9 on black like the game canvas (MainCamera constrains the aspect), so the framing lines up.
// Also: the title on top and the bar at the bottom (both clear of the cat), a larger "Ready" line, and the tier button.
(() => {
  const css = document.createElement('style');
  css.textContent = `
    #catIntro{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;pointer-events:none}
    #art.shell h1{visibility:visible}
    #art.shell #loader{position:absolute;left:50%;transform:translateX(-50%);bottom:8cqh;margin:0}
    #art.shell #notice{position:absolute;left:50%;transform:translateX(-50%);bottom:2cqh;margin:0}
    #art.shell .title{position:static}
    #art.shell .title h1{position:absolute;left:0;right:0;top:7cqh;margin:0 16px;font-size:min(9cqh,8cqw)}
    #progress-text{text-shadow:0 1px 4px #000c}
    #progress-text.catReady{margin-top:12px;font:700 clamp(22px,4.2cqh,40px)/1.2 system-ui,sans-serif;color:#fff;
      text-shadow:0 2px 10px #000e;animation:catReadyPulse 1.8s ease-in-out infinite}
    @keyframes catReadyPulse{0%,100%{opacity:1}50%{opacity:.7}}
    @media (prefers-reduced-motion: reduce){#progress-text.catReady{animation:none}}`;
  document.head.appendChild(css);

  // "Ready: click to play" (wasm-play.js sets the text): larger
  const watchReady = () => {
    const t = document.getElementById('progress-text');
    if (!t) return;
    const upd = () => t.classList.toggle('catReady', /^Ready/.test(t.textContent || ''));
    new MutationObserver(upd).observe(t, { childList: true, characterData: true, subtree: true });
    upd();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchReady); else watchReady();

  let video = null;
  if (window.ue && ue.shell && ue.shell.register) {
    ue.shell.register({
      show(container) {
        video = document.createElement('video');
        video.id = 'catIntro';
        video.src = 'shell/intro.mp4';
        video.muted = true; video.loop = true; video.autoplay = true; video.playsInline = true;
        video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('preload', 'auto');
        video.addEventListener('error', () => console.log('CATROOM INTRO video error'));
        container.appendChild(video);
        const p = video.play(); if (p && p.catch) p.catch((e) => console.log('CATROOM INTRO play blocked: ' + e));
        console.log('CATROOM INTRO shown');
      },
      handoff() {
        // the cover fades out over the game (same pose); stop decoding once it is gone
        setTimeout(() => { if (video) { video.pause(); video.removeAttribute('src'); video.load(); } }, 1500);
      },
    });
  }

  // the Forward / Deferred button (its own file)
  const s = document.createElement('script');
  s.src = 'shell/tier-toggle.js';
  document.head.appendChild(s);
})();
