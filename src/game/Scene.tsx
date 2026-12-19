import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { step, type Run } from './sim/runner';
import type { GameAudio } from './audio';

const palette={stone:'#394950',dark:'#14282d',trim:'#657275',gold:'#d8a453',wood:'#342c27',blue:'#365d75',skin:'#bc9276',teal:'#326b64'};
function mat(color:string,roughness=.85,emissive?:string){return new T.MeshStandardMaterial({color,roughness,...(emissive?{emissive,emissiveIntensity:2}:{})});}
const materials={stone:mat(palette.stone),dark:mat(palette.dark),trim:mat(palette.trim),gold:mat(palette.gold,.35),wood:mat(palette.wood),blue:mat(palette.blue),skin:mat(palette.skin),teal:mat(palette.teal),glow:mat('#ffd898',.3,'#e8a743'),ghost:mat('#92c6bc',.5,'#35655d'),eye:mat('#dffff6',.2,'#70ffde'),black:mat('#091112'),pants:mat('#252b32'),hair:mat('#261d1b')};
function mesh(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;return o;}
function box(parent:T.Group,w:number,h:number,d:number,m:T.Material,x=0,y=0,z=0){const o=mesh(new T.BoxGeometry(w,h,d),m,x,y,z);parent.add(o);return o;}
function ball(parent:T.Group,r:number,m:T.Material,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=mesh(new T.SphereGeometry(r,12,10),m,x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
function cylinder(parent:T.Group,r:number,h:number,m:T.Material,x=0,y=0,z=0,top=r){const o=mesh(new T.CylinderGeometry(top,r,h,8),m,x,y,z);parent.add(o);return o;}
function batch(group:T.Group){group.updateMatrixWorld(true);const buckets=new Map<T.Material,T.BufferGeometry[]>();group.traverse(o=>{if(o instanceof T.Mesh){const material=o.material as T.Material;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);const list=buckets.get(material)??[];list.push(g);buckets.set(material,list);}});const merged=new T.Group();buckets.forEach((list,m)=>{const geometry=mergeGeometries(list,false);if(geometry){const o=mesh(geometry,m);merged.add(o);}list.forEach(g=>g.dispose());});return merged;}
function seeded(n:number){return Math.abs(Math.sin(n*127.1+311.7)*43758.5453)%1;}
function mansion(){const g=new T.Group();
 box(g,22,11,10,materials.stone,0,5.5,-35);box(g,23,.5,11,materials.trim,0,.2,-35);box(g,23,.45,11,materials.trim,0,7.5,-35);
 box(g,8,2,6,materials.stone,0,12,-35);
 for(const x of [-9,9]){box(g,5,16,7,materials.dark,x,8,-32);const roof=mesh(new T.ConeGeometry(4.2,5,4),materials.dark,x,18.5,-32);roof.rotation.y=Math.PI/4;g.add(roof);cylinder(g,.14,3,materials.trim,x,22,-32,.02);}
 const roof=mesh(new T.ConeGeometry(15.9,6,4),materials.dark,0,14,-35);roof.scale.z=.5;roof.rotation.y=Math.PI/4;g.add(roof);
 for(const x of [-9,-5,0,5,9])for(const y of [4,9]){box(g,1.65,2.7,.16,materials.black,x,y,-29.9);box(g,1.2,2.3,.18,materials.glow,x,y,-29.8);box(g,.14,2.8,.22,materials.dark,x,y,-29.65);box(g,1.6,.13,.25,materials.dark,x,y,-29.6);box(g,1.95,.22,.6,materials.trim,x,y-1.5,-29.7);}
 box(g,3.5,5,.3,materials.black,0,2.5,-29.7);box(g,2.9,4.6,.32,materials.wood,0,2.3,-29.5);
 for(let i=0;i<5;i++)box(g,5+i*.65,.25,1.5,materials.trim,0,.12+i*.25,-25.3-i*.8);
 for(const x of [-2.4,2.4])cylinder(g,.24,6,materials.trim,x,3,-27.8);
 box(g,6,.5,3,materials.trim,0,6,-28);const ped=mesh(new T.ConeGeometry(4.2,2,3),materials.stone,0,7,-28);ped.rotation.z=0;ped.rotation.y=Math.PI;ped.scale.z=.4;g.add(ped);
 for(let i=0;i<28;i++){const x=-14+i;box(g,.09,2.6,.1,materials.dark,x,1.3,-23);const spike=mesh(new T.ConeGeometry(.16,.5,4),materials.trim,x,2.8,-23);g.add(spike);}box(g,28,.1,.12,materials.trim,0,1.9,-23);
 for(const x of [-15,15]){box(g,1.3,4,1.3,materials.stone,x,2,-23);ball(g,.35,materials.glow,x,4.3,-23);}
 return batch(g);
}
function character(female=false){const g=new T.Group();const shirt=female?materials.teal:materials.blue;
 const torso=box(g,.65,.85,.42,shirt,0,1.45);torso.rotation.z=.03;
 box(g,.69,.16,.46,materials.wood,0,1.05);box(g,.2,.16,.06,materials.gold,0,1.04,.25);
 ball(g,.28,materials.skin,0,2.1,0,.86,1.1,.9);ball(g,.295,materials.hair,0,2.24,-.03,1,.65,1);box(g,.4,.07,.22,materials.hair,0,2.13,.17);
 if(female){ball(g,.18,materials.hair,0,2.12,-.32,.7,1.5,1);ball(g,.13,materials.hair,0,1.9,-.37,1,1.9,1);}
 box(g,.35,.36,.21,materials.wood,0,1.6,-.33);box(g,.09,.85,.07,materials.gold,-.19,1.45,-.24);box(g,.09,.85,.07,materials.gold,.19,1.45,-.24);
 const limbs:T.Group[]=[];
 for(const side of [-1,1]){const leg=new T.Group();leg.position.set(side*.19,1.04,0);box(leg,.25,.7,.26,materials.pants,0,-.36);box(leg,.27,.2,.42,materials.wood,0,-.8,.08);g.add(leg);limbs.push(leg);}
 for(const side of [-1,1]){const arm=new T.Group();arm.position.set(side*.43,1.78,0);cylinder(arm,.12,.48,shirt,0,-.23);cylinder(arm,.095,.35,materials.skin,0,-.57);ball(arm,.11,materials.skin,0,-.78);g.add(arm);limbs.push(arm);}
 const bodyChildren=g.children.filter(child=>!limbs.includes(child as T.Group));const body=new T.Group();bodyChildren.forEach(child=>body.add(child));g.add(batch(body));
 return {group:g,limbs};
}
function ghost(){const g=new T.Group();const body=mesh(new T.ConeGeometry(.8,2.9,12,5,true),materials.ghost,0,1.6);body.rotation.z=Math.PI;g.add(body);ball(g,.57,materials.ghost,0,3.05,0,.85,1.15,.8);ball(g,.43,materials.black,0,3.05,.28,1,1,.45);for(const x of [-.16,.16])ball(g,.085,materials.eye,x,3.14,.49,1,.6,.6);ball(g,.13,materials.black,0,2.89,.48,.8,1.7,.5);
 for(const side of [-1,1]){const arm=cylinder(g,.15,1.5,materials.ghost,side*.76,2.35,.25,.23);arm.rotation.z=side*-.65;for(let j=0;j<3;j++){const finger=cylinder(g,.035,.46,materials.ghost,side*(1.13+j*.07),1.75,.52,.015);finger.rotation.x=-.7;}}
 return batch(g);}
function scenery(){const g=new T.Group();for(let i=0;i<60;i++){const side=i%2?1:-1;const x=side*(6+seeded(i)*19);const z=8-seeded(i+80)*145;const h=5+seeded(i+4)*9;const trunk=cylinder(g,.45,h,materials.dark,x,h/2,z,.17);trunk.rotation.z=side*.09;
 for(let j=0;j<3;j++){const branch=cylinder(g,.14,3+j*.5,materials.dark,x+side*(j*.6+.5),h*.6+j,z,.035);branch.rotation.z=side*(-.8-j*.2);}
 if(i%3===0){box(g,.85,1.5,.3,materials.stone,side*(5+seeded(i+12)*3),.65,z);box(g,1.1,.25,.4,materials.trim,side*(5+seeded(i+12)*3),1.4,z);}}
 for(let i=0;i<120;i++){const side=i%2?1:-1;ball(g,.18+seeded(i)*.4,materials.stone,side*(4.4+seeded(i+8)*7),.12,10-seeded(i+40)*140,1,.55,1.3);}
 for(let i=0;i<10;i++){const z=7-i*14;for(const x of [-4.8,4.8]){cylinder(g,.09,3.4,materials.dark,x,1.7,z);box(g,.4,.6,.4,materials.dark,x,3.3,z);box(g,.24,.4,.24,materials.glow,x,3.3,z);const cap=mesh(new T.ConeGeometry(.36,.3,4),materials.trim,x,3.75,z);g.add(cap);}}
 return batch(g);}
function groundTexture(){const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const c=canvas.getContext('2d')!;c.fillStyle='#344047';c.fillRect(0,0,256,256);for(let i=0;i<5000;i++){const v=35+seeded(i)*45;c.fillStyle=`rgba(${v},${v+7},${v+9},.4)`;c.fillRect(seeded(i+2)*256,seeded(i+4)*256,seeded(i+6)*5+1,seeded(i+9)*3+1);}for(let row=0;row<8;row++)for(let col=0;col<4;col++){c.strokeStyle='#1d292e';c.lineWidth=2;c.strokeRect(col*64+(row%2)*32,row*32,64,32);}const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,36);tex.colorSpace=T.SRGBColorSpace;return tex;}
function obstacle(kind:string){const g=new T.Group();if(kind==='coin'){const o=mesh(new T.CylinderGeometry(.3,.3,.09,12),materials.gold);o.rotation.x=Math.PI/2;g.add(o);const ring=mesh(new T.TorusGeometry(.21,.025,4,12),materials.glow,0,0,.06);g.add(ring);g.position.y=1;}
 else if(kind==='gift'){box(g,.62,.62,.62,materials.teal,0,.6);box(g,.12,.7,.65,materials.glow,0,.6);box(g,.66,.12,.66,materials.gold,0,.6);ball(g,.15,materials.glow,0,1);}
 else if(kind==='log'){const o=cylinder(g,.42,2.15,materials.wood,0,.43);o.rotation.z=Math.PI/2;box(g,1.8,.09,.5,materials.dark,0,.6);}
 else if(kind==='gate'){for(const x of [-.9,.9])box(g,.2,2.6,.25,materials.stone,x,1.3);box(g,2.1,.65,.4,materials.wood,0,2);for(const x of [-.6,0,.6])box(g,.12,.6,.12,materials.trim,x,1.6);}
 else if(kind==='pit'){box(g,2.15,.06,2.8,materials.black,0,.005);for(const x of [-1.15,1.15])box(g,.16,.2,3,materials.stone,x,.08);}
 else if(kind==='cart'){box(g,1.7,1.1,1.5,materials.wood,0,.9);for(const x of [-.85,.85])for(const z of [-.55,.55]){const wheel=mesh(new T.TorusGeometry(.38,.1,5,10),materials.dark,x,.4,z);wheel.rotation.y=Math.PI/2;g.add(wheel);}box(g,1.6,.12,1.6,materials.trim,0,1.5);}
 else {box(g,1.4,1.7,.5,materials.stone,0,.85);ball(g,.7,materials.stone,0,1.7,0,1,.65,.36);box(g,.12,.55,.06,materials.trim,0,1.3,.3);box(g,.4,.1,.06,materials.trim,0,1.4,.3);}
 return batch(g);}
