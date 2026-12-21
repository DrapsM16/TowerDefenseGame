"""Small public files for the installable game. Account and save requests never enter this handler."""
from functools import lru_cache
import json
from struct import pack
from zlib import compress, crc32

SIZES = {"/defense-192.png":192, "/defense-512.png":512, "/apple-touch-icon.png":180}
MANIFEST = {
    "name":"DrapsLabs Defense", "short_name":"DL Defense",
    "description":"Build a print line and defend the factory in solo or co-op.",
    "id":"/", "scope":"/", "start_url":"/", "display":"standalone",
    "orientation":"landscape", "background_color":"#0c1d30", "theme_color":"#102338",
    "categories":["games","entertainment"],
    "icons":[{"src":url,"type":"image/png","sizes":f"{n}x{n}","purpose":"any maskable"}
             for url,n in SIZES.items() if n!=180]
}

# Original toy-boat badge, drawn on a 100-unit grid. All essential artwork is inside the mask safe area.
@lru_cache(maxsize=3)
def badge(size):
    n=size*2
    colors=["0c1d30","142f4b","204362","ff703b","ffb443","fff5d7","39dcc1","1694a0","b3d7dd"]
    def rgb(c):return tuple(bytes.fromhex(c))
    palette=list(map(rgb,colors))
    pixels=[bytearray(n) for _ in range(n)]
    def poly(c,*vertices):
        edges=list(zip(vertices,vertices[1:]+vertices[:1]))
        for y in range(n):
            v=100*(y+.5)/n
            xs=sorted(round((a+(b-a)*(v-u)/(w-u))*n/100) for (a,u),(b,w) in edges if min(u,w)<=v<max(u,w))
            for left,right in zip(xs[::2],xs[1::2]):
                pixels[y][left:right]=bytes([c])*(right-left)
    def rect(c,x,y,w,h):poly(c,(x,y),(x+w,y),(x+w,y+h),(x,y+h))
    def disk(c,x,y,r):
        for j in range(n):
            d=r*r-(100*(j+.5)/n-y)**2
            if d>0:
                a,b=round((x-d**.5)*n/100),round((x+d**.5)*n/100)
                pixels[j][a:b]=bytes([c])*(b-a)
    disk(1,50,50,47)
    disk(2,50,50,40)
    disk(1,50,50,36)
    rect(3,39,20,10,12)
    rect(4,37,19,14,5)
    rect(8,30,34,32,24)
    rect(5,33,34,26,21)
    rect(0,37,39,15,18)
    disk(0,44.5,41,7.5)
    rect(4,25,28,41,7)
    rect(3,25,33,41,3)
    poly(3,(15,51),(46,51),(84,40),(77,59),(66,72),(31,72),(22,65))
    poly(4,(15,51),(46,51),(84,40),(81,49),(47,59),(20,59))
    poly(5,(17,50),(46,50),(83,39),(82,43),(46,54),(17,54))
    disk(5,68,56,5.5)
    disk(0,68,56,3.1)
    poly(0,(19,68),(32,65),(47,70),(61,66),(75,69),(70,77),(30,77))
    poly(6,(20,72),(32,68),(47,73),(61,69),(77,73),(61,75),(47,79),(32,74))
    poly(7,(34,80),(47,82),(60,79),(69,80),(47,86))
    rows=bytearray()
    for y in range(0,n,2):
        rows.append(0)
        for x in range(0,n,2):
            p=[palette[pixels[j][i]] for j in (y,y+1) for i in (x,x+1)]
            rows.extend(sum(ch)//4 for ch in zip(*p))
    def chunk(kind,data):
        return pack(">I",len(data))+kind+data+pack(">I",crc32(kind+data))
    return b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",pack(">2I5B",size,size,8,2,0,0,0))+chunk(b"IDAT",compress(rows,9))+chunk(b"IEND",b"")

def public_file(path):
    if path=="/manifest.webmanifest":
        return "application/manifest+json",json.dumps(MANIFEST).encode()
    if path in SIZES:
        return "image/png",badge(SIZES[path])
    if path=="/sw.js":
        from pathlib import Path
        return "application/javascript",Path(__file__).with_name("sw.js").read_bytes()

