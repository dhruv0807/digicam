# Relative clear radius, curvature (sag/radius), pupil fraction, baffle count,
# stop sides and anti-reflection tint. Visual fits, not lens prescriptions.
elements = {
 'Sony':      (.319,.145,.68,3,7,'39275A'),
 'Nikon':     (.209,.302,.59,2,6,'205F35'),
 'Fujifilm':  (.244,.244,.52,4,6,'185451'),
 'Samsung':   (.222,.345,.48,3,7,'333178'),
 'Canon':     (.189,.103,.77,1,8,'173931'),
 'Olympus':   (.353,.227,.53,5,6,'41334E'),
 'Panasonic': (.361,.169,.65,4,7,'152958'),
 'Casio':     (.308,.112,.71,2,6,'14343D'),
 'Kodak':     (.213,.271,.47,4,6,'3A582A')
}

def objective(z):
 fraction,sag,opening,count,sides,tint=elements[brand]
 size=R*fraction
 radius=size*.94
 # Deep matte steps leave the pupil visible at oblique angles.
 for j in range(count):
  a=size*(1-.26*j/count)
  ring(cx,cy,a,a-size*.26/count,z-.003*j,gap if j%2 else black,z-.023)
 disk(cx,cy,size*.747,z-.018,screen)
 for j in range(sides):
  t=j*2*pi/sides
  blade=[(cx+q*size*cos(t+u),cy+q*size*sin(t+u),z-.012)
         for q,u in [(.75,0),(.75,2*pi/sides),(opening,2*pi/sides+.14),(opening,.14)]]
  mesh('Stop',blade,[(0,1,2,3)],gap if j%2 else rubber)
 # Spherical cap, continuous normal at the retaining ring.
 coating=coat.copy()
 coating.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=tuple((int(tint[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 sphere=radius*(1+sag*sag)/(2*sag)
 profile=[]
 for j in range(25):
  a=radius*(1-j/24)
  profile.append((max(.00001,a),z+.002+math.sqrt(sphere*sphere-a*a)-sphere+radius*sag))
 lathe(cx,cy,profile,coating,n=96)
