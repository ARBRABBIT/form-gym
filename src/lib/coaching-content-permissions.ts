import type {Store} from './model';
export function trainerCoachingContentChanged(before:Store,after:Store){
 const plans=(s:Store)=>Object.entries(s.studio?.nutritionPlans||{}).sort(([a],[b])=>a.localeCompare(b));
 const messages=(s:Store)=>(s.studio?.messages||[]).map(({read,...message})=>message).sort((a,b)=>a.id.localeCompare(b.id));
 return JSON.stringify(plans(before))!==JSON.stringify(plans(after))||JSON.stringify(messages(before))!==JSON.stringify(messages(after));
}
export const coachingContentPermissionError='Only the trainer can edit nutrition plans or publish coach feedback. Members have read-only access.';
