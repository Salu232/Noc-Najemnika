# rysunek sideł: żelazne szczęki z łańcuchem, widok gry (z góry pod kątem). otwarte / zamkniete / ikona
import math
def zab(x,y,dx,dy,w=5.2):
    n=(-dy,dx); L=math.hypot(*n); n=(n[0]/L*w,n[1]/L*w)
    return f'<path d="M{x-n[0]:.1f} {y-n[1]:.1f} L{x+dx:.1f} {y+dy:.1f} L{x+n[0]:.1f} {y+n[1]:.1f} Z" fill="url(#z)" stroke="#0e0b09" stroke-width="2.2" stroke-linejoin="round"/>'
D='''<defs><linearGradient id="z" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#d9d6cc"/><stop offset=".5" stop-color="#8b867c"/><stop offset="1" stop-color="#4a443d"/></linearGradient>
<linearGradient id="s" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#a7a298"/><stop offset=".35" stop-color="#6d675e"/><stop offset=".7" stop-color="#443d36"/><stop offset="1" stop-color="#2a241f"/></linearGradient>
<radialGradient id="t"><stop offset="0" stop-color="#8d8578"/><stop offset="1" stop-color="#3f3831"/></radialGradient>
<filter id="r" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="3" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 .34  0 0 0 0 .17  0 0 0 0 .08  0 0 0 1.7 -.86" result="m"/><feComposite in="m" in2="SourceGraphic" operator="in" result="p"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="p"/></feMerge></filter></defs>'''
def lancuch(x,y,n,k0=0.25):
    o=''; 
    for i in range(n):
        o+=f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="7" ry="4.2" transform="rotate({18 if i%2 else -14} {x:.1f} {y:.1f})" fill="none" stroke="#0e0b09" stroke-width="6"/><ellipse cx="{x:.1f}" cy="{y:.1f}" rx="7" ry="4.2" transform="rotate({18 if i%2 else -14} {x:.1f} {y:.1f})" fill="none" stroke="#7b746a" stroke-width="2.8"/>'
        x+=11; y+=2.5*math.sin(i*1.1+k0)+1.2
    return o
def otwarte(sk=0.5, w=240,h=150,cx=104,cy=78,R=80):
    ry=R*sk; o=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w*3}" height="{h*3}">{D}<ellipse cx="{cx+4}" cy="{cy+8}" rx="{R+8}" ry="{ry+7}" fill="#000" opacity=".34"/><g filter="url(#r)">'
    o+=lancuch(cx+R+8,cy+4,4)
    # sprężyny po bokach
    for s in (-1,1): o+=f'<path d="M{cx+s*R*0.5:.1f} {cy-7} Q{cx+s*(R+13):.1f} {cy} {cx+s*R*0.5:.1f} {cy+9} Z" fill="url(#s)" stroke="#0e0b09" stroke-width="3.4"/>'
    o+=f'<path d="M{cx-R*0.62:.1f} {cy} L{cx+R*0.62:.1f} {cy}" stroke="#0e0b09" stroke-width="13"/><path d="M{cx-R*0.62:.1f} {cy} L{cx+R*0.62:.1f} {cy}" stroke="#5b544b" stroke-width="7.5"/>'
    # tylna szczęka
    for g,k0,k1 in ((-1,math.pi,2*math.pi),(1,0,math.pi)):
        if g==1: o+=f'<ellipse cx="{cx}" cy="{cy}" rx="21" ry="{21*sk*1.05:.1f}" fill="url(#t)" stroke="#0e0b09" stroke-width="3.4"/><ellipse cx="{cx-3}" cy="{cy-2}" rx="10" ry="4" fill="#b5ad9f" opacity=".5"/>'
        a=(cx-R*0.9, cx+R*0.9) if g==-1 else (cx+R*0.9, cx-R*0.9)
        d=f'M{a[0]:.1f} {cy} A{R*0.9:.1f} {ry*0.95:.1f} 0 0 1 {a[1]:.1f} {cy}'
        ile=9; zs=''
        for i in range(ile):
            k=k0+(k1-k0)*(i+0.75)/(ile+0.5); x=cx+R*0.9*math.cos(k); y=cy+ry*0.95*math.sin(k)
            zs+=zab(x,y,-math.cos(k)*4,-15-(-math.sin(k)*2 if g==-1 else 0))
        ob=f'<path d="{d}" fill="none" stroke="#0e0b09" stroke-width="12.5" stroke-linecap="round"/><path d="{d}" fill="none" stroke="url(#s)" stroke-width="7.4" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#cfc9bb" stroke-width="1.6" stroke-linecap="round" opacity=".55" transform="translate(-1 -2.2)"/>'
        o+= zs+ob if g==1 else ob+zs
    for s in (-1,1): o+=f'<circle cx="{cx+s*R*0.9:.1f}" cy="{cy}" r="7.4" fill="url(#s)" stroke="#0e0b09" stroke-width="3"/>'
    return o+'</g></svg>'
