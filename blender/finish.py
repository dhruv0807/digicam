# Brushed aluminium, moulded ABS, satin enamel and clear lacquer.
finishes=[
 ('C6C8C9',.84,.31,95),('A50922',.54,.28,1),('D1D2CD',.72,.32,52),
 ('202B42',.49,.33,4),('C50959',.54,.31,2),('A94437',.81,.24,32),
 ('202327',.44,.43,1),('BBBAB5',.79,.29,75),('135BA7',.32,.31,1),('E6DBEF',.26,.21,1)]
exec((D/'wordmarks.py').read_text())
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
def clearcam_optics():
 # Shaped entrance pupil surrounded by concentric, blackened baffles.
 size=.258*R
 z=.337
 pupil=size*.55
 for j in range(4):
  a=size*(1-j*.083)
  ring(cx,cy,a,a-size*.085,z-.003*j,black if j%2 else gap,z-.022)
 lathe(cx,cy,[(size*.68,z-.019),(pupil,z-.014),(.00001,z-.014)],screen,n=80)
 for j in range(7):
  a=j*2*pi/7
  pts=[(cx+rad*cos(t+a),cy+rad*sin(t+a),z-.012) for rad,t in [(size*.68,0),(size*.68,.89),(pupil,1.15),(pupil,.27)]]
  mesh('Iris blade',pts,[(0,1,2,3)],black if j%2 else gap)
 lathe(cx,cy,[(size*cos(t*pi/36),z+.052*sin(t*pi/36)) for t in range(19)],coat,n=96)
