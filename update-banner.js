// WRENCHWORLD: плашка «вышла новая версия» для старых релизов. Не блокирует игру, закрывается крестиком.
// Подключение в старой версии: <script src="../update-banner.js" data-ver="5.1" defer></script>
(function () {
  const me = document.currentScript, ver = (me && me.dataset.ver || '').split('.').map(Number);
  if (ver.length < 2 || ver.some(isNaN)) return;
  try { if (sessionStorage.getItem('ww_banner_off')) return; } catch (e) {}
  const s = document.createElement('script'); s.src = new URL('versions.js', me.src).href;
  s.onload = async () => {
    let latest; try { latest = await window.WWV.findLatest(ver); } catch (e) { return; }
    if (window.WWV.name(latest) === window.WWV.name(ver)) return;
    const n = window.WWV.name(latest), b = document.createElement('div');
    b.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:99999;display:flex;gap:12px;align-items:center;max-width:92vw;padding:8px 12px;background:#14181d;color:#e8eaed;border:1px solid #f0a020;border-radius:8px;font:13px/1.3 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.5)';
    b.innerHTML = '<span>Вышла новая версия <b>v' + n + '</b>. Ты играешь в v' + ver.join('.') + '.</span><a href="' + window.WWV.url(latest) + '" style="background:#2e7d32;color:#fff;padding:5px 10px;border-radius:6px;text-decoration:none;white-space:nowrap">Перейти</a><button aria-label="Закрыть" style="background:none;border:0;color:#9aa0a6;font-size:18px;cursor:pointer;line-height:1">×</button>';
    b.querySelector('button').onclick = () => { b.remove(); try { sessionStorage.setItem('ww_banner_off', '1'); } catch (e) {} };
    document.body.appendChild(b);
  };
  document.head.appendChild(s);
})();
