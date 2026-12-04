import type {OwnerSnapshot} from './owner-data';
import {addDays} from './studio-workflows';
import {coachingTasks,hasTrainingPlan} from './trainer-coaching';

/** Aggregate only the people and saved records in the current owner snapshot. */
export function ownerOverview(data:OwnerSnapshot,from:string,until:string,today:string){
 const members=data.people.filter(p=>p.role==='member'),trainers=data.people.filter(p=>p.role==='trainer');
 const records=members.flatMap(person=>data.journals[person.id]?[{person,record:data.journals[person.id].data}]:[]);
 const inRange=(date:string)=>date>=from&&date<=until;
 const visits=records.flatMap(({person,record})=>(record.studio?.visits||[]).map(v=>({...v,member:person.name})));
 const receipts=records.flatMap(({record})=>record.studio?.receipts||[]).filter(r=>inRange(r.date));
 const memberships=records.flatMap(({person,record})=>record.studio?.membership?[{...record.studio.membership,person}]:[]);
 const active=memberships.filter(m=>m.status==='Active');
 const renewals=active.filter(m=>m.renewal>=today&&m.renewal<=addDays(today,7)).sort((a,b)=>a.renewal.localeCompare(b.renewal));
 const paid=receipts.filter(r=>r.status==='Paid');
 const days=Math.max(1,Math.round((Date.parse(until)-Date.parse(from))/86400000)+1),bins=Math.min(12,days);
 const revenueDates=Array.from({length:bins},(_,i)=>addDays(from,Math.ceil(i*days/bins)));
 const revenueValues=revenueDates.map((date,i)=>paid.filter(r=>r.date>=date&&r.date<(revenueDates[i+1]||addDays(until,1))).reduce((sum,r)=>sum+r.amount,0));
 const visitDates=Array.from({length:7},(_,i)=>addDays(until,i-6));
 const visitValues=visitDates.map(date=>visits.filter(v=>v.date===date).length);
 const sessions=records.flatMap(({person,record})=>(record.coachingSessions||[]).map(s=>({...s,person})));
 const rangedSessions=sessions.filter(s=>inRange(s.date));
 const serviceDay=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'});
 const orders=data.orders.filter(o=>inRange(serviceDay.format(new Date(o.createdAt))));
 const tasks=records.flatMap(({person,record})=>coachingTasks(record,today).map(task=>({...task,person})));
 const assignedMembers=new Set(data.links.filter(([t,m])=>trainers.some(p=>p.id===t)&&members.some(p=>p.id===m)).map(([,m])=>m));
 const nutritionPlans=records.flatMap(({record})=>{const plan=record.studio?.nutritionPlans.alex;return plan?[plan]:[];});
 const foodDays=records.flatMap(({record})=>Object.entries(record.nutrition).filter(([date,n])=>inRange(date)&&Object.values(n.meals).some(items=>items.length)));
 const checkins=records.flatMap(({record})=>record.transformationCheckIns||[]).filter(c=>inRange(c.date));
 const reviews=records.flatMap(({record})=>record.transformationReviews||[]).filter(r=>inRange(r.date));
 const scans=records.flatMap(({record})=>record.bodyCompositionScans||[]).filter(s=>inRange(s.date));
 const classes=new Map<string,{id:string;name:string;time:string;coach:string;room:string}>();
 for(const {record} of records)for(const c of record.studio?.classes||[])if(c.date===today&&!c.cancelled)classes.set(`${c.id}:${c.time}`,c);
 return {members,trainers,records,active:active.length,renewals,tasks,revenueDates,revenueValues,visitDates,visitValues,
  collections:paid.reduce((sum,r)=>sum+r.amount,0),paidCount:paid.length,pending:receipts.filter(r=>r.status==='Pending').reduce((sum,r)=>sum+r.amount,0),pendingCount:receipts.filter(r=>r.status==='Pending').length,
  visits:visits.filter(v=>inRange(v.date)).length,inStudio:visits.filter(v=>v.date===today&&!v.out).length,
  todaySessions:sessions.filter(s=>s.date===today).sort((a,b)=>a.time.localeCompare(b.time)),classes:[...classes.values()].sort((a,b)=>a.time.localeCompare(b.time)),
  membership:{frozen:memberships.filter(m=>m.status==='Frozen').length,cancelled:memberships.filter(m=>m.status==='Cancelled').length,unrecorded:members.length-memberships.length,unassigned:members.length-assignedMembers.size},
  coaching:{assessed:records.filter(({record})=>record.coachingAssessment?.completedAt).length,plans:records.filter(({record})=>hasTrainingPlan(record)).length,completed:rangedSessions.filter(s=>s.status==='Completed').length,partial:rangedSessions.filter(s=>s.status==='Partially completed').length,missed:rangedSessions.filter(s=>s.status==='Missed').length,inProgress:rangedSessions.filter(s=>s.status==='In progress').length,rescheduled:rangedSessions.filter(s=>s.status==='Rescheduled').length,readiness:records.flatMap(({record})=>Object.keys(record.memberSessionCheckIns||{})).filter(inRange).length},
  nutrition:{plans:nutritionPlans.length,kitchenMeals:nutritionPlans.flatMap(p=>p.meals).filter(m=>m.kitchenMeal).length,foodDays:foodDays.length,entries:foodDays.reduce((sum,[,n])=>sum+Object.values(n.meals).reduce((count,items)=>count+items.length,0),0)},
  progress:{checkins:checkins.length,photos:checkins.reduce((sum,c)=>sum+(c.photoConsent?Object.values(c.photos).filter(Boolean).length:0),0),reviews:reviews.length,weekly:records.flatMap(({record})=>record.coachingWeeklyFeedback||[]).filter(f=>inRange(f.date)).length,machineScans:scans.filter(s=>s.source==='inbody').length,sampleScans:scans.filter(s=>s.source==='sample').length,trainerScans:scans.filter(s=>s.source==='manual').length},
  kitchen:{placed:data.orders.filter(o=>o.status==='Placed').length,preparing:data.orders.filter(o=>o.status==='Preparing').length,ready:data.orders.filter(o=>o.status==='Ready').length,orders:orders.length,collected:orders.filter(o=>o.status==='Collected').length,cancelled:orders.filter(o=>o.status==='Cancelled').length,unavailable:orders.filter(o=>o.status==='Unavailable').length,meals:data.menu.filter(m=>m.available).length},
  connections:{wearables:members.every(m=>m.wearableConnected!==undefined)?members.filter(m=>m.wearableConnected).length:null,sampleJournals:records.filter(({record})=>record.sampleData).length},
 };
}
