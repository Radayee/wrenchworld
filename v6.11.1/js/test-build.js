(function ({MOD}) {
  const show = MOD.show;
  MOD.show = function (html, cls, key) {
    if (html.includes('id="updBody"') || html.includes('class="menu"')) {
      const label = document.documentElement.lang === 'en' ? 'Test build' : 'Тестовая версия';
      const link = '<a class="btn" style="display:block;margin:10px 0;text-decoration:none;color:#f3bf4a;background:#2c3037;border:1px solid #454b54" href="../v7.0-RC-1/">' + label + ' · 7.0-RC-1</a>';
      html = html.replace('</h1>', '</h1>' + link);
    }
    return show.call(this, html, cls, key);
  };
})(globalThis.WW);
