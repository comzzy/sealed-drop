#!/usr/bin/env python3
"""Build the deployable site/ from web/: one JS bundle, CSS with fonts inlined as data URIs."""
import base64, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
w = lambda *p: os.path.join(root, 'web', *p)
out = os.path.join(root, 'site'); os.makedirs(os.path.join(out, 'demo'), exist_ok=True)
css = open(w('style.css')).read()
def font(m):
    data = open(w('fonts', m.group(1)), 'rb').read()
    return 'url(data:font/woff2;base64,' + base64.b64encode(data).decode() + ')'
css = re.sub(r'url\(/fonts/([^)]+)\)', font, css)
open(os.path.join(out, 'style.css'), 'w').write(css)
bundle = ';\n'.join(open(w(f)).read() for f in ('vendor/nacl-fast.min.js', 'pkgfiles.js', 'app.js'))
open(os.path.join(out, 'bundle.js'), 'w').write(bundle)
html = open(w('index.html')).read()
html = re.sub(r'<link rel="preload"[^>]*>\n', '', html)
html = re.sub(r'<script src="vendor/nacl-fast.min.js"></script>\n<script src="pkgfiles.js"></script>\n<script src="app.js"></script>', '<script src="/bundle.js"></script>', html)
open(os.path.join(out, 'index.html'), 'w').write(html)
open(os.path.join(out, 'demo', 'demo-drop.sdrop'), 'wb').write(open(w('demo', 'demo-drop.sdrop'), 'rb').read())
print({f: os.path.getsize(os.path.join(out, f)) for f in ('index.html', 'style.css', 'bundle.js')})
