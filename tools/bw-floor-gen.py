"""흑백 방 기본 그림(room2/bg.jpg)의 널빤지 바닥을 화면 아래로 고르게 이어 까는 그림 두 장을 만들어요(2026-12-19 지희: "무늬만 고르게").
   floor-tile.jpg: 널빤지 네 줄(둘째 줄~맨 아래 줄)을 줄 가운데에서 잘라, 위아래가 딱 이어지게 편 띠(되풀이해도 줄이 안 끊겨요).
   floor-seam.png: 그림 맨 아래 반쪽 줄을 덮는 띠(맨 아래 줄 바로 밑부터). 이 위로 같은 무늬가 이어져요.
   repo 맨 위에서: python3 tools/bw-floor-gen.py  (결과는 room2/ 에)"""
from PIL import Image
import numpy as np
from scipy.ndimage import median_filter,gaussian_filter1d,binary_dilation
SRC='room2/bg.jpg'
im=Image.open(SRC).convert('RGB');A=np.array(im).astype(float);g=A.mean(2);H,W=g.shape
def line(yc):
    c=np.full(W,np.nan);b=np.full(W,np.nan)
    for x in range(W):
        col=g[yc-14:yc+15,x];d=np.where(col<128)[0]
        if len(d)==0 or d[-1]-d[0]>8:continue
        c[x]=yc-14+(d[0]+d[-1])/2;b[x]=yc-14+d[-1]
    bad=binary_dilation(np.isnan(c),iterations=6);idx=np.arange(W)
    out=[]
    for v in (c,b):
        v=v.copy();v[bad]=np.interp(idx[bad],idx[~bad],v[~bad]);out.append(gaussian_filter1d(median_filter(v,15,mode='nearest'),6,mode='nearest'))
    return out
cA,_=line(1490);cB,bB=line(1731)
P=int(round((cB-cA).mean()))
def samp(yy,x):
    y0=np.clip(np.floor(yy).astype(int),0,H-2);f=(yy-y0)[:,None];return A[y0,x]*(1-f)+A[y0+1,x]*f
tile=np.zeros((P,W,3))
for x in range(W):tile[:,x]=samp(cA[x]+np.arange(P)*(cB[x]-cA[x])/P,x)
cm=cB.mean();ph=H-cm
ext=np.zeros((P,W,3))
for y in range(P):
    ty=(y+ph)%P;y0=int(np.floor(ty));f=ty-y0;ext[y]=tile[y0%P]*(1-f)+tile[(y0+1)%P]*f
Image.fromarray(ext.clip(0,255).astype('uint8')).save('room2/floor-tile.jpg',quality=92)
Yt=int(np.floor(bB.min()))+1;B=H-Yt;seam=np.zeros((B,W,4))
for x in range(W):
    for i in range(B):
        Y=Yt+i
        if Y<=bB[x]+2:continue
        u=(Y-Yt)/max(1,B-1);ty=Y-(cB[x]*(1-u)+cm*u)
        if ty<5:px=np.array([254,254,254.])
        else:
            y0=int(np.floor(ty));f=ty-y0;px=tile[y0%P,x]*(1-f)+tile[(y0+1)%P,x]*f
        seam[i,x,:3]=px;seam[i,x,3]=255
Image.fromarray(seam.clip(0,255).astype('uint8'),'RGBA').save('room2/floor-seam.png',optimize=True)
print('P',P,'B',B,'Yt',Yt,'ar',B/W)
