"use client";
import {useState} from 'react';
import type {OwnerPerson,OwnerSnapshot} from '@/lib/owner-data';
import {TODAY} from '@/lib/model';
import {addDays,dateLabel} from '@/lib/studio-workflows';
import {agreedGoal} from '@/lib/goal-permissions';
import {hasTrainingPlan} from '@/lib/trainer-coaching';
import {OwnerRecords} from './owner-records';
import {ArrowUpRight} from './icons';

export default function OwnerTrainerSummary({data,person,onBack,onChoose}:{data:OwnerSnapshot;person:OwnerPerson;onBack:()=>void;onChoose:(id:string)=>void}){
 const [tab,setTab]=useState('Overview'),[date,setDate]=useState(TODAY),profile=data.trainerProfiles?.[person.id];
 const memberIds=new Set(data.links.filter(([trainer])=>trainer===person.id).map(([,member])=>member));
 const members=data.people.filter(p=>p.role==='member'&&memberIds.has(p.id));
 const sessions=members.flatMap(member=>(data.journals[member.id]?.data.coachingSessions||[]).map(session=>({...session,member})));
 const todaySessions=sessions.filter(s=>s.date===date).sort((a,b)=>a.time.localeCompare(b.time));
 const weekly=sessions.filter(s=>s.date>=addDays(date,-6)&&s.date<=date);
 const classes=new Map<string,NonNullable<OwnerSnapshot['journals'][string]['data']['studio']>['classes'][number]>();
 for(const member of members)for(const entry of data.journals[member.id]?.data.studio?.classes||[])if(entry.coach===person.name&&entry.date===date&&!entry.cancelled)classes.set(`${entry.id}:${entry.date}:${entry.time}`,entry);
 const activity=data.changes.filter(c=>c.actorId===person.id).sort((a,b)=>b.at.localeCompare(a.at));
 const memberCards=<div className="owner-connected-grid">{members.map(member=>{const record=data.journals[member.id]?.data;return <article className="owner-connected-card" key={member.id}><span className="workflow-badge">Linked member</span><h3>{member.name}</h3><p>{record?agreedGoal(record)||'Assessment goal not recorded':'No member journal saved'}</p><p className="helper">Assessment: {record?.coachingAssessment?.completedAt?'Completed':'Pending'} · Workout: {record&&hasTrainingPlan(record)?'Recorded':'Not recorded'}</p><button className="workflow-secondary" onClick={()=>onChoose(member.id)}>View {member.name}<ArrowUpRight size={16}/></button></article>;})}</div>;
 const schedule=<section className="owner-connected-card" aria-label="Trainer schedule"><h3>Coaching schedule</h3><p>{dateLabel(date,true)} · {todaySessions.length} coached sessions · {classes.size} {classes.size===1?'class':'classes'}</p>{todaySessions.map(session=><div className="workflow-line" key={`${session.member.id}:${session.id}`}><span><strong>{session.member.name}</strong><small>{session.time||'Time not recorded'} · {session.status}</small></span><button className="workflow-text" onClick={()=>onChoose(session.member.id)}>View member<ArrowUpRight size={16}/></button></div>)}{[...classes.values()].sort((a,b)=>a.time.localeCompare(b.time)).map(entry=><div className="workflow-line" key={entry.id}><span><strong>{entry.name}</strong><small>{entry.time} · {entry.duration} min · {entry.room}</small></span><span className="workflow-badge">Class</span></div>)}{!todaySessions.length&&!classes.size&&<p>No sessions or classes recorded for this date.</p>}</section>;
 return <section className="owner-trainer-summary owner-member-journey" aria-label="Trainer overview"><div className="owner-connected-heading"><button className="workflow-secondary" onClick={onBack}>Back to people</button><label className="field"><span>Selected date</span><input aria-label="Trainer overview date" type="date" value={date} onChange={event=>{if(event.target.value)setDate(event.target.value);}}/></label></div><header className="owner-connected-person"><div><span className="workflow-badge">Trainer · {data.preview?'Sample studio · ':''}View-only</span><h2>{person.name}</h2><p>{person.email}</p><p>{profile?.bio||'Trainer profile details have not been recorded.'}</p></div></header>
 <nav className="owner-connected-tabs" aria-label="Owner trainer sections">{['Overview','Members','Schedule','Activity','Profile'].map(name=><button key={name} aria-current={tab===name?'page':undefined} onClick={()=>setTab(name)}>{name}</button>)}</nav>
 {tab==='Overview'&&<><div className="owner-connected-metrics">{[['Linked members',members.length],['Sessions on selected date',todaySessions.length],['Completed sessions · Last 7 days',weekly.filter(s=>s.status==='Completed').length],['Weekly reviews to review',members.reduce((sum,m)=>sum+(data.journals[m.id]?.data.coachingWeeklyFeedback||[]).filter(f=>!f.reviewed&&f.date<=date).length,0)]].map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><section className="owner-connected-card"><h3>Coaching focus</h3><p>{profile?.specialities.join(' · ')||'Not recorded'}</p><p>{profile?.notes||'Coaching notes have not been recorded.'}</p></section>{schedule}<h3>Linked members</h3>{memberCards}</>}
 {tab==='Members'&&<><h3>Members coached by {person.name}</h3>{memberCards}</>}
 {tab==='Schedule'&&schedule}
 {tab==='Activity'&&<section className="owner-connected-card"><h3>Recent coaching activity</h3><p>Updates attributed to this trainer in the current data source.</p>{activity.map(change=><details key={change.id}><summary>{data.people.find(p=>p.id===change.accountId)?.name||'Member'} · {new Date(change.at).toLocaleString('en-IN')}</summary><OwnerRecords value={change}/></details>)}{!activity.length&&<p>No coaching changes recorded for this trainer.</p>}</section>}
 {tab==='Profile'&&<section className="owner-connected-card"><h3>Trainer profile</h3>{data.preview&&<p className="helper">Illustrative profile · Qualifications and experience are sample content.</p>}<dl className="owner-record-fields"><div><dt>Specialities</dt><dd>{profile?.specialities.join(' · ')||'Not recorded'}</dd></div><div><dt>Experience</dt><dd>{profile?`${profile.experienceYears} years`:'Not recorded'}</dd></div><div><dt>Qualifications</dt><dd>{profile?.qualifications.join(' · ')||'Not recorded'}</dd></div><div><dt>Joined the studio</dt><dd>{profile?dateLabel(profile.joined,true):'Not recorded'}</dd></div><div><dt>Availability</dt><dd>{profile?.availability.join(' · ')||'Not recorded'}</dd></div></dl></section>}
 {members.length===0&&['Overview','Members'].includes(tab)&&<p>No members are linked to this trainer yet.</p>}
 </section>;
}
