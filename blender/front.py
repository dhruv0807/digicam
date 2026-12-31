# Front-local +Z points toward the viewer. Units are 3.3 per body width.
exec((D/"finish.py").read_text())
printcoat=material('Silkscreen','252527',.1,.38)
flashmat=material('Xenon','FFF4D8',.16,.2)
iris=material('Coated crown','1C3046',.52,.115)
violet=material('Flint','2B1C3B',.4,.19)
gold=material('Brass','C79650',.78,.25)
# depth, corner, optical center, outer radius, flash, lens inscriptions
fronts=[
(1.11,.135,.32,-.1,.847,.25,.89,.78,'Carl Zeiss','Vario-Tessar  2.8-5.2 / 7.9-23.7'),
(1.01,.25,.57,-.18,.74,.92,.78,.72,'ZOOM NIKKOR ED','7.8-23.4mm  1:2.8-4.9'),
(.74,.155,.46,-.166,.87,1.14,.778,.552,'FUJINON ZOOM LENS','3x  f=8-24mm  1:2.8-5.1'),
(.84,.175,.972,-.046,.55,-.168,.61,.63,'SAMSUNG SHD LENS','6.2-17.4mm'),
(1.015,.206,.44,-.2,.895,1.074,.877,.916,'CANON ZOOM LENS 4x','5.8-23.2mm  1:2.6-5.5'),
(.89,.28,.603,-.13,.614,-.023,.67,.88,'OLYMPUS LENS','3x OPTICAL ZOOM'),
(.975,.136,.743,.015,.91,-.528,.773,.566,'LEICA','DC VARIO-ELMAR  1:3.3-4.9 / 4.7-47 ASPH.'),
(.613,.13,.686,-.013,.883,-.395,.761,.676,'EXILIM OPTICAL 3x','f=6.3-18.9mm'),
(.862,.257,1.01,-.14,.634,-.05,.69,.87,'KODAK RETINAR','ASPHERIC ALL GLASS LENS'),
(1.01,.43,.576,-.05,.86,.46,1.16,.69,'CLEARCAM','OPTICAL GLASS')]
def part(label,previous):
 return combine(brand+' '+label,[o for o in coll.objects if o not in previous])
def ring(x,y,r,s,z,m,base=0):
 d=min(.012,(r-s)*.25,(z-base)*.3)
 lathe(x,y,[(r,base),(r,z-d),(r-d*.28,z-d*.27),(r-d,z),(s+d,z),(s,z-d),(s,base)],m,n=96)
def crown(x,y,r,z,m):
 lathe(x,y,[(r,0),(r,z-.036),(r-.009,z-.012),(r-.03,z),(r*.62,z+.001),(.0001,z+.001)],m,n=72)
def arc(t,r,a,delta,size,m,z):
 for j,c in enumerate(t):
  theta=(j-(len(t)-1)/2)*delta+a
  text(cx+r*sin(theta),cy+r*cos(theta),z,c,size,m,-theta+(pi if delta<0 else 0))
