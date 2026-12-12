from PIL import Image, ImageDraw, ImageFont
F='/home/box/agent-data/workflows/canvas-design/canvas-fonts/'
def arch(sz,w=600):
    f=ImageFont.truetype('/usr/share/fonts/truetype/sand-box/google/Archivo/Archivo-VariableFont_wdth,wght.ttf',sz)
    try: f.set_variation_by_axes([w,100])
    except Exception as e: print(e)
    return f
mono=lambda s:ImageFont.truetype(F+'IBMPlexMono-Regular.ttf',s)
sans=lambda s:ImageFont.truetype(F+'InstrumentSans-Regular.ttf',s)
INK=(13,18,36);PAPER=(231,235,243);RED=(179,38,30)
names=[('concept-1-redacted-seal','1  Redacted Seal','A wax-seal rim with perforated edge holds redacted lines; the red line is the journalist\'s public ruling.',True),
('concept-2-cut-seal','2  Cut Seal','A seal sliced and slid out of register: the cut a reader makes to open it, left visible and permanent.',False),
('concept-3-folded-receipt','3  Folded Receipt','A dog-eared page with a blocky S: the on-chain receipt as a physical piece of evidence.',False)]
W,H=2400,1560
im=Image.new('RGB',(W,H),PAPER); d=ImageDraw.Draw(im)
d.text((100,80),'Sealed Drop',font=arch(64,700),fill=INK)
d.text((100,160),'Logo concepts. Three directions, one chosen.',font=sans(30),fill=INK)
d.line((100,230,W-100,230),fill=INK,width=2)
colw=(W-200)//3
for i,(n,title,idea,chosen) in enumerate(names):
    x=100+i*colw
    tile=330
    for j,t in enumerate(['dark','light']):
        a=Image.open(f'png/{n}-{t}-512.png').resize((tile,tile),Image.LANCZOS)
        im.paste(a,(x+j*(tile+24),290)); d.rectangle((x+j*(tile+24)-1,289,x+j*(tile+24)+tile,290+tile),outline=INK,width=2)
    y=290+tile+40
    d.text((x,y),title,font=arch(44,650),fill=INK)
    # wrap idea
    words=idea.split(); line='';yy=y+80
    for w in words:
        if d.textlength(line+' '+w,font=sans(28))>colw-60: d.text((x,yy),line.strip(),font=sans(28),fill=INK); yy+=40; line=''
        line+=' '+w
    d.text((x,yy),line.strip(),font=sans(28),fill=INK); 
    # small sizes
    sy=1000
    d.text((x,sy-44),'64px   32px   16px',font=mono(20),fill=INK)
    xx=x
    for sz in (64,32,16):
        for t,bgc in (('dark',INK),('light',PAPER)):
            a=Image.open(f'png/{n}-{t}-512.png').resize((sz,sz),Image.LANCZOS)
            im.paste(a,(xx,sy)); 
            if t=='light': d.rectangle((xx-1,sy-1,xx+sz,sy+sz),outline=INK)
            xx+=sz+10
        xx+=26
    # lockup preview on header
    hy=1160
    d.rectangle((x,hy,x+colw-60,hy+110),fill=INK)
    a=Image.open(f'png/{n}-dark-512.png').resize((70,70),Image.LANCZOS); im.paste(a,(x+24,hy+20))
    d.text((x+116,hy+30),'Sealed Drop',font=arch(40,750),fill=PAPER)
    if chosen:
        d.rectangle((x,1310,x+200,1310+64),outline=RED,width=4)
        d.text((x+22,1326),'CHOSEN',font=mono(34),fill=RED)
d.text((100,H-70),'Palette  ink #0D1224   paper #E7EBF3   stamp red #B3261E',font=mono(22),fill=INK)
im.save('comparison-sheet.png')
