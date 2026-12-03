import type {Store} from './model';
export const trainerProgressKeys=['bodyCompositionScans','transformationCheckIns','transformationReviews','measurements','baselineMeasurements','resultDates','before','after','reviews','coachingWeeklyFeedback'] as const;
export function trainerProgressChanged(before:Store,after:Store){return trainerProgressKeys.some(key=>JSON.stringify(before[key]??null)!==JSON.stringify(after[key]??null));}
export const progressPermissionError='Only the trainer can change progress photos, measurements, monthly reviews and weekly check-ins. Members can view progress read-only.';
