"""Screenshot a built post at phone and computer size: python3 tools/preview.py <slug>  ->  /tmp/preview.png (run after: node build.mjs)"""
import functools, http.server, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0,__file__.rsplit('/',1)[0]); import graphics as g
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=g.ROOT+'/dist'));threading.Thread(target=s.serve_forever,daemon=True).start()
o=[]
with sync_playwright() as p:
    br=g.launch(p)
    for w in (1100,390):
        pg=br.new_page(viewport={'width':w,'height':1250});pg.route('**/*beehiiv*/**',lambda r:r.abort());pg.goto(f'http://127.0.0.1:{s.server_port}/{sys.argv[1]}/')
        pg.evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelectorAll('img').forEach(i=>i.loading='eager')");pg.wait_for_timeout(500)
        if pg.evaluate('document.documentElement.scrollWidth')>w: print('PAGE TOO WIDE at',w)
        for y in ([0] if w>700 else [0]+pg.evaluate("[...document.querySelectorAll('.graphic')].map(e=>e.getBoundingClientRect().top+scrollY-120)")):
            pg.evaluate(f'scrollTo(0,{y})');pg.wait_for_timeout(200);pg.screenshot(path='/tmp/_a.png');o.append(Image.open('/tmp/_a.png').convert('RGB').copy())
    br.close()
c=Image.new('RGB',(sum(i.width+10 for i in o),1250),'red');x=0
for i in o:c.paste(i,(x,0));x+=i.width+10
c.thumbnail((2500,1250));c.save('/tmp/preview.png');print('saved /tmp/preview.png')
