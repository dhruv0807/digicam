"""Blender 5.3: blender -b --factory-startup -P blender/build.py"""
import bpy, math, json
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
D=Path(__file__).resolve().parent
out=D.parent/'public'/'hardware'
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
# width, height (mm), LCD diagonal, screen centre, pad centre and radius
specs={
'Sony':(91,60,2.5,-.53,-.12,1.11,-.31,.317),
'Nikon':(88,60,1.5,-.681,-.082,.505,-.048,.34),
'Fujifilm':(95.7,59,2.5,-.505,-.025,1.096,-.342,.292),
'Samsung':(106.8,55.5,1.5,-.714,-.169,.909,-.229,.302),
'Canon':(90.4,64,2.5,-.407,-.168,1.127,-.19,.348),
'Olympus':(99,55.5,2.5,-.536,.017,1.036,-.348,.283),
'Panasonic':(103.3,59.3,3,-.467,.015,1.086,-.251,.293),
'Casio':(95.2,60.6,2.5,-.536,.016,1.074,-.413,.307),
'Kodak':(102,65,1.6,.036,-.178,-1.134,-.176,.345),
'ClearCam':(90,55,2.55,-.45,0,1.024,-.094,.352)}
def material(name,color,metal,rough):
 m=bpy.data.materials.new(name);m.use_nodes=True
 bs=m.node_tree.nodes.get('Principled BSDF')
 bs.inputs['Base Color'].default_value=[(x/255)**2.2 for x in bytes.fromhex(color)]+[1]
 bs.inputs['Metallic'].default_value=metal
 bs.inputs['Roughness'].default_value=rough
 m.diffuse_color=bs.inputs['Base Color'].default_value
 return m
alloy=material('Peened alloy','C6C6C2',.66,.36)
chrome=material('Polished chamfer','ECEFF3',.96,.135)
smoke=material('Gunmetal','73767C',.79,.29)
gap=material('Recess','13141A',.13,.49)
black=material('Graphite ABS','292A2E',.14,.32)
rubber=material('Rubber','343438',.02,.66)
ink=material('Pad print','19191D',0,.5)
white=material('Enamel','F4F3E8',.06,.4)
blue=material('Playback blue','1873AA',.15,.38)
red=material('Record red','C32628',.16,.28)
led=material('Status','88CD61',.18,.2)
glass=material('Finder glass','123546',.56,.077)
screen=material('LCD glass','090A0D',.25,.16)
pearl=material('Pearl keys','E0D9EA',.43,.21)
fontpath=Path('/System/Library/Fonts/Supplemental/Arial Bold.ttf')
font=bpy.data.fonts.load(str(fontpath)) if fontpath.exists() else bpy.data.fonts[0]
registry={}
def obj(name,mesh,mat):
 o=bpy.data.objects.new(name,mesh);coll.objects.link(o);o.data.materials.append(mat);return o
def mesh(name,v,f,m,smooth=False):
 data=bpy.data.meshes.new(name);data.from_pydata(v,[],f);data.update()
 if smooth:
  for face in data.polygons:face.use_smooth=True
 return obj(name,data,m)
def loft(rings,m,name='Moulding',closed=False):
 n=len(rings[0]);v=sum(rings,[]);f=[]
 for k in range(len(rings)-1):
  for j in range(n if closed else n-1):
   a=k*n+j;b=k*n+(j+1)%n;f.append((a,b,b+n,a+n))
 return mesh(name,v,f,m,True)
def lathe(x,y,profile,m,a=0,b=2*pi,n=64,aspect=1):
 closed=b-a>6.282
 rings=[[(x+r*cos(a+(b-a)*i/n),y+aspect*r*sin(a+(b-a)*i/n),z) for i in range(n if closed else n+1)] for r,z in profile]
 return loft(rings,m,'Turned surface',closed)
def disk(x,y,r,z,m,aspect=1):
 return lathe(x,y,[(r,.002),(r,z-.012),(r-.004,z-.004),(r-.012,z),(r*.79,z+.002),(.0001,z+.002)],m,n=20 if r<.04 else 48,aspect=aspect)
def rect(x,y,w,h,r,z,m,base=.002):
 r=min(r,w*.5,h*.5);d=min(.013,r*.57,(z-base)*.44);rings=[]
 for inset,level in [(0,base),(0,z-d),(.27*d,z-.3*d),(d,z),(d*1.5,z)]:
  pts=[]
  for k,(sx,sy) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
   for j in range(9):
    a=(k+j/8)*pi/2;pts.append((x+sx*(w*.5-r)+(r-inset)*cos(a),y+sy*(h*.5-r)+(r-inset)*sin(a),level))
  rings.append(pts)
 o=loft(rings,m,'Edge radius',True)
 mesh('Face',pts,[tuple(range(36))],m)
 return o
