import {ModelRenderer,parseMDX,decodeBLP,getBLPImageData} from './vendor/warcraft/war3-model.mjs';

// Original MDX meshes are rendered directly into the battlefield's WebGL
// context. Object3D groups provide world transforms; they contain no surrogate
// geometry. This preserves Warcraft skeletons, materials and particle emitters.
const bufferCache=new Map(),imageCache=new Map(),modelCache=new Map();
const clamp=(value,min,max)=>Math.max(min,Math.min(max,Number(value)||0));
const identitySequence={Name:'Stand',Interval:new Uint32Array([0,1000]),NonLooping:false};
let manifestPromise;
const manifests=()=>manifestPromise??=import('./arena-model-data.mjs');
export const normalizeWarcraftPath=path=>String(path||'').replaceAll('/','\\').replace(/\\+/g,'\\').toLowerCase();
function remember(cache,key,create,limit=48){
 if(cache.has(key)){const existing=cache.get(key);cache.delete(key);cache.set(key,existing);return existing;}
 const promise=Promise.resolve().then(create).catch(error=>{cache.delete(key);throw error;});cache.set(key,promise);
 while(cache.size>limit)cache.delete(cache.keys().next().value);
 return promise;
}
async function readBuffer(url){
 return remember(bufferCache,url,async()=>{
  const response=await fetch(url);if(!response.ok)throw new Error(`Warcraft asset could not be loaded (${response.status}): ${url}`);
  return response.arrayBuffer();
 },80);
}
function browserImageData(value){
 if(typeof ImageData!=='undefined'&&!(value instanceof ImageData))return new ImageData(new Uint8ClampedArray(value.data),value.width,value.height);
 return value;
}
async function readImages(url){
 return remember(imageCache,url,async()=>{
  const bytes=await readBuffer(url),magic=String.fromCharCode(...new Uint8Array(bytes,0,Math.min(4,bytes.byteLength)));
  if(magic==='BLP1'){
   const blp=decodeBLP(bytes),images=[];
   for(let level=0;level<blp.mipmaps.length;level++){
    const value=getBLPImageData(blp,level);images.push(browserImageData(value));
   }
   if(!images.length)throw new Error(`The Warcraft BLP texture has no mipmaps: ${url}`);
   return images;
  }
  if(typeof createImageBitmap!=='function')throw new Error(`Unsupported Warcraft texture format: ${url}`);
  const bitmap=await createImageBitmap(new Blob([bytes]));
  const canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
  const context=canvas.getContext('2d');context.drawImage(bitmap,0,0);bitmap.close?.();return [context.getImageData(0,0,canvas.width,canvas.height)];
 });
}
async function readModel(url){
 const value=await remember(modelCache,url,async()=>parseMDX(await readBuffer(url)),24);
 // The viewer owns its model instance; one hero's runtime never changes another.
 const model=structuredClone(value);
 if(!model.Sequences?.length)model.Sequences=[structuredClone(identitySequence)];
 return model;
}
function lookupTexture(asset,path){
 const wanted=normalizeWarcraftPath(path);
 return Object.entries(asset.textures||{}).find(([key])=>normalizeWarcraftPath(key)===wanted)?.[1]||null;
}

/** Select an actual sequence, avoiding alternate forms unless no base exists. */
export function chooseWarcraftSequence(model,action='stand'){
 const sequences=model.Sequences||[];
 const base=sequences.map((sequence,index)=>({sequence,index,name:String(sequence.Name||'').toLowerCase()}));
 const primary=base.filter(value=>!/(alternate|portrait|decay|dissipate|birth|morph)/.test(value.name));
 const match=(values,patterns)=>{
  for(const pattern of patterns){const found=values.find(value=>pattern.test(value.name));if(found)return found.index;}
  return -1;
 };
 const patterns={
  stand:[/^stand(?:\s*-?\s*\d+)?$/,/^stand ready/,/^stand/],
  walk:[/^walk(?:\s*-?\s*\d+)?$/,/^walk/],
  attack:[/^attack(?:\s*-?\s*\d+)?$/,/^spell attack/,/^attack/],
  spell:[/^spell$/,/^spell(?!.*channel)/,/^attack spell/,/^spell attack/],
  death:[/^death$/,/^death/],
 }[action]||[/^stand/];
 let index=match(primary,patterns);if(index<0)index=match(base,patterns);
 if(index<0&&action!=='stand')return chooseWarcraftSequence(model,'stand');
 return index<0?0:index;
}

