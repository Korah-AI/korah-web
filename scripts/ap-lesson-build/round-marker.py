"""Build Round Marker from the animation drawings. Requires fonttools, brotli, shapely."""
from pathlib import Path
import json,re
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.basePen import BasePen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from shapely.geometry import LineString
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.affinity import scale,translate
ap=Path(__file__).resolve().parents[2]/'korah-bot/ap'
source=(ap/'js/round-marker-glyphs.js').read_text(encoding='utf-8-sig')
letters={c:json.loads(data) for c,data in re.findall(r'^  ([a-zA-Z]): (\[.*\])',source,re.M)}
assert len(letters)==52
symbols={s[0]:s[1:] for s in """0M4 0C0 0 -1 10 4 10C8 10 9 0 4 0
1M1 3L4 0L4 10M1 10L7 10
2M1 2C2 -2 10 0 6 4L1 10L7 10
3M1 1C7 -2 9 4 3 5C9 4 8 12 1 9
4M5 0L1 7L8 7M6 3L6 10
5M7 0L2 0L1 5C9 1 10 13 1 9
6M6 0C0 2 -1 10 4 10C9 10 8 2 2 5
7M1 0L8 0L3 10
8M4 5C-4 0 10 -3 7 3C6 5 0 6 1 9C2 12 13 9 4 5
9M7 4C1 9 -1 0 4 0C9 0 7 6 3 10
.M1 9.6V10
,M2 9L1 11.5
:M1 5V5.3M1 9.7V10
;M2 5V5.3M2 9L1 11.5
?M1 2C2 -1 8 -1 7 3Q7 4 4 6V7M4 9.7V10
!M1 0V7M1 9.7V10
'M1 .2V2.5
’M2 0L1 2.5
"M1 0V2.5M4 0V2.5
·M1 5V5.3
(M4 -1Q-1 5 4 12
)M1 -1Q6 5 1 12
[M4 -1H1V12H4
]M1 -1H4V12H1
{M5 -1C0 -1 5 5 1 5Q3 5 3 9Q3 12 5 12
}M1 -1C6 -1 1 5 5 5Q3 5 3 9Q3 12 1 12
/M1 11L7 0
\\M1 0L7 11
|M1 -1V12
-M1 6H5
–M1 6H8
—M1 6H12
+M1 5H8M4.5 1.5V8.5
=M1 4H8M1 7H8
≠M1 4H8M1 7H8M7 1L2 10
<M7 2L1 5L7 9
>M1 2L7 5L1 9
×M1 2L7 8M7 2L1 8
÷M1 5H8M4 2V2.2M4 8V8.2
*M1 2L6 5M1 5L6 2M3.5 1V6
%M1 10L9 0M2 1C0 1 0 4 2 4C4 4 4 1 2 1M8 6C6 6 6 9 8 9C10 9 10 6 8 6
#M4 0L2 10M8 0L6 10M1 4H10M0 7H9
_M0 11H8
^M1 4L4 0L7 4
~M1 6C3 1 6 10 9 5
&M9 10C6 7 -1 2 4 0C10 1 -1 6 2 9C4 12 8 8 9 5
$M7 2C2 -2 -2 4 4 5C11 6 7 12 1 9M4 -1V12
@M7 4C3 1 2 10 6 7L7 4Q6 10 10 7C14 -3 0 -2 1 6Q1 12 9 10
°M2 0C0 0 0 3 2 3C4 3 4 0 2 0
…M1 10V9.8M4 10V9.8M7 10V9.8
✓M1 6L4 9L10 1
→M1 5H12M8 1L12 5L8 9
←M12 5H1M5 1L1 5L5 9
⇔M3 4H10M3 6H10M5 1L1 5L5 9M8 1L12 5L8 9
ΔM0 10L4 0L8 10Z
δM6 1Q0 -1 5 4C11 11 0 13 1 7Q2 4 5 4
⁺M1 2H5M3 0V4
⁻M1 2H5
ᵢM1 9V12M1 7V7.2
•M1 5L2 5L2 6H1Z""".splitlines()}
for c,base in zip('′‘“”−'+chr(96),'’\'""–’'):symbols[c]=symbols[base]
for chars,y in [('₀₁₂₃₄₅₆₇₈₉',7),('⁰¹²³⁴⁵⁶⁷⁸⁹',0)]:
 for i,c in enumerate(chars):
  axis=iter([0,y]*50)
  symbols[c]=re.sub(r'-?\d+(?:\.\d+)?',lambda m:str(float(m[0])*.52+next(axis)),symbols[str(i)])