def text(x,y,z,t,h=.055,m=ink,angle=0):
 if not t:return
 c=bpy.data.curves.new('Tampography','FONT');c.font=font;c.body=t;c.align_x='CENTER';c.align_y='CENTER';c.size=h*1.43;c.resolution_u=3
 o=obj(t,c,m);o.location=(x,y,z);o.rotation_euler.z=angle
def arrow(x,y,z,a,m,r=.034):
 mesh('Arrow',[(x+r*cos(a+i*2*pi/3),y+r*sin(a+i*2*pi/3),z) for i in range(3)],[(0,1,2)],m)
def button(x,y,t='',w=.192,h=None,m=alloy,printmat=None,height=.05):
 if h:
  rect(x,y,w+.024,h+.024,min(.069,h/2),height-.026,gap)
  rect(x,y,w,h,min(.061,h/2),height,m)
 else:
  disk(x,y,w/2+.014,height-.025,gap)
  disk(x,y,w/2,height,chrome)
  disk(x,y,w/2-.009,height+.005,m)
 if t=='>':arrow(x,y,height+.012,0,blue,.044)
 else:text(x,y,height+.012,t,min(.065,w*1.15/max(1,len(t))),printmat or (white if m in [black,rubber] else ink))
def zoom(x,y,w=.65,h=.18,m=alloy):
 rect(x,y,w+.045,h+.038,h/2,.028,smoke);rect(x,y,w+.021,h+.012,h/2,.038,gap)
 for side in [-1,1]:
  cx=x+side*w*.246
  rect(cx,y,w*.488,h-.009,.049,.063,m)
  text(cx,y,.066,'W' if side<0 else 'T',.071,white if m==black else ink)
  for i in range(3):rect(cx+side*(.077+i*.017),y,.008,h*.47,.003,.067,smoke,.063)
def finder(x,y,w=.472):
 rect(x,y,w+.125,.315,.098,.056,alloy);rect(x,y,w,.233,.058,.073,gap)
 rect(x,y,w*.72,.174,.04,.082,smoke);rect(x,y,w*.63,.146,.026,.088,glass)
 disk(x,y,.067,.092,black);disk(x,y,.052,.096,glass);disk(x-.019,y+.019,.013,.1,chrome)
 for j in range(2):disk(x-w*.5-.034,y+.056-j*.112,.023,.065,led if j==0 else red)
def speaker(x,y,rows=4,cols=4):
 for j in range(rows):
  for k in range(cols):
   px=x+(k-(cols-1)*.5)*.058;py=y+(j-(rows-1)*.5)*.058
   if (k-(cols-1)*.5)**2+(j-(rows-1)*.5)**2<=(max(rows,cols)*.55)**2:
    disk(px,py,.021,.017,smoke);disk(px,py,.015,.021,gap)
def dial(x,y,r,marks,m=alloy):
 disk(x,y,r+.018,.039,gap);disk(x,y,r,.093,chrome);disk(x,y,r-.018,.101,m)
 for i in range(48):
  a=i*pi/24
  lathe(x,y,[(r+.003,.042),(r+.003,.086),(r-.005,.094)],smoke,a,a+.042,2)
 for j,t in enumerate(marks):
  a=2*pi*j/len(marks);text(x+sin(a)*r*.667,y+cos(a)*r*.667,.108,t,.054,red if not j else ink if m==alloy else white,-a)
 disk(x,y,r*.292,.105,m)
def pad(r,style,legend):
 m=pearl if brand=='ClearCam' else black if style=='dark' else alloy
 aspect=.78 if brand=='Olympus' else 1
 disk(0,0,r+.017,.024,gap,aspect)
 lathe(0,0,[(r,.021),(r,.04),(r-.011,.051),(r-.022,.053),(r-.03,.043)],chrome,aspect=aspect)
 disk(0,0,r-.026,.035,black,aspect)
 for j in range(4):
  a=j*pi/2;split=.045 if style=='split' else .002
  profile=[(r-.028,.036),(r-.03,.053),(r-.042,.071),(r*.795,.077),(r*.61,.067),(r*.48,.057),(r*.45,.037)]
  lathe(0,0,profile,m,a-pi/4+split,a+pi/4-split,24,aspect)
  px,py=cos(a)*r*.733,sin(a)*r*.733*aspect
  if style=='petal':
   disk(px,py,r*.216,.086,chrome);disk(px,py,r*.186,.091,alloy)
  arrow(px,py,.097 if style=='petal' else .082,a,white if style=='dark' else ink,r*.088)
 disk(0,0,r*.443,.062,gap,aspect)
 disk(0,0,r*.403,.083,black if style=='dark' else alloy,aspect)
 lines=legend.split('/')
 for i,t in enumerate(lines):text(0,(len(lines)-1-2*i)*.032,.091,t,.044 if len(lines)>1 else .053,white if style=='dark' else ink)
