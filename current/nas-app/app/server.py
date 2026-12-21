"""DrapsLabs Defense NAS alpha server (stdlib only)."""
import gzip, hashlib, hmac, json, os, re, secrets, sqlite3, time, threading
import zlib
from collections import defaultdict, deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.parse import urlsplit
from coop import room_request
from webapp import public_file

PORT=int(os.getenv("PORT","8080"))
ROOT=Path(__file__).resolve().parent
DATA=Path(os.getenv("DATA_DIR","/data"))
DATA.mkdir(parents=True,exist_ok=True)
DB=DATA/"defense.sqlite3"
# Set PUBLIC_ORIGIN for HTTPS reverse proxy; only allow that origin or configured LAN host.
ORIGIN=os.getenv("PUBLIC_ORIGIN","http://192.168.0.121:30880").rstrip("/")
OR=urlsplit(ORIGIN)
HOSTS={OR.netloc,"localhost:30880","127.0.0.1:30880"}
HOSTS.update(x.strip() for x in os.getenv("EXTRA_HOSTS","").split(",") if x.strip())
ALLOW_HTTP=os.getenv("ALLOW_HTTP_AUTH","0")=="1"
TLS=OR.scheme=="https"
MAX=16*1024*1024
COOKIE="dl_session"
TTL=7*24*3600
attempts=defaultdict(deque); rate_lock=threading.Lock()
def db():
    c=sqlite3.connect(DB,timeout=15,isolation_level=None)
    c.row_factory=sqlite3.Row
    c.execute("PRAGMA foreign_keys=ON")
    c.execute("PRAGMA busy_timeout=15000")
    return c
with db() as c:
    c.executescript("""
    PRAGMA journal_mode=WAL;
    CREATE TABLE IF NOT EXISTS accounts(
      id TEXT PRIMARY KEY, username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      display TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', avatar INTEGER NOT NULL DEFAULT 0,
      created TEXT NOT NULL, salt BLOB NOT NULL, password_hash BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(
      token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS saves(
      account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
      revision INTEGER NOT NULL, game TEXT NOT NULL, ledger TEXT NOT NULL, settings TEXT NOT NULL,
      updated INTEGER NOT NULL);
    """)
def invitations(c, account, body):
    from coop import LOCK, ROOMS
    action = body.get("action","list")
    uid = account["id"]
    stamp = time.monotonic()
    with LOCK:
        active = []
        for room in ROOMS.values():
            inbox = room.setdefault("invites", {})
            if room["started"] or len(room["players"]) >= 4 or stamp-room["touched"] > 900:
                inbox.clear()
                continue
            for target,(sender,expiry) in list(inbox.items()):
                if target in room["players"] or sender not in room["players"] or expiry <= stamp:
                    del inbox[target]
            if action == "dismiss" and body.get("code")==room["code"]:
                inbox.pop(uid,None)
            if uid in inbox:
                sender,_=inbox[uid]
                active.append(dict(code=room["code"],sender=room["players"][sender],map=room["map"],target=room["target"]))
        if action in ("list","dismiss"):
            return 200, {"invites":active}
        room=ROOMS.get(body.get("code")) if isinstance(body.get("code"),str) else None
        if action!="send" or not room or uid not in room["players"]:
            return 403, {"error":"Join a room before inviting friends."}
        if room["started"] or len(room["players"])>=4 or stamp-room["touched"]>900:
            return 409, {"error":"Room full, closed or already playing."}
        target=body.get("friend")
        row=c.execute("SELECT ledger FROM saves WHERE account_id=?",(uid,)).fetchone()
        friends=json.loads(row[0]).get("friends") if row else None
        if not isinstance(target,str) or not isinstance(friends,list) or target not in friends or not c.execute("SELECT 1 FROM accounts WHERE id=?",(target,)).fetchone():
            return 400, {"error":"Add this player to Friends first."}
        if target in room["players"]:
            return 409, {"error":"Already in the room."}
        times=room.setdefault("inviteTimes",{})
        recent=[(user,t) for user,t in times.get(uid,[]) if stamp-t<60]
        if len(recent)>=8 or any(user==target and stamp-t<30 for user,t in recent):
            return 429, {"error":"Give your friend a moment before inviting again."}
        times[uid]=recent+[(target,stamp)]
        room["invites"][target]=(uid,stamp+120)
        return 200, {"sent":True}


def now(): return int(time.time())
def digest(token): return hashlib.sha256(token.encode()).hexdigest()
def pw_hash(password,salt):
    return hashlib.scrypt(password.encode(),salt=salt,n=2**15,r=8,p=1,maxmem=64*1024*1024,dklen=32)
def profile(row,private=False):
    fields=["id","username","display","avatar","created"]+(["email"] if private else [])
    return {k:row[k] for k in fields}
