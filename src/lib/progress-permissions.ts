import type {Store} from './model';
export const trainerProgressKeys=['transformationCheckIns','transformationReviews','measurements','baselineMeasurements','resultDates','before','after'] as const;
export function trainerProgressChanged(before:Store,after:Store){return trainerProgressKeys.some(key=>JSON.stringify(before[key]??null)!==JSON.stringify(after[key]??null));}
export const progressPermissionError='Only the trainer can change progress photos and measurements. Members can view progress read-only.';
