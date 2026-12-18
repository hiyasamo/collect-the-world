# 단발이 스티커 그리는 스크립트 (2026-12-18). python3 tools/danbal-stickers-gen.py → out/*.svg, 그다음 rsvg-convert -w 300 으로 PNG.
# head()/bust()/body()로 단발이·남친을 그려요. 새 스티커는 S['danbal-이름']=(너비,높이,svg) 로 더해요.
import math,os
K='#2f2f2f'; SK='#fde8d6'; HR='#6a493a'; BH='#3d3532'; BL='#f4a9b0'; SW=3
st=f'stroke="{K}" stroke-width="{SW}" stroke-linecap="round" stroke-linejoin="round"'
def head(cx,cy,r,face='dot',boy=False,hair=None):
    hair=hair or (BH if boy else HR); o=''
    if not boy: # bob: back hair
        o+=f'<path d="M{cx-1.17*r},{cy+0.62*r} L{cx-1.17*r},{cy-0.12*r} A{1.17*r},{1.17*r} 0 0 1 {cx+1.17*r},{cy-0.12*r} L{cx+1.17*r},{cy+0.62*r} L{cx+0.86*r},{cy+0.62*r} L{cx+0.86*r},{cy-0.2*r} L{cx-0.86*r},{cy-0.2*r} L{cx-0.86*r},{cy+0.62*r} Z" fill="{hair}" {st}/>'
    else:
        o+=f'<path d="M{cx-1.06*r},{cy-0.02*r} A{1.06*r},{1.1*r} 0 0 1 {cx+1.06*r},{cy-0.02*r} Z" fill="{hair}" {st}/>'
    o+=f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{SK}" {st}/>'
    x=0.93*r; y=cy-0.36*r
    if not boy: o+=f'<path d="M{cx-x},{y} A{r},{r} 0 0 1 {cx+x},{y} Q{cx},{cy-0.72*r} {cx-x},{y} Z" fill="{hair}" {st}/>'
    else: o+=f'<path d="M{cx-x},{y} A{r},{r} 0 0 1 {cx+x},{y} L{cx+0.45*r},{cy-0.5*r} L{cx+0.1*r},{cy-0.34*r} L{cx-0.3*r},{cy-0.52*r} Z" fill="{hair}" {st}/>'
    ex=0.4*r; ey=cy+0.08*r
    if face=='dot':
        for s in(-1,1): o+=f'<circle cx="{cx+s*ex}" cy="{ey}" r="{0.075*r}" fill="{K}"/>'
        o+=f'<path d="M{cx-0.13*r},{cy+0.38*r} Q{cx},{cy+0.5*r} {cx+0.13*r},{cy+0.38*r}" fill="none" {st}/>'
    elif face=='smile':
        for s in(-1,1): o+=f'<path d="M{cx+s*ex-0.14*r},{ey+0.05*r} Q{cx+s*ex},{ey-0.14*r} {cx+s*ex+0.14*r},{ey+0.05*r}" fill="none" {st}/>'
        o+=f'<path d="M{cx-0.13*r},{cy+0.38*r} Q{cx},{cy+0.52*r} {cx+0.13*r},{cy+0.38*r}" fill="none" {st}/>'
    elif face=='happy':
        for s in(-1,1): o+=f'<path d="M{cx+s*ex-0.14*r},{ey+0.05*r} Q{cx+s*ex},{ey-0.14*r} {cx+s*ex+0.14*r},{ey+0.05*r}" fill="none" {st}/>'
        o+=f'<path d="M{cx-0.15*r},{cy+0.36*r} Q{cx},{cy+0.66*r} {cx+0.15*r},{cy+0.36*r} Z" fill="#e2525c" {st}/>'
    elif face=='sick':
        for s in(-1,1): o+=f'<path d="M{cx+s*ex-0.13*r},{ey-0.04*r} L{cx+s*ex+0.13*r},{ey+0.04*r}" fill="none" {st}/>' if s<0 else f'<path d="M{cx+s*ex-0.13*r},{ey+0.04*r} L{cx+s*ex+0.13*r},{ey-0.04*r}" fill="none" {st}/>'
    elif face=='effort':
        for s in(-1,1): o+=f'<path d="M{cx+s*ex-s*0.14*r},{ey-0.07*r} L{cx+s*ex+s*0.1*r},{ey+0.02*r} L{cx+s*ex-s*0.14*r},{ey+0.1*r}" fill="none" {st}/>'
        o+=f'<path d="M{cx-0.14*r},{cy+0.44*r} Q{cx},{cy+0.34*r} {cx+0.14*r},{cy+0.44*r}" fill="none" {st}/>'
    for s in(-1,1): o+=f'<ellipse cx="{cx+s*0.62*r}" cy="{cy+0.32*r}" rx="{0.17*r}" ry="{0.1*r}" fill="{BL}"/>'
    return o