def front():
 global cx,cy,paint,R
 col,metal,rough,stretch=finishes[num]
 paint=material("Lacquer "+brand,col,metal,rough)
 d,corner,cx,cy,R,fx,fy,fw,title,desc=fronts[num]
 old=set(coll.objects)
 top=H/2
 # Continuous pressed edge with a rolled shoulder and inset seam.
 def shell(z0,z1,bevel,m):
  rings=[]
  for k in range(9):
   a=k*pi/16;u=bevel*(1-cos(a));z=z1-bevel+bevel*sin(a)
   pts=[]
   for l,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
    for j in range(13):
     t=(l+j/12)*pi/2
     pts.append((sx*(1.65-corner)+(corner-u)*cos(t),sy*(top-corner)+(corner-u)*sin(t),z))
   if not k:rings.append([(x,y,z0) for x,y,_ in pts])
   rings.append(pts)
  loft(rings,m,'Rolled shell',True)
  mesh('Pressed face',pts,[tuple(range(52))],m)
  mesh('Back',rings[0],[tuple(reversed(range(52)))],m)
 shell(-d,-d*.63,.024,paint)
 shell(-d*.635,-d*.61,.005,gap)
 shell(-d*.61,-d*.51,.012,chrome if num!=6 else smoke)
 shell(-d*.51,0,min(corner*.84,[.052,.18,.088,.126,.109,.237,.075,.053,.175,.31][num]),paint)
 def label(x,y,t,h=.105,z=.006,m=printcoat,a=0):
  text(x,y,z,t,h,m,a)
  if t in wordmarks:stamp(coll.objects[-1],t)
 def window(x,y,r):
  disk(x,y,r,.036,smoke);disk(x,y,r*.86,.042,gap);disk(x,y,r*.59,.05,glass)
  disk(x-r*.22,y+r*.21,r*.118,.055,white)
 def grip(x,w,h,z,m):
  r=min(w*.49,.24);rings=[]
  for j in range(12):
   a=j*pi/22;u=r*.88*(1-cos(a));pts=[]
   for k,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
    for i in range(10):
     t=(k+i/9)*pi/2
     pts.append((x+sx*(w/2-r)+(r-u)*cos(t),sy*(h/2-r)+(r-u)*sin(t),-.064+(z+.064)*sin(a)))
   rings.append(pts)
  loft(rings,m,'Grip',True);mesh('Grip face',pts,[tuple(range(40))],m)
 if num==0:
  rect(-.315,-.102,1.78,1.724,.856,.035,smoke)
  grip(-1.114,.163,1.123,.123,chrome)
  label(-1.093,.88,'SONY',.164);label(1.078,-.91,'Cyber-shot',.095);label(1.307,-.647,'3×',.145)
  window(1.313,.622,.231);window(-.432,.434,.096)
  for j in range(6):disk(-.556+.086*cos(j*pi/3),.885+.086*sin(j*pi/3),.019,.019,gap)
 elif num==1:
  grip(-1.188,.826,H-.077,.357,paint);grip(-1.033,.134,H-.49,.404,smoke)
  window(.122,.76,.161);window(-.173,.754,.076)
  label(-.51,.407,'Nikon',.138);label(-.5,.212,'COOLPIX',.073)
 elif num==2:
  grip(-1.397,.256,H-.09,.053,smoke);grip(-1.455,.229,H-.086,.082,paint)
  label(-.828,.562,'FUJIFILM',.134);label(-.85,-.087,'FinePix',.143)
  disk(1.403,-.594,.124,.035,gold);label(1.405,-.594,'8.3',.075,.04,ink);window(1.308,.49,.095)
 elif num==3:
  rect(-.061,0,3.126,H-.112,.743,.043,alloy)
  grip(-1.141,.395,1.244,.211,paint)
  label(-.21,.306,'SAMSUNG',.109,.052);label(-.121,-.563,'Digimax 430',.132,.052)
  window(.476,.625,.134);window(.792,.617,.067);window(.196,-.031,.123)
 elif num==4:
  grip(-1.307,.676,H-.023,.535,paint);grip(-1.127,.104,H-.46,.564,smoke)
  label(-1.349,0,'Canon',.175,.54,printcoat,pi/2);label(-.836,-.064,'PowerShot A540',.092,.011,printcoat,pi/2)
  rect(.246,.907,.459,.394,.119,.04,chrome);rect(.246,.907,.338,.262,.067,.049,glass)
  window(-.12,.8,.079);label(1.419,.45,'4×',.128,.007,red);label(1.37,-.846,'6.0',.122,.009,red)
  disk(-.296,-.806,.131,.064,chrome)
 elif num==5:
  rect(-.356,-.14,2.395,1.22,.204,.057,paint)
  label(-.638,-.093,'OLYMPUS',.157,.062);label(-.933,-.595,'Stylus 500',.089,.062)
  window(.904,.655,.095)
 elif num==6:
  grip(-1.203,.456,H-.206,.173,chrome);grip(-1.208,.379,H-.29,.198,rubber)
  label(-.492,.553,'LUMIX',.14);label(-.635,-.725,'10×',.188)
  label(-.289,-.762,'OPTICAL ZOOM',.037);label(1.466,-.751,'L',.144,.01,gold)
 elif num==7:
  label(-.837,-.078,'EXILIM',.139);label(-1.134,.711,'CASIO',.104);window(.159,.796,.042)
 elif num==8:
  grip(-1.052,.392,1.532,.342,chrome);grip(-1.052,.259,1.403,.365,smoke)
  label(-.151,-.637,'Kodak',.157);label(-.157,-.794,'EasyShare CX7430',.069)
  rect(.732,.669,.294,.243,.021,.045,glass);window(.182,.287,.061);window(.16,.086,.045)
  label(1.195,.709,'4.0',.128)
 else:
  grip(-1.232,.829,H-.039,.432,paint);label(-1.223,0,'ClearCam',.159,.438,printcoat,-pi/2)
  rect(.44,.923,1.215,.798,.323,.385,paint,-.263);rect(.406,.907,.316,.11,.055,.404,pearl,.382)
 # Flash reflector with stepped fluting
 fh=.175 if num in (0,6,7) else .285
 fz=.413 if num==9 else .079
 rect(fx,fy,fw+.067,fh+.047,.065,fz-.026,smoke)
 rect(fx,fy,fw,fh,.043,fz-.012,chrome)
 rect(fx,fy,fw-.054,fh-.055,.027,fz,flashmat)
 for j in range(1,19):
  rect(fx+(j/19-.5)*(fw-.062),fy,.009,fh-.07,.004,fz+.005,alloy,fz-.003)
 # Side fasteners, door line and strap bridge
 for side in [-1,1]:
  before=set(coll.objects)
  for yy in [top-.294,.264-top]:
   disk(0,yy,.04,.012,smoke);disk(0,yy,.032,.017,alloy)
   rect(0,yy,.046,.008,.003,.021,gap);rect(0,yy,.008,.046,.003,.021,gap)
  if side==1:
   rect(0,-.111,d*.56,.688,.062,.012,smoke)
   rect(0,-.111,d*.532,.669,.052,.021,paint)
   rect(0,.412,.134,.212,.066,.09,chrome)
   rect(0,.412,.067,.134,.03,.094,gap)
  fasteners=part('side',before);fasteners.rotation_euler.y=side*pi/2
  fasteners.location=(side*1.648,0,-d*.48)
 # Shutter and mode ring on the top edge
 before=set(coll.objects)
 crown(-1.104,d*.413,.206,.052,chrome);crown(-1.104,d*.413,.148,.084,alloy)
 disk(-.615,d*.418,.073,.037,smoke)
 if num in [0,1,4,6,8]:
  crown(-.043,d*.482,.23,.097,smoke);crown(-.043,d*.482,.213,.105,alloy)
  for j in range(40):
   t=j*pi/20;disk(-.043+.225*cos(t),d*.482+.225*sin(t),.009,.09,chrome)
  for j,c in enumerate('PASM'):
   t=j*.72;text(-.043+.157*sin(t),d*.482+.157*cos(t),.11,c,.052,ink,-t)
 topkeys=part('top',before);topkeys.rotation_euler.x=-pi/2;topkeys.location.y=top-.005
 # Mount and nested telescoping tube
 dark=num in (4,6,8)
 face=[chrome,alloy,chrome,alloy,alloy,smoke,alloy,smoke,black,paint][num]
 ring(cx,cy,R,R*.72,.107,smoke if dark else chrome)
 ring(cx,cy,R*.981,R*.748,.121,paint if num==9 else face)
 ring(cx,cy,R*.754,R*.712,.128,chrome)
 crown(cx,cy,R*.715,.093,gap)
 if num==6:
  arc(title,R*.876,0,.078,.073,ink,.123);arc(desc,R*.872,pi,-.052,.052,ink,.123)
 before=set(coll.objects)
 rim=[smoke,black,alloy,chrome,alloy,smoke,black,alloy,black,paint][num]
 light=rim in [alloy,chrome,paint]
 for i,(a,b,z,m) in enumerate([(.705,.63,.186,smoke if dark else alloy),(.627,.556,.258,black if dark else chrome),(.554,.303,.321,rim)]):
  ring(cx,cy,R*a,R*b,z,m,-.35)
  ring(cx,cy,R*a+.002,R*a-.009,z-.019,chrome,z-.036)
 if num!=6:
  arc(title,R*.46,0,.104,.054,ink if light else white,.324)
  arc(desc,R*.446,pi,-.081,.039,ink if light else white,.324)
 if num in [3,4,6]:
  rect(cx,cy,R*.797,R*.608,.082,.329,black,.31)
  rect(cx,cy,R*.719,R*.55,.062,.335,gap,.325)
  rect(cx,cy,R*.621,R*.494,.044,.341,iris,.332)
  for frac,z,m in [(.244,.343,violet),(.201,.35,glass),(.152,.356,screen)]:
   lathe(cx,cy,[(R*frac*cos(t*pi/24),z+.015*sin(t*pi/24)) for t in range(13)],m,n=72)
 else:
  ring(cx,cy,R*.357,R*.31,.328,smoke if light else black,.31)
 for j in range(5):ring(cx,cy,R*(.307-.018*j),R*(.289-.018*j),.309-j*.008,gap if j%2 else black,.195)
 for frac,z,m in [(.233,.272,iris),(.179,.28,violet),(.129,.286,screen)]:
  lathe(cx,cy,[(R*frac*cos(t*pi/24),z+.017*sin(t*pi/24)) for t in range(13)],m,n=72)
 optics()
 lens=part('lens',before)
 body=part('housing',old|{lens})
 for o in [body,lens]:
  o.rotation_euler.y=pi;o.location.z=-d
  o.select_set(True)
 bpy.ops.export_scene.gltf(filepath=str(out/(brand+'Front.glb')),use_selection=True,export_yup=False,export_format='GLB',export_texcoords=False,export_animations=False)
 satin(paint,stretch)
 return d