/** Presentation scaling only; combat distances remain in the arena engine. */
export function getWarcraftModelPresentation(model,modelScale=1){
 const stand=model.Sequences?.[chooseWarcraftSequence(model,'stand')];
 const top=Number(stand?.MaximumExtent?.[2])||Number(model.Info?.MaximumExtent?.[2])||120;
 const scale=3.7/Math.max(30,top)*clamp(modelScale,.7,1.3);
 return {scale,rotationX:-Math.PI/2,sourceScale:Number(modelScale)||1};
}

// war3-model's destroy() releases shaders but not every legacy GL buffer. Track
// only resources created by this model so rebuilding never touches Three's data.
export function trackWarcraftGLResources(gl){
 const types={Buffer:'deleteBuffer',Texture:'deleteTexture',Shader:'deleteShader',Program:'deleteProgram',Framebuffer:'deleteFramebuffer',Renderbuffer:'deleteRenderbuffer',VertexArray:'deleteVertexArray',Sampler:'deleteSampler',TransformFeedback:'deleteTransformFeedback'};
 const owned=new Map(Object.keys(types).map(type=>[type,new Set()])),methods=new Map();
 const wrapped=new Proxy(gl,{get(target,key){
  if(methods.has(key))return methods.get(key);
  const value=Reflect.get(target,key,target);if(typeof value!=='function')return value;
  const create=/^create(.+)$/.exec(String(key)),remove=/^delete(.+)$/.exec(String(key));
  const fn=create&&owned.has(create[1])?(...args)=>{const resource=value.apply(target,args);if(resource)owned.get(create[1]).add(resource);return resource;}
   :remove&&owned.has(remove[1])?(resource,...args)=>{owned.get(remove[1]).delete(resource);return value.call(target,resource,...args);}
   :value.bind(target);
  methods.set(key,fn);return fn;
 }});
 return {gl:wrapped,dispose(){for(const [type,resources] of owned)for(const resource of resources){gl[types[type]]?.(resource);}for(const resources of owned.values())resources.clear();},count:()=>[...owned.values()].reduce((sum,set)=>sum+set.size,0)};
}

/** Restart native animation state while retaining programs, textures and buffers. */
export function resetWarcraftAnimationState(viewer,sequence=0){
 const data=viewer.rendererData;
 data?.globalSequencesFrames?.fill(0);
 const particles=viewer.particlesController;
 for(const emitter of particles?.emitters||[]){
  // Recycle particle objects into the native controller's existing CPU pool.
  if(particles.particleStorage)for(const particle of emitter.particles||[])particles.particleStorage.push(particle);
  if(emitter.particles)emitter.particles.length=0;
  emitter.emission=0;emitter.squirtFrame=-1;
 }
 for(const emitter of viewer.ribbonsController?.emitters||[]){
  if(emitter.creationTimes)emitter.creationTimes.length=0;
  emitter.emission=0;
 }
 viewer.setSequence(sequence);
 // Recompute the initial skeleton/material pose, including any initial burst.
 viewer.update(0);
}

