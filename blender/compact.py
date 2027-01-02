# Model-specific details in local coordinates, 3.3 units across the camera.
compacts = {'Nikon','Samsung','Canon','Kodak'}
badge = material('Raised silver','E7E7E5',.53,.24)
barrel = material('ST72 barrel','11141C',.42,.29)
etch = material('ST72 lettering','DFE0E4',.2,.42)
graphite = material('Rear polycarbonate','272830',.18,.43)

def compact_face(window):
 if brand=='Nikon':
  imprint(-.93,.018,.003,'Nikon',.192,badge)
  imprint(-.94,-.777,.003,'Coolpix',.103,badge)
  window(1.185,.773,.068)
  for j in range(2):disk(1.146+.06*j,-.811+.065*j,.016,.006,gap)
 elif brand=='Samsung':
  imprint(-.894,-.02,.003,'Samsung',.125,badge)
  text(1.204,-.807,.004,'HD',.124,printcoat)
  window(.902,.79,.054)
 elif brand=='Canon':
  imprint(-.903,-.068,.003,'Canon',.199,badge)
  window(-.274,.801,.078)
  for y,t,h in [(.573,'5x',.142),(.457,'OPTICAL',.043),(.394,'ZOOM',.043),(-.604,'16.0',.124),(-.718,'MEGA',.049),(-.78,'PIXELS',.043)]:
   text(1.408,y,.003,t,h,badge)
 else:
  window(.111,.77,.043)
  # Kodak split K badge with vertical lettering cut into its silver field.
  for poly in [[(-1.216,.177),(-1.035,.177),(-1.216,-.018)],
               [(-1.216,-.205),(-1.216,-.024),(-1.031,-.205)],
               [(-1.185,-.02),(-.993,.177),(-.759,.177),(-.759,-.205),(-.993,-.205)]]:
   mesh('K badge',[(a,b,.003) for a,b in poly],[tuple(reversed(range(len(poly))))],badge)
  for j,c in enumerate('KODAK'):text(-.836,.117-j*.068,.006,c,.05,ink)
  text(1.381,.727,.003,'5X',.132,ink);text(1.381,.628,.003,'WIDE',.055,ink)
  rect(-.451,-.662,.412,.14,.025,.006,ink)
  text(-.451,-.662,.008,'FULL HD',.063,badge)
  text(-.911,-.663,.003,'SDXC',.071,ink);disk(.137,-.797,.015,.005,gap)
 if brand!='Samsung':
  rect(-.865,-H/2+.111,1.286,.008,.003,.006,smoke)
  rect(-.221,-H/2+.072,.009,.08,.004,.006,smoke)
 else:
  rect(0,H/2-.061,3.065,.042,.018,.003,black,-.02)

def compact_lens(title,desc):
 # Fixed retaining ring, nested extension tubes and recessed optical window.
 samsung=brand=='Samsung'
 kodak=brand=='Kodak'
 canon=brand=='Canon'
 finish=barrel if samsung else alloy
 ring(cx,cy,R,R*.7,.06,gap)
 ring(cx,cy,R*.993,R*.723,.084,chrome)
 ring(cx,cy,R*.97,R*.738,.093,finish if samsung else smoke if canon else alloy)
 ring(cx,cy,R*.744,R*.70,.095,chrome)
 if samsung or kodak:
  arc(title,R*.819,0,.089 if samsung else .073,.073,etch if samsung else ink,.096)
  arc(desc,R*.824,pi,-.072 if samsung else -.056,.057,etch if samsung else ink,.096)
 before=set(coll.objects)
 for a,b,z,m in [(.706,.658,.149,black),(.688,.585,.171,finish),(.64,.549,.188,chrome if not samsung else barrel),(.602,.19,.212,finish)]:
  ring(cx,cy,R*a,R*b,z,m,-.26)
 for a in [.69,.635,.599,.575]:
  ring(cx,cy,R*a,R*(a-.009),.214 if a<.61 else .191 if a<.66 else .174,smoke,.135)
 if not (samsung or kodak):
  arc(title,R*.485,0,.104 if canon else .093,.061 if canon else .048,ink,.215)
  arc(desc,R*.485,pi,-.097,.052,ink,.215)
 if kodak:ring(cx,cy,R*.491,R*.19,.222,black,.207)
 ww,hh={'Canon':(.538,.472),'Kodak':(.663,.518),'Samsung':(.625,.535),'Nikon':(.631,.501)}[brand]
 for inset,z,m in [(0,.228,smoke),(.023,.234,gap),(.06,.238,screen)]:
  rect(cx,cy,(ww-inset)*R,(hh-inset)*R,.09-inset*.5,z,m,.19)
 objective(.259)
 return part('lens',before)

def compact_controls():
 # Canon A2300
 rect(0,0,3.23,H-.056,.107,.012,graphite,-.033)
 for xx,t in [(1.013,''),(1.416,'?')]:button(xx,.645,t,.205,m=black)
 disk(1.013,.645,.052,.058,red)
 for j,t in enumerate(['play','MENU']):
  xx=px+(-.202 if j==0 else .202)
  button(xx,py-.426,'',.177,m=graphite,printmat=white,height=.062)
  symbol(xx,py-.426,.075,t,blue if j==0 else white,.048)
