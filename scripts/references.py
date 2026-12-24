"""Renders the 16:9 reference views used for the photoreal stills. Run `npm run preview` first."""
from playwright.sync_api import sync_playwright
import io
from PIL import Image
S={'1-aerial':('neem',0,120,185,0,-.62),'2-salgate':('sal',0,2.6,19,0,.12),'3-neemcourt':('neem',3,3.2,14,.28,0),'4-hall':('hall',0,2.6,11.5,0,.08),
'5-suite':('champa',-4.5,2.3,4,-.75,-.2),'6-amber':('amber',2.8,2.1,5.5,.4,-.18),'7-longwater':('longwater',5,2.6,17,.17,-.07),'8-dusk':('lotus',10,3,10,.75,-.05),
'9-teak':('teak',2.6,2,3.1,.6,-.2),'10-tamarind':('tamarind',-6,2.6,4.6,-.8,-.2),'11-vana':('vana',-4,4.5,11.5,-.4,-.25),'12-cardamom':('cardamom',4,2.8,8,.42,-.15),
'13-vanam':('vanam',5,2.8,10,.42,-.08),'14-charbagh':('charbagh',0,13,27,0,-.42),'15-gulmohar':('gulmohar',10,4,15,.55,-.13),'16-ektara':('ektara',7,2.6,13,.48,.03),'17-canopy':('canopy',8,3,8,.75,-.14),
'18-teak-2':('teak',0,2.2,1.4,.66,-.3),'19-teak-3':('teak',0,2,.6,-.2,-.12),'20-champa-2':('champa',-1,2,3.8,-.85,-.2),'21-champa-3':('champa',.2,2,.5,.55,-.18),
'22-tamarind-2':('tamarind',1.5,2.2,4,.9,-.18),'23-tamarind-3':('tamarind',7,2.2,4.5,.9,-.2),'24-vana-2':('vana',-2,2.4,4,.85,-.05),'25-vana-3':('vana',0,3.4,5,-.6,-.28)}
import sys; S={n:v for n,v in S.items() if len(sys.argv)<2 or n in sys.argv[1:]}
import os; os.makedirs('renders/reference',exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':1600,'height':900})
    for n,s in S.items():
        g.goto(f"http://localhost:4321/explore/?shot&place={s[0]}&cam={','.join(map(str,s[1:]))}"); g.wait_for_selector('canvas'); g.wait_for_timeout(3500)
        Image.open(io.BytesIO(g.screenshot())).convert('RGB').save(f'renders/reference/{n}.jpg',quality=92)
    b.close()
