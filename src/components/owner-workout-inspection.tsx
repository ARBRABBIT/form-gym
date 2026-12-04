"use client";
import {useState} from 'react';
import type {Store} from '@/lib/model';
import {previousExerciseSessions,progressionSuggestions} from '@/lib/trainer-training';
import WorkoutMuscleModel from './workout-muscle-model';
import {OwnerRecords} from './owner-records';
import {Button} from './ui';
export default function OwnerWorkoutInspection({data,date}:{data:Store;date:string}){
 const [model,setModel]=useState(false),plan=data.plans[`alex:${date}`],log=data.logs[`alex:${date}`];
 return <section className="owner-connected-card"><h3>Workout inspection · {date}</h3>{!plan?<p>No workout assigned for this date. Saved plans and actual logs across all dates remain available below.</p>:<><p>{plan.muscle||'Assigned workout'} · View-only. Progression suggestions require trainer review.</p><Button variant="secondary" onClick={()=>setModel(!model)}>{model?'Hide muscle focus':'View 3D muscle focus'}</Button>{model&&<WorkoutMuscleModel plan={plan} saved={log} completions={data.setCompletions?.[`alex:${date}`]} date={date} assignedFocus/>}<details><summary>Progression suggestions</summary><OwnerRecords value={progressionSuggestions(data,plan,date)} label="Suggestion"/></details><details><summary>Previous-session comparisons</summary><OwnerRecords value={plan.exercises.map(exercise=>({name:exercise.name,previousSessions:previousExerciseSessions(data,exercise,date)}))} label="Exercise"/></details></>}</section>;
}
