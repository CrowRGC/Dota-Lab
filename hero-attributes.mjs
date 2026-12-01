import {HERO_STATS} from './stats-data.mjs';
import {escapeHTML} from './common.mjs';

// Primary attributes are read from this map, not current Dota 2 classifications.
export const HERO_ATTRIBUTES=Object.freeze([
 Object.freeze({id:'str',label:'Strength',short:'STR'}),
 Object.freeze({id:'agi',label:'Agility',short:'AGI'}),
 Object.freeze({id:'int',label:'Intelligence',short:'INT'}),
]);
export function primaryAttribute(hero){
 const value=typeof hero==='string'?hero:hero?.primaryAttribute??HERO_STATS[hero?.id]?.primaryAttribute;
 return HERO_ATTRIBUTES.find(attribute=>attribute.id===value)||null;
}
export function heroAttributeBadge(hero,{long=false}={}){
 const attribute=primaryAttribute(hero);
 return attribute?`<span class="hero-attribute hero-attribute-${attribute.id}" aria-label="Primary attribute: ${attribute.label}" title="Primary attribute: ${attribute.label}">${escapeHTML(long?attribute.label:attribute.short)}</span>`:'';
}
export function filterHeroes(heroes,{attribute='all',search='',excludeIds=[]}={}){
 const selected=HERO_ATTRIBUTES.some(a=>a.id===attribute)?attribute:'all';
 const query=String(search||'').trim().toLowerCase(),excluded=new Set(excludeIds);
 return heroes.filter(hero=>!excluded.has(hero.id)&&(selected==='all'||primaryAttribute(hero)?.id===selected)&&`${hero.name} ${hero.alias||''}`.toLowerCase().includes(query));
}
export function heroAttributeCounts(heroes,options={}){
 const available=filterHeroes(heroes,{...options,attribute:'all'});
 return Object.fromEntries([['all',available.length],...HERO_ATTRIBUTES.map(a=>[a.id,available.filter(hero=>primaryAttribute(hero)?.id===a.id).length])]);
}