def mask(cx,cy,r):
    return f'<path d="M{cx-0.62*r},{cy+0.2*r} Q{cx},{cy+0.08*r} {cx+0.62*r},{cy+0.2*r} L{cx+0.5*r},{cy+0.72*r} Q{cx},{cy+0.95*r} {cx-0.5*r},{cy+0.72*r} Z" fill="#fff" {st}/><path d="M{cx-0.62*r},{cy+0.26*r} L{cx-0.95*r},{cy+0.1*r} M{cx+0.62*r},{cy+0.26*r} L{cx+0.95*r},{cy+0.1*r}" fill="none" {st}/>'
def bust(cx,base,w,h,col): return f'<path d="M{cx-w},{base} A{w},{h} 0 0 1 {cx+w},{base} Z" fill="{col}" {st}/>'
def body(cx,top,w,h,col,legs=60,shoe='#e06666',spread=11,ground=None):
    o=''; y=top+h
    for s in(-1,1): o+=f'<path d="M{cx+s*spread},{y} L{cx+s*(spread+1)},{y+legs}" fill="none" {st}/><rect x="{cx+s*(spread+1)-(11 if s<0 else 1)}" y="{y+legs-3}" width="12" height="6" rx="3" fill="{shoe}"/>'
    o+=f'<path d="M{cx-w},{y} L{cx-w+3},{top+w*0.9} Q{cx-w+4},{top} {cx},{top} Q{cx+w-4},{top} {cx+w-3},{top+w*0.9} L{cx+w},{y} Z" fill="{col}" {st}/>'
    return o
def hand(x,y,r=6): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{SK}" {st}/>'
def line(x1,y1,x2,y2,**k): return f'<path d="M{x1},{y1} L{x2},{y2}" fill="none" {st}/>'
def heart(x,y,s,col='#f27a8a'): return f'<path transform="translate({x},{y}) scale({s})" d="M0,6 C-12,-4 -7,-14 0,-7 C7,-14 12,-4 0,6 Z" fill="{col}" {st}/>'
def ground(x1,x2,y): return line(x1,y,x2,y)
def cup(x,y,w=26,h=34,sleeve='#a86b4a'):
    return f'<path d="M{x-w/2},{y} L{x+w/2},{y} L{x+w/2-4},{y+h} L{x-w/2+4},{y+h} Z" fill="#fff" {st}/><rect x="{x-w/2+1}" y="{y+h*0.36}" width="{w-2}" height="{h*0.28}" fill="{sleeve}" stroke="{K}" stroke-width="2"/>'
def steam(x,y): return f'<path d="M{x},{y} q5,-7 0,-14 M{x+9},{y-2} q5,-7 0,-14" fill="none" {st}/>'
S={}
# 1. 병원 가는 날
o=ground(8,292,262)
o+=f'<rect x="168" y="92" width="112" height="170" rx="6" fill="#fff" {st}/><rect x="168" y="92" width="112" height="34" rx="6" fill="#bfe3d0" {st}/>'
o+=f'<circle cx="224" cy="92" r="24" fill="#fff" {st}/><path d="M224,78 v28 M210,92 h28" stroke="#4caf7a" stroke-width="9" stroke-linecap="round"/>'
for i in range(2):
    for j in range(2): o+=f'<rect x="{184+j*48}" y="{140+i*38}" width="28" height="24" rx="3" fill="#cfe8f7" {st}/>'