interface Props{run:Run;character:'male'|'female';audio:GameAudio;onUpdate:()=>void;onReady:()=>void;onError:()=>void}
function World({run,character:chosen,audio,onUpdate,onReady}:Props){const ready=useRef(0);const update=useRef(0);const lastPhase=useRef(run.phase);const introSting=useRef(false);
 const objects=useMemo(()=>{const root=new T.Group();const house=mansion();root.add(house);const trees=scenery();trees.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=false;});root.add(trees);house.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=false;});
 const texture=groundTexture();const floor=mesh(new T.PlaneGeometry(8.7,180),new T.MeshStandardMaterial({map:texture,roughness:.95}),0,-.08,-65);floor.rotation.x=-Math.PI/2;root.add(floor);
 const earth=mesh(new T.PlaneGeometry(130,180),new T.MeshStandardMaterial({map:texture,color:'#607879',roughness:1}),0,-.18,-65);earth.rotation.x=-Math.PI/2;root.add(earth);
 const male=character(false),female=character(true),spirit=ghost();root.add(male.group,female.group,spirit);
 const relic=mesh(new T.OctahedronGeometry(.4),materials.glow,0,1.6,-25);root.add(relic);
 const pools=new Map<string,T.Group[]>();for(const kind of ['coin','gift','log','gate','pit','stone','cart']){const pool=[];for(let i=0;i<(kind==='coin'?65:8);i++){const o=obstacle(kind);o.visible=false;root.add(o);pool.push(o);}pools.set(kind,pool);}
 const positions=new Float32Array(120*3);for(let i=0;i<120;i++){positions[i*3]=(seeded(i)*2-1)*25;positions[i*3+1]=seeded(i+3)*10;positions[i*3+2]=-seeded(i+9)*100;}const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(positions,3));const particles=new T.Points(geom,new T.PointsMaterial({color:'#8ab9ae',size:.05,transparent:true,opacity:.55}));root.add(particles);
 return{root,house,trees,texture,male,female,spirit,relic,pools,particles};},[]);
 useFrame(({camera,gl},delta)=>{const dt=Math.min(delta,.05);step(run,dt);if(run.phase!==lastPhase.current){lastPhase.current=run.phase;onUpdate();}
 const t=run.phase==='menu'?performance.now()/1000:run.time;const active=chosen==='male'?objects.male:objects.female;const other=chosen==='male'?objects.female:objects.male;
 const menu=run.phase==='menu';const intro=run.phase==='intro';const caught=run.phase==='caught'||run.phase==='over';
 objects.house.visible=menu||intro;objects.relic.visible=intro;objects.relic.rotation.y=t*2;
 if(menu){objects.male.group.position.set(5,0,-8);objects.female.group.position.set(7,0,-9);objects.spirit.position.set(8,3,-21);camera.position.set(15+Math.sin(t*.08)*.8,7,15);camera.lookAt(-3,5,-26);}
 else if(intro){const progress=Math.min(t/5,1);active.group.position.set(-.7,0,-18-progress*5);other.group.position.set(.8,0,-19-progress*4);objects.spirit.position.set(0,Math.sin(t*3)*.2,t<5?-30:-25+(t-5)*2);camera.position.set(5,3.5,-10-t*.45);camera.lookAt(0,2,-24);if(t>5&&!introSting.current){audio.play('ghost');introSting.current=true;}if(t<.1)audio.play('creak');}
 else {active.group.position.set(run.x,run.y+(caught?Math.min(run.time,2)*1.7:0),0);other.group.position.set(0,0,4);other.group.visible=false;objects.spirit.position.set(run.x*.7,Math.sin(t*3)*.18+(caught?run.time*.9:0),caught?1:5-run.danger*3);camera.position.lerp(new T.Vector3(run.x*.35,4.6+run.y*.22,9),1-Math.exp(-6*dt));camera.lookAt(run.x*.25,1.5,-13);if(run.shake>0)camera.position.x+=Math.sin(t*75)*run.shake*.3;objects.texture.offset.y=-run.distance/5;objects.trees.position.z=run.distance%14;}
 if(menu||intro){objects.male.group.visible=true;objects.female.group.visible=true;}
 active.group.rotation.y=menu?-.35:Math.PI;other.group.rotation.y=menu?-.35:Math.PI;
 const running=run.phase==='running'||intro&&t>6;
 for(const model of [objects.male,objects.female]){const swing=running?Math.sin(t*15)*.7:Math.sin(t*1.7)*.04;model.limbs.forEach((limb,i)=>{limb.rotation.x=swing*(i%2?1:-1);});model.group.scale.y=model===active&&run.slide>0?.52:1;model.group.rotation.z=model===active&&caught?Math.min(run.time*.3,.6):0;}
 objects.spirit.rotation.z=Math.sin(t*2)*.07;objects.spirit.scale.setScalar(1+Math.sin(t*3)*.025);
 const indices=new Map<string,number>();objects.pools.forEach(pool=>pool.forEach(o=>{o.visible=false;}));
 if(!menu&&!intro)for(const item of run.items){if(item.taken)continue;const index=indices.get(item.kind)??0;const o=objects.pools.get(item.kind)?.[index];indices.set(item.kind,index+1);if(!o)continue;o.visible=true;o.position.set(item.lane*2.5,item.kind==='coin'?1.1:0,-(item.z-run.distance));o.rotation.y=item.kind==='coin'||item.kind==='gift'?t*2:0;}
 objects.particles.position.y=Math.sin(t*.2)*.5;
 if(run.phase==='running'&&t-audio.lastStep>.32){audio.lastStep=t;audio.play('step');}
 while(run.events.length){const event=run.events.shift();if(event)audio.play(event);}
 update.current+=dt;if(update.current>.1){update.current=0;onUpdate();}
 if(ready.current<2){ready.current++;if(ready.current===2){gl.domElement.parentElement?.setAttribute('data-scene-ready','true');onReady();}}
 });
 return <><color attach="background" args={['#081519']}/><fog attach="fog" args={['#0e2429',22,115]}/><Environment resolution={64}><Lightformer intensity={1.4} color="#9db9d8" position={[0,12,0]} scale={[40,40,1]} rotation-x={Math.PI/2}/><Lightformer intensity={.7} color="#547e7f" position={[-15,4,-5]} scale={[25,20,1]} rotation-y={Math.PI/2}/></Environment><directionalLight position={[10,18,3]} color="#a9cbef" intensity={2.5} castShadow shadow-mapSize={[1024,1024]} shadow-normalBias={.06} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-45} shadow-camera-far={100}/><pointLight position={[0,4,-25]} color="#f7b768" intensity={20} distance={25}/><pointLight position={[0,3,2]} color="#80d0bd" intensity={8} distance={14}/><Stars radius={100} depth={20} count={500} factor={2} fade speed={.1}/><mesh position={[18,27,-70]}><sphereGeometry args={[3,24,16]}/><meshBasicMaterial color="#c2d7d5"/></mesh><primitive object={objects.root}/><EffectComposer multisampling={0}><Bloom luminanceThreshold={1} intensity={.55} mipmapBlur/><Vignette darkness={.55} offset={.15}/><ToneMapping mode={ToneMappingMode.ACES_FILMIC}/></EffectComposer></>;
}
export default function Scene(props:Props){return <Canvas shadows dpr={[1,1.25]} camera={{fov:55,near:.5,far:130}} gl={{antialias:true,powerPreference:'high-performance'}} fallback={<div className="webgl-fallback">Your browser doesn’t support WebGL. Try Chrome with hardware acceleration enabled.</div>} onCreated={({gl})=>{gl.domElement.addEventListener('webglcontextlost',props.onError);}}><World {...props}/></Canvas>;}