async function createNativeModel({THREE,gl,asset,side='a',effect=false}={}){
 if(!THREE||!gl)throw new Error('Warcraft models need the active 3D renderer.');
 if(!asset?.modelUrl||asset.available===false)throw new Error(`The original Warcraft model is unavailable: ${asset?.modelPath||'unknown model'}${asset?.missing?.length?' ('+asset.missing.join(', ')+')':''}`);
 const model=await readModel(asset.modelUrl),textures=[];
 for(const texture of model.Textures||[]){
  if(texture.Image){
   const url=lookupTexture(asset,texture.Image);if(!url)throw new Error(`The original Warcraft texture is unavailable: ${texture.Image}`);
   textures.push({path:texture.Image,images:await readImages(url)});
  }else if(texture.ReplaceableId!==1&&texture.ReplaceableId!==2){
   const replacement=asset.replaceableTextures?.[texture.ReplaceableId];
   if(replacement){texture.Image=replacement.path||`__replaceable_${texture.ReplaceableId}`;textures.push({path:texture.Image,images:await readImages(replacement.url||replacement)});texture.ReplaceableId=0;}
   else if(!texture.ReplaceableId){texture.Image='__arena_untextured_white__';textures.push({path:texture.Image,images:[browserImageData({data:new Uint8ClampedArray([255,255,255,255]),width:1,height:1})]});}
   else throw new Error(`This model needs original replaceable texture ${texture.ReplaceableId}.`);
  }
 }
 let resourceTracker,viewer,disposed=false;
 function initializeViewer(){
  if(viewer){try{viewer.destroy();}finally{resourceTracker.dispose();}}
  resourceTracker=trackWarcraftGLResources(gl);viewer=new ModelRenderer(model);
  try{
  gl.bindVertexArray?.(null);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  viewer.initGL(resourceTracker.gl);
  for(const texture of textures)viewer.setTextureImageData(texture.path,texture.images);
  viewer.setTeamColor(side==='a'?new Float32Array([.6,.85,.25]):new Float32Array([.95,.27,.15]));
  viewer.setLightColor(new Float32Array([1,1,1]));
   }catch(error){try{viewer.destroy();}finally{resourceTracker.dispose();}throw error;}
 }
 initializeViewer();
 const group=new THREE.Group(),presentation=effect?{scale:.0225,rotationX:-Math.PI/2}:getWarcraftModelPresentation(model,asset.modelScale);
 group.scale.setScalar(presentation.scale);
 const basis=new THREE.Matrix4().makeRotationX(presentation.rotationX),world=new THREE.Matrix4(),view=new THREE.Matrix4(),inverse=new THREE.Matrix4();
 const position=new THREE.Vector3(),quaternion=new THREE.Quaternion(),scale=new THREE.Vector3(),cameraPosition=new THREE.Vector3(),cameraQuaternion=new THREE.Quaternion();
 const light=new THREE.Vector3(-18,42,18),modelLight=new THREE.Vector3();
 let lastTime=null,action='stand',activeSequence=chooseWarcraftSequence(model,'stand'),actionStarted=0,deadStarted=null,lastFlags={attacking:false,casting:false};
 viewer.setSequence(activeSequence);viewer.update(0);
 const sequenceDuration=index=>Math.max(1,(model.Sequences[index]?.Interval?.[1]||1)-(model.Sequences[index]?.Interval?.[0]||0));
 function reset(){
  if(disposed)return;
  activeSequence=effect?0:chooseWarcraftSequence(model,'stand');
  resetWarcraftAnimationState(viewer,activeSequence);
  lastTime=null;action='stand';actionStarted=0;deadStarted=null;lastFlags={attacking:false,casting:false};
  group.position.set(0,0,0);group.rotation.set(0,0,0);group.scale.setScalar(presentation.scale);group.visible=true;
 }

 function setAction(next,time,restart=false){
  if(action===next&&!restart)return;
  action=next;activeSequence=chooseWarcraftSequence(model,next);viewer.setSequence(activeSequence);actionStarted=time;
 }
 function update(input={}){
  if(disposed)return;
  const time=Math.max(0,Number(input.time)||0),dt=lastTime===null?0:Math.max(0,Math.min(1000,(time-lastTime)*1000));
  const rewind=lastTime!==null&&time<lastTime;
  if(rewind)reset();
  const sameTime=lastTime!==null&&time===lastTime;lastTime=time;
  if(effect){
   const age=Math.max(0,Number(input.age??time)||0),index=0;
   if(activeSequence!==index){activeSequence=index;viewer.setSequence(index);}
   const interval=model.Sequences[index].Interval,duration=sequenceDuration(index);
   // Effects use local age, even if the asset finished loading after the cast.
   viewer.update(dt);viewer.setFrame(interval[0]+Math.min(duration-1,age*1000));viewer.update(0);
  }else{
   group.rotation.y=(Number(input.facing)||0)-Math.PI/2;
   // A paused redraw must preserve the pose and action, including Walk.
   if(sameTime&&!input.dead&&!input.attacking&&!input.casting)return;
   let next='stand',restart=false;
   if(input.dead){next='death';deadStarted??=time;}
   else if(input.stunned)next='stand';
   else if(input.casting){next='spell';restart=!lastFlags.casting;}
   else if(input.attacking){next='attack';restart=!lastFlags.attacking;}
   else if(['attack','spell'].includes(action)&&(time-actionStarted)*1000<Math.min(1000,sequenceDuration(activeSequence)))next=action;
   else if(input.moving)next='walk';
   setAction(next,time,restart);
   if(input.dead&&deadStarted!==null&&(time-deadStarted)*1000>=sequenceDuration(activeSequence)){
    const end=model.Sequences[activeSequence].Interval[1];viewer.setFrame(Math.max(model.Sequences[activeSequence].Interval[0],end-1));viewer.update(0);
   }else viewer.update(input.stunned?0:dt);
   lastFlags={attacking:!!input.attacking,casting:!!input.casting};
  }
 }
 function draw({camera,renderer}={}){
  if(disposed||!camera)return;
  group.updateWorldMatrix(true,false);world.multiplyMatrices(group.matrixWorld,basis);view.multiplyMatrices(camera.matrixWorldInverse,world);inverse.copy(world).invert();
  camera.getWorldPosition(cameraPosition);cameraPosition.applyMatrix4(inverse);camera.getWorldQuaternion(cameraQuaternion);
  world.decompose(position,quaternion,scale);cameraQuaternion.premultiply(quaternion.invert());
  viewer.setCamera(cameraPosition.toArray(),cameraQuaternion.toArray());modelLight.copy(light).applyMatrix4(inverse);viewer.setLightPosition(modelLight.toArray());viewer.update(0);
  gl.bindVertexArray?.(null);gl.disable(gl.SCISSOR_TEST);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.activeTexture(gl.TEXTURE0);
  // Native drawing shares the depth buffer and current viewport with the ground.
  viewer.render(view.elements,camera.projectionMatrix.elements,{env:false,useEnvironmentMap:false});
 }
 function dispose(){if(disposed)return;disposed=true;try{viewer.destroy();}finally{resourceTracker.dispose();group.removeFromParent();}}
 return {group,update,draw,reset,dispose,modelPath:asset.modelPath,source:asset.source,sequenceNames:model.Sequences.map(value=>value.Name),getPresentation:()=>({...presentation})};
}

