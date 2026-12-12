import math
INK='#0D1224'; PAPER='#E7EBF3'; BLUE='#2336D4'; RED='#B3261E'; GREEN='#0E6B3C'
# themes: bg, fg (main), accent (stamp red), soft
TH={'dark':dict(bg=INK,fg=PAPER,red='#E2483D',blue='#AFC0FF'),
    'light':dict(bg=PAPER,fg=INK,red=RED,blue=BLUE)}
def wrap(body,t):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="1024" height="1024"><rect width="256" height="256" fill="{t["bg"]}"/>{body}</svg>'

def a_core(t, bg=True, ring=14, n=5, h=17, gap=13, scallop=True):
    import math
    cx=cy=128; R=106
    if scallop:
        N=36; ro=R+2; ri=R-ring-2; rc=5.0
        d_=2*math.asin(rc/(2*ro)); P=lambda r,a:(cx+r*math.cos(a),cy+r*math.sin(a))
        th=lambda k:2*math.pi*k/N
        p0=P(ro,th(0)+d_); d=f'M{p0[0]:.2f} {p0[1]:.2f}'
        for k in range(N):
            e=P(ro,th(k+1)-d_); d+=f'A{ro} {ro} 0 0 1 {e[0]:.2f} {e[1]:.2f}'
            n_=P(ro,th(k+1)+d_); d+=f'A{rc} {rc} 0 0 0 {n_[0]:.2f} {n_[1]:.2f}'
        d+='Z'
        d+=f'M{cx+ri} {cy}A{ri} {ri} 0 1 0 {cx-ri} {cy}A{ri} {ri} 0 1 0 {cx+ri} {cy}Z'
        s=f'<path d="{d}" fill="{t["fg"]}" fill-rule="evenodd"/>'
    else:
        s=f'<circle cx="{cx}" cy="{cy}" r="{R-ring/2}" fill="none" stroke="{t["fg"]}" stroke-width="{ring}"/>'
    tot=n*h+(n-1)*gap; y0=cy-tot/2; L=62; mid=n//2
    ends=[182,196,196,190,146][:n] if n==5 else [186,196,176]
    for i in range(n):
        y=y0+i*(h+gap); yc=y+h/2
        half=math.sqrt(max(0,(R-ring-14)**2-(yc-cy)**2))
        x0=cx-half if i in (0,n-1) else L
        x1=min(ends[i],cx+half)
        if i==mid:
            s+=f'<rect x="{L-14}" y="{y-4:.1f}" width="{(ends[i]-L)+28}" height="{h+8}" fill="{t["red"]}"/>'
        else:
            s+=f'<rect x="{x0:.1f}" y="{y:.1f}" width="{x1-x0:.1f}" height="{h}" fill="{t["fg"]}"/>'
    return s
def a_redacted(t):
    # Concept 1: Redacted Seal. A seal rim holding lines of redacted text; one line is struck in stamp red.
    return wrap(a_core(t),t)

def b_slot(t):
    # Concept 2: Cut Seal. A seal disc sliced by the desk's cut; lower half slides out of register. Red tick = the ruling.
    cx=cy=128; r=88; gap=12; off=30
    s=f'<defs><clipPath id="t"><rect x="0" y="0" width="256" height="{cy-gap/2}"/></clipPath><clipPath id="b"><rect x="0" y="{cy+gap/2}" width="256" height="256"/></clipPath></defs>'
    s+=f'<g clip-path="url(#t)"><circle cx="{cx-off/2}" cy="{cy}" r="{r}" fill="{t["fg"]}"/></g>'
    s+=f'<g clip-path="url(#b)"><circle cx="{cx+off/2}" cy="{cy}" r="{r}" fill="{t["red"]}"/></g>'
    return wrap(s,t)

def c_folded(t):
    # Concept 3: Folded Receipt. Paper tile with dog-ear (red fold) and a blocky S cut from the page.
    x0,y0,x1,y1=40,28,216,228; f=68
    paper=t['fg']; ink=t['bg']
    s=f'<path d="M{x0} {y0}H{x1-f}L{x1} {y0+f}V{y1}H{x0}Z" fill="{paper}"/>'
    s+=f'<path d="M{x1-f} {y0}V{y0+f}H{x1}Z" fill="{t["red"]}"/>'
    w=20
    pts=[(160,96+0),(96,96),(96,128),(160,128),(160,160),(96,160)]
    d='M'+'L'.join(f'{x} {y}' for x,y in [(164,96),(92,96),(92,130),(164,130),(164,164),(92,164)])
    s+=f'<path d="{d}" fill="none" stroke="{ink}" stroke-width="{w}" stroke-linejoin="miter" stroke-linecap="butt"/>'
    return wrap(s,t)
C={'concept-1-redacted-seal':a_redacted,'concept-2-cut-seal':b_slot,'concept-3-folded-receipt':c_folded}

def a_mark(t):  # transparent, for header
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="512" height="512">{a_core(t)}</svg>'
def a_fav(t):   # chunkier for 16-32px
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" rx="48" fill="{t["bg"]}"/><g transform="translate(128 128) scale(.86) translate(-128 -128)">'+a_core(t,ring=16,n=3,h=26,gap=22,scallop=False)+'</g></svg>'
import os,cairosvg
os.makedirs('svg',exist_ok=True);os.makedirs('png',exist_ok=True)
for n,f in C.items():
    for tn,t in TH.items():
        svg=f(t); p=f'svg/{n}-{tn}.svg'; open(p,'w').write(svg)
        for sz in (1024,512,64):
            cairosvg.svg2png(bytestring=svg.encode(),write_to=f'png/{n}-{tn}-{sz}.png',output_width=sz,output_height=sz)
print('ok')

os.makedirs('final',exist_ok=True)
for tn,t in TH.items():
    svg=a_redacted(t)
    open(f'final/sealed-drop-logo-{tn}.svg','w').write(svg)
    for sz in (1024,512,64):
        cairosvg.svg2png(bytestring=svg.encode(),write_to=f'final/sealed-drop-logo-{tn}-{sz}.png',output_width=sz,output_height=sz)
open('final/sealed-drop-mark-transparent-on-dark.svg','w').write(a_mark(TH['dark']))
open('final/sealed-drop-mark-transparent-on-light.svg','w').write(a_mark(TH['light']))
fav=a_fav(TH['dark']); open('final/favicon.svg','w').write(fav)
cairosvg.svg2png(bytestring=fav.encode(),write_to='final/favicon-32.png',output_width=32,output_height=32)
cairosvg.svg2png(bytestring=fav.encode(),write_to='final/favicon-180.png',output_width=180,output_height=180)
