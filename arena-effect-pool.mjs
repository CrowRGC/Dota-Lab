// Native MDX initialization compiles shaders and uploads textures. Do that only
// before combat; a projectile must never perform this work on the attack frame.
const keyFor=({path,side='a'}={})=>side+':'+String(path||'').replaceAll('/','\\').toLowerCase().replace(/\.mdl$/i,'.mdx');
export function createArenaEffectPool(factory,{maxModels=24,yieldWork=()=>new Promise(resolve=>setTimeout(resolve,0))}={}){
 const entries=new Map(),owners=new Map();let generation=0,disposed=false;
 function clear(){generation++;for(const model of owners.keys())model.dispose?.();owners.clear();entries.clear();}
 async function prepare(specifications=[]){
  clear();if(disposed)return;const current=generation;let count=0;
  for(const specification of specifications){
   if(disposed||generation!==current)return;
   if(!specification.path)continue;
   const key=keyFor(specification),entry=entries.get(key)||{idle:[],count:0};entries.set(key,entry);
   const wanted=Math.max(1,Math.min(3,Number(specification.count)||1));
   while(entry.count<wanted&&count<maxModels){
    await yieldWork();if(disposed||generation!==current)return;
    let model;try{model=await factory(specification);}catch{break;}
    if(disposed||generation!==current){model?.dispose?.();return;}
    if(!model)break;model.group&&(model.group.visible=false);owners.set(model,key);entry.idle.push(model);entry.count++;count++;
   }
  }
 }
 function acquire(specification){
  if(disposed)return null;const entry=entries.get(keyFor(specification)),model=entry?.idle.pop();if(!model)return null;
  model.reset?.();if(model.group)model.group.visible=true;return model;
 }
 function release(model){
  const key=owners.get(model),entry=entries.get(key);if(!entry||entry.idle.includes(model))return;
  model.group?.removeFromParent?.();if(model.group)model.group.visible=false;entry.idle.push(model);
 }
 function dispose(){if(disposed)return;disposed=true;clear();}
 return {prepare,acquire,release,dispose,get size(){return owners.size;}};
}
