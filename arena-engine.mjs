import {HERO_STATS} from './stats-data.mjs';
import {physicalHit, normalizeHeroBuffs} from './hero-combat.mjs';
import {magicDamageContext} from './magic-effects.mjs';
import {POISON_ITEMS} from './item-effects.mjs';

// A deterministic teaching arena, not the Warcraft III runtime. Distances are
// uniformly scaled from Warcraft units into a 1000 × 560 logical drawing area.
export const ARENA_SIZE = Object.freeze({width:1000,height:560,worldScale:.45});
const DT=1/60, SIDES=['a','b'];
const finite=n=>typeof n==='number'&&Number.isFinite(n);
const clamp=(n,min,max,fallback=0)=>finite(Number(n))?Math.max(min,Math.min(max,Number(n))):fallback;
const clone=value=>structuredClone(value);
const other=side=>side==='a'?'b':'a';
const rankValue=(value,rank,fallback=0)=>Array.isArray(value)?Number(value[Math.max(0,rank-1)]??fallback):Number(value??fallback);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const SKILL_TYPES=new Set(['damage','stun','slow','heal','buff']);

export function createArena({a={},b={},armorModel='modern',opponentMode='ai',seed=7071}={}){
 const configs={a:clone(a),b:clone(b)};
 const model=['modern','classic','manual'].includes(armorModel)?armorModel:'modern';
 let mode=opponentMode==='dummy'?'dummy':'ai',state,randomState,accumulator,eventId;
 function random(){randomState=(Math.imul(randomState,1664525)+1013904223)>>>0;return randomState/4294967296;}
 function emit(type,side,text,extra={}){
  const target=extra.target||other(side),f=state.fighters[target]||state.fighters[side];
  const event={id:++eventId,time:state.time,type,side,target,text,message:text,x:f?.x??500,y:f?.y??280,...extra};
  state.events.push(event);if(state.events.length>80)state.events.shift();
 }
 function fighter(side){
  const source=configs[side],totals=clone(source.totals||{}),base=HERO_STATS[source.heroId]||{},buffs=normalizeHeroBuffs(source.buffs);
  const knownRange=finite(source.attackRange)&&source.attackRange>0;
  const attackType=source.attackType==='ranged'?'ranged':'melee';
  const level=Math.floor(clamp(source.level,1,30,1));let skillPoints=level;
  const skills=(Array.isArray(source.skills)?source.skills:[]).slice(0,4).map(s=>{
   const maxRank=Math.max(1,Math.floor(clamp(s.maxRank,1,10,Array.isArray(s.damage)?s.damage.length:4)));
   const requestedRank=Math.floor(clamp(s.rank,0,maxRank));
   const unlocked=Array.isArray(s.levelRequirements)?s.levelRequirements.filter(required=>Number(required)<=level).length:maxRank;
   const rank=Math.min(requestedRank,unlocked,skillPoints);skillPoints-=rank;
   return {...clone(s),rank,maxRank,rankAdjusted:rank!==requestedRank,cooldownRemaining:0,effectiveManaCost:Math.max(0,rankValue(s.manaCost??s.mana,rank)),effectiveCooldown:Math.max(0,rankValue(s.cooldown,rank)),effectiveRange:Math.max(0,rankValue(s.range,rank,600))*.45};
  });
  const maxHp=clamp(totals.hp,0,1000000),maxMana=clamp(totals.mana,0,1000000);
  return {side,heroId:source.heroId||'',name:String(source.name||source.heroId||side.toUpperCase()),attackType,level,x:side==='a'?250:750,y:280,
   hp:maxHp*clamp(source.healthPercent,0,100,100)/100,maxHp,mana:maxMana*clamp(source.manaPercent,0,100,100)/100,maxMana,
   range:(knownRange?source.attackRange:attackType==='ranged'?550:150)*.45,moveSpeed:clamp(source.moveSpeed??base.moveSpeed,50,1000,300)*.45,
   autoAttack:false,stunRemaining:0,slowRemaining:0,slowPercent:0,slowAttackSpeed:0,skills,totals,buffs,
   attackCooldown:0,goal:null,poisons:[],poisonCooldowns:{},buffEffects:[],damageDealt:0,damageTaken:0,casts:0,
   rangeAssumed:!knownRange};
 }
 function buffsFor(f){
  const result={...f.buffs,bonusAttackSpeed:f.buffs.bonusAttackSpeed-f.slowAttackSpeed};
  for(const effect of f.buffEffects)for(const key of ['bonusDamage','bonusArmor','bonusAttackSpeed'])result[key]+=effect[key]||0;
  return result;
 }
 function currentTotals(f){return {...f.totals,criticalOutcomes:configs[f.side].critical?.outcomes||f.totals.criticalOutcomes};}
 function hitProfile(attacker,target){return physicalHit(currentTotals(attacker),currentTotals(target),{armorModel:model,buffsAttacker:buffsFor(attacker),buffsDefender:buffsFor(target)});}
 function spellContext(attacker,target,{poison=false}={}){
  // Parasma vulnerability starts only after its successful on-hit application.
  const parasmaApplied=poison||target.poisons.some(p=>p.source===attacker.side&&p.id==='parasma');
  const slots=(configs[attacker.side].slots||[]).filter(id=>id!=='parasma'||parasmaApplied);
  const options={extraSpellAmp:clamp(configs[attacker.side].extraSpellAmp,-100,500)};
  if(configs[target.side].magicMode==='manual')options.magicResistance=clamp(configs[target.side].magicResistance,-100,100,25);
  return magicDamageContext(currentTotals(attacker),currentTotals(target),slots,options);
 }
 function finish(){
  const alive=SIDES.filter(side=>state.fighters[side].hp>0);
  if(alive.length===2)return false;
  state.status='finished';state.winner=alive.length===1?alive[0]:'draw';
  emit('finish',alive[0]||'a',alive.length===1?`${state.fighters[alive[0]].name} wins the simulated duel.`:'The simulated duel is a draw.',{target:alive[0]||'a'});
  return true;
 }
 function damage(source,target,amount,type,label,extra={}){
  const value=Math.max(0,finite(amount)?amount:0),dealt=Math.min(target.hp,value);
  target.hp=Math.max(0,target.hp-value);target.damageTaken+=dealt;source.damageDealt+=dealt;
  emit(type,source.side,label,{target:target.side,damage:dealt,...extra});
  return dealt;
 }
 function readyPoisons(f){
  const slots=configs[f.side].slots||[],selected=[];
  if(slots.includes('parasma'))selected.push(POISON_ITEMS.parasma);else if(slots.includes('witch-blade'))selected.push(POISON_ITEMS['witch-blade']);
  if(slots.includes('orb-of-corrosion'))selected.push(POISON_ITEMS['orb-of-corrosion']);else if(slots.includes('orb-of-venom'))selected.push(POISON_ITEMS['orb-of-venom']);
  return selected.filter(p=>(f.poisonCooldowns[p.id]||0)<=1e-8);
 }
 function applyPoisons(attacker,target,ready){
  const context=spellContext(attacker,target,{poison:ready.some(effect=>effect.id==='parasma')});
  if(!context.complete)return;
  for(const effect of ready){
   const rawDps=effect.intMultiplier?Math.max(0,attacker.totals.int)*effect.intMultiplier:effect.rawDps;
   const dps=rawDps*context.magicMultiplier;
   const existing=target.poisons.find(p=>p.source===attacker.side&&p.id===effect.id);
   if(existing){existing.remaining=effect.duration;existing.damage=dps;existing.rawDps=rawDps;}
   else target.poisons.push({id:effect.id,name:effect.name,source:attacker.side,remaining:effect.duration,nextTick:1,damage:dps,rawDps});
   attacker.poisonCooldowns[effect.id]=effect.cooldown;
   emit('effect',attacker.side,`${effect.name} applied: ${dps.toFixed(1)} magic damage per second.`,{target:target.side});
  }
 }
 function attack(attacker,target){
  const hit=hitProfile(attacker,target);if(!hit.complete)return;
  const ready=readyPoisons(attacker),trueStrike=ready.some(p=>p.intMultiplier)||random()*100<clamp(attacker.totals.trueStrikeChance,0,100);
  if(!trueStrike&&random()*100<clamp(target.totals.evasion,0,100)){emit('miss',attacker.side,`${attacker.name} misses ${target.name}.`,{target:target.side});return;}
  const rawMin=hit.rawNormalMin,rawMax=hit.rawNormalMax;
  const raw=rawMin+(rawMax-rawMin)*random();
  let multiplier=1;
  const criticalRoll=random();let running=0;
  for(const tier of hit.criticalTiers){running+=tier.chance/100;if(criticalRoll<running){multiplier=tier.multiplier;break;}}
  const dealt=raw*multiplier*hit.damageMultiplier;
  damage(attacker,target,dealt,multiplier>1?'critical':'attack',`${attacker.name} ${multiplier>1?'critically hits':'hits'} ${target.name} for ${dealt.toFixed(1)} physical damage.`,{critical:multiplier>1,multiplier});
  if(target.hp>0)applyPoisons(attacker,target,ready);
 }
 function cast(side,slot,{silent=false}={}){
  const f=state.fighters[side],target=state.fighters[other(side)],s=f.skills[slot];
  const fail=reason=>({ok:false,reason});
  if(state.status!=='running')return fail('Start or resume the duel first.');
  if(!s||s.rank<1||!SKILL_TYPES.has(s.type)||s.supported===false)return fail('This skill has no supported learned rank.');
  if(f.stunRemaining>0)return fail('This hero is stunned.');
  const requiredLevel=Array.isArray(s.levelRequirements)?s.levelRequirements[s.rank-1]:0;
  if(requiredLevel>f.level)return fail('This skill rank is not available at the selected hero level.');
  if(s.cooldownRemaining>1e-8)return fail('This skill is on cooldown.');
  if(f.mana+1e-8<s.effectiveManaCost)return fail('Not enough mana.');
  const self=s.type==='heal'||s.type==='buff';
  if(!self&&distance(f,target)>s.effectiveRange+1e-8)return fail('Target is out of cast range. Move closer.');
  const context=spellContext(f,target);
  const rawDamage=Math.max(0,rankValue(s.damage,s.rank));
  const damageType=s.damageType||'magical';
  let dealt=rawDamage;
  if(rawDamage>0){
   if(damageType==='physical'){
    const hit=hitProfile(f,target);if(!hit.complete)return fail('Target armor needs a tested manual value.');dealt*=hit.damageMultiplier;
   }else if(damageType==='pure'){
    if(!finite(context.pureMultiplier))return fail('Spell amplification is not available.');dealt*=context.pureMultiplier;
   }else{if(!context.complete)return fail('Magic resistance or spell amplification is not available.');dealt*=context.magicMultiplier;}
  }
  if(s.type==='heal'&&f.hp>=f.maxHp)return fail('Health is already full.');
  if(s.type==='buff'&&f.buffEffects.some(effect=>effect.id===s.id))return fail('This buff is already active.');
  f.mana=Math.max(0,f.mana-s.effectiveManaCost);s.cooldownRemaining=s.effectiveCooldown;f.casts++;
  emit('cast',side,`${f.name} casts ${s.name} (rank ${s.rank}).`,{target:self?side:target.side,skillId:s.id});
  if(rawDamage>0)damage(f,target,dealt,'spell',`${s.name} deals ${dealt.toFixed(1)} ${damageType} damage.`,{skillId:s.id,damageType});
  const duration=Math.max(0,rankValue(s.duration,s.rank));
  const stunDuration=Math.max(0,rankValue(s.stunDuration,s.rank,s.type==='stun'?duration:0));
  if(stunDuration>0)target.stunRemaining=Math.max(target.stunRemaining,stunDuration);
  const slow=Math.max(0,rankValue(s.slowPercent,s.rank));
  const slowDuration=Math.max(0,rankValue(s.slowDuration,s.rank,s.type==='slow'||slow?duration:0));
  if(slow>0&&slowDuration>0){target.slowRemaining=Math.max(target.slowRemaining,slowDuration);target.slowPercent=Math.max(target.slowPercent,Math.min(100,slow));target.slowAttackSpeed=Math.max(target.slowAttackSpeed,rankValue(s.slowAttackSpeed,s.rank));}
  if(s.type==='heal'){
   const healed=Math.min(f.maxHp-f.hp,Math.max(0,rankValue(s.heal??s.healing,s.rank)));
   f.hp+=healed;emit('heal',side,`${s.name} restores ${healed.toFixed(1)} health.`,{target:side,healing:healed});
  }
  if(s.type==='buff')f.buffEffects.push({id:s.id,remaining:duration,bonusDamage:rankValue(s.bonusDamage,s.rank),bonusArmor:rankValue(s.bonusArmor,s.rank),bonusAttackSpeed:rankValue(s.bonusAttackSpeed,s.rank)});
  finish();return {ok:true};
 }
 function advanceTimers(f,dt){
  f.stunRemaining=Math.max(0,f.stunRemaining-dt);f.slowRemaining=Math.max(0,f.slowRemaining-dt);if(f.slowRemaining===0){f.slowPercent=0;f.slowAttackSpeed=0;}
  f.attackCooldown-=dt;
  for(const s of f.skills)s.cooldownRemaining=Math.max(0,s.cooldownRemaining-dt);
  for(const id of Object.keys(f.poisonCooldowns))f.poisonCooldowns[id]=Math.max(0,f.poisonCooldowns[id]-dt);
  for(const effect of f.buffEffects)effect.remaining-=dt;
  f.buffEffects=f.buffEffects.filter(effect=>effect.remaining>1e-8);
  f.hp=Math.min(f.maxHp,f.hp+Math.max(0,Number(f.totals.hpRegen)||0)*dt);f.mana=Math.min(f.maxMana,f.mana+Math.max(0,Number(f.totals.manaRegen)||0)*dt);
 }
 function move(f,target,dt){
  if(f.stunRemaining>0)return;
  let goal=f.goal;
  if(f.autoAttack){if(distance(f,target)<=f.range)return;goal={x:target.x,y:target.y};}
  if(!goal)return;
  const d=distance(f,goal),stop=f.autoAttack?Math.max(40,f.range*.93):0;
  if(d<=stop+1e-8){if(!f.autoAttack)f.goal=null;return;}
  const step=Math.min(d-stop,f.moveSpeed*(1-f.slowPercent/100)*dt);
  if(d>0){f.x=clamp(f.x+(goal.x-f.x)/d*step,24,976);f.y=clamp(f.y+(goal.y-f.y)/d*step,24,536);}
  if(!f.autoAttack&&distance(f,goal)<1)f.goal=null;
 }
 function tick(dt){
  state.time+=dt;
  for(const side of SIDES)advanceTimers(state.fighters[side],dt);
  if(mode==='ai'){
   const ai=state.fighters.b;ai.autoAttack=true;
   if(ai.stunRemaining<=0)for(let slot=0;slot<ai.skills.length;slot++)if(cast('b',slot,{silent:true}).ok)break;
   if(state.status==='finished')return;
  }
  for(const side of SIDES)move(state.fighters[side],state.fighters[other(side)],dt);
  // Tick poisons before attacks so a poison kill cannot grant one final swing.
  for(const side of SIDES){
   const f=state.fighters[side];
   for(const p of f.poisons){
    p.remaining-=dt;p.nextTick-=dt;
    if(p.nextTick<=1e-8&&p.remaining>=-1e-8){
     p.nextTick+=1;
     const context=spellContext(state.fighters[p.source],f);p.damage=p.rawDps*(context.magicMultiplier??0);
     damage(state.fighters[p.source],f,p.damage,'poison',`${p.name} ticks for ${p.damage.toFixed(1)} magic damage.`,{target:side,itemId:p.id});
     if(finish())return;
    }
   }
   f.poisons=f.poisons.filter(p=>p.remaining>1e-8);
  }
  // Both attacks are visited in a stable order; same-frame ties are not claimed.
  for(const side of SIDES){
   const f=state.fighters[side],target=state.fighters[other(side)];
   if(f.stunRemaining>0||!f.autoAttack||distance(f,target)>f.range+1e-8||f.attackCooldown>1e-8)continue;
   const attackSpeed=Math.max(0,(Number(f.totals.attackSpeed)||0)+buffsFor(f).bonusAttackSpeed);
   if(attackSpeed<=0)continue;
   f.attackCooldown=(Number(f.totals.baseAttackTime)||1.7)*100/attackSpeed;
   attack(f,target);if(finish())return;
  }
  if(state.time>=180){state.status='finished';state.winner='draw';emit('finish','a','Three-minute simulation limit reached: draw.');}
 }
 function reset(){
  randomState=(Number(seed)>>>0)||7071;accumulator=0;eventId=0;
  state={status:'ready',time:0,winner:null,opponentMode:mode,fighters:{a:fighter('a'),b:fighter('b')},events:[],notes:[],complete:true};
  const notes=[
   'Prototype duel model: 60 Hz simulation, instant attacks and casts, no Warcraft III pathing, projectile travel, attack points or turn rates.',
   'Item passive stats, independent critical rolls, evasion, HP/MP regeneration, and Witch Blade / Parasma / Orb poison are modeled. Other item procs, lifesteal, item actives, damage block, armor-reduction debuffs and auras are not simulated.',
   'Poison uses one-second ticks, shared item cooldowns and refreshed debuffs. Parasma vulnerability begins with its successful poison application. Dispels, immunity and status resistance are excluded.',
   'Regeneration uses the selected loadout totals; conditional changes to regeneration during combat are not recalculated. Buff adjustments from Build Duel are applied as constant scenario values.',
   'Only listed skill effects are supported. Skills have instant, direct-target application; skillshots, cast delays, summons, illusions and talent / Scepter upgrades are excluded.',
   'Random rolls are seeded and repeat after Reset. Critical rolls approximate independent long-run rates, not Warcraft PRD. Attacks resolve in A-then-B order inside each simulation step.',
   'World movement speed and ranges are drawn at a uniform ×0.45 scale. Item movement-speed bonuses and movement collisions are excluded.',
  ];
  for(const side of SIDES){
   const f=state.fighters[side],hit=hitProfile(f,state.fighters[other(side)]);
   if(configs[side].complete===false){state.complete=false;notes.unshift(`${f.name}: ${(configs[side].missing||[]).join(' ')||'loadout data is incomplete.'}`);}
   if(!hit.complete){state.complete=false;notes.unshift(`${f.name}: ${hit.needsManualArmor?'negative armor in the modern model needs a tested manual reduction.':hit.missing.join(' ')||'physical hit data is incomplete.'}`);}
   if(!finite(configs[side].totals?.hp)||f.maxHp<=0){state.complete=false;notes.unshift(`${f.name}: maximum health must be positive.`);}
   if(f.skills.some(skill=>skill.rankAdjusted))notes.push(`${f.name}: requested skill ranks were limited to their level gates and available skill points.`);
   if(f.rangeAssumed)notes.push(`${f.name}: attack range uses a ${f.attackType==='ranged'?550:150}-unit ${f.attackType} fallback because exact range metadata was not supplied.`);
   const magic=spellContext(f,state.fighters[other(side)]);
   const magicalRequired=f.skills.some(s=>s.rank>0&&rankValue(s.damage,s.rank)>0&&!['physical','pure'].includes(s.damageType))||readyPoisons(f).length>0;
   if((magicalRequired&&!magic.complete)||(f.skills.some(s=>s.rank>0&&s.damageType==='pure')&&!finite(magic.pureMultiplier))){state.complete=false;notes.unshift(`${f.name}: ${magic.missing.join(' ')}`);}
   if((configs[side].activeEffects||[]).length)notes.push(`${f.name}: checked Build Duel item actives are not activated in this arena.`);
  }
  state.notes=[...new Set(notes)];return getState();
 }
 function getState(){return clone(state);}
 function start(){
  if(!state.complete)return {ok:false,reason:'The selected loadouts contain unsupported values. Read the simulation notes or use automatic stats with verified resistance and armor.'};
  if(state.status==='finished')return {ok:false,reason:'Reset the duel to play again.'};
  if(state.status==='running')return {ok:true};
  if(SIDES.some(side=>state.fighters[side].hp<=0))return {ok:false,reason:'Both heroes need current health above zero.'};
  state.status='running';emit('start','a','Duel started.');return {ok:true};
 }
 function pause(){if(state.status==='running'){state.status='paused';emit('pause','a','Duel paused.');}return getState();}
 function command(side,input={}){
  if(!SIDES.includes(side))return {ok:false,reason:'Unknown hero side.'};
  if(state.status==='finished')return {ok:false,reason:'Reset the duel to play again.'};
  const f=state.fighters[side];
  if(input.type==='cast')return cast(side,Math.floor(Number(input.slot)));
  if(f.stunRemaining>0)return {ok:false,reason:'This hero is stunned.'};
  if(input.type==='move'){
   if(!finite(Number(input.x))||!finite(Number(input.y)))return {ok:false,reason:'Movement needs finite coordinates.'};
   f.autoAttack=false;f.goal={x:clamp(input.x,24,976),y:clamp(input.y,24,536)};return {ok:true};
  }
  if(input.type==='attack'){f.autoAttack=true;f.goal=null;return {ok:true};}
  if(input.type==='stop'){f.autoAttack=false;f.goal=null;return {ok:true};}
  return {ok:false,reason:'Unknown command.'};
 }
 function setOpponentMode(value){mode=value==='dummy'?'dummy':'ai';state.opponentMode=mode;if(mode==='dummy'){state.fighters.b.autoAttack=false;state.fighters.b.goal=null;}return getState();}
 function step(seconds){
  if(state.status!=='running')return getState();
  accumulator+=clamp(seconds,0,5);
  while(accumulator+1e-10>=DT&&state.status==='running'){accumulator-=DT;tick(DT);}
  return getState();
 }
 reset();return {getState,start,pause,reset,step,command,setOpponentMode};
}
