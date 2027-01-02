# Front-local +Z points toward the viewer. Units are 3.3 per body width.
exec((D/"finish.py").read_text())
printcoat=material('Silkscreen','252527',.1,.38)
flashmat=material('Xenon','FFF4D8',.16,.2)
gold=material('Brass','C79650',.78,.25)
# depth, corner, optical center, outer radius, flash, lens inscriptions
exec((D/"optical_stack.py").read_text())
exec((D/"compact.py").read_text())
fronts=[
(1.11,.135,.32,-.1,.847,.25,.89,.78,'Carl Zeiss','Vario-Tessar  2.8-5.2 / 7.9-23.7'),
(.691,.153,.555,-.167,.819,-.56,.756,.597,'NIKKOR 5X WIDE OPTICAL ZOOM','4.6-23.0mm 1:3.2-6.5'),
(.74,.155,.46,-.105,.818,1.14,.778,.552,'FUJINON ZOOM LENS','3x  f=8-24mm  1:2.8-5.1'),
(.619,.108,.48,-.034,.815,-.49,.78,.616,'SAMSUNG LENS','4.5-22.5mm 1:2.5-6.3 25mm'),
(.703,.075,.509,-.036,.809,1.204,.785,.568,'CANON ZOOM LENS 5x','5.0-25.0mm 1:2.8-6.9'),
(.89,.28,.603,-.13,.614,-.023,.67,.88,'OLYMPUS LENS','3x OPTICAL ZOOM'),
(.975,.136,.743,.015,.91,-.528,.773,.566,'LEICA','DC VARIO-ELMAR  1:3.3-4.9 / 4.7-47 ASPH.'),
(.613,.13,.686,-.013,.883,-.395,.761,.676,'EXILIM OPTICAL 3x','f=6.3-18.9mm'),
(.826,.217,.634,-.039,.806,-.699,.758,.772,'PIXPRO Aspheric Zoom Lens','5X WIDE 28-140mm (Equivalent) 1:3.9-6.3'),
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
 shell(-d,-d*.63,.024,resin if brand in ("Nikon","Kodak") else paint)
 shell(-d*.635,-d*.61,.005,gap)
 shell(-d*.61,-d*.51,.012,chrome if num!=6 else smoke)
 shell(-d*.51,0,min(corner*.84,[.052,.18,.088,.126,.109,.237,.075,.053,.175,.31][num]),paint)
 def label(x,y,t,h=.105,z=.006,m=printcoat,a=0):
  text(x,y,z,t,h,m,a)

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
 if brand in compacts:compact_face(window)
 elif num==0:
  rect(-.315,-.102,1.78,1.724,.856,.035,smoke)
  grip(-1.114,.163,1.123,.123,chrome)
  imprint(-1.1,.88,.002,'Sony',.132,printcoat);imprint(1.179,-.934,.002,'Cyber-shot',.092,printcoat);label(1.307,-.647,'3×',.145)
  window(1.313,.622,.231);window(-.432,.434,.096)
  label(1.29,-.764,'OPTICAL ZOOM',.039)
  for j in range(6):disk(-.556+.086*cos(j*pi/3),.885+.086*sin(j*pi/3),.019,.019,gap)

 elif num==2:
  grip(-1.397,.256,H-.09,.053,smoke);grip(-1.455,.229,H-.086,.082,paint)
  imprint(-.828,.562,.002,'Fujifilm',.127,printcoat);imprint(-.883,-.087,.002,'FinePix',.14,printcoat)
  label(-.88,-.243,'F40fd',.068)
  disk(1.403,-.594,.124,.035,gold);label(1.405,-.594,'8.3',.075,.04,ink);window(1.308,.49,.095)


 elif num==5:
  rect(-.356,-.14,2.395,1.22,.204,.057,paint)
  imprint(-.751,-.093,.059,'Olympus',.136,printcoat);imprint(-.933,-.595,.059,'Stylus',.113,printcoat,code='500')
  window(.904,.655,.095)
  label(1.293,.344,'5.0',.108,.002);label(1.293,.245,'MEGAPIXEL',.032,.002)
  label(-.388,-.595,'ALL-WEATHER',.038,.059)
 elif num==6:
  grip(-1.203,.456,H-.206,.173,chrome);grip(-1.208,.379,H-.29,.198,rubber)
  # Default dark body. The viewer switches the ink when a lighter finish is chosen.
  lightprint=printcoat.copy();lightprint.name='Silkscreen light'
  lightprint.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.91,.91,.87,1)
  imprint(-.492,.553,.002,'Lumix',.14,lightprint);label(-.635,-.725,'10×',.188)
  rect(1.465,-.747,.23,.23,.034,.018,gold);rect(1.465,-.747,.2,.2,.025,.024,black,.018)
  label(-.289,-.762,'OPTICAL ZOOM',.037);label(1.466,-.751,'L',.144,.026,gold)
 elif num==7:
  rect(-.483,.249,.095,.026,.01,.009,gap)
  imprint(-.837,-.078,.002,'Exilim',.139,printcoat);imprint(-1.134,.711,.002,'Casio',.104,printcoat);window(.159,.796,.042)

 else:
  grip(-1.232,.829,H-.039,.432,paint);label(-1.223,0,'ClearCam',.159,.438,printcoat,-pi/2)
  clear=coll.objects[-1]
  clear.data.font=bpy.data.fonts.load(str(fontpath.parent/'Arial Black.ttf'))
  clear.data.space_character=.94;clear.scale.x=.95
  clear.data.extrude=.002;clear.data.bevel_depth=.0008;clear.data.bevel_resolution=2;clear.data.resolution_u=6
  rect(.44,.923,1.215,.798,.323,.385,paint,-.263);rect(.406,.907,.316,.11,.055,.404,pearl,.382)
 # Flash reflector with stepped fluting
 fh={1:.165,3:.11,4:.127,8:.145}.get(num,.152) if num in (1,3,4,5,8) else .175 if num in (0,6,7) else .285
 fz=.413 if num==9 else .048 if brand in compacts else .079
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
 sx={1:-.843,3:-1.062,4:-.643,8:-.957}.get(num,-1.104)
 if brand in compacts:
  crown(sx,d*.413,.174,.035,chrome);crown(sx,d*.413,.126,.057,alloy)
 else:
  crown(sx,d*.413,.206,.052,chrome);crown(sx,d*.413,.148,.084,alloy)
 disk(-.163 if brand in compacts else -.615,d*.418,.073,.037,smoke)
 if num in [0,6]:
  crown(-.043,d*.482,.23,.097,smoke);crown(-.043,d*.482,.213,.105,alloy)
  for j in range(40):
   t=j*pi/20;disk(-.043+.225*cos(t),d*.482+.225*sin(t),.009,.09,chrome)
  for j,c in enumerate('PASM'):
   t=j*.72;text(-.043+.157*sin(t),d*.482+.157*cos(t),.11,c,.052,ink,-t)
 topkeys=part('top',before);topkeys.rotation_euler.x=-pi/2;topkeys.location.y=top-.005
 # Mount and nested telescoping tube
 if brand in compacts:
  lens=compact_lens(title,desc)
 else:
  dark=num in (4,6,8)
  face=[alloy,chrome,alloy,alloy,smoke,black,alloy,chrome,black,paint][num]
  ring(cx,cy,R,R*.72,.107,smoke if dark else chrome)
  ring(cx,cy,R*.981,R*.748,.121,paint if num==9 else face)
  ring(cx,cy,R*.754,R*.712,.128,chrome)
  crown(cx,cy,R*.715,.093,gap)
  if num==6:
   arc(title,R*.876,0,.078,.073,ink,.123);arc(desc,R*.872,pi,-.052,.052,ink,.123)
  before=set(coll.objects)
  rim=[smoke,black,alloy,alloy,alloy,black,black,alloy,alloy,paint][num]
  light=rim in [alloy,chrome,paint]
  for i,(a,b,z,m) in enumerate([(.705,.63,.186,smoke if dark else alloy),(.627,.556,.258,black if dark else chrome),(.554,.22 if brand=="Fujifilm" else .303,.321,rim)]):
   ring(cx,cy,R*a,R*b,z,m,-.35)
   ring(cx,cy,R*a+.002,R*a-.009,z-.019,chrome,z-.036)
  if num!=9:
   # Fine turned grooves and black separator on the telescoping barrel.
   for ratio in [.699,.682,.618,.602,.584]:
    ring(cx,cy,R*ratio,R*(ratio-.005),.188 if ratio>.63 else .26,smoke,.171 if ratio>.63 else .247)
   if num==5:ring(cx,cy,R*.955,R*.928,.124,paint,.118)
   ring(cx,cy,R*.552,R*.541,.323,gap,.315)
  if num!=6:
   arc(title,R*.46,0,.104,.054,ink if light else white,.324)
   arc(desc,R*.446,pi,-.081,.039,ink if light else white,.324)
  if brand=='ClearCam':
   ring(cx,cy,R*.357,R*.31,.328,smoke,.31)
   clearcam_optics()
  else:
   if brand=='Panasonic':
    for w,h,z,m in [(1.065,.857,.329,smoke),(1.027,.821,.336,gap),(.983,.772,.342,screen)]:
     rect(cx,cy,w*R,h*R,.128,z,m,.315)
    objective(.367)
   elif brand in ['Fujifilm','Casio']:
    w,h=(.677,.537) if brand=='Fujifilm' else (.763,.657)
    rect(cx,cy,w*R,h*R,.152,.329,black,.303)
    rect(cx,cy,(w-.042)*R,(h-.044)*R,.14,.335,screen,.322)
    objective(.355)
   else:
    ring(cx,cy,R*(.411 if brand=='Olympus' else .356),R*.302,.333,black,.314)
    objective(.346)
  lens=part('lens',before)
 body=part('housing',old|{lens})
 for o in [body,lens]:
  o.rotation_euler.y=pi;o.location.z=-d
  o.select_set(True)
 bpy.ops.export_scene.gltf(filepath=str(out/(brand+'Front.glb')),use_selection=True,export_yup=False,export_format='GLB',export_texcoords=False,export_animations=False)
 satin(paint,stretch)
 return d