def controls():
 if brand=='Sony':
  finder(-1.094,.738,.348);zoom(1.063,.746,.702,.206)
  button(.748,.443,'',.134);text(.748,.302,.024,'MENU',.055)
  button(.748,.183,'',.146,.078);button(1.056,-.782,'',.216,.103)
  text(1.053,-.915,.014,'DEL',.049)
  for j in range(5):disk(1.421,.456-j*.101,.025,.02,smoke)
 elif brand=='Nikon':
  rect(-.657,-.316,1.56,1.462,.093,.022,smoke);rect(-.657,-.316,1.526,1.421,.087,.026,alloy);finder(-.922,.789,.56);zoom(1.014,.774,.693,.226)
  text(.829,.531,.018,'W     T',.062)
  for j,t in enumerate(['DEL','MENU','>']):button(-1.1+j*.419,-.907,t,.266,.116,height=.068)
  speaker(.49,-.699,5,5);rect(1.137,-.097,.019,1.39,.008,.012,smoke);text(.501,.385,.02,'+/-',.067)
 elif brand=='Fujifilm':
  rect(-.006,-.054,3.14,1.784,.115,.023,black,-.045)
  dial(1.115,.55,.279,['AUTO','M','SP1','SP2','N','A','S','P'])
  button(.858,.028,'>',.152,m=smoke,height=.068);button(1.338,.028,'F',.158,m=smoke,height=.068)
  button(.87,-.788,'DISP',.193,.122,smoke,white,.066);button(1.314,-.788,'DEL',.186,.124,smoke,white,.066)
 elif brand=='Samsung':
  finder(-.11,.524,.273);zoom(.943,.514,.596,.169);dial(-.896,.525,.205,['A','M','SC','P','N','S'],black)
  for j,t in enumerate(['LCD','+/-','>']):button(.347,.139-j*.243,t,.163,.136)
  for i in range(6):rect(.634+i*.121,.156,.035,.155,.017,.026,smoke)
 elif brand=='Canon':
  finder(-.598,.824,.326);text(-1.232,.788,.018,'Canon',.122)
  speaker(.964,.816,5,5);rect(1.405,.675,.121,.459,.056,.033,black)
  button(1.405,.801,'>',.136,.173,alloy,None,.075)
  for j,t in enumerate(['+/-','PRINT']):
   x=.924+j*.395;button(x,.284,'',.183);text(x,.448,.024,t,.058,blue if j else ink)
  for j,t in enumerate(['DISP.','MENU']):
   x=.923+j*.401;button(x,-.663,'',.218);text(x,-.872,.021,t,.076)
 elif brand=='Olympus':
  rect(1.049,-.009,1.02,1.61,.135,.009,alloy,-.09);zoom(1.119,.662,.587,.139);speaker(.786,.296,5,4)
  button(.739,.022,'',.126);text(.742,.143,.022,'QUICK',.047)
  dial(1.257,.227,.218,['A','SC','P','M'])
  text(1.04,-.667,.023,'MENU',.053)
 elif brand=='Panasonic':
  rect(-.48,.015,2.18,1.66,.055,.035,black);rect(1.348,.537,.153,.397,.067,.038,smoke);button(1.348,.633,'>',.14,.147,height=.071)
  for j in range(4):
   for k in range(3):disk(.84+k*.069,.645-j*.065,.017,.024,alloy)
  disk(.871,.184,.019,.02,led)
  for x,t in [(.887,'DISPLAY'),(1.277,'Q.MENU')]:
   button(x,-.693,'',.143);text(x,-.551,.022,t,.039)
 elif brand=='Casio':
  zoom(1.088,.729,.691,.151);button(.914,.239,'>',.326,.143);button(1.252,.239,'REC',.318,.143,alloy,red)
  for j,t in enumerate(['MENU','BS']):
   y=-.137-j*.475;button(.672,y,'',.171,.088);text(.679,y+.108,.014,t,.049)
  text(1.085,-.012,.017,'DISP',.059)
 elif brand=='Kodak':
  rect(.036,-.175,1.614,1.39,.087,.025,alloy);finder(-.552,.716,.39);zoom(1.14,.688,.575,.154)
  for x,t in [(.024,'10'),(.441,'+/-')]:button(x,.68,t,.122,.182)
  button(-1.132,.329,'',.156);text(-1.132,.481,.014,'delete')
  button(-1.133,-.681,'',.176,m=red);text(-1.132,-.832,.024,'share')
  rect(1.149,.192,.36,.563,.133,.072,alloy)
  for j,t in enumerate(['menu','review']):
   y=-.301-j*.406;button(1.142,y,'',.366,.151);text(1.142,y-.154,.02,t)
 else:
  zoom(1.024,.664,.696,.203,pearl)
  for j in range(6):disk(.826+.078*j,.396,.019,.024,smoke)
  for j,t in enumerate(['MENU','DISP']):button(.82+j*.407,-.699,t,.308,.16,pearl)
