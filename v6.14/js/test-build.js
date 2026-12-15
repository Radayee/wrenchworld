(function ({MOD}) {
  const show = MOD.show;
  MOD.show = function (html, cls, key) {
    if (html.includes('id="updBody"') || html.includes('class="menu"')) {
      const label = ({ru:'Тестовая версия',uk:'Тестова версія',es:'Versión de prueba'})[document.documentElement.lang]||'Test build';
      const link = '<a class="btn" style="display:block;margin:10px 0;text-decoration:none;color:#f3bf4a;background:#2c3037;border:1px solid #454b54" href="../v7.0-RC-1/">' + label + ' · 7.0-RC-1</a>';
      html = html.replace('</h1>', '</h1>' + link);
    }
    return show.call(this, html, cls, key);
  };
})(globalThis.WW);
