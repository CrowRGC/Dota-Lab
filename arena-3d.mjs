import {createArenaEffectPool} from './arena-effect-pool.mjs';
import * as THREE from './vendor/three.module.min.js';
import {ARENA_SKILL_VFX,ARENA_ATTACK_VFX} from './arena-vfx-data.mjs';
import {getTextureAsset} from './arena-model-data.mjs';

// A rendering layer only. Logical coordinates, hit timing and damage stay in
// arena-engine.mjs. Model data is supplied by the actual Warcraft asset adapter.
const SIDES=['a','b'];
const UNIT=20,WIDTH=1000,HEIGHT=560;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Number(n)||0));
const world=(x,y)=>new THREE.Vector3((x-WIDTH/2)/UNIT,0,(y-HEIGHT/2)/UNIT);
const colors={a:0xd9ed86,b:0xf0a28e};

export function createArena3D({canvas,overlay,reducedMotion=false,modelFactory=null,effectFactory=null,onStatus=()=>{}}={}){
 if(!canvas||!overlay)throw new Error('The 3D arena needs a canvas and label overlay.');
 let renderer;
 try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'});}
 catch(error){throw new Error('WebGL is unavailable in this browser. '+(error?.message||''));}
 renderer.setPixelRatio(1);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x102720);
 scene.fog=new THREE.Fog(0x19362b,70,130);
 const camera=new THREE.OrthographicCamera(-32,32,20,-20,.1,180);
 const raycaster=new THREE.Raycaster(),ndc=new THREE.Vector2(),groundPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),intersection=new THREE.Vector3();
 const geometries=new Set(),materials=new Set(),units={},pickTargets=[],visuals=[],seenEvents=new Set(),beamTextures=new Map();
 let preparingEffects=false;
 const effectPool=createArenaEffectPool(spec=>effectFactory({THREE,gl:renderer.getContext(),path:spec.path,side:spec.side}));
 let disposed=false,builds={},last=null,previousTime=0,mode='classic',zoom=1,sceneWidth=0,sceneHeight=0,loadGeneration=0,moveAt=-100;
 const geometry=g=>(geometries.add(g),g),material=m=>(materials.add(m),m);
 const surface=(color,options={})=>material(new THREE.MeshStandardMaterial({color,roughness:.95,metalness:0,flatShading:true,...options}));
 const unlit=(color,options={})=>material(new THREE.MeshBasicMaterial({color,toneMapped:false,...options}));
 const mesh=(g,m,parent=scene)=>{const value=new THREE.Mesh(g,m);parent.add(value);return value;};
 function seeded(seed){let n=seed;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
 const rand=seeded(7071);

 scene.add(new THREE.HemisphereLight(0xe4f0ce,0x263e2b,2.1));
 const sun=new THREE.DirectionalLight(0xffecc9,3.2);sun.position.set(-18,42,18);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-36,right:36,top:25,bottom:-25,near:1,far:90});
 sun.shadow.normalBias=.035;sun.shadow.bias=-.0002;scene.add(sun);
 const fill=new THREE.DirectionalLight(0xa6c9c6,.7);fill.position.set(25,18,-20);scene.add(fill);
 const grass=surface(0x4a6841),earth=surface(0x374b32),edge=surface(0x263e2b),stone=surface(0x7d836b),stoneLight=surface(0x979b7e);
 const slab=mesh(geometry(new THREE.BoxGeometry(56,1,34)),earth);slab.position.y=-.62;slab.receiveShadow=true;
 const ground=mesh(geometry(new THREE.PlaneGeometry(56,34)),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.1;ground.receiveShadow=true;
 // A low-cost quilt of flat grass tones gives the arena depth without textures.
 const patchGeo=geometry(new THREE.PlaneGeometry(1,1));
 const patchMats=[0x47653d,0x506f43,0x4c6b3f,0x587347].map(c=>surface(c));
 for(let i=0;i<80;i++){
  const patch=mesh(patchGeo,patchMats[i%patchMats.length]);patch.rotation.x=-Math.PI/2;patch.rotation.z=rand()*Math.PI;
  patch.position.set((rand()-.5)*53,-.095,(rand()-.5)*31);patch.scale.set(1+rand()*5,1+rand()*3,1);patch.receiveShadow=true;
 }
 // Training lanes and ring are visual markings. They do not add obstacles.
 const path=mesh(geometry(new THREE.PlaneGeometry(50,5.3)),surface(0x827d5f));path.rotation.x=-Math.PI/2;path.position.y=-.075;path.receiveShadow=true;
 const center=mesh(geometry(new THREE.CircleGeometry(7.5,48)),surface(0x87836c));center.rotation.x=-Math.PI/2;center.position.y=-.065;center.receiveShadow=true;
 const circle=mesh(geometry(new THREE.RingGeometry(7.25,7.44,64)),surface(0xb7b28d));circle.rotation.x=-Math.PI/2;circle.position.y=-.05;
 const paverGeo=geometry(new THREE.BoxGeometry(1.15,.09,1));
 for(let i=0;i<46;i++){
  const angle=i/46*Math.PI*2,paver=mesh(paverGeo,i%3?stone:stoneLight);paver.position.set(Math.cos(angle)*8.1,-.005,Math.sin(angle)*8.1);paver.rotation.y=-angle;paver.receiveShadow=true;
 }
 const flagGeo=geometry(new THREE.BoxGeometry(.12,3,.12)),flagClothGeo=geometry(new THREE.BoxGeometry(1.2,.9,.07));
 for(const [x,z,side] of [[-25,-13,'a'],[-25,13,'a'],[25,-13,'b'],[25,13,'b']]){
  const pole=mesh(flagGeo,surface(0x4b4030));pole.position.set(x,1.45,z);pole.castShadow=true;
  const flag=mesh(flagClothGeo,surface(colors[side]));flag.position.set(x+.6,2.5,z);flag.castShadow=true;
 }
 // Perimeter scenery remains outside the engine's full walkable rectangle.
 const trunkGeo=geometry(new THREE.CylinderGeometry(.22,.38,2.2,6)),trunkMat=surface(0x514b32);
 const foliageGeo=geometry(new THREE.ConeGeometry(1.8,3.9,7)),foliageMats=[0x284c36,0x355d39,0x3e633f].map(c=>surface(c));
 const rockGeo=geometry(new THREE.IcosahedronGeometry(1,0)),rockMats=[0x606a5a,0x747b65,0x535f50].map(c=>surface(c));
 for(let i=0;i<28;i++){
  let x,z;if(i<20){x=(rand()-.5)*53;z=(i%2?1:-1)*(15.5+rand()*1.8);}else{x=(i%2?1:-1)*(26.7+rand()*.5);z=(rand()-.5)*26;}
  const scale=.75+rand()*.6;
  const trunk=mesh(trunkGeo,trunkMat);trunk.position.set(x,.85,z);trunk.scale.setScalar(scale);trunk.castShadow=true;
  const foliage=mesh(foliageGeo,foliageMats[i%3]);foliage.position.set(x,3.3*scale,z);foliage.scale.setScalar(scale);foliage.castShadow=true;
  if(i%2===0){const upper=mesh(foliageGeo,foliageMats[(i+1)%3]);upper.position.set(x,4.7*scale,z);upper.scale.setScalar(scale*.68);upper.castShadow=true;}
 }
 for(let i=0;i<24;i++){
  const rock=mesh(rockGeo,rockMats[i%3]),horizontal=i%2===0;
  rock.position.set(horizontal?(rand()-.5)*52:(i%4?27:-27),.1,horizontal?(i%4?15.3:-15.3):(rand()-.5)*26);
  rock.scale.set(.4+rand()*.7,.35+rand()*.8,.5+rand()*.7);rock.rotation.set(rand(),rand()*3,rand());rock.castShadow=true;rock.receiveShadow=true;
 }
 const terrainBatches=[];
 const terrainGroups=new Map();
 for(const object of [...scene.children])if(object.isMesh){const key=object.geometry.uuid+':'+object.material.uuid;const group=terrainGroups.get(key)||[];group.push(object);terrainGroups.set(key,group);}
 for(const objects of terrainGroups.values())if(objects.length>1){
  const batch=new THREE.InstancedMesh(objects[0].geometry,objects[0].material,objects.length);
  objects.forEach((object,index)=>{object.updateMatrix();batch.setMatrixAt(index,object.matrix);batch.castShadow ||= object.castShadow;batch.receiveShadow ||= object.receiveShadow;scene.remove(object);});
  batch.instanceMatrix.needsUpdate=true;scene.add(batch);terrainBatches.push(batch);
 }
 const moveMarker=mesh(geometry(new THREE.RingGeometry(.65,.78,40)),unlit(0xe1f69a,{transparent:true,opacity:.9,depthWrite:false}));moveMarker.rotation.x=-Math.PI/2;moveMarker.position.y=.045;moveMarker.visible=false;

 function makeLabel(side){
  const label=document.createElement('div');label.className='arena-3d-world-label arena-3d-world-label-'+side;label.dataset.arenaWorldLabel=side;
  const name=document.createElement('strong'),status=document.createElement('small');
  const hp=document.createElement('span'),mana=document.createElement('span'),hpFill=document.createElement('i'),manaFill=document.createElement('i');
  hp.className='arena-3d-world-hp';mana.className='arena-3d-world-mana';hp.append(hpFill);mana.append(manaFill);label.append(name,hp,mana,status);overlay.append(label);
  return {label,name,status,hpFill,manaFill};
 }
 function createUnit(side){
  const root=new THREE.Group();scene.add(root);
  const shadow=mesh(geometry(new THREE.CircleGeometry(1.12,24)),unlit(0x102218,{transparent:true,opacity:.28,depthWrite:false}),root);shadow.rotation.x=-Math.PI/2;shadow.position.y=.018;
  const ring=mesh(geometry(new THREE.RingGeometry(1.24,1.38,40)),unlit(colors[side],{transparent:true,opacity:.95,side:THREE.DoubleSide}),root);ring.rotation.x=-Math.PI/2;ring.position.y=.035;
  const hit=mesh(geometry(new THREE.CylinderGeometry(3.35,3.35,5.3,12)),unlit(0xffffff,{transparent:true,opacity:0,depthWrite:false}),root);hit.position.y=2.65;hit.userData.side=side;pickTargets.push(hit);
  const stun=mesh(geometry(new THREE.TorusGeometry(.8,.055,4,24)),unlit(0xffdf74),root);stun.position.y=4.8;stun.rotation.x=Math.PI/2;stun.visible=false;
  return {root,ring,hit,stun,...makeLabel(side),model:null,state:'loading',error:null,previous:null,lastAttack:-100,lastCast:-100};
 }
 SIDES.forEach(side=>units[side]=createUnit(side));

 function updateCamera(){
  camera.position.copy(mode==='top'?new THREE.Vector3(0,70,.01):new THREE.Vector3(0,44,40));camera.lookAt(0,.5,0);camera.updateMatrixWorld(true);
  const aspect=sceneWidth/Math.max(1,sceneHeight);let halfX=0,halfY=0;
  // Fit the training ground, allowing the forest edge to extend into the frame.
  for(const x of [-26,26])for(const z of [-14.7,14.7])for(const y of [0,5.3]){
   const p=new THREE.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse);halfX=Math.max(halfX,Math.abs(p.x));halfY=Math.max(halfY,Math.abs(p.y));
  }
  const half=Math.max(halfY,halfX/aspect)*1.045/zoom;
  camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
 }
 function resize(){
  if(disposed)return;
  const r=canvas.getBoundingClientRect(),width=Math.round(r.width),height=Math.round(r.height);
  if(width<1||height<1)return;
  if(sceneWidth!==width||sceneHeight!==height){sceneWidth=width;sceneHeight=height;renderer.setSize(width,height,false);updateCamera();}
  if(last)draw(last,false);
 }
 function project(position){
  const p=position.clone().project(camera);return {x:(p.x*.5+.5)*sceneWidth,y:(-.5*p.y+.5)*sceneHeight,visible:p.z>=-1&&p.z<=1};
 }
 function disposeModel(unit){if(unit.model){unit.root.remove(unit.model.group);unit.model.dispose?.();unit.model=null;}}
 async function setBuilds(next={}){
  const generation=++loadGeneration;builds=next;reset();preparingEffects=true;
  const work=SIDES.map(async side=>{
   const unit=units[side];disposeModel(unit);unit.name.textContent=next[side]?.name||next[side]?.heroId||side.toUpperCase();unit.state='loading';unit.error=null;
   if(typeof modelFactory!=='function'){unit.state='error';unit.error='No Warcraft model adapter was supplied.';return;}
   try{
    const model=await modelFactory({THREE,gl:renderer.getContext(),heroId:next[side]?.heroId,attackType:next[side]?.attackType,side});
    if(disposed||generation!==loadGeneration){model?.dispose?.();return;}
    if(!model?.group?.isObject3D)throw new Error('The hero model adapter did not return a 3D group.');
    unit.model=model;unit.root.add(model.group);unit.state='ready';
    model.group.traverse(object=>{if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}});
   }catch(error){if(disposed||generation!==loadGeneration)return;unit.state='error';unit.error=String(error?.message||error);}
   finally{if(!disposed&&generation===loadGeneration){onStatus(getModelStatus());if(last)draw(last,false);}}
  });
  await Promise.all(work);
  if(disposed||generation!==loadGeneration)return getModelStatus();
  const warm=[];
  for(const side of SIDES){
   const build=next[side],projectile=ARENA_ATTACK_VFX[build?.heroId];
   if(build?.attackType==='ranged'&&projectile?.path)warm.push({path:projectile.path,side,count:2});
   for(const skill of build?.skills||[])if(skill.rank>0)for(const effect of ARENA_SKILL_VFX[skill.id]?.effects||[])if(effect.path)warm.push({path:effect.path,side,count:effect.repeatAlongPath?3:2});
  }
  if(typeof effectFactory==='function')await effectPool.prepare(warm);
  if(!disposed&&generation===loadGeneration){preparingEffects=false;onStatus(getModelStatus());if(last)draw(last,false);}
  return getModelStatus();
 }
 function getModelStatus(){return Object.fromEntries(SIDES.map(side=>[side,{state:preparingEffects&&units[side].state==='ready'?'loading':units[side].state,error:units[side].error}]));}
 function spawnDamage(event,snapshot){
  const target=snapshot.fighters[event.target];if(!target)return;
  const text=document.createElement('span');text.className='arena-3d-floating-damage'+(event.critical?' arena-3d-critical':'');text.textContent=(event.critical?'CRIT ':'')+Math.round(event.damage);overlay.append(text);
  visuals.push({kind:'damage',text,time:event.time,duration:.85,end:world(target.x,target.y)});
 }
 function removeVisual(effect){
  if(effect.model){scene.remove(effect.model.group);effectPool.release(effect.model);}
  if(effect.mesh){scene.remove(effect.mesh);effect.mesh.geometry.dispose();geometries.delete(effect.mesh.geometry);effect.mesh.material.dispose();materials.delete(effect.mesh.material);}
  effect.text?.remove();effect.removed=true;
 }
 function projectileDuration(source,target,speed,fallback=.45){
  const seconds=Math.hypot(source.x-target.x,source.y-target.y)/.45/Math.max(1,Number(speed)||0);
  return speed?clamp(seconds,.12,1.5):fallback;
 }
 function spawnModelEffect(definition,event,snapshot){
  if(typeof effectFactory!=='function'||!definition?.path)return;
  const source=snapshot.fighters[event.side],target=snapshot.fighters[event.target];if(!source||!target)return;
  const attachment=definition.attachment||'target';
  const duration=attachment==='projectile'?projectileDuration(source,target,definition.travelSpeed??definition.speed,Number(definition.duration)||.5):Math.max(.15,Number(definition.duration)||1.2);
  const model=effectPool.acquire({path:definition.path,side:event.side});if(!model)return;
  const effect={kind:'model',definition,side:event.side,target:event.target,time:event.time+(Number(definition.start)||0),duration,model,removed:false,priorAge:0,source:world(source.x,source.y),end:world(target.x,target.y)};
  visuals.push(effect);scene.add(model.group);
  // reset() restores its original scale before an instance is borrowed again.
  model.group.scale.multiplyScalar(Number(definition.scale)||1);
 }
 function beamTexture(path){
  const descriptor=getTextureAsset(path),url=descriptor?.pngUrl||(/\.(png|jpe?g|webp)$/i.test(descriptor?.url||'')?descriptor.url:null);
  if(!url)return null;
  if(!beamTextures.has(url)){
   const texture=new THREE.TextureLoader().load(url,()=>{if(disposed)texture.dispose();else if(last)draw(last,false);},undefined,()=>{});
   texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;beamTextures.set(url,texture);
  }
  return beamTextures.get(url);
 }
 function spawnBeam(definition,event,snapshot){
  const texture=beamTexture(definition?.texturePath);if(!texture)return;
  const source=snapshot.fighters[event.side],target=snapshot.fighters[event.target];if(!source||!target)return;
  const data=definition.color||[1,1,1,1],components=Array.isArray(data)?data:[data.r??1,data.g??1,data.b??1,data.a??1];
  const rgb=components.slice(0,3).map(n=>Number(n)>1?Number(n)/255:Number(n));
  const g=geometry(new THREE.BufferGeometry());g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(18),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,0,1,3,0,0,1,3,1,3,0]),2));
  const m=unlit(new THREE.Color(...rgb),{map:texture,side:THREE.DoubleSide,transparent:true,opacity:components[3]??1,blending:THREE.AdditiveBlending,depthWrite:false});
  const beam=mesh(g,m);beam.frustumCulled=false;
  visuals.push({kind:'beam',mesh:beam,definition,side:event.side,target:event.target,time:event.time+(Number(definition.start)||0),duration:Math.max(.15,Number(definition.duration)||.55),alpha:components[3]??1});
 }
 function updateEffects(snapshot){
  const now=snapshot.time||0;
  for(const event of snapshot.events||[]){
   if(seenEvents.has(event.id))continue;seenEvents.add(event.id);
   if(event.type==='cast'){
    units[event.side].lastCast=event.time;
    if(now-event.time<1){
     const profile=ARENA_SKILL_VFX[event.skillId];
     for(const definition of profile?.effects||[]){
      if(definition.repeatAlongPath){
       const source=snapshot.fighters[event.side],target=snapshot.fighters[event.target],distance=Math.hypot(source.x-target.x,source.y-target.y),spacing=Math.max(20,(Number(definition.spacing)||150)*.45),steps=Math.min(12,Math.max(1,Math.ceil(distance/spacing)));
       for(let step=1;step<=steps;step++){
        const t=step/steps,travel=distance/.45/Math.max(1,Number(definition.travelSpeed)||2000);
        spawnModelEffect({...definition,attachment:'point',point:{x:source.x+(target.x-source.x)*t,y:source.y+(target.y-source.y)*t},start:(Number(definition.start)||0)+travel*t},event,snapshot);
       }
      }else spawnModelEffect(definition,event,snapshot);
     }
     if(profile?.lightning)spawnBeam(profile.lightning,event,snapshot);
    }
   }
   if(['attack','critical','spell','poison'].includes(event.type)&&event.damage>0){
    if(event.type==='attack'||event.type==='critical'){
     units[event.side].lastAttack=event.time;
     const source=snapshot.fighters[event.side],target=snapshot.fighters[event.target],projectile=ARENA_ATTACK_VFX[source.heroId];
     if(source.attackType==='ranged'&&projectile?.path&&target&&now-event.time<.8)spawnModelEffect({...projectile,attachment:'projectile'},event,snapshot);
    }
    if(now-event.time<.8)spawnDamage(event,snapshot);
   }
  }
  if(seenEvents.size>250){seenEvents.clear();for(const e of snapshot.events||[])seenEvents.add(e.id);}
  while(visuals.length>40)removeVisual(visuals.shift());
  for(let i=visuals.length-1;i>=0;i--){
   const effect=visuals[i],age=now-effect.time,t=Math.max(0,age/effect.duration);
   if(age>=effect.duration){removeVisual(effect);visuals.splice(i,1);continue;}
   if(effect.kind==='damage'){
    const anchor=effect.end.clone();anchor.y=4.7+(reducedMotion?0:Math.max(0,age)*2.7);const pos=project(anchor);
    effect.text.style.left=pos.x+'px';effect.text.style.top=pos.y+'px';effect.text.style.opacity=String(Math.min(1,(1-t)*2));
   }else if(effect.kind==='model'&&effect.model){
    const model=effect.model,definition=effect.definition,source=snapshot.fighters[effect.side],target=snapshot.fighters[effect.target];
    model.group.visible=age>=0;
    if(age<0)continue;
    if(definition.attachment==='projectile'){
     const start=effect.source.clone(),end=effect.end.clone();start.y=2.1;end.y=1.65;model.group.position.lerpVectors(start,end,t);
     if(definition.arc)model.group.position.y+=Math.sin(t*Math.PI)*effect.source.distanceTo(effect.end)*Number(definition.arc);
     model.group.rotation.y=Math.atan2(end.x-start.x,end.z-start.z);
    }else{
     const point=definition.attachment==='point'?definition.point:definition.attachment==='source'?source:target;model.group.position.copy(world(point.x,point.y));model.group.position.y=Number(definition.height)||0;
    }
    model.update?.({time:age,age,delta:Math.max(0,age-effect.priorAge),facing:model.group.rotation.y});effect.priorAge=age;
   }else if(effect.kind==='beam'){
    const source=snapshot.fighters[effect.side],target=snapshot.fighters[effect.target],start=world(source.x,source.y),end=world(target.x,target.y);start.y=(Number(effect.definition.sourceHeight)||85)*.0225;end.y=(Number(effect.definition.targetHeight)||85)*.0225;if(effect.definition.attachment==='sky-target'){start.copy(end);start.y=14;}
    effect.mesh.visible=age>=0;if(age<0)continue;
    const direction=end.clone().sub(start),mid=start.clone().add(end).multiplyScalar(.5),towardCamera=camera.position.clone().sub(mid),width=direction.clone().cross(towardCamera).normalize().multiplyScalar((Number(effect.definition.width)||35)*.0225*.5);
    const a=start.clone().sub(width),b=start.clone().add(width),c=end.clone().sub(width),d=end.clone().add(width);
    effect.mesh.geometry.attributes.position.array.set([...a.toArray(),...b.toArray(),...c.toArray(),...b.toArray(),...d.toArray(),...c.toArray()]);effect.mesh.geometry.attributes.position.needsUpdate=true;
    const hold=Math.max(0,Number(effect.definition.hold)||0),fade=Math.max(.01,Number(effect.definition.fade)||effect.duration-hold);effect.mesh.material.opacity=effect.alpha*(age<=hold?1:Math.max(0,1-(age-hold)/fade));
   }
  }
 }
 function draw(snapshot,advance=true){
  if(disposed||!snapshot?.fighters)return;
  last=snapshot;if(sceneWidth===0||sceneHeight===0)resize();
  if(sceneWidth===0||sceneHeight===0)return;
  if(snapshot.time<previousTime)reset();previousTime=snapshot.time;
  updateEffects(snapshot);
  for(const side of SIDES){
   const f=snapshot.fighters[side],enemy=snapshot.fighters[side==='a'?'b':'a'],unit=units[side];
   const p=world(f.x,f.y),prior=unit.previous||{x:f.x,y:f.y};
   const advanced=!unit.previous||snapshot.time>unit.previous.time;
   const moving=advanced?Math.hypot(f.x-prior.x,f.y-prior.y)>.005&&f.stunRemaining<=0&&f.hp>0:!!unit.previous.moving;
   const facing=!advanced&&unit.previous?unit.previous.facing:moving?Math.atan2(f.x-prior.x,f.y-prior.y):Math.atan2(enemy.x-f.x,enemy.y-f.y);
   unit.root.position.copy(p);unit.ring.material.opacity=f.hp>0?.95:.2;unit.stun.visible=f.stunRemaining>0;
   unit.stun.rotation.z=(snapshot.time||0)*2;
   unit.model?.update?.({time:snapshot.time||0,delta:Math.max(0,(snapshot.time||0)-(unit.previous?.time||snapshot.time||0)),moving:!reducedMotion&&moving,attacking:snapshot.time-unit.lastAttack<.35,casting:snapshot.time-unit.lastCast<.4,stunned:f.stunRemaining>0,dead:f.hp<=0,facing});
   unit.previous={x:f.x,y:f.y,time:snapshot.time,moving,facing};
   const anchor=p.clone();anchor.y=5.1;const pos=project(anchor);
   unit.label.style.left=pos.x+'px';unit.label.style.top=pos.y+'px';unit.label.hidden=!pos.visible;
   unit.label.classList.toggle('is-defeated',f.hp<=0);
   unit.hpFill.style.width=(100*clamp(f.hp/Math.max(1,f.maxHp),0,1))+'%';unit.manaFill.style.width=(100*clamp(f.mana/Math.max(1,f.maxMana),0,1))+'%';
   unit.status.textContent=unit.state==='loading'?'Loading model…':unit.state==='error'?'Model unavailable':f.hp<=0?'Defeated':f.stunRemaining>0?'Stunned':'';
  }
  moveMarker.visible=(snapshot.time||0)-moveAt<1.6;
  if(moveMarker.visible&&!reducedMotion){const pulse=1+Math.sin(((snapshot.time||0)-moveAt)*8)*.12;moveMarker.scale.setScalar(pulse);}
  renderer.resetState();
  renderer.render(scene,camera);
  // Warcraft models keep their native skeletal/material/particle pipeline while
  // sharing the battlefield's camera and depth buffer. They are real meshes,
  // not rendered portraits or camera-facing substitute billboards.
  renderer.resetState();
  for(const unit of Object.values(units))if(unit.model?.draw){
   unit.model.draw({camera,renderer});
   renderer.resetState();
  }
  for(const effect of visuals)if(effect.model?.draw&&effect.model.group.visible){
   effect.model.draw({camera,renderer});
   renderer.resetState();
  }
 }
 function render(snapshot){draw(snapshot,true);}
 function pick(clientX,clientY){
  if(disposed||!sceneWidth||!sceneHeight)return null;
  const rect=canvas.getBoundingClientRect(),x=(clientX-rect.left)/rect.width,y=(clientY-rect.top)/rect.height;
  if(x<0||x>1||y<0||y>1)return null;
  ndc.set(x*2-1,-y*2+1);raycaster.setFromCamera(ndc,camera);
  scene.updateMatrixWorld(true);
  const hits=raycaster.intersectObjects(pickTargets,false);
  if(hits.some(hit=>hit.object.userData.side==='b'))return {type:'attack',side:'b'};
  if(!raycaster.ray.intersectPlane(groundPlane,intersection))return null;
  const logicalX=intersection.x*UNIT+WIDTH/2,logicalY=intersection.z*UNIT+HEIGHT/2;
  if(logicalX<0||logicalX>WIDTH||logicalY<0||logicalY>HEIGHT)return null;
  return {type:'move',x:clamp(logicalX,24,976),y:clamp(logicalY,24,536)};
 }
 function showMoveMarker(x,y){moveMarker.position.copy(world(x,y));moveMarker.position.y=.045;moveAt=last?.time||0;moveMarker.visible=true;if(last)draw(last,false);}
 function reset(){
  for(const effect of visuals)removeVisual(effect);visuals.length=0;seenEvents.clear();moveAt=-100;moveMarker.visible=false;previousTime=0;
  for(const unit of Object.values(units)){unit.previous=null;unit.lastAttack=-100;unit.lastCast=-100;}
 }
 function setCamera(next='classic'){mode=next==='top'?'top':'classic';updateCamera();if(last)draw(last,false);}
 function setZoom(value){zoom=clamp(value,.75,1.65)||1;updateCamera();if(last)draw(last,false);}
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;observer?.observe(canvas);
 const contextLost=event=>{if(disposed)return;event.preventDefault();onStatus({error:'The browser lost the WebGL context. Reopen the arena to restore 3D.'});};
 canvas.addEventListener('webglcontextlost',contextLost);
 function dispose(){
  if(disposed)return;disposed=true;loadGeneration++;observer?.disconnect();canvas.removeEventListener('webglcontextlost',contextLost);
  for(const unit of Object.values(units)){disposeModel(unit);unit.label.remove();}
  for(const effect of visuals)removeVisual(effect);visuals.length=0;effectPool.dispose();
  for(const batch of terrainBatches)batch.dispose();
  for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const texture of beamTextures.values())texture.dispose();beamTextures.clear();
  scene.clear();renderer.renderLists.dispose();renderer.dispose();renderer.forceContextLoss();
 }
 resize();return {setBuilds,render,pick,showMoveMarker,reset,setCamera,setZoom,getModelStatus,resize,dispose};
}