def combine(name,objects):
 bpy.ops.object.select_all(action='DESELECT')
 for o in objects:o.select_set(True)
 bpy.context.view_layer.objects.active=objects[0]
 bpy.ops.object.convert(target='MESH')
 bpy.ops.object.join()
 o=bpy.context.object;o.name=name
 bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
 return o
exec((D/"front.py").read_text())
for num,(brand,(w,h,lcd,x,y,px,py,r)) in enumerate(specs.items()):
 coll=bpy.data.collections.new(brand);sc.collection.children.link(coll)
 H=3.3*h/w;W=min(1.987,lcd*20.32*3.3/w)
 if brand=='Sony':W=1.79
 if brand=='Olympus':W=1.72
 if brand=='Panasonic':W=1.94
 if brand=='Casio':W=1.77
 if brand=='Canon':W=1.828
 B=W*.75
 bezel=.272 if brand in ['Nikon','Kodak','Fujifilm'] else .185
 controls()
 if brand=='Fujifilm':rect(x,y-.015,W+.288,B+.234,.056,.044,black)
 if brand=='Casio':rect(x,y-.019,W+.289,B+.259,.061,.038,smoke)
 rect(x,y-.02,W+bezel,B+.204,.058,.049,black if brand in ['Panasonic','Fujifilm'] else chrome)
 rect(x,y-.02,W+bezel-.023,B+.183,.046,.055,alloy if brand in ['Sony','Nikon','Kodak'] else black)
 rect(x,y,W+.044,B+.043,.019,.062,screen)
 if brand!='Canon':
  text(x-(.617 if brand=='Casio' else 0),y-B*.5-.067,.059,{'Casio':'EXILIM','Kodak':'EasyShare CX7430'}.get(brand,brand.upper()),.073,ink if brand in ['Sony','Nikon','Kodak'] else white)
 fixed=combine(brand+' hardware',list(coll.objects))
 style='petal' if brand in ['Sony','Panasonic'] else 'dark' if brand in ['Samsung','ClearCam'] else 'split' if brand in ['Nikon','Fujifilm'] else 'rocker'
 pad(r,style,{'Canon':'FUNC./SET','Panasonic':'MENU/SET','Fujifilm':'MENU/OK','Olympus':'OK/MENU','Casio':'SET','Sony':''}.get(brand,'OK'))
 moving=combine(brand+' pad',[o for o in coll.objects if o!=fixed])
 moving.location=(px,py,.023 if brand=='Fujifilm' else 0)
 fixed.select_set(True)
 bpy.ops.export_scene.gltf(filepath=str(out/(brand+'.glb')),use_selection=True,export_yup=False,export_format='GLB',export_texcoords=False,export_cameras=False,export_animations=False)
 registry[brand]=dict(width=W,height=H,x=x,y=y,r=r)
 registry[brand]["depth"]=front()
 for o in coll.objects:
  o.location.x+=4*(num%2);o.location.y-=2.8*(num//2)
(D.parent/'src/data/rearFit.json').write_text(json.dumps(registry,indent=2))
sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.use_denoising=True
sc.world=bpy.data.worlds.new('Studio');sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.46,.48,.53,1)
for i,(x,y,power) in enumerate([(-4,4,500),(6,-6,270),(2,-13,340)]):
 l=bpy.data.lights.new('Strip','AREA');l.energy=power;l.shape='RECTANGLE';l.size=5;l.size_y=1.2
 ob=bpy.data.objects.new('Strip',l);sc.collection.objects.link(ob);ob.location=(x,y,6)
cam=bpy.data.cameras.new('Rear comparison');cam.type='ORTHO';cam.ortho_scale=14
o=bpy.data.objects.new('Rear comparison',cam);sc.collection.objects.link(o);sc.camera=o;o.location=(2,-5.6,12)
sc.render.resolution_x=1200;sc.render.resolution_y=2100;sc.render.resolution_percentage=100
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Digicam.blend'),compress=True)
sc.render.filepath=str(D/'proof.png');bpy.ops.render.render(write_still=True)
sc.camera.location.z=-12;sc.camera.rotation_euler.y=pi
for ob in sc.objects:
 if ob.type=='LIGHT':ob.location.z=-6;ob.rotation_euler.y=pi
sc.render.filepath=str(D/'front.png');bpy.ops.render.render(write_still=True)
