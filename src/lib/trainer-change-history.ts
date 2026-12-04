import {emptyNutrition,uid,type Store} from './model';
export type TrainerPatch={key:string;entry?:string;path?:string[];before:unknown;after:unknown};
export type TrainerChange={id:string;at:string;actorId:string;actorName:string;label:string;sections:string[];patches:TrainerPatch[];undoable:boolean};
const tracked=['plans','logs','setCompletions','memberSessionCheckIns','coachingAssessment','coachingSessions','coachingWeeklyFeedback','transformationReviews','transformationCheckIns','baselineMeasurements','bodyCompositionScans','measurements','weights','workoutLibrary','goalsByMonth','reviews','nutrition','studio','habits','planner','challenge','challengeTarget','challengeNote'];
const maps=new Set(['plans','logs','setCompletions','measurements','goalsByMonth','reviews','planner']);
const titles:Record<string,string>={planner:'Daily planner',challenge:'Challenge days',challengeTarget:'Challenge target',challengeNote:'Challenge notes',habits:'Habits',goalsByMonth:'Monthly priorities',reviews:'Monthly reviews',nutrition:'Meal entries',studio:'Nutrition plans',memberSessionCheckIns:'Session check-ins',transformationCheckIns:'Transformation check-ins',baselineMeasurements:'Baseline measurements',bodyCompositionScans:'Body composition',plans:'Workout plans',logs:'Workout logs',setCompletions:'Set completion',coachingAssessment:'Assessment',coachingSessions:'Sessions',coachingWeeklyFeedback:'Weekly feedback',transformationReviews:'Progress reviews',measurements:'Measurements',weights:'Weight history',workoutLibrary:'Workout library'};
const same=(a:unknown,b:unknown)=>JSON.stringify(a??null)===JSON.stringify(b??null);
const obj=(value:unknown):Record<string,unknown>=>value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
const mealEntries=(value:unknown)=>Object.fromEntries(Object.entries(obj(value)).filter(([,foods])=>!Array.isArray(foods)||foods.length>0).sort(([a],[b])=>a.localeCompare(b)));
const safeSegment=(key:string)=>!['__proto__','prototype','constructor'].includes(key);
function validPath(patch:TrainerPatch){
 if(!tracked.includes(patch.key)||!safeSegment(patch.entry??''))return false;
 if(!patch.path)return !['nutrition','studio'].includes(patch.key);
 return patch.entry===undefined&&patch.path.length===2&&patch.path.every(safeSegment)&&(
  patch.key==='nutrition'&&/^\d{4}-\d{2}-\d{2}$/.test(patch.path[0])&&patch.path[1]==='meals'||
  patch.key==='studio'&&patch.path[0]==='nutritionPlans'
 );
}
function patchValue(data:Store,patch:TrainerPatch){
 let value:unknown=data[patch.key as keyof Store];
 for(const key of patch.path??(patch.entry===undefined?[]:[patch.entry]))value=obj(value)[key];
 return patch.key==='nutrition'?value??{}:value;
}
export function recordTrainerChange(before:Store,after:Store,actor:{id:string;name:string},label?:string,allowedKeys=tracked):Store{
 const patches:TrainerPatch[]=[];
 for(const key of allowedKeys){
  const a=before[key as keyof Store],b=after[key as keyof Store];
  if(same(a,b))continue;
  // Step navigation alone is not a coaching edit.
  if(key==='coachingAssessment'&&same(a&&{...obj(a),step:0},b&&{...obj(b),step:0}))continue;
  if(key==='nutrition'||key==='studio'){
   const left=key==='nutrition'?obj(a):obj(obj(a).nutritionPlans),right=key==='nutrition'?obj(b):obj(obj(b).nutritionPlans);
   for(const entry of new Set([...Object.keys(left),...Object.keys(right)])){
    const previous=key==='nutrition'?obj(left[entry]).meals??{}:left[entry],next=key==='nutrition'?obj(right[entry]).meals??{}:right[entry];
    if(!(key==='nutrition'?same(mealEntries(previous),mealEntries(next)):same(previous,next)))patches.push({key,path:key==='nutrition'?[entry,'meals']:['nutritionPlans',entry],before:previous??null,after:next??null});
   }
  }
  else if(maps.has(key)){for(const entry of new Set([...Object.keys(obj(a)),...Object.keys(obj(b))]))if(!same(obj(a)[entry],obj(b)[entry]))patches.push({key,entry,before:obj(a)[entry]??null,after:obj(b)[entry]??null});}
  else patches.push({key,before:a??null,after:b??null});
 }
 if(!patches.length)return after;
 const sections=Array.from(new Set(patches.map(patch=>titles[patch.key]))),undoable=JSON.stringify(patches).length<100000&&patches.length<=200&&!patches.some(p=>p.key==='transformationCheckIns'&&JSON.stringify(p.before??'').includes('progress-')&&JSON.stringify(p.before)!==JSON.stringify(p.after));
 const record:TrainerChange={id:uid(),at:new Date().toISOString(),actorId:actor.id,actorName:actor.name,label:label||`Updated ${sections.join(', ').toLowerCase()}`,sections,patches:undoable?structuredClone(patches):[],undoable};
 const history=[...(before.trainerChanges||[]),record].slice(-60);
 while(history.length>1&&JSON.stringify(history).length>500000)history.shift();
 return {...after,trainerChanges:history};
}
export function canUndoTrainerChange(data:Store,change:TrainerChange){
 return change.undoable&&change.patches.length>0&&change.patches.every(patch=>validPath(patch)&&(patch.key==='nutrition'?same(mealEntries(patchValue(data,patch)),mealEntries(patch.after)):same(patchValue(data,patch),patch.after)));
}
export function undoTrainerChange(data:Store,change:TrainerChange):{data:Store;error?:string}{
 if(!canUndoTrainerChange(data,change))return {data,error:'These records changed after this action. Undo cannot replace the newer edits.'};
 const next=structuredClone(data) as unknown as Record<string,unknown>;
 for(const patch of change.patches){
  if(!tracked.includes(patch.key))return {data,error:'This history entry cannot be undone.'};
  if(patch.path){
   const [parent,entry]=patch.path,root={...obj(next[patch.key])};
   const entries:Record<string,unknown>={...(patch.key==='nutrition'?emptyNutrition():{}),...obj(root[parent])};
   if(patch.before===null){if(patch.key==='nutrition')entries[entry]={};else delete entries[entry];}else entries[entry]=structuredClone(patch.before);
   root[parent]=entries;next[patch.key]=root;
  }
  else if(patch.entry!==undefined){const entries={...obj(next[patch.key])};if(patch.before===null)delete entries[patch.entry];else entries[patch.entry]=structuredClone(patch.before);next[patch.key]=entries;}
  else if(patch.before===null)delete next[patch.key];else next[patch.key]=structuredClone(patch.before);
 }
 return {data:next as Store};
}
export function trainingChangeSummary(change:TrainerChange){return change.sections.join(' · ');}

const memberTracked=['logs','setCompletions','memberSessionCheckIns','coachingWeeklyFeedback','transformationCheckIns','measurements','weights'];
export function recordMemberChange(before:Store,after:Store,actor:{id:string;name:string},label?:string):Store{
 const temporary=recordTrainerChange({...before,trainerChanges:before.memberChanges},after,actor,label,memberTracked);
 return {...after,memberChanges:temporary.trainerChanges===after.trainerChanges?before.memberChanges:temporary.trainerChanges};
}
