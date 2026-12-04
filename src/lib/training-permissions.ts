import type {Store} from './model';
const same=(a:unknown,b:unknown)=>JSON.stringify(a??null)===JSON.stringify(b??null);
export function trainerTrainingChanged(before:Store,after:Store){return !same(before.plans,after.plans)||!same(before.coachingAssessment,after.coachingAssessment)||!same(before.workoutLibrary,after.workoutLibrary)||!same(before.habits,after.habits)||!same(before.planner,after.planner)||!same(before.challenge,after.challenge)||!same(before.challengeTarget,after.challengeTarget)||!same(before.challengeNote,after.challengeNote);}
export function memberReadinessChanged(before:Store,after:Store){return !same(before.memberSessionCheckIns,after.memberSessionCheckIns);}
export const trainingPermissionError='Only the trainer can change assigned workouts, workout library templates, habits, planner notes, challenges or assessment details. Members can view them read-only.';
export const readinessPermissionError='Only the member can change their daily readiness check-in. Trainers can view it read-only and record separate coaching notes.';
