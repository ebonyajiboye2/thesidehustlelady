"""Branded post graphics for The Side Hustle Lady.

    import sys; sys.path.insert(0, "tools"); import graphics as g
    g.render("file-name", g.H("Title", "Optional subtitle") + g.steps([("1", "Bold", "Detail")], True), "Alt text")

render() saves public/images/posts/<file-name>.png and returns the <figure> markup to paste in a post.
Blocks: bar(label, value, percent_width, note) | steps([(label, bold, detail)], short=True for 1-2-3)
        tb(rows, "1fr 1fr", right=False) table | grid([(number, title, detail)]) | rng([(label, text, low, high)], max) | note(text)
"""
import base64, html, os
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R=ROOT+'/public/fonts/'
b=lambda f:base64.b64encode(open(R+f,'rb').read()).decode()
CSS=f"""@font-face{{font-family:F;src:url(data:font/woff2;base64,{b('fraunces-latin-wght-normal.woff2')});font-weight:100 900}}@font-face{{font-family:D;src:url(data:font/woff2;base64,{b('dm-sans-latin-wght-normal.woff2')});font-weight:100 1000}}
*{{margin:0;box-sizing:border-box}}body{{width:920px;background:#efe6d8;color:#1f1b18;font:500 38px/1.35 D;padding:52px 50px 36px}}h1{{font:700 60px/1.1 F;letter-spacing:-.015em;text-wrap:balance}}.sub{{text-wrap:balance;font-size:38px;color:#5d534a;margin:14px 0 34px}}.f{{margin-top:36px;font:700 28px F;color:#1f1b18}}.f em{{color:#c42d5c}}
.row{{margin-bottom:28px}}.l{{display:flex;justify-content:space-between;font-weight:600;font-size:42px;margin-bottom:10px}}.l b{{font:700 46px/1.2 F}}.t{{height:28px;background:#fffaf2;border-radius:4px}}.t i{{display:block;height:100%;background:#d93a6a;border-radius:0 4px 4px 0}}
.s{{display:grid;grid-template-columns:256px 1fr;gap:58px;position:relative;padding-bottom:30px}}.s:not(:last-child)::before{{content:"";position:absolute;left:283px;top:26px;bottom:-26px;width:4px;background:#d9cbb6}}.w{{white-space:nowrap;font:700 40px/1.3 F;text-align:right}}.d{{position:relative;padding-left:4px}}.d::before{{content:"";position:absolute;left:-42px;top:13px;width:26px;height:26px;border-radius:50%;background:#d93a6a;border:4px solid #efe6d8}}.d b{{display:block;font-size:42px;line-height:1.25}}.d span{{color:#5d534a;font-size:36px}}
.n{{color:#5d534a;font-size:36px;margin-top:8px}}"""
CSS+=""".tb{border-top:3px solid #cdbda4}.tr{display:grid;gap:22px;padding:17px 0;border-bottom:2px solid #d9cbb6;align-items:center}.tr b{font-size:40px;line-height:1.25;font-weight:700}.tr span{color:#4c433b;font-size:37px;line-height:1.3}.tr .r{font:700 42px/1.2 F;color:#1f1b18;text-align:right}
.g{display:grid;grid-template-columns:1fr 1fr;gap:26px}.c{background:#fffaf2;border-radius:24px;padding:24px 26px}.c b{display:block;font-size:42px;line-height:1.2;margin-bottom:8px}.c span{font-size:35px;color:#5d534a;display:block}.c i{font:700 56px/1 F;color:#d93a6a;display:block;margin-bottom:14px}
.rg{margin-bottom:30px}.rt{position:relative;height:30px}.rt i{position:absolute;top:0;height:100%;background:#d93a6a;border-radius:4px}.nt{font-size:32px;color:#5d534a;margin-top:30px}
h1{text-wrap:balance}.s.x{grid-template-columns:44px 1fr}.s.x:not(:last-child)::before{left:71px}"""
F='<div class="f">The Side Hustle <em>Lady</em></div>'
bar=lambda l,v,w,n='':f'<div class="row"><div class="l"><span>{l}</span><b>{v}</b></div><div class="t"><i style="width:{w}%"></i></div>{f"<div class=n>{n}</div>" if n else ""}</div>'
step=lambda w,t,d:f'<div class="s"><div class="w">{w}</div><div class="d"><b>{t}</b><span>{d}</span></div></div>'
H=lambda t,s='':f'<h1>{t}</h1><p class="sub">{s}</p>' if s else f'<h1 style="margin-bottom:32px">{t}</h1>'
def steps(L,short=False):
    q='<div>'+''.join(step(*x) for x in L)+'</div>'
    return q.replace('class="s"','class="s x"') if short else q
def tb(rows,cols='1fr 1fr',right=False): return '<div class="tb">'+''.join(f'<div class="tr" style="grid-template-columns:{cols}"><b>{r[0]}</b>'+''.join(f'<span class="{"r" if right and i==len(r)-2 else ""}">{x}</span>' for i,x in enumerate(r[1:]))+'</div>' for r in rows)+'</div>'
def grid(L): return '<div class="g">'+''.join(f'<div class="c">{f"<i>{n}</i>" if n else ""}<b>{t}</b><span>{d}</span></div>' for n,t,d in L)+'</div>'
def rng(L,mx): return ''.join(f'<div class="rg"><div class="l"><span>{t}</span><b>{v}</b></div><div class="rt"><i style="left:{a/mx*100}%;width:{(z-a)/mx*100}%"></i></div></div>' for t,v,a,z in L)
note=lambda t:f'<p class="nt">{t}</p>'

def launch(p):
    exe=next((x for x in ('/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser') if os.path.exists(x)),None)
    return p.chromium.launch(executable_path=exe,args=['--no-sandbox'])
def render(name,body,alt):
    out=f'{ROOT}/public/images/posts/{name}.png'
    with sync_playwright() as p:
        br=launch(p);g=br.new_page(viewport={'width':920,'height':100},device_scale_factor=1200/920)
        g.set_content(f'<style>{CSS}</style><body>{body}{F}</body>');g.wait_for_timeout(300);g.screenshot(path=out,full_page=True)
        over=g.evaluate("[...document.querySelectorAll('h1,b,span,.tr')].filter(e=>e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!='inline').map(e=>e.innerText.slice(0,30))");br.close()
    if over: print('TEXT TOO WIDE:',over)
    im=Image.open(out).convert('RGB');im.quantize(128).save(out,optimize=True)
    return f'<figure class="graphic"><img src="/images/posts/{name}.png" width="{im.width}" height="{im.height}" alt="{html.escape(alt)}" loading="lazy"></figure>'
