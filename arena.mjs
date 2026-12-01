import {createArena} from './arena-engine.mjs';
import {getArenaHeroMeta,getArenaSkills,ARENA_SKILL_HERO_IDS} from './arena-skills.mjs';
import {HEROES,ITEMS} from './catalog.mjs';
import {computeLoadout} from './loadout.mjs';
import {escapeHTML as esc,heroImage,itemImage} from './common.mjs';

const SIDES=['a','b'];
const NS='http://www.w3.org/2000/svg';
const num=(n,d=0)=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:d}):'—';
const atRank=(v,rank)=>Array.isArray(v)?v[Math.max(0,rank-1)]??0:Number(v)||0;
const heroFor=id=>HEROES.find(h=>h.id===id);
const skillCap=(skill,level)=>{
 const requirements=skill.levelRequirements||Array.from({length:skill.maxRank||4},(_,i)=>skill.ultimate?6+i*6:1+i*2);
 return Math.min(skill.maxRank||requirements.length,requirements.filter(n=>level>=n).length);
};

/** A browser-local, deliberately bounded 1v1 arena. It does not alter Build Duel. */
export function openArena({a,b,armorModel='modern',onClose=()=>{}}={}){
 const initial={a:structuredClone(a),b:structuredClone(b)};
 let builds,engine,frame=0,lastFrame=0,speed=1,opponentMode='ai',activeArmorModel=armorModel,disposed=false,lastLog='',lastNotes='',effects=[],seenEvents=new Set(),lastStep=0,lastHud=0;
 let view3d=null,viewMode='3d',modelState='loading',modelKey='',zoom=1,sceneGeneration=0;
 const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const dialog=document.createElement('dialog');
 dialog.className='arena-dialog';dialog.setAttribute('aria-labelledby','arena-title');
 dialog.innerHTML=`<div class="arena-shell"><header class="arena-header"><div><span class="arena-eyebrow">DOTA LAB · PLAYABLE BETA</span><h2 id="arena-title">Duel Arena <span class="arena-3d-badge">3D</span></h2><p>Your builds. A place to test them.</p></div><button class="arena-close" type="button" aria-label="Close Duel Arena">×</button></header><div class="arena-notice">3D arena with original Warcraft models used by v7.07b1. The browser combat model supports basic attacks and the listed skills; its limits are described below.</div><div class="arena-top-controls"><div class="arena-transport"><button type="button" class="arena-primary" data-arena-action="play">Play duel</button><button type="button" data-arena-action="pause" disabled>Pause</button><button type="button" data-arena-action="reset">Reset</button><span class="arena-clock" data-arena-clock>0:00.0</span><span class="arena-status" data-arena-status>Ready</span></div><div class="arena-settings"><label>Opponent<select data-arena-opponent><option value="ai">Combat AI</option><option value="dummy">Training dummy</option></select></label><label>Speed<select data-arena-speed><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label></div></div><div class="arena-view-controls"><label>View<select data-arena-view aria-label="Arena display mode"><option value="3d">3D arena</option><option value="2d">2D fallback</option></select></label><label>Camera<select data-arena-camera aria-label="3D camera angle"><option value="classic">Warcraft style</option><option value="top">Top-down</option></select></label><div class="arena-zoom-controls"><button type="button" data-arena-zoom="out" aria-label="Zoom out">−</button><button type="button" data-arena-zoom="reset" aria-label="Reset zoom">1×</button><button type="button" data-arena-zoom="in" aria-label="Zoom in">+</button></div><span class="arena-render-status" data-arena-render-status role="status">Loading 3D renderer and original models…</span></div><div class="arena-layout"><main class="arena-play-area"><div class="arena-hud" data-arena-hud></div><div class="arena-stage-wrap"><canvas class="arena-stage arena-3d-canvas" data-arena-canvas tabindex="0" role="application" aria-label="3D duel battlefield. Click ground to move, click the enemy to attack. Arrow keys move. A attacks, S stops, Q W E R cast supported skills." hidden></canvas><div class="arena-3d-overlay" data-arena-3d-overlay hidden></div><svg class="arena-stage" viewBox="0 0 1000 560" tabindex="0" role="application" aria-label="Duel battlefield. Click to move. Arrow keys move. Click the enemy or press A to attack. Q W E R cast supported skills. S stops movement and attacks."><defs><linearGradient id="arena-ground" x2="1" y2="1"><stop stop-color="#1c3931"/><stop offset="1" stop-color="#102c25"/></linearGradient><radialGradient id="arena-light"><stop stop-color="#597b48" stop-opacity=".32"/><stop offset="1" stop-color="#3f6344" stop-opacity="0"/></radialGradient><pattern id="arena-grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#a5c595" stroke-opacity=".07"/></pattern><filter id="arena-shadow"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-opacity=".35"/></filter></defs><rect width="1000" height="560" fill="url(#arena-ground)"/><rect width="1000" height="560" fill="url(#arena-grid)"/><ellipse cx="500" cy="280" rx="490" ry="260" fill="url(#arena-light)"/><path d="M-30 470Q245 405 500 280T1030 90" class="arena-ground-path"/><path d="M-30 490Q245 425 500 300T1030 110" fill="none" stroke="#a2b795" stroke-opacity=".08" stroke-width="2"/><ellipse cx="500" cy="280" rx="155" ry="115" class="arena-center-ring"/><path d="M500 240V320M460 280H540" stroke="#b6cba3" stroke-opacity=".13" stroke-width="2"/><g class="arena-scenery" aria-hidden="true">${[[65,62,24],[100,100,17],[153,50,21],[845,490,24],[900,455,17],[955,510,22],[55,470,16],[927,60,19],[802,68,13],[205,480,12]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r+5}" fill="#0e2b23"/><circle cx="${x-3}" cy="${y-4}" r="${r}" fill="#284f39"/><circle cx="${x-6}" cy="${y-8}" r="${r*.6}" fill="#365f42"/>`).join('')}</g><text x="30" y="535" class="arena-map-label">OPEN TRAINING GROUND</text><text x="970" y="535" text-anchor="end" class="arena-map-label">v7.07b1 · simplified terrain</text><g data-arena-effects></g>${SIDES.map(side=>`<g data-arena-unit="${side}" class="arena-unit arena-unit-${side}" transform="translate(${side==='a'?250:750} 280)"><circle r="56" fill="transparent" pointer-events="all"/><ellipse cy="29" rx="28" ry="10" fill="#071d17" opacity=".55"/><circle class="arena-unit-ring" r="29"/><svg x="-24" y="-24" width="48" height="48" viewBox="0 0 48 48"><defs><clipPath id="arena-portrait-${side}"><circle cx="24" cy="24" r="23"/></clipPath></defs><image data-arena-portrait="${side}" width="48" height="48" clip-path="url(#arena-portrait-${side})"/></svg><rect x="-35" y="-46" width="70" height="7" rx="3.5" fill="#071c16"/><rect data-arena-unit-hp="${side}" x="-35" y="-46" width="70" height="7" rx="3.5" fill="${side==='a'?'#d8ef8a':'#efa28c'}"/><rect x="-35" y="-36" width="70" height="3" rx="1.5" fill="#071c16"/><rect data-arena-unit-mana="${side}" x="-35" y="-36" width="70" height="3" rx="1.5" fill="#80b6dd"/><text data-arena-unit-name="${side}" y="-59" text-anchor="middle" class="arena-unit-name"></text><text data-arena-unit-state="${side}" y="50" text-anchor="middle" class="arena-unit-label"></text></g>`).join('')}<g data-arena-move-marker hidden><circle r="10" fill="none" stroke="#d8ef8a" stroke-width="2"/><path d="M-16 0H-6M6 0H16M0-16V-6M0 6V16" stroke="#d8ef8a" stroke-width="2"/></g></svg><div class="arena-result" data-arena-result hidden aria-live="polite"></div></div><div class="arena-command-bar"><div class="arena-player-label"><span class="arena-side">A</span><span>You control <strong data-arena-controlled></strong></span></div><div class="arena-command-buttons"><button type="button" data-arena-command="attack"><kbd>A</kbd> Attack</button><button type="button" data-arena-command="stop"><kbd>S</kbd> Stop</button><div class="arena-hotbar" data-arena-hotbar></div></div></div><p class="arena-instructions">Click the ground or use arrow keys to move · click the enemy to attack · Q / W / E / R for supported skills · S to stop. Tap works on mobile.</p><div class="arena-feedback" role="status" aria-live="polite" data-arena-feedback>Choose skill ranks, then press Play duel.</div></main><aside class="arena-side-panel"><div class="arena-setup-heading"><h3>Skill loadouts</h3><span>Changes reset this duel</span></div><div data-arena-skill-setup></div><button type="button" class="arena-demo" data-arena-action="demo">Load skill demo</button><button type="button" class="arena-link" data-arena-action="restore">Restore my selected builds</button><details class="arena-coverage"><summary>What this arena models</summary><div data-arena-notes></div><p>Skill coverage: ${ARENA_SKILL_HERO_IDS.map(id=>esc(heroFor(id)?.name||id)).join(', ')}. Other heroes currently have basic attacks only. Skill descriptions explain any simplified behavior.</p></details></aside></div><details class="arena-combat-log" open><summary>Combat log <span>Latest events</span></summary><ol data-arena-log aria-label="Combat events"><li>No combat yet.</li></ol></details></div>`;
 document.body.append(dialog);
 const $=s=>dialog.querySelector(s);
 const $$=s=>[...dialog.querySelectorAll(s)];
 const stage=$('svg.arena-stage'),canvas=$('[data-arena-canvas]'),worldOverlay=$('[data-arena-3d-overlay]');
 const focusBattlefield=()=>((viewMode==='3d'&&view3d)?canvas:stage).focus({preventScroll:true});
 function showView(){const show3d=viewMode==='3d'&&!!view3d;canvas.hidden=!show3d;worldOverlay.hidden=!show3d;stage.hidden=show3d;for(const element of [canvas,worldOverlay,stage])element.style.display=element.hidden?'none':'';$('[data-arena-camera]').disabled=!show3d;$$('[data-arena-zoom]').forEach(button=>button.disabled=!show3d);if(show3d)view3d.resize?.();}
 function statusModels(status){
  if(disposed)return;
  if(status?.error){modelState='error';$('[data-arena-render-status]').textContent=status.error+' Select 2D fallback to continue.';}
  else{const entries=Object.values(status||{}),failed=entries.filter(entry=>entry.state==='error');modelState=failed.length?'error':entries.length===2&&entries.every(entry=>entry.state==='ready')?'ready':'loading';$('[data-arena-render-status]').textContent=failed.length?'Original model unavailable: '+failed.map(entry=>entry.error).join(' · '):modelState==='ready'?'Original Warcraft models loaded':'Loading heroes and attack effects…';}
  if(engine)paint(engine.getState());
 }
 async function syncModels(){
  if(!view3d||disposed)return;
  const key=['a','b'].map(side=>builds[side].heroId+':'+builds[side].skills.filter(skill=>skill.rank>0).map(skill=>skill.id).join(',')).join('|');view3d.reset();
  if(key!==modelKey){modelKey=key;modelState='loading';$('[data-arena-render-status]').textContent='Loading heroes and attack effects…';paint(engine.getState());await view3d.setBuilds(builds);}
  if(!disposed){statusModels(view3d.getModelStatus());view3d.render(engine.getState());}
 }
 async function initialize3D(){
  const generation=++sceneGeneration;
  try{const [sceneModule,modelsModule]=await Promise.all([import('./arena-3d.mjs?v=arena3d-pooling-20261202'),import('./arena-models.mjs?v=arena3d-pooling-20261202')]);if(disposed||generation!==sceneGeneration)return;view3d=sceneModule.createArena3D({canvas,overlay:worldOverlay,reducedMotion,modelFactory:modelsModule.createArenaModel,effectFactory:modelsModule.createArenaEffect,onStatus:statusModels});showView();await syncModels();}
  catch(error){if(disposed)return;modelState='error';$('[data-arena-render-status]').textContent='3D could not load: '+(error?.message||error)+'. Select 2D fallback to continue.';if(view3d){view3d.dispose();view3d=null;}showView();paint(engine.getState());}
 }
 const feedback=text=>{$('[data-arena-feedback]').textContent=text;};
 function configuredBuild(source){
  const hero=heroFor(source?.heroId),level=Math.max(1,Math.min(30,Number(source?.level)||1));
  const profiles=getArenaSkills(source?.heroId)||[];
  const inputSkills=Array.isArray(source?.skills)?source.skills:[];
  let budget=level;
  const skills=profiles.map(profile=>{
   const requested=Number(inputSkills.find(s=>s.id===profile.id)?.rank)||0;
   const rank=Math.min(skillCap(profile,level),Math.max(0,Math.floor(requested)),budget);budget-=rank;
   return {...profile,rank};
  });
  return {...structuredClone(source),...getArenaHeroMeta(source?.heroId),name:hero?.name||source?.name||'Hero',attackType:hero?.attackType||source?.attackType,level,skills};
 }
 function rebuild(next=builds){
  cancelAnimationFrame(frame);frame=0;lastFrame=0;
  builds={a:configuredBuild(next.a),b:configuredBuild(next.b)};
  effects=[];seenEvents=new Set();lastLog='';lastNotes='';
  $('[data-arena-effects]').replaceChildren();$('[data-arena-move-marker]').setAttribute('hidden','');
  engine=createArena({...builds,armorModel:activeArmorModel,opponentMode,seed:7071});
  renderSetup();renderStatic();paint(engine.getState());if(view3d)void syncModels();
 }
 function renderSetup(){
  $('[data-arena-skill-setup]').innerHTML=SIDES.map(side=>{
   const build=builds[side],hero=heroFor(build.heroId),used=build.skills.reduce((s,k)=>s+k.rank,0);
   return `<section class="arena-skill-build arena-skill-build-${side}"><div class="arena-skill-hero">${heroImage(hero)}<div><span>${side==='a'?'YOU · A':'OPPONENT · B'}</span><h4>${esc(build.name)}</h4><small>Level ${build.level} · ${used}/${build.level} points spent</small></div></div>${build.skills.length?build.skills.map((skill,index)=>`<div class="arena-skill-option"><div><label for="arena-rank-${side}-${index}"><kbd>${esc(skill.key||'QWER'[index])}</kbd>${esc(skill.name)}</label><details><summary>Skill details</summary><p>${esc(skill.description||'Supported arena skill.')}</p><p>${esc(skill.source||'v7.07b1 map data')}</p></details></div><select id="arena-rank-${side}-${index}" data-arena-rank="${side}:${index}" aria-label="${esc(build.name)} ${esc(skill.name)} rank">${Array.from({length:skillCap(skill,build.level)+1},(_,rank)=>`<option value="${rank}" ${rank===skill.rank?'selected':''}>${rank?'Lv '+rank:'Not learned'}</option>`).join('')}</select></div>`).join(''):'<p class="arena-no-skills">Basic attacks available. This hero’s skills have not been implemented yet.</p>'}${build.skills.length?`<button type="button" class="arena-link arena-auto-skills" data-arena-max="${side}">Allocate supported skills</button>`:''}<div class="arena-inventory" aria-label="${esc(build.name)} selected items">${build.slots?.some(Boolean)?build.slots.filter(Boolean).map(id=>{const item=ITEMS.find(i=>i.id===id);return item?`<span title="${esc(item.name)}">${itemImage(item)}</span>`:'';}).join(''):'<span>No items equipped</span>'}</div></section>`;
  }).join('');
 }
 function renderStatic(){
  $('[data-arena-controlled]').textContent=builds.a.name;
  $('[data-arena-hud]').innerHTML=SIDES.map(side=>`<section class="arena-hud-fighter arena-hud-${side}">${heroImage(heroFor(builds[side].heroId))}<div><span class="arena-hud-heading"><strong>${esc(builds[side].name)}</strong><small>${side==='a'?'YOU · A':'OPPONENT · B'}</small></span><div class="arena-resource arena-health"><i data-arena-health-fill="${side}"></i><span data-arena-health="${side}"></span></div><div class="arena-resource arena-mana"><i data-arena-mana-fill="${side}"></i><span data-arena-mana="${side}"></span></div></div></section>`).join('');
  for(const side of SIDES){
   $(`[data-arena-portrait="${side}"]`).setAttribute('href',heroFor(builds[side].heroId)?.icon||'assets/mark.svg');
   $(`[data-arena-unit-name="${side}"]`).textContent=builds[side].name;
  }
  $('[data-arena-hotbar]').innerHTML=builds.a.skills.map((skill,index)=>`<button type="button" data-arena-cast="${index}" title="${esc(skill.description)}" class="arena-skill-button"><kbd>${esc(skill.key||'QWER'[index])}</kbd><span>${esc(skill.name)}</span><small data-arena-skill-cost="${index}"></small><b data-arena-cooldown="${index}"></b></button>`).join('');
 }
 function paint(snapshot,{hud=true}={}){
  if(!hud){if(view3d&&viewMode==='3d')view3d.render(snapshot);return;}
  const running=snapshot.status==='running',finished=snapshot.status==='finished';
  $('[data-arena-action="play"]').textContent=snapshot.status==='paused'?'Resume duel':finished?'Play again':'Play duel';
  $('[data-arena-action="play"]').disabled=running||snapshot.complete===false||(viewMode==='3d'&&modelState!=='ready');
  $('[data-arena-action="pause"]').disabled=!running;
  $('[data-arena-status]').textContent={ready:'Ready',running:'Live',paused:'Paused',finished:'Finished'}[snapshot.status]||snapshot.status;
  $('[data-arena-status]').dataset.status=snapshot.status;
  const seconds=Math.max(0,snapshot.time||0);
  $('[data-arena-clock]').textContent=`${Math.floor(seconds/60)}:${(seconds%60).toFixed(1).padStart(4,'0')}`;
  $$('[data-arena-command]').forEach(button=>button.disabled=!running);
  for(const side of SIDES){
   const f=snapshot.fighters[side],hp=Math.max(0,f.hp),mana=Math.max(0,f.mana);
   const hpPercent=Math.max(0,Math.min(100,hp/f.maxHp*100||0)),manaPercent=Math.max(0,Math.min(100,mana/f.maxMana*100||0));
   $(`[data-arena-health="${side}"]`).textContent=`${num(hp)} / ${num(f.maxHp)} HP`;
   $(`[data-arena-mana="${side}"]`).textContent=`${num(mana)} / ${num(f.maxMana)} MP`;
   $(`[data-arena-health-fill="${side}"]`).style.width=hpPercent+'%';
   $(`[data-arena-mana-fill="${side}"]`).style.width=manaPercent+'%';
   if(viewMode!=='3d'){$(`[data-arena-unit="${side}"]`).setAttribute('transform',`translate(${f.x} ${f.y})`);
   $(`[data-arena-unit="${side}"]`).classList.toggle('arena-unit-dead',f.hp<=0);
   $(`[data-arena-unit-hp="${side}"]`).setAttribute('width',String(hpPercent*.7));
   $(`[data-arena-unit-mana="${side}"]`).setAttribute('width',String(manaPercent*.7));
   $(`[data-arena-unit-state="${side}"]`).textContent=f.hp<=0?'DEFEATED':f.stunRemaining>0?`STUN ${f.stunRemaining.toFixed(1)}s`:f.autoAttack?'ATTACKING':'';}
  }
  (snapshot.fighters.a.skills||[]).forEach((skill,index)=>{
   const button=$(`[data-arena-cast="${index}"]`);if(!button)return;
   const cost=skill.effectiveManaCost??atRank(skill.mana??skill.manaCost,skill.rank);
   button.disabled=!running||!skill.rank||skill.cooldownRemaining>0||snapshot.fighters.a.mana<cost||snapshot.fighters.a.stunRemaining>0;
   $(`[data-arena-skill-cost="${index}"]`).textContent=skill.rank?`${num(cost)} MP · Lv ${skill.rank}`:'Not learned';
   $(`[data-arena-cooldown="${index}"]`).textContent=skill.cooldownRemaining>0?skill.cooldownRemaining.toFixed(1)+'s':'';
  });
  const result=$('[data-arena-result]');result.hidden=!finished;
  if(finished)result.innerHTML=`<span>DUEL COMPLETE</span><strong>${snapshot.winner==='draw'?'Draw':esc(builds[snapshot.winner]?.name||'Duel complete')+' wins'}</strong><p>${seconds.toFixed(1)} seconds · this modeled scenario</p><button type="button" data-arena-action="reset">Reset duel</button>`;
  const events=snapshot.events||[];
  const logKey=events.map(e=>e.id??`${e.time}:${e.text||e.message}`).join('|');
  if(logKey!==lastLog){
   lastLog=logKey;
   $('[data-arena-log]').innerHTML=events.length?events.slice(-12).reverse().map(e=>`<li><time>${Number(e.time||0).toFixed(1)}s</time><span>${esc(e.text||e.message||e.type)}</span></li>`).join(''):'<li>No combat yet.</li>';
   for(const event of events){
    const id=event.id??`${event.time}:${event.text||event.message}`;if(seenEvents.has(id))continue;seenEvents.add(id);
    if(viewMode!=='3d'&&event.damage>0&&event.target&&snapshot.fighters[event.target])addEffect(event,snapshot);
   }
  }
  for(const effect of effects){
   const remaining=effect.until-seconds;
   if(remaining<=0){effect.element.remove();continue;}
   effect.element.setAttribute('opacity',String(Math.min(1,remaining*2)));
   if(!reducedMotion)effect.element.setAttribute('transform',`translate(0 ${-28*(1-remaining/.8)})`);
  }
  effects=effects.filter(effect=>effect.until>seconds);
  if(view3d&&viewMode==='3d')view3d.render(snapshot);
  const notes=[...(snapshot.notes||[])];
  if(snapshot.complete===false)feedback(notes[0]||'These loadouts contain unsupported values. Change the build or armor model before playing.');
  const notesKey=JSON.stringify(notes);if(notesKey!==lastNotes){lastNotes=notesKey;$('[data-arena-notes]').innerHTML=notes.map(note=>`<p>${esc(note)}</p>`).join('');}
 }
 function addEffect(event,snapshot){
  const target=snapshot.fighters[event.target],source=snapshot.fighters[event.side];
  const group=document.createElementNS(NS,'g');
  if(source&&!reducedMotion){const line=document.createElementNS(NS,'line');for(const [k,v] of Object.entries({x1:source.x,y1:source.y,x2:target.x,y2:target.y,stroke:event.side==='a'?'#d8ef8a':'#efa28c','stroke-width':event.critical?3:1.5,'stroke-opacity':'.55'}))line.setAttribute(k,String(v));group.append(line);}
  const text=document.createElementNS(NS,'text');text.setAttribute('x',String(target.x));text.setAttribute('y',String(target.y-76));text.setAttribute('text-anchor','middle');text.setAttribute('class','arena-damage-text'+(event.critical?' arena-critical-text':''));text.textContent=(event.critical?'CRIT ':'')+num(event.damage);group.append(text);
  $('[data-arena-effects]').append(group);effects.push({element:group,until:(snapshot.time||0)+.8});
 }
 function tick(now){
  if(disposed)return;
  const elapsed=now-lastFrame;
  if(elapsed<1000/30){frame=requestAnimationFrame(tick);return;}
  lastFrame=now-(elapsed%(1000/30));
  const dt=Math.min(.1,Math.max(0,(now-lastStep)/1000));lastStep=now;
  const snapshot=engine.step(dt*speed),hud=now-lastHud>=100||snapshot.status!=='running';
  if(hud)lastHud=now;paint(snapshot,{hud});
  if(snapshot.status==='running')frame=requestAnimationFrame(tick);else frame=0;
 }
 function play(){
  if(viewMode==='3d'&&modelState!=='ready'){feedback('Wait for the original 3D models to load, or select 2D fallback.');return;}
  if(engine.getState().status==='finished'){engine.reset();effects=[];seenEvents.clear();$('[data-arena-effects]').replaceChildren();}
  const result=engine.start();const snapshot=engine.getState();paint(snapshot);
  if(result?.ok===false){feedback(result.reason||'This scenario cannot start.');return;}
  if(snapshot.status==='running'){lastFrame=lastStep=performance.now();lastHud=0;if(!frame)frame=requestAnimationFrame(tick);feedback('Duel live. You control hero A.');focusBattlefield();}
 }
 function pause(message='Duel paused.'){
  if(disposed)return;engine.pause();cancelAnimationFrame(frame);frame=0;paint(engine.getState());feedback(message);
 }
 function command(value){
  const result=engine.command('a',value);if(result?.ok===false)feedback(result.reason||'That action is unavailable.');else if(value.type==='cast')feedback(`${builds.a.skills[value.slot]?.name||'Skill'} cast.`);else feedback(value.type==='attack'?'Attacking the opponent.':value.type==='stop'?'Stopped.':'Moving to the marked point.');
  paint(engine.getState());
 }
 function allocate(side){
  let budget=builds[side].level;
  // Allocate ultimates first, then the supported regular skills.
  const order=builds[side].skills.map((s,i)=>i).sort((a,b)=>Number(builds[side].skills[b].ultimate)-Number(builds[side].skills[a].ultimate));
  for(const i of order){const skill=builds[side].skills[i];skill.rank=Math.min(skillCap(skill,builds[side].level),budget);budget-=skill.rank;}
 }
 function demo(){
  const ids=ARENA_SKILL_HERO_IDS.slice(0,2);if(ids.length<2){feedback('No supported demo pair is available.');return;}
  const next=Object.fromEntries(SIDES.map((side,index)=>{
   const hero=heroFor(ids[index]),stats=computeLoadout(ids[index],18,[]);
   return [side,{heroId:ids[index],name:hero?.name,attackType:hero?.attackType,level:18,slots:[],totals:stats.totals,critical:stats.critical,complete:stats.complete,missing:stats.missing,healthPercent:100,manaPercent:100}];
  }));
  activeArmorModel='modern';builds={a:configuredBuild(next.a),b:configuredBuild(next.b)};SIDES.forEach(allocate);rebuild();feedback('Supported skill demo loaded with Modern Allstars armor. Your original builds are preserved. Press Play duel.');dialog.scrollTo({top:0,behavior:'instant'});$('[data-arena-action="play"]').focus({preventScroll:true});
 }
 function pointer(event){
  if(event.button!==0&&event.button!==2)return;event.preventDefault();
  if(engine.getState().status!=='running'){feedback('Press Play duel before moving or attacking.');return;}
  focusBattlefield();
  if(event.target.closest('[data-arena-result]'))return;
  if(viewMode==='3d'&&view3d){const hit=view3d.pick(event.clientX,event.clientY);if(hit?.type==='attack')command({type:'attack'});else if(hit?.type==='move'){command({type:'move',x:hit.x,y:hit.y});view3d.showMoveMarker(hit.x,hit.y);}return;}
  const enemy=event.target.closest('[data-arena-unit="b"]');
  if(enemy){command({type:'attack'});return;}
  const point=stage.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
  const matrix=stage.getScreenCTM();if(!matrix)return;
  const local=point.matrixTransform(matrix.inverse()),x=Math.max(30,Math.min(970,local.x)),y=Math.max(50,Math.min(510,local.y));
  command({type:'move',x,y});const marker=$('[data-arena-move-marker]');marker.removeAttribute('hidden');marker.setAttribute('transform',`translate(${x} ${y})`);
 }
 const keydown=event=>{
  if(disposed||!dialog.open||event.ctrlKey||event.metaKey||event.altKey||event.repeat)return;
  if(event.target.closest('input,select,textarea,[contenteditable="true"]'))return;
  const key=event.key.toUpperCase();
  const directions={ARROWLEFT:[-90,0],ARROWRIGHT:[90,0],ARROWUP:[0,-90],ARROWDOWN:[0,90]};
  if(directions[key]){event.preventDefault();const f=engine.getState().fighters.a,[dx,dy]=directions[key];command({type:'move',x:Math.max(30,Math.min(970,f.x+dx)),y:Math.max(50,Math.min(510,f.y+dy))});return;}
  if(key==='A'||key==='S'){event.preventDefault();command({type:key==='A'?'attack':'stop'});return;}
  const slot=builds.a.skills.findIndex((s,i)=>(s.key||'QWER'[i]).toUpperCase()===key);
  if(slot>=0){event.preventDefault();command({type:'cast',slot});}
 };
 const visibility=()=>{if(document.hidden&&engine.getState().status==='running')pause('Duel paused because the page is hidden.');};
 const click=event=>{
  if(event.target.closest('.arena-close')){dialog.close();return;}
  const zoomAction=event.target.closest('[data-arena-zoom]')?.dataset.arenaZoom;if(zoomAction){zoom=zoomAction==='reset'?1:Math.max(.75,Math.min(1.65,zoom+(zoomAction==='in'?.15:-.15)));view3d?.setZoom(zoom);$('[data-arena-zoom="reset"]').textContent=zoom.toFixed(2).replace(/0$/,'')+'×';}
  const action=event.target.closest('[data-arena-action]')?.dataset.arenaAction;
  if(action==='play')play();
  if(action==='pause')pause();
  if(action==='reset'){rebuild();feedback('Duel reset. Press Play duel when ready.');}
  if(action==='demo')demo();
  if(action==='restore'){activeArmorModel=armorModel;rebuild(initial);feedback('Your selected Build Duel loadouts have been restored.');}
  const cast=event.target.closest('[data-arena-cast]');if(cast)command({type:'cast',slot:Number(cast.dataset.arenaCast)});
  const cmd=event.target.closest('[data-arena-command]');if(cmd)command({type:cmd.dataset.arenaCommand});
  const max=event.target.closest('[data-arena-max]');if(max){allocate(max.dataset.arenaMax);rebuild();feedback('Supported skills allocated within this hero’s level budget.');}
  if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}
 };
 const change=event=>{
  if(event.target.matches('[data-arena-view]')){pause('Duel paused while changing the view.');viewMode=event.target.value==='2d'?'2d':'3d';showView();paint(engine.getState());return;}
  if(event.target.matches('[data-arena-camera]')){view3d?.setCamera(event.target.value);return;}
  if(event.target.matches('[data-arena-speed]')){speed=Number(event.target.value)||1;return;}
  if(event.target.matches('[data-arena-opponent]')){opponentMode=event.target.value==='dummy'?'dummy':'ai';engine.setOpponentMode(opponentMode);feedback(opponentMode==='dummy'?'Training dummy: the opponent stays still and does not cast.':'Combat AI: the opponent pursues, attacks and uses learned supported skills.');return;}
  if(event.target.matches('[data-arena-rank]')){
   const [side,slot]=event.target.dataset.arenaRank.split(':'),skill=builds[side].skills[Number(slot)];
   const used=builds[side].skills.reduce((sum,s,i)=>sum+(i===Number(slot)?0:s.rank),0);
   const requested=Number(event.target.value)||0;skill.rank=Math.min(requested,skillCap(skill,builds[side].level),Math.max(0,builds[side].level-used));
   rebuild();feedback(skill.rank<requested?'Not enough skill points at this hero level.':'Skill rank updated. Duel reset.');
  }
 };
 function destroy(){
  if(disposed)return;disposed=true;sceneGeneration++;cancelAnimationFrame(frame);engine?.pause();view3d?.dispose();view3d=null;
  document.removeEventListener('keydown',keydown);document.removeEventListener('visibilitychange',visibility);
  dialog.remove();onClose();
 }
 dialog.addEventListener('click',click);dialog.addEventListener('change',change);dialog.addEventListener('close',destroy);
 $('.arena-stage-wrap').addEventListener('pointerdown',pointer);$('.arena-stage-wrap').addEventListener('contextmenu',event=>event.preventDefault());
 document.addEventListener('keydown',keydown);document.addEventListener('visibilitychange',visibility);
 rebuild(initial);dialog.showModal();void initialize3D();
 return {pause,destroy};
}
