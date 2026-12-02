import type {Store} from './model';
export type TrainerPatch={key:string;entry?:string;before:unknown;after:unknown};
export type TrainerChange={id:string;at:string;actorId:string;actorName:string;label:string;sections:string[];patches:TrainerPatch[];undoable:boolean};
const tracked=['plans','logs','setCompletions','memberSessionCheckIns','coachingAssessment','coachingSessions','coachingWeeklyFeedback','transformationReviews','transformationCheckIns','baselineMeasurements','bodyCompositionScans','measurements','weights','workoutLibrary'];
const maps=new Set(['plans','logs','setCompletions','measurements']);
const titles:Record<string,string>={memberSessionCheckIns:'Session check-ins',transformationCheckIns:'Transformation check-ins',baselineMeasurements:'Baseline measurements',bodyCompositionScans:'Body composition',plans:'Workout plans',logs:'Workout logs',setCompletions:'Set completion',coachingAssessment:'Assessment',coachingSessions:'Sessions',coachingWeeklyFeedback:'Weekly feedback',transformationReviews:'Progress reviews',measurements:'Measurements',weights:'Weight history',workoutLibrary:'Workout library'};
const same=(a:unknown,b:unknown)=>JSON.stringify(a??null)===JSON.stringify(b??null);
const obj=(value:unknown):Record<string,unknown>=>value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:{};
export function recordTrainerChange(before:Store,after:Store,actor:{id:string;name:string},label?:string,allowedKeys=tracked):Store{
 const patches:TrainerPatch[]=[];
 for(const key of allowedKeys){
  const a=before[key as keyof Store],b=after[key as keyof Store];
  if(same(a,b))continue;
  // Step navigation alone is not a coaching edit.
  if(key==='coachingAssessment'&&same(a&&{...obj(a),step:0},b&&{...obj(b),step:0}))continue;
  if(maps.has(key)){for(const entry of new Set([...Object.keys(obj(a)),...Object.keys(obj(b))]))if(!same(obj(a)[entry],obj(b)[entry]))patches.push({key,entry,before:obj(a)[entry]??null,after:obj(b)[entry]??null});}
  else patches.push({key,before:a??null,after:b??null});
 }
 if(!patches.length)return after;
 const sections=Array.from(new Set(patches.map(patch=>titles[patch.key]))),undoable=JSON.stringify(patches).length<100000&&patches.length<=200&&!patches.some(p=>p.key==='transformationCheckIns'&&JSON.stringify(p.before??'').includes('progress-')&&JSON.stringify(p.before)!==JSON.stringify(p.after));
 const record:TrainerChange={id:crypto.randomUUID(),at:new Date().toISOString(),actorId:actor.id,actorName:actor.name,label:label||`Updated ${sections.join(', ').toLowerCase()}`,sections,patches:undoable?structuredClone(patches):[],undoable};
 const history=[...(before.trainerChanges||[]),record].slice(-60);
 while(history.length>1&&JSON.stringify(history).length>500000)history.shift();
 return {...after,trainerChanges:history};
}
export function canUndoTrainerChange(data:Store,change:TrainerChange){
 return change.undoable&&change.patches.length>0&&change.patches.every(patch=>same(patch.entry===undefined?data[patch.key as keyof Store]:obj(data[patch.key as keyof Store])[patch.entry],patch.after));
}
export function undoTrainerChange(data:Store,change:TrainerChange):{data:Store;error?:string}{
 if(!canUndoTrainerChange(data,change))return {data,error:'These records changed after this action. Undo cannot replace the newer edits.'};
 const next=structuredClone(data) as unknown as Record<string,unknown>;
 for(const patch of change.patches){
  if(!tracked.includes(patch.key))return {data,error:'This history entry cannot be undone.'};
  if(patch.entry!==undefined){const entries={...obj(next[patch.key])};if(patch.before===null)delete entries[patch.entry];else entries[patch.entry]=structuredClone(patch.before);next[patch.key]=entries;}
  else if(patch.before===null)delete next[patch.key];else next[patch.key]=structuredClone(patch.before);
 }
 return {data:next as Store};
}
export function trainingChangeSummary(change:TrainerChange){return change.sections.join(' · ');}

const memberTracked=['logs','setCompletions','memberSessionCheckIns','coachingWeeklyFeedback','transformationCheckIns','measurements','weights','workoutLibrary'];
export function recordMemberChange(before:Store,after:Store,actor:{id:string;name:string},label?:string):Store{
 const temporary=recordTrainerChange({...before,trainerChanges:before.memberChanges},after,actor,label,memberTracked);
 return {...after,memberChanges:temporary.trainerChanges===after.trainerChanges?before.memberChanges:temporary.trainerChanges};
}