export async function createArenaModel({THREE,gl,heroId,side='a'}={}){
 const data=await manifests(),asset=data.HERO_MODEL_ASSETS?.[heroId];
 if(!asset)throw new Error(`The original map model is unavailable for ${heroId}.`);
 return createNativeModel({THREE,gl,asset,side});
}
export async function createArenaEffect({THREE,gl,path,side='a'}={}){
 const data=await manifests(),asset=data.getEffectAsset?.(path)||data.EFFECT_MODEL_ASSETS?.[normalizeWarcraftPath(path)];
 if(!asset)throw new Error(`The original Warcraft effect model is unavailable: ${path}`);
 return createNativeModel({THREE,gl,asset,side,effect:true});
}
export async function loadArenaTexture(THREE,path){
 const data=await manifests(),key=normalizeWarcraftPath(path);
 let url=data.getTextureAsset?.(path)||data.TEXTURE_ASSETS?.[key];
 if(url&&typeof url==='object')url=url.url||url.textureUrl;
 if(!url)for(const asset of [...Object.values(data.HERO_MODEL_ASSETS||{}),...Object.values(data.EFFECT_MODEL_ASSETS||{})]){url=lookupTexture(asset,path);if(url)break;}
 if(!url)throw new Error(`The original Warcraft texture is unavailable: ${path}`);
 const image=(await readImages(url))[0],canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
 canvas.getContext('2d').putImageData(image,0,0);const texture=new THREE.CanvasTexture(canvas);texture.flipY=false;texture.colorSpace=THREE.SRGBColorSpace;texture.needsUpdate=true;return texture;
}