def zamkniete(w=240,h=150,cx=104,cy=112,R=72):
    H=62; o=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w*3}" height="{h*3}">{D}<ellipse cx="{cx+4}" cy="{cy+8}" rx="{R+10}" ry="17" fill="#000" opacity=".36"/><g filter="url(#r)">'
    o+=lancuch(cx+R+6,cy+4,4)
    for s in (-1,1): o+=f'<path d="M{cx+s*R*0.4:.1f} {cy-6} Q{cx+s*(R+22):.1f} {cy-4} {cx+s*R*0.4:.1f} {cy+10} Z" fill="url(#s)" stroke="#0e0b09" stroke-width="3.4"/>'
    o+=f'<path d="M{cx-R*0.8:.1f} {cy+1} L{cx+R*0.8:.1f} {cy+1}" stroke="#0e0b09" stroke-width="14"/><path d="M{cx-R*0.8:.1f} {cy+1} L{cx+R*0.8:.1f} {cy+1}" stroke="#5b544b" stroke-width="8"/>'
    for g in (-1,1):
        dy=-5 if g==-1 else 5
        d=f'M{cx-R*0.86:.1f} {cy+dy} C{cx-R*0.8:.1f} {cy-H+dy} {cx+R*0.8:.1f} {cy-H+dy} {cx+R*0.86:.1f} {cy+dy}'
        zs=''
        for i in range(8):
            t=(i+0.9)/8.8; u=1-t; P=[(cx-R*0.86,cy+dy),(cx-R*0.8,cy-H+dy),(cx+R*0.8,cy-H+dy),(cx+R*0.86,cy+dy)]
            x=sum(c*p[0] for c,p in zip((u**3,3*u*u*t,3*u*t*t,t**3),P)); y=sum(c*p[1] for c,p in zip((u**3,3*u*u*t,3*u*t*t,t**3),P))
            zs+=zab(x+(5 if g==1 else -3),y,0,-13*1 if g==-1 else 14,4.6)
        o+=f'{zs if g==-1 else ""}<path d="{d}" fill="none" stroke="#0e0b09" stroke-width="12.5" stroke-linecap="round"/><path d="{d}" fill="none" stroke="url(#s)" stroke-width="7.4" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#cfc9bb" stroke-width="1.6" opacity=".55" transform="translate(-1 -2.2)"/>{zs if g==1 else ""}'
    for s in (-1,1): o+=f'<circle cx="{cx+s*R*0.86:.1f}" cy="{cy}" r="8" fill="url(#s)" stroke="#0e0b09" stroke-width="3"/>'
    return o+'</g></svg>'
R='/home/user/noc/narzedzia/ikony/'
open(R+'sidla-otwarte.svg','w').write(otwarte()); open(R+'sidla-zamkniete.svg','w').write(zamkniete()); open(R+'sidla.svg','w').write(otwarte(0.66,240,200,104,108,86))
