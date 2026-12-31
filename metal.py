p='CameraStage.tsx'
s=open(p).read().replace('body.rear ? 0.15 : 0.51','body.rear ? 0.34 : 0.53').replace('body.rear ? -0.105 : 0.1','body.rear ? 0.015 : 0.09').replace('intensity={0.48}', 'intensity={0.21}').replace('position={[4, 6, 6]}','position={[-4, 6, 4]}').replace('intensity={2.1}', 'intensity={1.55}').replace('intensity={12}', 'intensity={2.5}').replace('intensity={0.62}','intensity={0.16}').replace('scale={[14, 7, 1]}','rotation-x={-Math.PI/2} scale={[10, 3, 1]}').replace('intensity={3} position={[-3, 2, 5]} scale={[1, 6, 1]}','intensity={2.1} position={[-3, 3, 5]} rotation-z={-.48} scale={[6, 2.1, 1]}').replace('intensity={2} position={[4, -1, 5]} scale={[2, 5, 1]}','intensity={1.25} position={[4, -1, 5]} rotation-z={-.33} scale={[1, 6, 1]}').replace('intensity={1} position={[0, -4, -3]}','intensity={.4} position={[0, -4, -3]}').replace('shadow-mapSize-width={1024}', 'shadow-normalBias={.006} shadow-bias={-.00015} shadow-radius={3} shadow-mapSize-width={1024}').replace('={-6}', '={-3.3}').replace('={6}', '={3.3}')
open(p,'w').write(s)
p='CameraModel.tsx'
s='import {Contact} from "./Contact";\n'+open(p).read()
a=s.index('      for (let y = 0; y < 512;');b=s.index('    return { label',a)
s=s[:a]+'''      const pixels=g.createImageData(512,512);
      for(let row=0;row<512;row++){
        const brush=(Math.random()-.5)*30
        for(let x=0;x<512;x++){
          const i=(row*512+x)*4
          const tone=196+brush+(Math.random()-.5)*44
          pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=tone
          pixels.data[i+3]=255
        }
      }
      g.putImageData(pixels,0,0)
    });
    grain.colorSpace=THREE.NoColorSpace;
    grain.wrapS=grain.wrapT=THREE.RepeatWrapping
    grain.repeat.set(1.6,1.7)
    grain.anisotropy=8
''' +s[b:]
s=s.replace('metalness={metalness}\n          roughness={roughness}\n          clearcoat={0.5}', '''metalness={metalness*.88}
          roughness={roughness+.134} roughnessMap={maps.grain} bumpMap={maps.grain} bumpScale={.004}
          clearcoat={.16}''').replace('roughness={roughness + 0.09}','roughness={roughness+.18} roughnessMap={maps.grain}').replace('bumpScale={0.0018}','bumpScale={.005}').replace('clearcoat={0.32}','clearcoat={.12}').replace('position={[0, 0, front - 0.005]}','position={[0, 0, front - 0.005]} receiveShadow')
s=s.replace('        {/* thin brushed','''        <Contact w={2*L+.15} h={2*L+.15} r={L+.075} falloff={.112}/>
        {/* thin brushed''').replace('position={[0, 0, -0.153]} rotation','castShadow position={[0, 0, -0.153]} rotation')
s=s.replace('      {/* front face plate','''      <RoundedBox args={[p.w+.004,p.h+.004,p.d]} scale-z={.019} radius={ref?.radius??.15} position-z={-.07}>
       <meshStandardMaterial color="#49484a" metalness={.38} roughness={.53}/>
      </RoundedBox>
      {/* front face plate''')
open(p,'w').write(s)
p='Backplate.tsx'
s='import {Contact} from "./Contact";\n'+open(p).read().replace('silver = "#bdc0c4"','silver = "#a7a7a4"').replace('<RoundedBox position={[x, y, z]}','<RoundedBox castShadow receiveShadow position={[x, y, z]}').replace('color === black ? 0.29 : 0.6','color === black ? 0.18 : 0.78').replace('roughness={0.32}','roughness={0.26}').replace('<group position={[x, y, 0.023]} rotation-z={angle}>','''<group position={[x,y,.014]} rotation-z={angle}>
 <Contact w={w+.015} h={round?w+.015:h+.015} r={round?w*.5:.04} z={-.012} falloff={.045}/>''').replace('w + 0.027','w + .014').replace('h + 0.027','h + .014').replace('color="#27272a"','color="#535154"').replace('r={0.043}', 'r={.043}').replace('<group position={[x, y, 0]} scale-y={sy}>','''<group position={[x,y,0]} scale-y={sy}>
 <Contact w={size+bezel+.036} h={size*.75+.25} r={.05} falloff={.084}/>''').replace('scale={r / 0.32}>','scale={r / 0.32}><Contact w={.66} h={.66} r={.33} falloff={.065}/>').replace('z={0.07}', 'z={0.069}')
open(p,'w').write(s)
