# Brushed aluminium, moulded ABS, satin enamel and clear lacquer.
finishes=[
 ('C1C4C6',.84,.31,95),('C5C4BF',.49,.39,1),('D5D4D2',.72,.32,52),
 ('B9BCC0',.54,.36,4),('BFC0C1',.61,.36,2),('BFC7CE',.81,.24,32),
 ('242529',.44,.43,1),('DFC1CC',.79,.29,75),('D2CBC0',.38,.41,1),('E6DBEF',.26,.21,1)]
wordmarks={
 'SONY':('Times New Roman Bold',1.26,1.01),'Nikon':('Arial Bold Italic',1.07,.95),
 'FUJIFILM':('Arial Black',.97,.92),'SAMSUNG':('Arial Black',1.03,1.04),
 'Canon':('Times New Roman Bold',1.08,.93),'OLYMPUS':('Arial Black',1.01,.96),
 'LUMIX':('Arial Bold',1.22,1.03),'EXILIM':('Arial Bold Italic',1.21,1.07),
 'Kodak':('Arial Black',.94,.94),'Cyber-shot':('Arial Bold Italic',1.03,.96),
 'FinePix':('Arial Bold Italic',1.03,.96),'ClearCam':('Arial Black',.95,.94)}
fonts={}
def stamp(o,t):
 family,sx,spacing=wordmarks[t]
 path=fontpath.parent/(family+'.ttf')
 if family not in fonts:fonts[family]=bpy.data.fonts.load(str(path)) if path.exists() else font
 c=o.data;c.font=fonts[family];c.space_character=spacing;c.extrude=.002;c.bevel_depth=.0008;c.bevel_resolution=2;c.resolution_u=6
 o.scale.x=sx
def satin(m,stretch):
 tree=m.node_tree;n=tree.nodes;link=tree.links.new
 shader=n.get('Principled BSDF')
 tex=n.new('ShaderNodeTexCoord');scale=n.new('ShaderNodeVectorMath');scale.operation='MULTIPLY'
 scale.inputs[1].default_value=(1,stretch,1)
 noise=n.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=13 if stretch>5 else 290
 bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.19;bump.inputs['Distance'].default_value=.0006
 link(tex.outputs['Object'],scale.inputs[0]);link(scale.outputs[0],noise.inputs['Vector'])
 link(noise.outputs['Fac'],bump.inputs['Height']);link(bump.outputs[0],shader.inputs['Normal'])
 for j,node in enumerate([tex,scale,noise,bump]):node.location=(-1150+210*j,-200)
 shader.inputs['Coat Weight'].default_value=.24
 shader.inputs['Coat Roughness'].default_value=.16
coat=material('Multi coat','364A64',.09,.062)
bs=coat.node_tree.nodes.get('Principled BSDF')
bs.inputs['Transmission Weight'].default_value=.91
bs.inputs['IOR'].default_value=1.54
bs.inputs['Thin Film Thickness'].default_value=360
def optics():
 # Shaped entrance pupil surrounded by concentric, blackened baffles.
 size=[.302,.263,.301,.218,.232,.244,.248,.267,.288,.258][num]*R
 z=.382 if num in [3,4,6] else .337
 pupil=size*[.53,.43,.49,.61,.58,.44,.66,.46,.59,.55][num]
 for j in range(4):
  a=size*(1-j*.083)
  ring(cx,cy,a,a-size*.085,z-.003*j,black if j%2 else gap,z-.022)
 lathe(cx,cy,[(size*.68,z-.019),(pupil,z-.014),(.00001,z-.014)],screen,n=80)
 for j in range(7):
  a=j*2*pi/7
  pts=[(cx+rad*cos(t+a),cy+rad*sin(t+a),z-.012) for rad,t in [(size*.68,0),(size*.68,.89),(pupil,1.15),(pupil,.27)]]
  mesh('Iris blade',pts,[(0,1,2,3)],black if j%2 else gap)
 lathe(cx,cy,[(size*cos(t*pi/36),z+.052*sin(t*pi/36)) for t in range(19)],coat,n=96)
