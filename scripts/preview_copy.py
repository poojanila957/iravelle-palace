"""Makes dist-preview/: a copy of dist/ with relative paths, so it works from any folder (used for the private preview page)."""
import re, shutil, pathlib
src, out = pathlib.Path('dist'), pathlib.Path('dist-preview')
shutil.rmtree(out, ignore_errors=True); shutil.copytree(src, out)
def rel(url, pre):
    path, sep, tail = url.partition('?'); path, h, frag = path.partition('#')
    if path.endswith('/'): path += 'index.html'
    return pre + path.lstrip('/') + h + frag + sep + tail
for f in out.rglob('*.html'):
    pre = '../' * (len(f.relative_to(out).parts) - 1) or './'
    s = f.read_text()
    s = re.sub(r'\s(srcset|sizes)="[^"]*"', '', s)  # one image size each, to keep the upload small
    s = re.sub(r'\b(href|src|component-url|renderer-url|before-hydration-url)="(/(?!/)[^"]*)"', lambda m: f'{m[1]}="{rel(m[2], pre)}"', s)
    s = re.sub(r'\bsrcset="([^"]*)"', lambda m: 'srcset="' + re.sub(r'(^|,\s*)/', lambda n: n[1] + pre, m[1]) + '"', s)
    s = s.replace('url(/', f'url({pre}').replace('url(&#34;/', f'url(&#34;{pre}')
    f.write_text(s)
for f in out.rglob('*.css'):
    f.write_text(f.read_text().replace('url(/_astro/', 'url(./'))
for f in out.rglob('Explorer*.js'):
    s = f.read_text(); assert '`/stills/${' in s and 'href:`/`' in s
    assert '/world/' in s
    f.write_text(s.replace('`/stills/${', '`../stills/${').replace('href:`/`', 'href:`../index.html`')
                 .replace('`/world/', '`../world/').replace("'/world/", "'../world/").replace('"/world/', '"../world/'))
text = ''.join(f.read_text(errors='ignore') for f in out.rglob('*') if f.suffix in ('.html','.css','.js'))
for f in (out/'_astro').iterdir():
    if f.name not in text: f.unlink()
(out/'robots.txt').unlink(missing_ok=True)
i = out/"index.html"; i.write_text(i.read_text().replace("</title>", "</title><meta name=\"claude:search\" content=\"Iravelle Palace fictional heritage palace resort demo website, Nila Studio\">", 1))
left = [str(f) for f in out.rglob('*.html') if re.search(r'(href|src)="/(?!/)', f.read_text())]
(out/'_astro').rename(out/'assets')  # the preview host reserves names starting with _
for f in out.rglob('*'):
    if f.suffix in ('.html','.css','.js'): f.write_text(f.read_text().replace('_astro/', 'assets/'))
print('pages', len(list(out.rglob('*.html'))), 'with absolute paths left', left)

# The preview host may block WebAssembly, so it gets models that need no decoder (build/q, made with `gltf-transform quantize`).
for f in (out/'world').glob('*.glb'):
    q = pathlib.Path('build/q')/f.name
    assert q.exists(), f'missing {q}'
    shutil.copy(q, f)