def limit(key):
    with rate_lock:
        q=attempts[key]; t=time.monotonic()
        while q and q[0]<t-300: q.popleft()
        if len(q)>=12: return False
        q.append(t); return True
def summary(ledger):
    out=dict(wins=0,pops=0,damage=0,wave=0,daily=0)
    days=set()
    for rec in ledger.get("history",{}).values():
        if not isinstance(rec,dict) or rec.get("outcome") not in ("win","loss","abandoned"):continue
        if rec.get("outcome")=="win":
            out["wins"]+=1
            if isinstance(rec.get("daily"),str) and rec["daily"]:days.add(rec["daily"])
        for k in ("pops","damage"):
            val=rec.get(k,0)
            if type(val) in (int,float) and 0<=val<=1e15: out[k]+=int(val)
        val=rec.get("wave",0)
        if type(val) in (int,float) and 0<=val<=1000000:out["wave"]=max(out["wave"],int(val))
    out["daily"]=len(days)
    return out
class Handler(BaseHTTPRequestHandler):
    disable_nagle_algorithm = True  # Flush small live command and snapshot writes immediately.
    def stream(self,events):
        self.send_response(200)
        self.send_header("Content-Type","text/event-stream")
        self.send_header("Cache-Control","no-store, no-transform")
        self.send_header("X-Accel-Buffering","no")
        self.send_header("Connection","close")
        compressor=None
        if "gzip" in self.headers.get("Accept-Encoding",""):
            compressor=zlib.compressobj(1,zlib.DEFLATED,31)
            self.send_header("Content-Encoding","gzip")
        self.end_headers()
        self.close_connection=True
        self.connection.settimeout(5)
        try:
            for event in events:
                part=b"data: "+json.dumps(event,separators=(",",":"),allow_nan=False).encode()+b"\n\n"
                if compressor:
                    part=compressor.compress(part)+compressor.flush(zlib.Z_SYNC_FLUSH)
                self.wfile.write(part)
                self.wfile.flush()
            if compressor:self.wfile.write(compressor.flush())
        except (OSError,ValueError):
            pass
        finally:
            events.close()
    server_version="DefenseAlpha/1"
    def log_message(self,fmt,*args):
        print("%s %s"%(self.client_address[0],fmt%args),flush=True)
    def json(self,status,data,cookie=None):
        body=json.dumps(data,separators=(",",":"),allow_nan=False).encode()
        self.send_response(status)
        if len(body)>1500 and self.path=="/api/coop/sync" and "gzip" in self.headers.get("Accept-Encoding",""):
            body=gzip.compress(body,compresslevel=1)
            self.send_header("Content-Encoding","gzip")
        self.send_header("Content-Type","application/json; charset=utf-8")
        self.send_header("Content-Length",str(len(body)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","same-origin")
        if cookie:self.send_header("Set-Cookie",cookie)
        self.end_headers();self.wfile.write(body)
    def fail(self,status,msg):return self.json(status,{"error":msg})
    def check_host(self):
        if self.headers.get("Host","") not in HOSTS:
            self.fail(403,"Host not configured.");return False
        return True
    def authenticated(self,c):
        cookie=SimpleCookie()
        try:cookie.load(self.headers.get("Cookie",""))
        except Exception:return None
        m=cookie.get(COOKIE)
        if not m:return None
        return c.execute("SELECT a.* FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expires>?",(digest(m.value),now())).fetchone()
    def revoke(self,c):
        try:
            cookie=SimpleCookie(self.headers.get("Cookie",""));m=cookie.get(COOKIE)
            if m:c.execute("DELETE FROM sessions WHERE token_hash=?",(digest(m.value),))
        except Exception:pass
    def cookie(self,value,age):
        return f"{COOKIE}={value}; Path=/; HttpOnly; SameSite=Strict; Max-Age={age}"+("; Secure" if TLS else "")
    def sign_in(self,c,account):
        token=secrets.token_urlsafe(32)
        self.revoke(c)
        c.execute("DELETE FROM sessions WHERE expires<=?",(now(),))
        c.execute("INSERT INTO sessions VALUES(?,?,?)",(digest(token),account["id"],now()+TTL))
        self.json(200,{"player":profile(account,True)},self.cookie(token,TTL))
    def auth_allowed(self):
        # HTTPS is terminated by the configured reverse proxy. Do not expose the app port publicly.
        if TLS or ALLOW_HTTP:return True
        self.fail(403,"Account login requires HTTPS. Ask the administrator to configure the HTTPS reverse proxy or explicitly enable private LAN alpha testing.")
        return False
    def body(self,max_size=MAX):
        if self.headers.get("Content-Type","").split(";")[0]!="application/json":raise ValueError("JSON required")
        n=int(self.headers.get("Content-Length","0"))
        if n<1 or n>max_size:raise ValueError("Invalid request size")
        obj=json.loads(self.rfile.read(n),parse_constant=lambda _: (_ for _ in ()).throw(ValueError("Invalid number")))
        if not isinstance(obj,dict):raise ValueError("Object required")
        return obj
    def mutate_allowed(self):
        if not self.check_host():return False
        origin=self.headers.get("Origin","")
        # Same-origin only; loopback and configured LAN origins are allowed.
        valid={ORIGIN}
        if not TLS:valid.update("http://"+host for host in HOSTS)
        if origin not in valid or self.headers.get("Sec-Fetch-Site")=="cross-site":
            self.fail(403,"Origin not allowed.");return False
        return True
    def do_GET(self):
        if not self.check_host():return
        path=urlsplit(self.path).path
        if path=="/health":
            return self.json(200,{"status":"ok","build":"0.9.1-coop-alpha"})
        asset=public_file(path)
        if asset is not None:
            kind,data=asset
            self.send_response(200)
            self.send_header("Content-Type",kind)
            self.send_header("Content-Length",str(len(data)))
            self.send_header("Cache-Control","public, max-age=86400" if kind=="image/png" else "no-cache")
            self.send_header("X-Content-Type-Options","nosniff")
            self.end_headers()
            self.wfile.write(data)
            return
        if path in ("/","/index.html"):
            try: data=(ROOT/"index.html").read_bytes()
            except OSError:return self.fail(503,"Missing game file; check app mount.")
            self.send_response(200)
            self.send_header("Content-Type","text/html; charset=utf-8");self.send_header("Content-Length",str(len(data)))
            self.send_header("Cache-Control","no-cache");self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("Referrer-Policy","same-origin");self.send_header("X-Frame-Options","DENY")
            self.end_headers();self.wfile.write(data);return
        if path=="/favicon.ico":
            self.send_response(204);self.end_headers();return
        with db() as c:
            a=self.authenticated(c)
            if path=="/api/bootstrap":
                row=c.execute("SELECT * FROM saves WHERE account_id=?",(a["id"],)).fetchone() if a else None
                return self.json(200,{"player":profile(a,True) if a else None,"save":json.loads(row["game"]) if row else None,"ledger":json.loads(row["ledger"]) if row else None,"settings":json.loads(row["settings"]) if row else None,"revision":row["revision"] if row else 0,"authAllowed":(TLS and self.headers.get("Host")==OR.netloc) or ALLOW_HTTP})
            if path=="/api/leaderboard":
                if not a:return self.fail(401,"Sign in first.")
                rows=c.execute("SELECT a.id,a.username,a.display,a.avatar,a.created,s.ledger FROM accounts a LEFT JOIN saves s ON a.id=s.account_id").fetchall()
                return self.json(200,{"players":[{"p":profile(r),"t":summary(json.loads(r["ledger"]) if r["ledger"] else {})} for r in rows]})
        return self.fail(404,"Not found.")
    def do_POST(self):
        if not self.mutate_allowed():return
        path=urlsplit(self.path).path
        try:data=self.body(2*1024*1024 if path.startswith("/api/coop/") else MAX)
        except (ValueError,UnicodeError,OverflowError):return self.fail(400,"Invalid request.")
        with db() as c:
            a=self.authenticated(c)
            if path in ("/api/register","/api/login"):
                if not self.auth_allowed():return
                if not limit(self.client_address[0]):return self.fail(429,"Too many attempts. Wait five minutes.")
                user=data.get("username","");password=data.get("password","")
                if not isinstance(user,str) or not isinstance(password,str) or len(password)>128:return self.fail(400,"Invalid username or password.")
                user=user.strip()
                if path=="/api/register":
                    if not re.fullmatch(r"[A-Za-z0-9_-]{3,24}",user) or not 8<=len(password)<=128:return self.fail(400,"Username must be 3–24 letters/digits/underscores/hyphens; password at least 8 characters.")
                    salt=secrets.token_bytes(16);hashed=pw_hash(password,salt);aid="player-"+secrets.token_hex(16);created=time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime())
                    try:c.execute("INSERT INTO accounts VALUES(?,?,?,?,?,?,?,?)",(aid,user,user,"",0,created,salt,hashed))
                    except sqlite3.IntegrityError:return self.fail(409,"Username already exists.")
                    a=c.execute("SELECT * FROM accounts WHERE id=?",(aid,)).fetchone()
                    return self.sign_in(c,a)
                row=c.execute("SELECT * FROM accounts WHERE username=?",(user,)).fetchone()
                salt=row["salt"] if row else bytes(16); candidate=pw_hash(password,salt)
                if not row or not hmac.compare_digest(candidate,row["password_hash"]):return self.fail(401,"Incorrect username or password.")
                return self.sign_in(c,row)
            if path=="/api/logout":
                self.revoke(c);return self.json(200,{"ok":True},self.cookie("",0))
            if not a:return self.fail(401,"Sign in again.")
            if path=="/api/invites":
                status,result=invitations(c,a,data)
                return self.json(status,result)
            if path in {"/api/coop/"+action for action in ("create","join","leave","start","sync","command","settings","hero","stream","ping","vote")}:
                loadout=None
                cmd=data.get("command")
                if path=="/api/coop/command" and isinstance(cmd,dict) and (cmd.get("action")=="upgrade" or cmd.get("kind") in (15,28)):
                    row=c.execute("SELECT game FROM saves WHERE account_id=?",(a["id"],)).fetchone()
                    if row:
                        loadout=json.loads(row["game"]).get("data")
                status,result=room_request(a,path.rsplit("/",1)[1],data,loadout)
                if status==200 and path=="/api/coop/stream":
                    return self.stream(result)
                return self.json(status,result)
            if path=="/api/profile":
                display=data.get("display");email=data.get("email","");avatar=data.get("avatar")
                if not isinstance(display,str) or not 1<=len(display.strip())<=24 or not isinstance(email,str) or len(email)>100 or type(avatar)!=int or not 0<=avatar<=24:
                    return self.fail(400,"Invalid profile.")
                c.execute("UPDATE accounts SET display=?,email=?,avatar=? WHERE id=?",(display.strip(),email.strip(),avatar,a["id"]))
                return self.json(200,{"player":profile(c.execute("SELECT * FROM accounts WHERE id=?",(a["id"],)).fetchone(),True)})
            if path=="/api/password":
                if not self.auth_allowed():return
                if not limit(self.client_address[0]):return self.fail(429,"Too many attempts. Wait five minutes.")
                old=data.get("old");new=data.get("new")
                if not isinstance(old,str) or len(old)>128 or not isinstance(new,str) or not 8<=len(new)<=128:return self.fail(400,"Invalid password.")
                if not hmac.compare_digest(pw_hash(old,a["salt"]),a["password_hash"]):return self.fail(401,"Incorrect current password.")
                salt=secrets.token_bytes(16)
                c.execute("UPDATE accounts SET salt=?,password_hash=? WHERE id=?",(salt,pw_hash(new,salt),a["id"]))
                c.execute("DELETE FROM sessions WHERE account_id=?",(a["id"],))
                return self.sign_in(c,c.execute("SELECT * FROM accounts WHERE id=?",(a["id"],)).fetchone())
            return self.fail(404,"Not found.")
    def do_PUT(self):
        if not self.mutate_allowed():return
        if urlsplit(self.path).path!="/api/save":return self.fail(404,"Not found.")
        try:
            data=self.body();rev=data["revision"];game=data["game"];ledger=data["ledger"];settings=data.get("settings",{})
            if type(rev)!=int or rev<0 or not isinstance(game,dict) or game.get("version")!=9 or not isinstance(game.get("data"),dict) or game["data"].get("sandbox") or not isinstance(game.get("hash"),int):raise ValueError()
            if not isinstance(ledger,dict) or ledger.get("schema")!=1 or not isinstance(ledger.get("history"),dict) or len(ledger["history"])>20000 or not isinstance(settings,dict):raise ValueError()
            g=json.dumps(game,separators=(",",":"),allow_nan=False);l=json.dumps(ledger,separators=(",",":"),allow_nan=False);s=json.dumps(settings,separators=(",",":"),allow_nan=False)
        except (ValueError,KeyError,TypeError,UnicodeError):return self.fail(400,"Invalid save.")
        with db() as c:
            a=self.authenticated(c)
            if not a:return self.fail(401,"Sign in again.")
            c.execute("BEGIN IMMEDIATE")
            row=c.execute("SELECT revision FROM saves WHERE account_id=?",(a["id"],)).fetchone()
            current=row["revision"] if row else 0
            if current!=rev:
                c.execute("ROLLBACK");return self.fail(409,"Another device saved newer progress. Reload before continuing.")
            c.execute("INSERT INTO saves VALUES(?,?,?,?,?,?) ON CONFLICT(account_id) DO UPDATE SET revision=excluded.revision,game=excluded.game,ledger=excluded.ledger,settings=excluded.settings,updated=excluded.updated",(a["id"],rev+1,g,l,s,now()))
            c.execute("COMMIT")
            return self.json(200,{"revision":rev+1})
if __name__=="__main__":
    print(f"Defense Workshop listening on port {PORT}. Persistent storage: {DB}",flush=True)
    if not TLS and ALLOW_HTTP: print("WARNING: HTTP account testing enabled; only use isolated trusted LAN and unique test passwords.",flush=True)
    ThreadingHTTPServer(("0.0.0.0",PORT),Handler).serve_forever()