o+=f'<rect x="210" y="222" width="28" height="40" rx="3" fill="#e9d9c4" {st}/>'
o+=body(84,128,26,74,'#c9d9ee',legs=58)
o+=head(84,84,44,'sick')+mask(84,84,44)
o+=hand(112,170)+f'<rect x="113" y="170" width="24" height="26" rx="4" fill="#fff" {st}/><path d="M125,176 v12 M119,182 h12" stroke="#e2525c" stroke-width="4" stroke-linecap="round"/>'
S['danbal-hospital']=(300,272,o)
# 2. 강아지 미용 가는 날
o=ground(8,292,236)
o+=bust(104,236,50,84,'#f6d5df')+head(104,104,50,'smile')
def dog(x,y,s=1):
    d=f'<g transform="translate({x},{y}) scale({s})">'
    d+=f'<path d="M-34,40 Q-48,8 -30,-6 Q-40,-34 -12,-34 Q0,-50 14,-34 Q42,-34 32,-6 Q50,8 36,40 Z" fill="#fff" {st}/>'
    d+=f'<circle cx="-36" cy="-12" r="13" fill="#fff" {st}/><circle cx="38" cy="-12" r="13" fill="#fff" {st}/><circle cx="1" cy="-34" r="15" fill="#fff" {st}/>'
    d+=f'<circle cx="-11" cy="-4" r="3.6" fill="{K}"/><circle cx="13" cy="-4" r="3.6" fill="{K}"/><ellipse cx="1" cy="7" rx="5" ry="4" fill="{K}"/><path d="M1,11 q-5,7 -10,2 M1,11 q5,7 10,2" fill="none" {st}/>'
    d+=f'<ellipse cx="-20" cy="8" rx="6" ry="4" fill="{BL}"/><ellipse cx="22" cy="8" rx="6" ry="4" fill="{BL}"/>'
    d+=f'<path d="M-6,-44 l-12,-8 v16 Z M-6,-44 l12,-8 v16 Z" transform="translate(7,2)" fill="#f27a8a" {st}/><circle cx="1" cy="-42" r="4" fill="#f27a8a" {st}/></g>'
    return d
o+=dog(190,180,1.0)+hand(148,208,7)+hand(232,210,7)
# scissors + sparkle
o+=f'<g transform="translate(246,58) rotate(20)"><path d="M-3,-26 L6,14 M3,-26 L-6,14" fill="none" {st}/><circle cx="-9" cy="22" r="8" fill="#fff" {st}/><circle cx="9" cy="22" r="8" fill="#fff" {st}/></g>'
o+=f'<path d="M206,40 l3,8 8,3 -8,3 -3,8 -3,-8 -8,-3 8,-3 Z" fill="#ffd95a" {st}/>'
S['danbal-doggroom']=(300,246,o)
# 3. 이사하는 날
o=ground(8,292,262)
o+=f'<rect x="170" y="150" width="84" height="76" rx="5" fill="#8fb8e8" {st}/><path d="M254,172 h26 l12,24 v30 h-38 Z" fill="#f4f1ea" {st}/><rect x="262" y="180" width="18" height="16" rx="2" fill="#cfe8f7" {st}/>'
o+=f'<circle cx="196" cy="234" r="14" fill="#444" {st}/><circle cx="196" cy="234" r="5" fill="#fff"/><circle cx="268" cy="234" r="14" fill="#444" {st}/><circle cx="268" cy="234" r="5" fill="#fff"/>'
o+=f'<rect x="184" y="118" width="46" height="34" rx="3" fill="#d9a86c" {st}/><path d="M207,118 v34" {st} fill="none"/><rect x="196" y="88" width="36" height="30" rx="3" fill="#e3b77e" {st}/>'
o+=body(78,128,26,74,'#f6c66a',legs=58)+head(78,84,44,'smile')
o+=f'<rect x="88" y="142" width="62" height="50" rx="4" fill="#d9a86c" {st}/><path d="M88,158 h62 M119,142 v16" fill="none" {st}/>'+hand(90,172)+hand(148,172)
S['danbal-moving']=(300,272,o)
# 4. 다이어트
o=ground(8,292,262)
o+=f'<rect x="92" y="246" width="96" height="16" rx="6" fill="#bfe3d0" {st}/><rect x="124" y="240" width="32" height="12" rx="4" fill="#fff" {st}/>'
o+=body(140,112,25,72,'#f7b6c8',legs=56,shoe='#e06666')+head(140,70,44,'effort')
# dumbbells up
for s in(-1,1):
    x=140+s*56; o+=line(140+s*24,140,x,112)+hand(x,110)
    o+=f'<g transform="translate({x},{98})"><path d="M-20,0 h40" stroke="{K}" stroke-width="5" stroke-linecap="round"/><rect x="-28" y="-11" width="11" height="22" rx="3" fill="#7da7d9" {st}/><rect x="17" y="-11" width="11" height="22" rx="3" fill="#7da7d9" {st}/></g>'
