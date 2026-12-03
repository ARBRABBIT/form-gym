import type {Store} from './model';
export const agreedGoal=(data:Store)=>data.coachingAssessment?data.coachingAssessment.goal.trim():(data.profile['My Goal']||'').trim();
export function alignAgreedGoal(data:Store):Store{return data.coachingAssessment?{...data,profile:{...data.profile,'My Goal':data.coachingAssessment.goal}}:data;}
export const trainerGoalChanged=(before:Store,after:Store)=>(before.coachingAssessment?.goal||'')!==(after.coachingAssessment?.goal||'')||(before.profile['My Goal']||'')!==(after.profile['My Goal']||'');
export const goalPermissionError='Only the trainer can change the agreed goal. Members can view it read-only.';

export const personalPrioritiesChanged=(before:Store,after:Store)=>JSON.stringify(before.goalsByMonth)!==JSON.stringify(after.goalsByMonth);
export const personalPrioritiesPermissionError='Only trainers can edit monthly priorities. Members can view them read-only.';