class Trace(BasePen):
 def __init__(self):
  super().__init__(None)
  self.lines=[]
 def _moveTo(self,p):self.lines.append([p])
 def _lineTo(self,p):self.lines[-1].append(p)
 def _closePath(self):self._lineTo(self.lines[-1][0])
 def _curveToOne(self,p,q,r):
  a=self.lines[-1][-1]
  for i in range(1,17):
   t=i/16
   self._lineTo(tuple((1-t)**3*w+3*(1-t)**2*t*x+3*(1-t)*t*t*y+t**3*z for w,x,y,z in zip(a,p,q,r)))
glyphs={}; metrics={}; cmap={}; marks={}
def add(name,d,weight=1,advance=None):
 pen=TTGlyphPen(None)
 if d:
  trace=Trace()
  parse_path(d,trace)
  geo=unary_union([LineString(line).buffer(weight/2,quad_segs=5) for line in trace.lines if len(line)>1]).simplify(.027)
  x,_,right,_=geo.bounds
  adv=advance or max(3.9,right-x+1.7)
  width=round(adv*58)
  sx=min(58,(width-50)/(right-x))
  geo=translate(scale(geo,sx,-65,origin=(0,0)),(width-(right-x)*sx)/2-x*sx,650)
  for poly in getattr(geo,'geoms',[geo]):
   poly=orient(poly,sign=-1)
   for ring in [poly.exterior,*poly.interiors]:
    pts=list(ring.coords)
    pen.moveTo(pts[0])
    for pt in pts[1:-1]:pen.lineTo(pt)
    pen.closePath()
  lsb=round(geo.bounds[0])
 else:width,lsb=320,0
 glyphs[name]=pen.glyph()
 metrics[name]=(width,lsb)
 return width
add('.notdef','M1 0H7V10H1Z')
add('space',None)
cmap[32]=cmap[160]='space'
for c,variants in letters.items():
 cmap[ord(c)]=c
 for i,g in enumerate(variants):add(c+('.v'+str(i) if i else ''),g['d'],g['weight'],g['advance'])
for c,d in symbols.items():
 name='uni%04X'%ord(c)
 cmap[ord(c)]=name
 w=.78 if c.isdigit() and not c.isascii() or c in '⁺⁻°' else 1
 width=add(name,d,w,8.65 if c.isdigit() and c.isascii() else None)
 marks[c]=[{'d':d,'weight':w,'advance':round(width/58,2)}]
fb=FontBuilder(1000,isTTF=True)
fb.setupGlyphOrder(list(glyphs))
fb.setupCharacterMap(cmap)
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(metrics)
fb.setupHorizontalHeader(ascent=900,descent=-300)
fb.setupNameTable({'familyName':'Round Marker','styleName':'Regular','psName':'KorahRoundMarker-Regular','fullName':'Round Marker Regular'})
fb.setupOS2(sTypoAscender=900,sTypoDescender=-300,usWinAscent=925,usWinDescent=340)
fb.setupPost()
fea=''.join('@v%d = [%s];'%(i,' '.join(c+('.v'+str(i) if i else '') for c in letters)) for i in range(5))
fea+=' feature calt {'+''.join("sub @v%d @v0' by @v%d;"%(i,i+1) for i in range(4))+'} calt;'
addOpenTypeFeaturesFromString(fb.font,fea)
fb.font.flavor='woff2'
fb.save(ap/'sketch/round-marker.woff2')
(ap/'js/round-marker-symbols.js').write_text('// Generated by round-marker.py\nexport const markerSymbols = '+json.dumps(marks,ensure_ascii=False)+';\n',encoding='utf8')
print(len(glyphs),'glyphs')
