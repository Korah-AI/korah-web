"""Rebuild the lesson sprite module and downloadable animation pack with Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import io, base64, json, math, zipfile

root=Path(__file__).resolve().parents[2]
preview=root/'ap-media/biology-preview'
pack=preview/'Korah-Emotions'
pack.mkdir(parents=True,exist_ok=True)
src=root/'korah-bot/ui-components/korah-sprite/korah_idle_sheet_v2.png'
sheet=Image.open(src).convert('RGBA')
pieces=[sheet.crop((x,0,x+64,64)) for x in range(0,512,64)]
moods='Welcome Explaining Pointing Thinking Curious Listening Surprised Idea Encouraging Celebrating Proud Reading'.split()
ink='#261f4d'
plum='#5f3ca3'
fur='#a45ef7'
shade='#8046db'
glow='#ffce45'
white='#fff6dc'
pink='#ff729d'
mint='#51e8c0'
N=32

def draw(m,i):
    a=i*2*math.pi/N
    s=math.sin(a)
    blink=i==25 or (m=='Listening' and i in (7,8))
    idx=2 if blink else int(s>0.3)
    if m=='Reading' and 11<=i<=20: idx=3+(i-11)//2
    body=pieces[idx].copy()
    b=ImageDraw.Draw(body)
    if not blink:
        if m in ('Proud','Celebrating','Encouraging'):
            body=pieces[2].copy()
            b=ImageDraw.Draw(body)
            for x in (22,42):
                b.line([(x-5,28),(x-2,25),(x+2,25),(x+5,28)],ink,2)
                b.rectangle((x-6,30,x-2,31),pink)
        elif m!='Reading':
            dx={'Pointing':-3,'Thinking':3,'Curious':3,'Listening':-3,'Idea':2,'Explaining':-2}.get(m,0)
            dy=-3 if m in ('Thinking','Curious','Idea') else 0
            for x in (22,42):
                b.ellipse((x-6,22,x+6,34),'#e7ddd7')
                px,py=x+dx,29+dy
                r=2 if m=='Surprised' else 4
                b.ellipse((px-r,py-r,px+r,py+r),ink)
                b.rectangle((px,py-r+1,px+1,py-r+2),white)
            if m=='Surprised': b.ellipse((30,33,34,38),ink)
            if m in ('Curious','Thinking'):
                b.rectangle((38,12,48,17),fur)
                b.line([(38,14),(41,11),(46,11),(48,13)],ink,2)
    jump=round(10*max(0,math.sin(2*a))) if m=='Celebrating' else 7 if m=='Surprised' and 2<=i<=9 else 0
    x=8+round(2*s) if m in ('Welcome','Curious','Celebrating') else 8
    y=13-jump-round(s) + (round(1.5*math.sin(2*a)) if m=='Listening' else 0)
    im=Image.new('RGBA',(80,80))
    d=ImageDraw.Draw(im)
    if jump:
        d.ellipse((19,73,60,76),'#35286560')
        body=body.copy()
        for xx in range(64):
            for yy in range(60,64):
                if xx<12 or xx>51: body.putpixel((xx,yy),(0,0,0,0))
    im.alpha_composite(body,(x,y))
    def stroke(points,color,width):
        d.line(points,ink,width+2)
        d.line(points,color,width)
    def star(cx,cy,r):
        d.polygon([(cx,cy-r),(cx+1,cy-1),(cx+r,cy),(cx+1,cy+1),(cx,cy+r),(cx-1,cy+1),(cx-r,cy),(cx-1,cy-1)],glow)
        d.point((cx,cy),white)
    def arm(side,u,v):
        j=x+(8 if side<0 else 55)
        u+=round((j-u)*.18)
        v+=round((y+47-v)*.2)
        d.ellipse((j-6,y+40,j+6,y+54),ink)
        d.ellipse((j-5,y+41,j+5,y+53),plum)
        d.ellipse((j-4,y+42,j+4,y+51),shade)
        stroke([(j,y+47),(j+side*3,y+44),(u,v+2)],shade,7)
        # Right hand, mirrored for the other side. The thumb faces inward.
        palm=[
            '.......hh....',
            '...hh..ff....',
            '...ff..ff..hh',
            '...ff..ff..ff',
            '...ff..ff..ff',
            '...ffffffffff',
            'hh.fffffffffs',
            'ffhfffffffffs',
            '.ffffffffffss',
            '..ffffffffss.',
            '...sfffssss..',
            '....sssss....']
        if m in ('Thinking','Explaining'):
            palm=[
                '....hh.....',
                '....ff.....',
                '....ff.....',
                '....ff.....',
                '....ff.....',
                '....ff.hh..',
                '....ff.ff.hh',
                '.hh.fffffffs',
                '.ffffffffffs',
                '..fffsfsfss.',
                '...sffffffs.',
                '....ssssss..']
        elif m=='Pointing':
            palm=['....hhhh..','..hfffffs.','.ff.sssss.',
                  '.ff.ffffff','.fh.ssssss','..fffffffs',
                  '..f.sssss.','...fffffs.','....ssss..']
        elif m=='Encouraging':
            palm=['....hh.....','....ff.....','....ff.....',
                  '....ff.....','...fffhhhhh','..ffffffffs',
                  '.fffffssss.','.fffffffffs','.fffffssss.',
                  '..fffffffs.','...ssssss..']
        colors={'h':'#d8acff','f':fur,'s':shade}
        pixels={(u+side*(col-6),v+4-len(palm)+row):colors[c]
                for row,line in enumerate(palm) for col,c in enumerate(line) if c!='.'}
        for px,py in pixels:
            d.rectangle((px-1,py-1,px+1,py+1),ink)
        for point,color in pixels.items(): d.point(point,color)
    if m=='Welcome':
        u=70+round(3*math.sin(3*a))
        arm(1,u,40+round(2*s))
        for k in range(2): d.line((u-3+k*5,30,u-5+k*8,26-round(s)),plum,2)
    elif m=='Pointing':
        t=round(2*s)
        stroke([(19,58),(3,33+t)],glow,2)
        arm(-1,14,50)
        star(4,33+t,3+i%3)
    elif m=='Explaining':
        arm(-1,8,44+round(2*s))
        d.rounded_rectangle((1,7,30,25),4,white,ink,2)
        d.polygon([(8,24),(15,24),(11,30)],ink)
        for k in range(3): d.rectangle((7+7*k,15,9+7*k,17),shade if i//4%4>=k else '#d8c9ef')
    elif m=='Thinking':
        for k in range(3):
            r=2+int((i//5)%3==k)
            u,v=60+k*7,19-k*6
            d.ellipse((u-r,v-r,u+r,v+r),white,plum)
        arm(1,58,46+round(s))
    elif m=='Curious':
        u=64+round(2*s)
        stroke([(u-5,6),(u-2,3),(u+4,3),(u+7,6),(u+7,10),(u,15),(u,18)],mint,3)
        d.rectangle((u-2,21,u+2,25),mint,ink)
    elif m=='Listening':
        arm(-1,10,38+round(s))
        for k in range(1+i//4%3):
            u=13-5*k
            d.line([(u,19-k*2),(u-3,24),(u,29+k*2)],'#138779',2)
    elif m=='Surprised':
        t=round(2*s)
        stroke([(10,5+t),(14,17+t)],pink,4)
        d.rectangle((13,21+t,17,25+t),pink,ink)
        for side in (-1,1): arm(side,40+side*33,43-jump)
    elif m=='Idea':
        d.ellipse((56,5,70,19),glow if i%16>2 else white,ink,2)
        d.rectangle((60,18,66,23),ink)
        d.line((61,20,65,20),white)
        d.line((60,11,62,9),white,2)
        if i%16>2:
            for u,v in [(0,-1),(1,-1),(-1,-1),(1,0),(-1,0)]:
                d.line((63+9*u,12+9*v,63+12*u,12+12*v),'#ee9225',2)
    elif m=='Encouraging':
        r=1+int(i%16 in (2,3,5,6))
        for j,row in enumerate(['0110110','1111111','1111111','0111110','0011100','0001000']):
            for k,c in enumerate(row):
                if c=='1': d.rectangle((65+(k-3)*r,9+j*r,65+(k-2)*r-1,9+(j+1)*r-1),pink)
        arm(1,68,42+round(2*s))
    elif m=='Celebrating':
        for side in (-1,1): arm(side,40+side*33,38-jump)
        for k in range(14):
            u=(k*23+round(2*s))%77
            v=(i*2+k*17)%64
            if v<13 or u<10 or u>68: d.rectangle((u,v,u+2,v+3),[mint,glow,pink,shade][k%4])
    elif m=='Proud':
        for k in range(3): star([10,65,73][k],[22,10,26][k],3+round(2*math.sin(a+k*2)))
        d.polygon([(26,5),(33,10),(40,2),(47,10),(54,5),(50,16),(30,16)],glow,ink)
        d.rectangle((39,10,41,13),pink)
    return im

def uri(im):
    f=io.BytesIO()
    palette=list(dict.fromkeys(im.getdata()))
    indices={c:i for i,c in enumerate(palette)}
    indexed=Image.new('P',im.size)
    indexed.putdata([indices[c] for c in im.getdata()])
    indexed.putpalette(bytes(v for color in palette for v in color[:3]))
    indexed.save(f,'PNG',optimize=True,transparency=bytes(c[3] for c in palette))
    return 'data:image/png;base64,'+base64.b64encode(f.getvalue()).decode()
frames={}
tiles=[]
lookup={}
charts=[Image.new('RGB',(800,684),'#f6f2ff') for _ in range(N)]
font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',17)
for j,m in enumerate(moods):
    frames[m]=[]
    strip=Image.new('RGBA',(80*N,80))
    for i in range(N):
        im=draw(m,i)
        raw=im.tobytes()
        if raw not in lookup:
            lookup[raw]=len(tiles)
            tiles.append(uri(im))
        frames[m].append(lookup[raw])
        strip.paste(im,(80*i,0))
        cx,cy=j%4*200,j//4*228
        page=charts[i]
        d=ImageDraw.Draw(page)
        d.rounded_rectangle((cx+6,cy+6,cx+193,cy+221),18,'white','#e4d9f9')
        sprite=im.resize((160,160),Image.Resampling.NEAREST)
        page.paste(sprite,(cx+20,cy+14),sprite)
        d.text((cx+100,cy+192),m,font=font,anchor='mm',fill=ink)
    strip.save(pack/(m+'.png'),optimize=True)
    values=';'.join(str(-80*i) for i in range(N))
    (pack/(m+'.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 80 80" overflow="hidden"><title>Korah {m}</title><image width="2560" height="80" style="image-rendering:pixelated" href="{uri(strip)}"><animate attributeName="x" values="{values}" calcMode="discrete" dur="3.2s" repeatCount="indefinite"/></image></svg>')
js="""// Generated by scripts/ap-lesson-build/pixel-korah.py from korah_idle_sheet_v2.png.
const tiles = """+json.dumps(tiles)+""";
const frames = """+json.dumps(frames)+""";
export const moods = Object.keys(frames);
export function korahFrame(mood, phase) {
  const row = frames[mood] || frames.Welcome;
  const href = tiles[row[Math.floor(phase * row.length) % row.length]];
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><image width="80" height="80" style="image-rendering:pixelated" href="'+href+'"/></svg>';
}
"""
(root/'korah-bot/ap/js/korah-motion.js').write_text(js)
(pack/'korah-motion.js').write_text(js)
gallery=pack/'Korah.html'
html=gallery.read_text(encoding='utf8')
html=html.split('<script>')[0]+'<script>'+js.replace('export ','')+'const capture='+html.split('const capture=')[-1]
gallery.write_text(html.replace('12 animated expressions','12 pixel animations').replace('phase+.015625','phase+.03125').replace(')},50);',')},100);'),encoding='utf8')
charts[0].save(preview/'Korah-Emotions.gif',save_all=True,append_images=charts[1:],duration=100,loop=0,optimize=True)
with zipfile.ZipFile(preview/'Korah-Emotions.zip','w',zipfile.ZIP_DEFLATED) as z:
    for file in sorted(pack.iterdir()): z.write(file,file.name)
    z.write(src,src.name)
    z.writestr('README.txt','Open Korah.html to preview. Each PNG strip has 32 transparent 80 x 80 frames, left to right, 100 ms per frame. Use nearest-neighbor scaling. SVGs loop automatically. The original idle sheet is included separately.')
print(len(tiles),'unique frames')
