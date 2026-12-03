"use client";
import {agreedGoal} from "@/lib/goal-permissions";
import {useState} from 'react';
import type {ScreenProps} from './journal-app';
import {Button,Field,PageHeading,Section} from './ui';
import {AssessmentSummaryCard} from './assessment-summary';
import {AssessmentReview,CoachChoices,CoachNote} from './trainer-coaching-flow';
import JourneyProgressDial from './journey-progress-dial';
import {sessionEnergyOptions,coachingStage,emptyAssessment,startingWorkoutDate,hasTrainingPlan} from '@/lib/trainer-coaching';
import {dateLabel} from '@/lib/studio-workflows';
import {TODAY} from '@/lib/model';
import {useUnsavedGuard} from './workflow-ui';
import {requestWorkflowNavigation} from '@/lib/workflow-navigation';
import {WorkoutRead,WorkoutScreen} from './workouts';
import WorkoutMuscleModel from './workout-muscle-model';
import TrainerTrainingTools from './trainer-training-tools';
import {ProgressionReview} from './trainer-exercise-tools';
export function MemberCoachingJourney(p:ScreenProps){
 const a=p.data.coachingAssessment,stage=coachingStage(p.data,p.date);
 return <section className="coach-journey-card coach-journey-dashboard member-coaching-journey" aria-label="Your coaching journey"><div className="coach-journey-top"><span className="coach-eyebrow">YOUR COACHING JOURNEY</span><span className="coach-stage-tag">{stage.label}</span></div><div className="coach-goal-heading"><div><span className="coach-goal-caption">WORKING TOWARDS</span><h2>{agreedGoal(p.data)||'Build your starting point.'}</h2></div></div><div className="coach-journey-composition"><JourneyProgressDial active={[!!a?.completedAt,hasTrainingPlan(p.data),Object.keys(p.data.logs).length>0,!!p.data.transformationReviews?.length]}/><div><span className="coach-goal-caption">YOUR NEXT STEP</span><p className="member-journey-next-step">{a?.milestone||'Meet your coach to agree your assessment and starting plan.'}</p></div></div><div className="coach-stage-rail" aria-label="Your coaching stages">{[['Assessment','assessment',!!a?.completedAt],['Plan','workout',hasTrainingPlan(p.data)],['Sessions','member-session',Object.keys(p.data.logs).length>0],['Reviews','results',!!p.data.transformationReviews?.length]].map(([label,view,done],index)=><button key={String(label)} className="coach-stage-tile" data-state={done?'done':'upcoming'} onClick={()=>p.navigate(String(view))}><span className="coach-stage-number">{String(index+1).padStart(2,'0')}</span><strong>{label}</strong><small>{done?'Recorded':'View'}</small></button>)}</div><div className="coach-journey-actions"><Button onClick={()=>p.navigate('member-session')}>Open your session</Button><Button variant="secondary" onClick={()=>p.navigate('assessment')}>View assessment</Button></div></section>;
}
export function MemberAssessment(p:ScreenProps){
 const a=p.data.coachingAssessment??emptyAssessment(),[step,setStep]=useState(0),baseline=p.data.transformationCheckIns?.toSorted((a,b)=>a.date.localeCompare(b.date))[0],planDate=startingWorkoutDate(p.data,p.date);
 return <div className="coach-assessment coach-canvas" data-readonly="true"><PageHeading title="Your assessment" description={a.completedAt?'Your coach’s recorded assessment · Read-only':'Your assessment is being prepared by your coach.'} back={()=>p.navigate('overview')}/><AssessmentSummaryCard assessment={a}/><nav className="coach-step-nav" aria-label="Assessment steps">{['Goals','Context','Baseline','Starting plan','Schedule'].map((label,index)=><button key={label} aria-current={index===step?'step':undefined} onClick={()=>setStep(index)}><span>{String(index+1).padStart(2,'0')}</span>{label}</button>)}</nav><AssessmentReview a={a} step={step} baseline={baseline} planTitle={planDate?`${p.data.plans[`alex:${planDate}`].muscle} · ${dateLabel(planDate,true)}`:'No assigned starting workout yet'}/><div className="trainer-tool-actions"><Button disabled={!planDate} onClick={()=>{if(planDate){p.setDate(planDate);p.navigate('workout');}}}>View assigned workout</Button><Button variant="secondary" onClick={()=>p.navigate('feedback')}>View coach feedback</Button></div></div>;
}
function MemberSession(p:ScreenProps&{onLog:()=>void}){
 const current=p.data.memberSessionCheckIns?.[p.date],coach=p.data.coachingSessions?.find(s=>s.date===p.date),[draft,setDraft]=useState(()=>current||{energy:'',soreness:'',notes:'',savedAt:''}),[notice,setNotice]=useState('');const guard=useUnsavedGuard(JSON.stringify(draft)!==JSON.stringify(current||{energy:'',soreness:'',notes:'',savedAt:''}));
 const plan=p.data.plans[`alex:${p.date}`];
 const time=coach?.time||(p.data.coachingAssessment?.firstSession===p.date?p.data.coachingAssessment.firstTime:'');
 return <div className="coach-session coach-canvas member-session-checkin">{guard}
  <section className="member-session-card" aria-label="Your session check-in">
   <header className="member-session-heading"><div><span className="member-session-eyebrow">BEFORE YOU TRAIN · {dateLabel(p.date,true)}</span><h2>Your session check-in</h2></div><span className="member-session-state">{current?'Check-in shared':'Not shared yet'}</span></header>
   <div className="member-session-assignment"><strong>{plan?.muscle||'No workout assigned yet'}</strong><span>{coach?.status||'Coach session not started'}{time?` · ${time}`:''}</span></div>
   <p className="member-session-intro">Tell your coach how you feel. Your coach reviews this check-in and decides whether to adjust your workout.</p>
   <CoachChoices label="How’s your energy today?" value={draft.energy} variant="meter" options={sessionEnergyOptions} onChange={energy=>setDraft({...draft,energy})}/>
   <div className="coach-note-grid"><CoachNote label="Soreness or movement difficulties" value={draft.soreness} onChange={soreness=>setDraft({...draft,soreness})} tone="rose" placeholder="Any soreness or discomfort today?"/><CoachNote label="Your session notes" value={draft.notes} onChange={notes=>setDraft({...draft,notes})} tone="mint" placeholder="Anything else your coach should know?"/></div>
   <div className="trainer-tool-actions"><Button disabled={p.date>TODAY} onClick={()=>{if(!draft.energy&&!draft.soreness.trim()&&!draft.notes.trim()){setNotice('Record your energy or a note before saving.');return;}const entry={...draft,savedAt:new Date().toISOString()};p.update(s=>({...s,memberSessionCheckIns:{...s.memberSessionCheckIns,[p.date]:entry}}),'Session check-in saved');setDraft(entry);setNotice('Shared with your coach. This does not complete workout sets.');}}>Save session check-in</Button><Button variant="secondary" onClick={()=>requestWorkflowNavigation(p.onLog)}>Open workout log</Button></div>
   {p.date>TODAY&&<p className="helper">You can share your check-in on the day of your session.</p>}
   {notice&&<p role="status">{notice}</p>}
  </section>
  {coach?.afterNotes&&<Section title="Your coach’s session feedback"><p>{coach.afterNotes}</p><p>{coach.nextAction}</p>{coach.nextSession&&<small>Next visit: {dateLabel(coach.nextSession,true)} {coach.nextSessionTime||''}</small>}</Section>}
 </div>;

}
export function MemberWorkoutHub(p:ScreenProps&{initialSection?:string}){
 const [section,setSection]=useState(p.initialSection||'plan'),[editing,setEditing]=useState(false),key=`alex:${p.date}`,plan=p.data.plans[key],log=p.data.logs[key];
 const select=(next:string)=>requestWorkflowNavigation(()=>{setEditing(false);setSection(next);});
 const openLog=()=>{setSection('log');setEditing(true);};
 return <div className="member-workout-hub"><PageHeading title="Your workouts" description={dateLabel(p.date,true)} back={()=>p.navigate('overview')}/><Field label="Workout date" type="date" value={p.date} onChange={date=>date&&requestWorkflowNavigation(()=>p.setDate(date))}/><nav className="trainer-subnav trainer-workout-sections" aria-label="Workout sections">{[['plan','Plan'],['session','Session'],['log','Actual log'],['history','History']].map(([id,label])=><button key={id} aria-current={section===id?'page':undefined} onClick={()=>select(id)}>{label}</button>)}</nav>
 {section==='plan'?<><WorkoutMuscleModel plan={plan} saved={log} completions={p.data.setCompletions?.[key]} date={p.date} assignedFocus/>{plan?<><div className="record-banner"><strong>YOUR COACH’S ASSIGNED PLAN</strong><span>Read-only · Version {plan.version}</span></div><WorkoutRead workout={plan}/><ProgressionReview draft={plan} setDraft={()=>{}} context={{data:p.data,date:p.date,memberKey:p.trainerScope||'member-self'}} readOnly/><div className="trainer-tool-actions"><Button onClick={()=>select('session')}>Prepare for your session</Button><Button variant="secondary" onClick={openLog}>Start logging</Button><Button variant="ghost" onClick={()=>p.navigate('feedback')}>View coach guidance</Button></div></>:<Section title="No workout assigned"><p>Your coach has not assigned a workout for this date.</p><Button onClick={openLog}>Log your own workout</Button></Section>}</>:section==='session'?<MemberSession key={p.date} {...p} onLog={openLog}/>:section==='history'?<TrainerTrainingTools {...p} memberMode embedded onOpenLog={date=>{p.setDate(date);setSection('log');setEditing(false);}}/>:editing?<><Button variant="secondary" onClick={()=>requestWorkflowNavigation(()=>setEditing(false))}>Cancel logging</Button><WorkoutScreen {...p} navigate={view=>view==='overview'?requestWorkflowNavigation(()=>setEditing(false)):p.navigate(view)} memberTools onSaved={()=>{setEditing(false);setSection('log');}}/></>:<><WorkoutMuscleModel saved={log} completions={p.data.setCompletions?.[key]} date={p.date} completedFocus/><Section title="Your actual workout log" action={<Button onClick={openLog}>{log?'Edit workout log':'Start logging'}</Button>}><p>Record what you performed. Your coach’s plan and original plan snapshot are preserved.</p></Section>{log?<><WorkoutRead workout={log} actual completions={p.data.setCompletions?.[key]}/>{log.planSnapshot&&<details className="snapshot"><summary>Assigned plan at submission · Version {log.planVersion||'Not recorded'}</summary><WorkoutRead workout={log.planSnapshot}/></details>}</>:<Section title="No workout logged yet"><p>Start logging to record actual sets, effort and rest.</p></Section>}</>}
 </div>;
}
