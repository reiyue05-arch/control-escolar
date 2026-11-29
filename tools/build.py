from pathlib import Path
import rjsmin, rcssmin
root = Path(__file__).resolve().parent.parent
(root/'public/css').mkdir(parents=True, exist_ok=True)
(root/'public/js').mkdir(parents=True, exist_ok=True)
html=(root/'src/index.html').read_text(encoding='utf-8')
(root/'public/index.html').write_text(html.replace('css/style.css','css/style.min.css').replace('js/app.js','js/app.min.js'), encoding='utf-8')
(root/'public/css/style.min.css').write_text(rcssmin.cssmin((root/'src/css/style.css').read_text(encoding='utf-8')), encoding='utf-8')
(root/'public/js/app.min.js').write_text(rjsmin.jsmin((root/'src/js/app.js').read_text(encoding='utf-8')), encoding='utf-8')
print('Archivos de producción generados en public/')
