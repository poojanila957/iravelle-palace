"""Renders the website stills from the 3D model. Run `npm run preview` first, then `python3 scripts/stills.py [name ...]`."""
import sys, io
from playwright.sync_api import sync_playwright
from PIL import Image
# name: (place, camera x, y, z, yaw, pitch) relative to the place centre
SHOTS = {
 'sal':('sal',0,2.6,19,0,.12), 'hall':('hall',0,2.6,11.5,0,.08), 'neem':('neem',3,3.2,14,.28,0), 'teak':('teak',2.6,2,3.1,.6,-.2),
 'champa':('champa',-4.5,2.3,4,-.75,-.2), 'tamarind':('tamarind',-6,2.6,4.6,-.8,-.2), 'vana':('vana',-4,4.5,11.5,-.4,-.25), 'cardamom':('cardamom',4,2.8,8,.42,-.15),
 'amber':('amber',2.8,2.1,5.5,.4,-.18), 'lotus':('lotus',10,3,10,.75,-.05), 'longwater':('longwater',5,2.6,17,.17,-.07), 'vanam':('vanam',5,2.8,10,.42,-.08),
 'charbagh':('charbagh',0,13,27,0,-.42), 'gulmohar':('gulmohar',10,4,15,.55,-.13), 'ektara':('ektara',7,2.6,13,.48,.03), 'canopy':('canopy',8,3,8,.75,-.14),
 'teak-2':('teak',0,2.2,1.4,.66,-.3), 'teak-3':('teak',0,2,.6,-.2,-.12), 'champa-2':('champa',-1,2,3.8,-.85,-.2), 'champa-3':('champa',.2,2,.5,.55,-.18),
 'tamarind-2':('tamarind',1.5,2.2,4,.9,-.18), 'tamarind-3':('tamarind',7,2.2,4.5,.9,-.2), 'vana-2':('vana',-2,2.4,4,.85,-.05), 'vana-3':('vana',0,3.4,5,-.6,-.28),
}
names = sys.argv[1:] or list(SHOTS)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width':1600,'height':1067})
    errors=[]; pg.on('pageerror', lambda e: errors.append(str(e)))
    for n in names:
        s = SHOTS[n]
        pg.goto(f"http://localhost:4321/explore/?shot&place={s[0]}&cam={','.join(map(str,s[1:]))}")
        pg.wait_for_selector('canvas', timeout=60000); pg.wait_for_timeout(3500)
        png = pg.screenshot()
        Image.open(io.BytesIO(png)).convert('RGB').save(f'src/assets/stills/{n}.jpg', quality=88)
        if '-' not in n: Image.open(f'src/assets/stills/{n}.jpg').resize((1280,854)).save(f'public/stills/{n}.jpg', quality=76, optimize=True)
        print(n, flush=True)
    print('errors', errors[:5]); b.close()
