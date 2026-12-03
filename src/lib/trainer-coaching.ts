import {TODAY,type Store} from './model';
import {addDays} from './studio-workflows';
export const weekDays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] as const;
export const sessionEnergyOptions=[{value:'Low',label:'Very low'},{value:'Somewhat low',label:'Low'},{value:'Usual',label:'Usual'},{value:'Good',label:'High'},{value:'Very good',label:'Very high'}];
export const sessionEnergyLabel=(value:string)=>sessionEnergyOptions.find(option=>option.value===value)?.label||value;
export type CoachingAssessment={step:number;goal:string;motivation:string;milestone:string;experience:string;days:string[];duration:string;equipment:string;limitations:string;screening:string;foodPreferences:string;notes:string;firstSession:string;firstTime:string;checkInDay:string;nextReview:string;completedAt?:string;dummyData?:boolean};
export type CoachingSession={id:string;date:string;time:string;status:'In progress'|'Completed'|'Partially completed'|'Missed'|'Rescheduled';energy:string;soreness:string;beforeNotes:string;afterNotes:string;nextAction:string;nextSession:string;nextSessionTime?:string;dummyData?:boolean};
export type CoachingWeeklyFeedback={recordedBy?:"trainer"|"member";id:string;date:string;energy:string;sleepQuality:string;stress:string;hunger:string;soreness:string;barriers:string;wins:string;coachNotes:string;reviewed:boolean};
export function dummySessions(today=TODAY):CoachingSession[]{
 return [
  {id:`demo-session-${addDays(today,-4)}`,date:addDays(today,-4),time:'07:00',status:'Completed',energy:'Good',soreness:'No soreness reported.',beforeNotes:'Sample: review squat and hinge technique before the session.',afterNotes:'Sample: completed the introductory session; needed a reminder to slow the lowering phase.',nextAction:'Repeat the movement patterns and record actual sets in the workout log.',nextSession:addDays(today,-2),nextSessionTime:'07:00',dummyData:true},
  {id:`demo-session-${addDays(today,-2)}`,date:addDays(today,-2),time:'07:00',status:'Partially completed',energy:'Usual',soreness:'Sample: mild thigh soreness after the previous visit.',beforeNotes:'Sample: member has a shorter training window today.',afterNotes:'Sample: completed strength work; skipped the planned cardio because of time.',nextAction:'Agree enough time for the next visit and review technique before changing load.',nextSession:today,nextSessionTime:'07:00',dummyData:true},
  {id:`demo-session-${today}`,date:today,time:'07:00',status:'In progress',energy:'Good',soreness:'Sample: mild stiffness from sitting; no exercise difficulty reported.',beforeNotes:'Sample: confirm today’s readiness, warm up and review the coach’s daily assignment.',afterNotes:'Sample: ask the member how the session felt and record technique feedback here.',nextAction:'Review actual reps and weights before preparing the next daily workout.',nextSession:addDays(today,2),nextSessionTime:'07:00',dummyData:true},
 ];
}
export const emptyAssessment=():CoachingAssessment=>({step:0,goal:'',motivation:'',milestone:'',experience:'',days:[],duration:'',equipment:'',limitations:'',screening:'Not reviewed',foodPreferences:'',notes:'',firstSession:TODAY,firstTime:'',checkInDay:'',nextReview:addDays(TODAY,7)});
export function dummyAssessment(current?:CoachingAssessment,simulated=false):CoachingAssessment{
 const example:CoachingAssessment={...emptyAssessment(),goal:'Build strength',motivation:'Feel stronger, improve stamina and become confident training independently.',milestone:'Complete three coached sessions each week and learn the main movement patterns over four weeks.',experience:'First time in a gym',days:['Monday','Wednesday','Friday'],duration:'45',equipment:'Gym floor: dumbbells, resistance machines and treadmill.',limitations:'Example: desk-based work; occasional stiffness after sitting. Confirm directly with the member.',screening:simulated?'Reviewed with member':'Not reviewed',foodPreferences:'Example: vegetarian meals; prefers simple home-cooked food and needs help planning around work.',notes:'Dummy assessment for preview. Confirm all details with the member before using this as their assessment.',firstTime:'07:00',checkInDay:'Friday',dummyData:true};
 if(!current)return example;
 const merged={...example,...current,dummyData:true};
 for(const key of Object.keys(example) as (keyof CoachingAssessment)[]){if(current[key]===''||(Array.isArray(current[key])&&current[key].length===0))Object.assign(merged,{[key]:example[key]});}
 if(simulated&&merged.screening==='Not reviewed')merged.screening='Reviewed with member';
 return merged;
}
export function hasTrainingPlan(data:Store,fromDate=""){return Object.entries(data.plans).some(([key,plan])=>key.startsWith("alex:")&&key.slice(5)>=fromDate&&(plan.exercises.some(exercise=>exercise.name.trim())||plan.cardio.some(cardio=>cardio.type.trim())));}
export function startingWorkoutDate(data:Store,selectedDate=TODAY){
 const dates=Object.entries(data.plans).filter(([key,plan])=>key.startsWith('alex:')&&(plan.exercises.some(exercise=>exercise.name.trim())||plan.cardio.some(cardio=>cardio.type.trim()))).map(([key])=>key.slice(5)).sort();
 const first=data.coachingAssessment?.firstSession;
 if(first&&dates.includes(first))return first;
 if(dates.includes(selectedDate))return selectedDate;
 return (first?dates.find(date=>date>=first):undefined)||dates.at(-1);
}
export function coachingStage(data:Store,today=TODAY){
 const a=data.coachingAssessment;
 if(!a?.completedAt)return {label:'Assessment pending',action:'Start assessment',view:'assessment'};
 if(!hasTrainingPlan(data))return {label:'Starting plan pending',action:'Create starting plan',view:'assignment'};
 const latest=[...(data.transformationReviews??[])].sort((x,y)=>y.date.localeCompare(x.date))[0];
 const due=latest?.nextReview||a.nextReview;
 if(due&&due<=today)return {label:'Weekly review due',action:'Review progress',view:'results'};
 if(!(data.coachingSessions??[]).some(s=>s.status==='Completed'||s.status==='Partially completed'))return {label:'Ready for first session',action:'Start session',view:'session'};
 if(latest?.nextReview)return {label:'Follow-up scheduled',action:'Open follow-up',view:'results'};
 return {label:'Active coaching',action:'Review today',view:'session'};
}
export function assessmentError(a:CoachingAssessment){
 if(!a.goal.trim()||!a.motivation.trim())return 'Add the member’s goal and motivation.';
 if(!a.experience||!a.days.length||!a.duration)return 'Record training experience, available days and session duration.';
 if(a.screening!=='Reviewed with member')return 'Review the screening conversation and any requested advice before completing the assessment.';
 if(!a.firstSession||!a.firstTime||!a.checkInDay||!a.nextReview)return 'Set the first session and review schedule.';
 if(a.nextReview<a.firstSession)return 'The review date must be on or after the first session.';
 return '';
}
export function coachingTasks(data:Store,today=TODAY){
 const tasks:{key:string;title:string;detail:string;view:string}[]=[];
 const stage=coachingStage(data,today);if(stage.view==='assessment')tasks.push({key:'assessment',title:'Assessment to complete',detail:'Record the member’s goals, context and baseline.',view:'assessment-review'});
 else if(stage.view==='assignment')tasks.push({key:'plan',title:'Starting plan to prepare',detail:'Assessment saved; schedule the member’s training.',view:'assignment'});
 const reviews=data.transformationReviews??[];const next=[...reviews].sort((a,b)=>b.date.localeCompare(a.date))[0]?.nextReview||data.coachingAssessment?.nextReview;
 if(next&&next<=today)tasks.push({key:'review',title:'Progress review due',detail:`Review scheduled for ${next}.`,view:'results'});
 const unanswered=(data.studio?.messages??[]).filter(message=>message.author==='Member'&&!message.read&&message.date<=today);if(unanswered.length)tasks.push({key:'question',title:'Member question awaiting review',detail:`${unanswered.length} unread member message${unanswered.length===1?'':'s'}.`,view:'coach-feedback'});
 const lastReview=reviews.map(r=>r.to).sort().at(-1)||'';
 const newest=(data.transformationCheckIns??[]).filter(c=>c.date<=today).map(c=>c.date).sort().at(-1);
 if(newest&&newest>lastReview)tasks.push({key:'checkin',title:'Check-in awaiting review',detail:`Photos or measurements recorded on ${newest}.`,view:'results'});
 const feedback=(data.coachingWeeklyFeedback??[]).filter(f=>!f.reviewed&&f.date<=today);if(feedback.length)tasks.push({key:'feedback',title:'Weekly feedback to review',detail:`${feedback.length} check-in response${feedback.length===1?'':'s'} awaiting review.`,view:'weekly-feedback'});
 return tasks;
}
