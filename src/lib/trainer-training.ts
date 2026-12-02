import type {Exercise,Store,Workout,SetEntry} from './model';
import {catalogExercise,exerciseIdentity} from './exercise-catalog';
export type ExerciseSession={date:string;exercise:Exercise;sets:SetEntry[];volume:number};
export function previousExerciseSessions(data:Store,exercise:Exercise,before:string):ExerciseSession[]{
 return Object.entries(data.logs).filter(([key])=>key.startsWith('alex:')&&key.slice(5)<before).sort(([a],[b])=>b.localeCompare(a)).flatMap(([key,workout])=>{
  const matches=workout.exercises.filter(entry=>exerciseIdentity(entry)===exerciseIdentity(exercise));
  const item=matches.find(entry=>entry.id===exercise.id)||(matches.length===1?matches[0]:undefined);if(!item)return[];
  const completion=data.setCompletions?.[key]?.[item.id],hasTicks=completion?.some(Boolean);
  const sets=item.sets.filter((set,index)=>(!hasTicks||completion?.[index])&&set.reps.trim()!==''&&Number(set.reps)>0&&Number.isFinite(Number(set.reps))&&set.weight.trim()!==''&&Number(set.weight)>=0&&Number.isFinite(Number(set.weight)));
  return sets.length?[{date:key.slice(5),exercise:item,sets,volume:Math.round(sets.reduce((n,set)=>n+Number(set.reps)*Number(set.weight),0)*100)/100}]:[];
 });
}
export type ProgressionSuggestion={exerciseId:string;name:string;action:'increase'|'reduce'|'hold';reason:string;evidence:string;weights?:string[]};
export function progressionSuggestions(data:Store,plan:Workout,date:string):ProgressionSuggestion[]{
 return plan.exercises.filter(exercise=>exercise.name.trim()).map(exercise=>{
  const history=previousExerciseSessions(data,exercise,date),latest=history[0],catalog=catalogExercise(exercise);
  const base={exerciseId:exercise.id,name:exercise.name,action:'hold' as const,evidence:latest?`${latest.date} · ${latest.sets.length} recorded sets · ${latest.volume} kg volume`:'No earlier comparable log'};
  const planned=exercise.sets.filter(set=>set.reps.trim()!==''&&Number(set.reps)>0&&Number.isFinite(Number(set.reps))&&set.weight.trim()!==''&&Number.isFinite(Number(set.weight))&&Number(set.weight)>0);
  if(!latest||latest.sets.length<2||planned.length<2)return {...base,reason:'Record at least two comparable working sets before reviewing a load change.'};
  if(!catalog||catalog.increment<=0)return {...base,reason:'Custom, assisted, timed or unweighted exercise: review the target manually.'};
  if(latest.sets.length!==planned.length||latest.sets.some((set,index)=>Number(set.weight)!==Number(planned[index]?.weight)))return {...base,reason:'The planned and previous logged loads or set counts differ. Review them before changing the load.'};
  const misses=(session:ExerciseSession)=>session.sets.length===planned.length&&session.sets.some((set,index)=>Number(set.reps)<Number(planned[index].reps));
  const lowRecoveryEffort=latest.sets.every(set=>latest.exercise.effortScale==='rir'?set.rir!==undefined&&set.rir!==''&&Number(set.rir)>=2&&Number(set.rir)<=10:set.rpe!==undefined&&set.rpe!==''&&Number(set.rpe)<=8&&Number(set.rpe)>=1);
  const missed=misses(latest),repeated=missed&&history[1]&&misses(history[1])&&history[1].sets.every((set,index)=>Number(set.weight)===Number(planned[index].weight));
  const adjust=(direction:number)=>exercise.sets.map(set=>set.weight.trim()!==''&&Number(set.weight)>0?String(Math.max(0,Math.round((Number(set.weight)+catalog.increment*direction)*100)/100)):set.weight);
  if(repeated)return {...base,action:'reduce' as const,reason:'Targets were missed in two comparable sessions. Consider one catalogue load step less; confirm technique and recovery first.',weights:adjust(-1)};
  if(missed)return {...base,reason:'Some target reps were missed. Keep the load and review execution before progressing.'};
  if(!lowRecoveryEffort)return {...base,reason:'Targets were met, but effort is missing or high. Review RPE/RIR before increasing the load.'};
  return {...base,action:'increase' as const,reason:`All comparable sets reached their reps with recorded reserve. Consider +${catalog.increment} kg; confirm the available equipment step.`,weights:adjust(1)};
 });
}
export function applyProgression(plan:Workout,suggestion:ProgressionSuggestion):Workout{
 if(!suggestion.weights||suggestion.action==='hold')return plan;
 return {...plan,exercises:plan.exercises.map(exercise=>exercise.id===suggestion.exerciseId?{...exercise,sets:exercise.sets.map((set,index)=>({...set,weight:suggestion.weights![index]??set.weight}))}:exercise)};
}
