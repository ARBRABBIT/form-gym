"use client";
import {useEffect,useState} from 'react';
import {Button,Field,Sheet} from './ui';
import {catalogExercise,exerciseCatalog,searchExercises,type CatalogExercise} from '@/lib/exercise-catalog';
import {muscleLabels,type MuscleGroup} from '@/lib/workout-muscles';
import {previousExerciseSessions,progressionSuggestions,applyProgression} from '@/lib/trainer-training';
import type {Exercise,Store,Workout} from '@/lib/model';
export type CoachWorkoutContext={data:Store;date:string;memberKey:string};
export function ExerciseBrowser({exercise,onChoose,onClose,substitute=false}:{exercise:Exercise;onChoose:(exercise:CatalogExercise)=>void;onClose:()=>void;substitute?:boolean}){
 const [query,setQuery]=useState(''),[equipment,setEquipment]=useState(''),[muscle,setMuscle]=useState('');
 const source=catalogExercise(exercise),results=searchExercises(query,equipment,muscle,substitute?source?.id:undefined);
 return <Sheet title={substitute?'Find a substitute':'Exercise library'} onClose={onClose} guardUnsaved={false}><div className="trainer-tools">
 <p>{substitute?'Alternatives share the same movement pattern. Check suitability and adjust the load before saving.':'Choose a structured exercise, or keep using a custom name in the session.'}</p>
 <Field label="Search exercises" value={query} onChange={setQuery} placeholder="Name, equipment or muscle"/>
 <div className="trainer-tool-filters"><label>Equipment<select aria-label="Equipment" value={equipment} onChange={e=>setEquipment(e.target.value)}><option value="">All equipment</option>{Array.from(new Set(exerciseCatalog.map(e=>e.equipment))).map(v=><option key={v}>{v}</option>)}</select></label><label>Muscle<select aria-label="Muscle" value={muscle} onChange={e=>setMuscle(e.target.value)}><option value="">All muscles</option>{Object.entries(muscleLabels).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label></div>
 <p role="status">{results.length} matching exercises</p><div className="trainer-tool-list">{results.map(item=><article key={item.id}><div><strong>{item.name}</strong><small>{item.equipment} · {item.muscles.map(m=>muscleLabels[m as MuscleGroup]).join(', ')}</small></div><Button variant="secondary" onClick={()=>onChoose(item)}>{substitute?'Substitute':'Choose'}<span className="sr-only"> {item.name}</span></Button></article>)}</div>{!results.length&&<p>No match. Clear a filter or keep a custom exercise name.</p>}
 </div></Sheet>;
}
export function PreviousExercise({exercise,context}:{exercise:Exercise;context:CoachWorkoutContext}){
 const previous=previousExerciseSessions(context.data,exercise,context.date).slice(0,2);
 return <details className="trainer-tool-comparison"><summary>Previous sessions · {previous.length?`${previous[0].date}`:'No comparable log'}</summary>{previous.length?previous.map(session=><div key={session.date}><strong>{session.date}</strong><p>{session.sets.map(s=>`${s.reps} × ${s.weight} kg${session.exercise.effortScale==='rir'?(s.rir?` · RIR ${s.rir}`:''):(s.rpe?` · RPE ${s.rpe}`:'')}`).join(' / ')}</p><small>{session.volume} kg total volume · compare technique and conditions too</small></div>):<p>Earlier saved sets for this exercise will appear here. No performance is inferred from the plan.</p>}</details>;
}
export function RestTimer({exercise,context,onDuration}:{exercise:Exercise;context:CoachWorkoutContext;onDuration:(n:number)=>void}){
 const duration=exercise.restSeconds??90,key=`form-rest-v1:${context.memberKey}:${context.date}:${exercise.id}`;
 const [clock,setClock]=useState<{remaining:number;deadline:number|null}>({remaining:duration,deadline:null}),[ready,setReady]=useState(false),[storageError,setStorageError]=useState(false);
 useEffect(()=>{try{const raw=sessionStorage.getItem(key),saved=raw?JSON.parse(raw):null;if(saved&&Number.isFinite(saved.remaining)&&saved.remaining>=0&&saved.remaining<=900&&(saved.deadline===null||Number.isFinite(saved.deadline)))setClock(saved);else setClock({remaining:duration,deadline:null});}catch{setStorageError(true);}setReady(true);},[key]);
 useEffect(()=>{if(!ready)return;try{sessionStorage.setItem(key,JSON.stringify(clock));}catch{setStorageError(true);}},[clock,key,ready]);
 const [now,setNow]=useState(()=>Date.now());
 useEffect(()=>{if(!clock.deadline)return;const tick=()=>{setNow(Date.now());if(Date.now()>=clock.deadline!)setClock({remaining:0,deadline:null});};tick();const interval=setInterval(tick,250);return()=>clearInterval(interval);},[clock.deadline]);
 const remaining=clock.deadline?Math.max(0,Math.ceil((clock.deadline-now)/1000)):clock.remaining;
 return <div className="trainer-rest-dock" aria-label={`Rest timer for ${exercise.name}`}><div><small>Rest timer</small><strong role="timer" aria-label={`${remaining} seconds remaining`}>{String(Math.floor(remaining/60)).padStart(2,'0')}:{String(remaining%60).padStart(2,'0')}</strong></div><label className="sr-only" htmlFor={`rest-${exercise.id}`}>Rest duration for {exercise.name}</label><select id={`rest-${exercise.id}`} value={duration} onChange={event=>{const n=Number(event.target.value);onDuration(n);setClock({remaining:n,deadline:null});}}>{Array.from(new Set([30,60,90,120,180,300,duration])).sort((a,b)=>a-b).map(n=><option value={n} key={n}>{n}s</option>)}</select><Button variant="secondary" onClick={()=>{const time=Date.now();setNow(time);setClock(clock.deadline?{remaining,deadline:null}:{remaining:remaining||duration,deadline:time+(remaining||duration)*1000});}}>{clock.deadline?'Pause rest':'Start rest'}</Button><Button variant="ghost" onClick={()=>setClock({remaining:duration,deadline:null})}>Reset rest</Button>{storageError&&<small>Timer stays on this screen; browser storage is unavailable.</small>}</div>;
}
export function ProgressionReview({draft,setDraft,context,readOnly=false}:{draft:Workout;setDraft:(w:Workout)=>void;context:CoachWorkoutContext;readOnly?:boolean}){
 const suggestions=progressionSuggestions(context.data,draft,context.date);
 return <details className="trainer-tools trainer-progression"><summary>Progression review · Coach approval required</summary><p>Suggestions use earlier saved sets and effort. Check technique, recovery and available equipment; nothing changes until you apply and save.</p>{suggestions.map(item=><article className="trainer-tool-suggestion" key={item.exerciseId}><strong>{item.name}</strong><small>{item.evidence}</small><p>{item.reason}</p>{item.weights&&!readOnly&&<Button variant="secondary" onClick={()=>setDraft(applyProgression(draft,item))}>Apply to draft<span className="sr-only"> for {item.name}</span></Button>}</article>)}</details>;
}
