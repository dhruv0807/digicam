# Rear housings and keys. Heights measured from the rear shell, LCD plane at .065.
resin=material('Textured rear ABS','38393C',.054,.56)
keycap=material('Moulded key','434448',.09,.39)
cut=material('Keyway','0C0C0E',.01,.69)
st=material('ST72 rear','202B42',.49,.33)
st_ink=material('ST72 legends','EEEEEF',.02,.55)
panels={'Nikon','Samsung','Kodak'}

def contour(xx,yy,w,h,r,z):
 return [(xx+sx*(w/2-r)+r*cos(a),yy+sy*(h/2-r)+r*sin(a),z)
         for k,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)])
         for j in range(11) for a in [(k+j/10)*pi/2]]

def mould(xx,yy,w,h,r,profile,m):
 loops=[contour(xx,yy,w-2*u,h-2*u,r-u,z) for u,z in profile]
 loft(loops,m,'Tooling radius',True)
 mesh('Key face',loops[-1],[tuple(range(len(loops[-1])))],m)

def panel():
 # The large Nikon and Kodak screen hoods rise straight out of the rear moulding.
 samsung=brand=='Samsung'
 kodak=brand=='Kodak'
 finish=st if samsung else resin
 radius={'Samsung':.108,'Nikon':.153,'Kodak':.21}[brand]
 mould(0,0,3.3,H,radius,[(0,-.072),(0,-.02),(.005,.001),(.02,.015),(.044,.021),(.063,.021)],finish)
 if samsung:
  profile=[(.084,.022),(.059,.026),(.042,.041),(.027,.051),(.008,.052)]
 else:
  profile=[(.176,.02),(.17,.028),(.127,.093),(.115,.102),(.103,.104),(.046,.104),(.033,.102),(.018,.093),(.006,.067)]
 loops=[]
 for inset,z in profile:
  # More space above the LCD on the A100 for its sloping shoulder.
  tall=brand=='Nikon' and inset>.13
  loops.append(contour(x,y+(.033 if tall else 0),W+2*inset,B+2*inset+(.066 if tall else 0),.019+inset*.39,z))
 loft(loops,finish,'LCD hood',True)
 rect(x,y,W+.02,B+.02,.015,.062,screen,.023)
 if brand=='Nikon':
  imprint(x,y-B*.5-.067,.106,'Nikon',.061,white)
  nikon_keys()
 elif kodak:kodak_keys()
 else:samsung_keys()

def key(xx,yy,w,h,r,mark='',size=.05,m=keycap,fg=white):
 mould(xx,yy,w+.018,h+.018,r+.009,[(0,.019),(.004,.027),(.01,.029)],cut)
 mould(xx,yy,w,h,r,[(0,.026),(.002,.045),(.009,.056),(.019,.06),(.025,.06)],m)
 if mark:symbol(xx,yy,.062,mark,fg,size)

def nikon_keys():
 for i in range(3):
  for j in range(2):disk(1.017+j*.125,.565+i*.133,.024,.033,black)
 key(1.403,.689,.155,.311,.077)
 disk(1.403,.69,.039,.064,red)
 symbol(.853,.864,.026,'flash',white,.044)
 rect(.855,.758,.032,.094,.014,.028,smoke)
 rect(1.26,.884,.076,.057,.009,.028,white,.022)
 arrow(1.324,.884,.029,pi,white,.035)
 rect(.994,.315,.208,.078,.009,.025,white)
 text(.994,.315,.029,'SCENE',.05,ink)
 for j,code in enumerate(['camera','play','MENU','bin']):
  xx=px+(.18 if j%2 else -.18)
  yy=py+(.39 if j<2 else -.393)
  key(xx,yy,.211,.201,.1,code,.057)

def samsung_keys():
 disk(1.075,.615,.02,.026,gap)
 for i,code in enumerate(['home','MENU','play','bin']):
  xx=px+(.16 if i%2 else -.16)
  yy=py+(.45 if i<2 else -.45)
  key(xx,yy,.207,.207,.103,code,.052,st,st_ink)

def kodak_keys():
 # Paired zoom rocker with loupe marks, status lamp and recessed speaker holes.
 rect(1.19,.723,.659,.235,.072,.03,cut)
 for i,side in enumerate([-1,1]):
  xx=1.19+side*.159
  key(xx,.723,.304,.193,.049)
  text(xx+side*.063,.723,.064,'T' if i else 'W',.071,white)
  u=xx-side*.046
  lathe(u,.736,[(.039,.065),(.03,.065)],white,n=24)
  text(u,.736,.066,'+' if i else '-',.039,white)
  rect(u+.031,.695,.012,.033,.004,.066,white,.061)
 for i in range(3):
  for j in range(3):
   xx=.958+.087*i;yy=.266+.08*j
   disk(xx,yy,.017,.024,black);disk(xx,yy,.013,.026,cut)
 rect(1.339,.444,.09,.029,.012,.026,smoke)
 key(1.339,.265,.204,.194,.049,'play',.054)
 key(.988,-.73,.201,.185,.048,'MODE',.049)
 key(1.427,-.73,.201,.185,.048)
 rect(1.427,-.73,.104,.087,.01,.063,white,.061)
 for j in range(3):rect(1.427,-.753+.023*j,.072,.01,.003,.065,ink,.063)

def selector(r):
 if brand=='Kodak':
  key(0,0,.613,.61,.157)
  # Raise the center key above the rocker.
  mould(0,0,.25,.25,.065,[(0,.059),(.006,.065)],cut)
  mould(0,0,.221,.221,.051,[(0,.062),(.004,.08),(.015,.086)],black)
  text(0,0,.088,'SET',.056,white)
  text(0,.205,.063,'DISP.',.045,white)
  for xx,yy,t in [(-.209,0,'flower'),(.209,0,'flash'),(-.055,-.2,'bin'),(.055,-.2,'timer')]:symbol(xx,yy,.064,t,white,.048)
  return
 samsung=brand=='Samsung'
 plastic,fg=(st,st_ink) if samsung else (keycap,white)
 disk(0,0,r+.007,.03,cut)
 lathe(0,0,[(r,.028),(r,.044),(r-.005,.052),(r-.016,.058),(r-.025,.059),(.121,.055),(.109,.05),(.106,.031)],plastic,n=96)
 disk(0,0,.111,.046,cut)
 disk(0,0,.099,.063,plastic)
 text(0,0,.069,'OK',.054 if samsung else .062,fg)
 for j,code in enumerate(['timer','DISP','flash','flower'] if samsung else ['ev','flash','timer','flower']):
  a=j*pi/2;dist=(r+.096)*.5
  symbol(dist*cos(a),dist*sin(a),.061,code,fg,.048)
