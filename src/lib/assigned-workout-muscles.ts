import type {Workout} from './model';
import {catalogExercise} from './exercise-catalog';
import {workoutMuscles,type MuscleActivity,type MuscleGroup} from './workout-muscles';
/** Display-only assignment associations. Never writes completion or performance. */
export function assignedWorkoutMuscles(plan?:Workout){
 const groups=new Map<MuscleGroup,MuscleActivity>(),unmapped:string[]=[];
 const exercises=(plan?.exercises||[]).filter(exercise=>exercise.name.trim());
 for(const exercise of exercises){
  const count=Math.max(1,exercise.sets.filter(set=>set.reps.trim()||set.weight.trim()).length),catalog=catalogExercise(exercise);
  const association=catalog
   ? [...catalog.muscles.map(id=>({id,primarySets:count,assistingSets:0})),...catalog.assisting.map(id=>({id,primarySets:0,assistingSets:count}))]
   : workoutMuscles({...plan!,exercises:[exercise]},undefined,{[exercise.id]:Array.from({length:count},()=>true)}).muscles;
  if(!association.length)unmapped.push(exercise.name);
  for(const muscle of association){const group=groups.get(muscle.id)||{id:muscle.id,primarySets:0,assistingSets:0};group.primarySets+=muscle.primarySets;group.assistingSets+=muscle.assistingSets;groups.set(group.id,group);}
 }
 return {muscles:[...groups.values()].sort((a,b)=>b.primarySets-a.primarySets||b.assistingSets-a.assistingSets),assignedExercises:exercises.length,unmapped};
}
