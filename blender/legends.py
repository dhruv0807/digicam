# Symbols are paths in the same plane as the key print, independent of font coverage.
def symbol(x,y,z,code,m=white,s=.036):
 def line(*pts):
  for (a,b),(c,d) in zip(pts,pts[1:]):
   length=math.hypot(c-a,d-b)
   u,v=(b-d)*.094/length,(c-a)*.094/length
   mesh('Legend',[(x+s*p,y+s*q,z) for p,q in [(a+u,b+v),(a-u,b-v),(c-u,d-v),(c+u,d+v)]],[(0,1,2,3)],m)
 def circle(a,b,r):
  lathe(x+s*a,y+s*b,[(r*s,z),((r-.17)*s,z)],m,n=20)
 if code=='flash':line((.43,1),(-.44,0),(.39,0),(-.37,-1))
 elif code=='timer':
  circle(0,-.1,.91);line((0,.54),(0,-.1),(.41,-.29));line((-.27,1),(.27,1))
 elif code=='flower':
  for a,b in [(0,.6),(-.37,.27),(.37,.27),(0,-.05)]:circle(a,b,.32)
  line((0,-.24),(0,-.96),(.64,-.49));line((0,-.96),(-.64,-.49))
 elif code=='bin':
  line((-.61,.39),(-.49,-.87),(.49,-.87),(.61,.39));line((-.83,.62),(.83,.62));line((-.3,.91),(.3,.91))
  for a in [-.2,.2]:line((a,.17),(a,-.61))
 elif code=='home':line((-1,.09),(0,.96),(1,.09));line((-.7,.21),(-.7,-.76),(.7,-.76),(.7,.21))
 elif code=='camera':
  line((-1,.53),(-.48,.53),(-.35,.82),(.35,.82),(.48,.53),(1,.53),(1,-.68),(-1,-.68),(-1,.53));circle(0,-.06,.43)
 elif code=='play':
  line((-1,.72),(1,.72),(1,-.72),(-1,-.72),(-1,.72));arrow(x,y,z,0,m,s*.53)
 elif code=='ev':
  line((-.86,.86),(.86,.86),(.86,-.86),(-.86,-.86),(-.86,.86));line((-.83,-.83),(.83,.83));line((-.68,.4),(-.14,.4));line((-.41,.13),(-.41,.67));line((.13,-.41),(.68,-.41))
 else:text(x,y,z,code,min(.048,s*2/max(1,len(code)) * 1.55),m)

def printed_pad(r):
 dark=brand=='Canon'
 plastic=black if dark else rubber
 fg=white
 disk(0,0,r+.016,.037,gap)
 disk(0,0,r,.053,smoke if dark else chrome)
 disk(0,0,r-.012,.067,plastic)
 center=.148 if dark else .125
 disk(0,0,center+.012,.078,gap)
 disk(0,0,center,.089,black)
 marks,lines={
 'Canon':(['flash','AUTO','timer','DISP.'],['FUNC.','SET']),
 'Fujifilm':(['flash','bin','flower','timer'],['MENU','OK'])}[brand]
 for j,code in enumerate(marks):
  a=j*pi/2;distance=(.221 if brand=='Canon' else r*.694)
  symbol(cos(a)*distance,sin(a)*distance,.075,code,blue if code=='AUTO' else fg,.042)
 for i,t in enumerate(lines):text(0,(len(lines)-1-i*2)*.028,.094,t,.047 if len(lines)>1 else .058,fg)
