"""Pinterest pins for The Side Hustle Lady (1000 x 1500 px, real photos only, no AI-made people).

    import sys; sys.path.insert(0, "tools"); import pins as p
    p.photo("name", "public/images/posts/photo.jpg", "Small line", "Big headline", focus="50% 40%")  # photo on top, headline below
    p.words("name", "Small line", "Big headline", ["Short point", "Short point"])                     # list pin on color
    p.graphic("name", "public/images/posts/graphic.png", "Small line", "Big headline")                # headline above a post graphic

Each saves public/pins/<name>.png, which goes live at https://thesidehustlelady.com/pins/<name>.png after a push.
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
FOOT='<div class="f"><b>The Side Hustle <em>Lady</em></b><span>thesidehustlelady.com</span></div>'
def _save(name,body,css=''):
    os.makedirs(g.ROOT+'/public/pins',exist_ok=True);out=f'{g.ROOT}/public/pins/{name}.png'
    with sync_playwright() as p:
        b=g.launch(p);q=b.new_page(viewport={'width':1000,'height':1500});q.set_content(f'<style>{CSS}{css}</style><body>{body}</body>');q.wait_for_timeout(400)
        bad=q.evaluate("[...document.querySelectorAll('.h,.k,li,.f')].filter(e=>{const r=e.getBoundingClientRect();return r.bottom>1500||r.right>1000}).map(e=>e.innerText)")
        q.screenshot(path=out);b.close()
    if bad: print('OFF THE PIN:',name,bad)
    Image.open(out).convert('RGB').quantize(256).save(out,optimize=True);return out
def photo(name,src,small,big,focus='50% 50%',size=100):
    return _save(name,f'<div style="flex:1;min-height:0;background:url({uri(src)}) {focus}/cover"></div><div style="padding:56px 64px 48px"><div class="k" style="color:#c42d5c;margin-bottom:18px">{small}</div><div class="h" style="--s:{size}px;margin-bottom:44px">{big}</div>{FOOT}</div>')
def words(name,small,big,points,size=104,bg='#1f1b18',fg='#fff',accent='#f0a30a'):
    li=''.join(f'<li>{x}</li>' for x in points)
    return _save(name,f'<div style="flex:1;padding:88px 72px 56px;display:flex;flex-direction:column;background:{bg};color:{fg}"><div class="k" style="color:{accent};margin-bottom:26px">{small}</div><div class="h" style="--s:{size}px">{big}</div><ul style="list-style:none;padding:0;margin:auto 0">{li}</ul>{FOOT}</div>',f'li{{font:600 48px/1.25 D;padding:26px 0;border-top:2px solid #ffffff33}}.f em{{color:#ff7fa5}}')
def graphic(name,src,small,big,size=88):
    return _save(name,f'<div style="flex:1;padding:72px 64px 48px;display:flex;flex-direction:column"><div class="k" style="color:#0f7c74;margin-bottom:20px">{small}</div><div class="h" style="--s:{size}px">{big}</div><div style="flex:1;display:flex;align-items:center;min-height:0;padding:36px 0"><img src="{uri(src)}" style="width:100%;max-height:100%;object-fit:contain;border-radius:28px"></div>{FOOT}</div>')
