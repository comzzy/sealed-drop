#!/usr/bin/env python3
"""Build site/preview/{a,b,c}/index.html from preview-src/*.html with fonts inlined (self-contained pages)."""
import base64, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.path.join(root, 'preview-src')
def ff(family, file, weight, style='normal'):
    d = base64.b64encode(open(os.path.join(src, 'fonts', file), 'rb').read()).decode()
    return f"@font-face{{font-family:'{family}';font-style:{style};font-weight:{weight};font-display:swap;src:url(data:font/woff2;base64,{d}) format('woff2')}}\n"
fonts = {
 'a': ff('Inter', 'Inter-normal-400-700.woff2', '400 700'),
 'b': ff('JetBrains Mono', 'JetBrainsMono-normal-400-700.woff2', '400 700'),
 'c': ff('Libre Bodoni', 'LibreBodoni-normal-400-700.woff2', '400 700') + ff('Libre Bodoni', 'LibreBodoni-italic-400-700.woff2', '400 700', 'italic') + ff('Public Sans', 'PublicSans-normal-400-700.woff2', '400 700'),
}
for k, f in fonts.items():
    html = open(os.path.join(src, k + '.html')).read().replace('/*FONTS*/', f)
    d = os.path.join(root, 'site', 'preview', k); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w').write(html); print(k, len(html))
