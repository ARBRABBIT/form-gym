import type {Store} from './model';
const same=(a:unknown,b:unknown)=>JSON.stringify(a??null)===JSON.stringify(b??null);
export function trainerTrainingChanged(before:Store,after:Store){return !same(before.plans,after.plans)||!same(before.coachingAssessment,after.coachingAssessment);}
export function memberReadinessChanged(before:Store,after:Store){return !same(before.memberSessionCheckIns,after.memberSessionCheckIns);}
export const trainingPermissionError='Only the trainer can change assigned workouts or assessment details. Members can view them read-only.';
export const readinessPermissionError='Only the member can change their daily readiness check-in. Trainers can view it read-only and record separate coaching notes.';
