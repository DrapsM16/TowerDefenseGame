from pathlib import Path
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
import sys
app=Path('../../current/nas-app/app/index.html').read_text('utf8')
def cut(a,b):return app[app.index(a):app.index(b,app.index(a))]
core=cut('const _v=[','const kn=document.createElement("canvas")')+cut('function WS(r)','let _l,Vn=')+cut('function WM(','const Pe=r=>')+cut('function F0(r){return Math.floor(r/8)}','</script>')
def build(test=False):
 js='\n'.join(Path(f+'.js').read_text('utf8') for f in ['floor','models','machines','kits','game','catalog','hud'])
 return ("""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><title>DrapsLabs Defense • Workbench 2.0</title><style>*{margin:0;box-sizing:border-box}body{background:#090f13;height:100dvh;display:grid;place-items:center;overflow:hidden}body>*:not(#screen){display:none!important}#screen{width:min(100vw,166.66667dvh);height:auto;touch-action:none;cursor:crosshair;outline:none}</style><body><canvas tabindex="0" id="screen" width="1600" height="960" aria-label="Workbench tower defense game"></canvas><script>
window.onerror=(m,u,l,c,e)=>{let g=document.getElementById('screen').getContext('2d');g.fillStyle='white';g.font='20px Arial';g.fillText(String(m),20,50);"""+("fetch('/err',{method:'POST',body:String(m)+' '+l+' '+c+' '+e?.stack})" if test else '')+"""};
(()=>{const DL={migrate:x=>x,sold(){},record(){}},mobileMatch816=()=>false,dlMobile={matches:false};
"""+core+"""
;(()=>{let J;
"""+js+('\n'+Path('qa.js').read_text('utf8') if test else '')+"""
})();})();</script></body></html>""").encode()
if __name__=='__main__':
 if len(sys.argv)>1:Path('Workbench-Machine-Shop.html').write_bytes(build());sys.exit()
 class H(BaseHTTPRequestHandler):
  def do_GET(self):
   if self.path not in ['/','/test']:return self.send_error(404)
   body=build(self.path=='/test')
   self.send_response(200);self.send_header('Content-Type','text/html;charset=utf-8');self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(body)
  def do_POST(self):
   if self.path not in ['/err','/wide','/detail','/check'] or self.headers.get('Origin')!='http://127.0.0.1:18766':return self.send_error(403)
   b=self.rfile.read(min(10000000,int(self.headers['Content-Length'])))
   Path(self.path[1:]+('.png' if b.startswith(b'\x89PNG') else '.txt')).write_bytes(b)
   self.send_response(204);self.end_headers()
 ThreadingHTTPServer(('127.0.0.1',18766),H).serve_forever()


