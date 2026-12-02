"use client";
import {useState} from 'react';
import type {ScreenProps} from './journal-app';
import type {CoachingAssessment} from '@/lib/trainer-coaching';
import {Button,Sheet,Field,TextArea} from './ui';
import {useUnsavedGuard} from './workflow-ui';
import {requestWorkflowNavigation} from '@/lib/workflow-navigation';
import {dateLabel} from '@/lib/studio-workflows';
const values=(a:CoachingAssessment)=>({notes:a.notes,milestone:a.milestone,nextReview:a.nextReview});
export function AssessmentSummaryCard({assessment:a,onEdit}:{assessment?:CoachingAssessment;onEdit?:()=>void}){
 if(!a?.completedAt)return null;
 return <section className="workflow-card assessment-summary-card" aria-label="Assessment summary"><div className="workflow-row"><div><span className="workflow-eyebrow">YOUR STARTING POINT</span><h2>Assessment summary</h2></div>{onEdit&&<Button variant="secondary" onClick={onEdit}>{a.notes.trim()?'Edit assessment summary':'Add assessment summary'}</Button>}</div><dl><div><dt>Key findings & agreed next steps</dt><dd>{a.notes||'Your trainer has not recorded a summary yet.'}</dd></div><div><dt>Starting approach & first milestone</dt><dd>{a.milestone||'Not recorded'}</dd>{(a.days.length>0||a.duration)&&<p>{a.days.length?`${a.days.length} agreed training days per week`:''}{a.days.length&&a.duration?' · ':''}{a.duration?`${a.duration} min per session`:''}</p>}</div><div><dt>Next progress review</dt><dd>{a.nextReview?dateLabel(a.nextReview,true):'Not recorded'}</dd></div></dl></section>;
}
export default function TrainerAssessmentSummary(p:ScreenProps){
 const [editing,setEditing]=useState(false);
 if(!p.data.coachingAssessment?.completedAt)return null;
 return <><AssessmentSummaryCard assessment={p.data.coachingAssessment} onEdit={()=>setEditing(true)}/>{editing&&<SummaryEditor {...p} onClose={()=>setEditing(false)}/>}</>;
}
function SummaryEditor(p:ScreenProps&{onClose:()=>void}){
 const a=p.data.coachingAssessment!;
 const [baseline,setBaseline]=useState(()=>JSON.stringify(values(a))),[draft,setDraft]=useState(()=>values(a)),[error,setError]=useState('');
 const dirty=JSON.stringify(draft)!==baseline,changed=JSON.stringify(values(a))!==baseline;
 const guard=useUnsavedGuard(dirty);
 const save=()=>{
  if(changed)return;
  if(!draft.notes.trim()||!draft.milestone.trim()){setError('Add the key findings and starting approach before saving.');return;}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(draft.nextReview)||!Number.isFinite(Date.parse(draft.nextReview))||new Date(draft.nextReview).toISOString().slice(0,10)!==draft.nextReview||(a.firstSession&&draft.nextReview<a.firstSession)){setError('Choose a real review date on or after the first session.');return;}
  p.update(data=>{const latest=data.coachingAssessment;if(!latest?.completedAt||JSON.stringify(values(latest))!==baseline)return data;return {...data,coachingAssessment:{...latest,notes:draft.notes.trim(),milestone:draft.milestone.trim(),nextReview:draft.nextReview}};},'Assessment summary saved');p.onClose();
 };
 return <Sheet title="Edit assessment summary" onClose={p.onClose}><div className="assessment-summary-editor">{guard}<p>This summary is visible to the member under Coach feedback. It updates the existing assessment notes and agreed milestone.</p>{changed&&<div role="alert" className="info-note"><p>The saved summary changed while you were editing. Load the latest version before saving.</p><Button variant="secondary" onClick={()=>{setDraft(values(a));setBaseline(JSON.stringify(values(a)));setError('');}}>Load latest summary</Button></div>}<TextArea label="Key findings & agreed next steps" value={draft.notes} onChange={notes=>setDraft({...draft,notes:notes.slice(0,2000)})} placeholder="Summarise the assessment findings and what you agreed with the member."/><TextArea label="Starting approach & first milestone" value={draft.milestone} onChange={milestone=>setDraft({...draft,milestone:milestone.slice(0,1000)})} placeholder="The starting training focus and first agreed milestone."/><Field label="Next progress review" type="date" value={draft.nextReview} min={a.firstSession||undefined} onChange={nextReview=>setDraft({...draft,nextReview})}/>{error&&<p role="alert">{error}</p>}<div className="form-actions"><Button variant="secondary" onClick={()=>requestWorkflowNavigation(p.onClose)}>Cancel</Button><Button disabled={changed} onClick={save}>Save assessment summary</Button></div></div></Sheet>;
}
