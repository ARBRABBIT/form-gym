"use client";
import {useState} from 'react';
import {formatDate,type Store,type Workout} from '@/lib/model';
import {previousExerciseSessions,progressionSuggestions} from '@/lib/trainer-training';
import WorkoutMuscleModel from './workout-muscle-model';
import {OwnerRecords} from './owner-records';
import {Button} from './ui';
export function OwnerWorkoutRecords({title,workouts}:{title:string;workouts:Record<string,Workout>}){
 const entries=Object.entries(workouts);
 return <section className="owner-connected-card" aria-label={title}><h3>{title}</h3>{!entries.length?<p className="owner-record-empty">No records yet.</p>:<div className="owner-record-array">{entries.map(([key,workout],index)=>{
  const date=key.match(/(?:^|:)(\d{4}-\d{2}-\d{2})$/)?.[1];
  const parsed=date?new Date(`${date}T12:00:00Z`):null;
  const validDate=parsed&&!Number.isNaN(parsed.getTime())&&parsed.toISOString().slice(0,10)===date;
  const name=workout.templateName?.trim()||workout.muscle?.trim()||`Workout ${index+1}`;
  return <details key={key}><summary>{validDate?formatDate(date!,{day:'numeric',month:'short',year:'numeric'}):'Date not recorded'} · {name}</summary><OwnerRecords value={workout} label={name}/></details>;
 })}</div>}</section>;
}
export default function OwnerWorkoutInspection({data,date}:{data:Store;date:string}){
 const [model,setModel]=useState(false),plan=data.plans[`alex:${date}`],log=data.logs[`alex:${date}`];
 return <section className="owner-connected-card"><h3>Workout inspection · {date}</h3>{!plan?<p>No workout assigned for this date. Saved plans and actual logs across all dates remain available below.</p>:<><p>{plan.muscle||'Assigned workout'} · View-only. Progression suggestions require trainer review.</p><Button variant="secondary" onClick={()=>setModel(!model)}>{model?'Hide muscle focus':'View 3D muscle focus'}</Button>{model&&<WorkoutMuscleModel plan={plan} saved={log} completions={data.setCompletions?.[`alex:${date}`]} date={date} assignedFocus/>}<details><summary>Progression suggestions</summary><OwnerRecords value={progressionSuggestions(data,plan,date)} label="Suggestion"/></details><details><summary>Previous-session comparisons</summary><OwnerRecords value={plan.exercises.map(exercise=>({name:exercise.name,previousSessions:previousExerciseSessions(data,exercise,date)}))} label="Exercise"/></details></>}</section>;
}
