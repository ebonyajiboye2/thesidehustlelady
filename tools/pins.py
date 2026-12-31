"""Pinterest pins for The Side Hustle Lady (1000 x 1500 px, real photos only, no AI-made people).

    import sys; sys.path.insert(0, "tools"); import pins as p
    p.photo("name", "public/images/posts/photo.jpg", "Small line", "Big headline", color="pink", focus="50% 40%")  # photo on top, headline below
    p.words("name", "Small line", "Big headline", ["Short point", "Short point"])                     # list pin
    p.graphic("name", "public/images/posts/graphic.png", "Small line", "Big headline", color="teal")  # headline above a post graphic

color is pink, teal, gold or ink. Mix them so pins in a row look different. Each saves public/pins/<name>.png, which goes live at https://thesidehustlelady.com/pins/<name>.png after a push.
"""
import base64, mimetypes, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import graphics as g
from PIL import Image
from playwright.sync_api import sync_playwright
FONT=g.CSS[:g.CSS.index('*{margin')]
CSS=FONT+'''*{margin:0;box-sizing:border-box}body{width:1000px;height:1500px;overflow:hidden;font-family:D;color:#1f1b18;background:#faf6ef;display:flex;flex-direction:column}
.k{font:700 34px D;letter-spacing:.09em;text-transform:uppercase}.h{font:700 var(--s,96px)/1.05 F;letter-spacing:-.02em;text-wrap:balance}
.f{font:700 40px F;display:flex;justify-content:space-between;align-items:baseline}.f span{font:600 32px D}.f em{color:#d93a6a}'''
uri=lambda f:f'data:{mimetypes.guess_type(f)[0]};base64,'+base64.b64encode(open(f if os.path.isabs(f) else os.path.join(g.ROOT,f),'rb').read()).decode()
DEST=os.environ.get('PIN_DEST','')  # set PIN_DEST to a folder outside the repo until the pins are approved
FOOT='<div class="f"><b>The Side Hustle <em>Lady</em></b><span>thesidehustlelady.com</span></div>'
def _save(name,body,css=''):
    os.makedirs(DEST or g.ROOT+'/public/pins',exist_ok=True);out=f'{DEST or g.ROOT+"/public/pins"}/{name}.png'
    with sync_playwright() as p:
        b=g.launch(p);q=b.new_page(viewport={'width':1000,'height':1500});q.set_content(f'<style>{CSS}{css}</style><body>{body}</body>');q.wait_for_timeout(400)
        bad=q.evaluate("[...document.querySelectorAll('.h,.k,li,.f')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>1500||r.right>1000}).map(e=>e.innerText)")
        q.screenshot(path=out);b.close()
    if bad: print('OFF THE PIN:',name,bad)
    Image.open(out).convert('RGB').quantize(256).save(out,optimize=True);return out
# Backgrounds: (background, text, small line, footer accent)
COLORS={'pink':('#c42d5c','#fff','#ffd98a','#ffd98a'),'teal':('#0f7c74','#fff','#ffd98a','#ffd98a'),'gold':('#f0a30a','#1f1b18','#1f1b18','#8f1c40'),'ink':('#1f1b18','#fff','#f0a30a','#ff7fa5')}
def photo(name,src,small,big,color='pink',focus='50% 50%',size=100):
    bg,fg,k,a=COLORS[color]
    return _save(name,f'<div style="flex:1;min-height:0;background:url({uri(src)}) {focus}/cover"></div><div style="padding:52px 64px 46px;background:{bg};color:{fg}"><div class="k" style="color:{k};margin-bottom:18px">{small}</div><div class="h" style="--s:{size}px;margin-bottom:42px">{big}</div>{FOOT}</div>',f'.f em{{color:{a}}}')
def words(name,small,big,points,color='ink',size=104):
    bg,fg,k,a=COLORS[color];li=''.join(f'<li>{x}</li>' for x in points)
    return _save(name,f'<div style="flex:1;padding:88px 72px 56px;display:flex;flex-direction:column;background:{bg};color:{fg}"><div class="k" style="color:{k};margin-bottom:26px">{small}</div><div class="h" style="--s:{size}px">{big}</div><ul style="list-style:none;padding:0;margin:auto 0">{li}</ul>{FOOT}</div>',f'li{{font:600 50px/1.25 D;padding:28px 0;border-top:3px solid color-mix(in srgb,{fg} 30%,transparent)}}.f em{{color:{a}}}')
def graphic(name,src,small,big,color='teal',size=88):
    bg,fg,k,a=COLORS[color]
    return _save(name,f'<div style="flex:1;min-height:0;padding:66px 60px 44px;display:flex;flex-direction:column;background:{bg};color:{fg}"><div class="k" style="color:{k};margin-bottom:18px">{small}</div><div class="h" style="--s:{size}px">{big}</div><div style="flex:1;display:flex;align-items:center;justify-content:center;min-height:0;padding:32px 0"><img src="{uri(src)}" style="max-width:100%;max-height:100%;border-radius:28px"></div>{FOOT}</div>',f'.f em{{color:{a}}}')