o+=f'<path d="M236,196 q-22,-6 -22,18 q0,24 22,26 q22,-2 22,-26 q0,-24 -22,-18 Z" fill="#ee6a6a" {st}/><path d="M236,196 q2,-12 10,-14" fill="none" {st}/><path d="M240,186 q12,-10 20,-2 q-10,8 -20,2 Z" fill="#8fce8a" {st}/>'
o+=f'<path d="M40,86 l4,10 M52,80 l0,11 M64,86 l-4,10" fill="none" {st}/>'
S['danbal-diet']=(300,272,o)
# 5. 남친이랑 손잡고
o=ground(8,292,262)
o+=body(90,134,25,72,'#f7b6c8',legs=54)+body(212,126,28,80,'#9cc3ea',legs=54,shoe='#5b6b82')
o+=line(114,170,151,184)+line(186,170,151,184)+hand(151,185,8)
o+=head(90,92,42,'smile')+head(212,82,44,'smile',boy=True)
o+=heart(151,36,1.4)+heart(172,14,0.7,'#f9b3bf')
S['danbal-holdhands']=(300,272,o)
# 6. 데이트
o=ground(8,292,236)
o+=bust(86,236,44,74,'#fbe3a6')+bust(216,236,48,82,'#b9d7c2')
o+=head(86,116,46,'happy')+head(216,108,48,'smile',boy=True)
# bouquet in the middle
o+=f'<path d="M140,236 L152,176 L166,236 Z" fill="#bfe3d0" {st}/><circle cx="142" cy="170" r="12" fill="#f27a8a" {st}/><circle cx="162" cy="168" r="12" fill="#ffd95a" {st}/><circle cx="152" cy="154" r="12" fill="#c9b3ee" {st}/>'+hand(152,212,7)
o+=heart(151,70,1.6)+heart(130,40,0.8,'#f9b3bf')+heart(174,38,0.8,'#f9b3bf')
S['danbal-date']=(300,246,o)
# 7. 남친이랑 커피
o=bust(86,206,44,72,'#e9dcc6')+bust(214,206,48,80,'#c8d6ee')
o+=head(86,92,46,'smile')+head(214,84,48,'smile',boy=True)
o+=f'<rect x="20" y="206" width="260" height="14" rx="6" fill="#c99b6b" {st}/><path d="M150,220 v24 M116,246 h68" fill="none" {st}/>'
o+=cup(128,170)+steam(122,162)+cup(174,170,sleeve='#6f8fb5')+steam(168,162)
o+=hand(112,190,7)+hand(190,190,7)+heart(150,112,1.2)
S['danbal-coffeedate']=(300,256,o)
os.makedirs('out',exist_ok=True)
for n,(w,h,o) in S.items():
    open(f'out/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{o}</svg>')
print(list(S))
