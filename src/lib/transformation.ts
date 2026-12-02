import {measurements,totalNutrition,type Store} from './model';
export const photoAngles=['Front','Side','Back'] as const;
export type PhotoAngle=typeof photoAngles[number];
export type TransformationCheckIn={id:string;date:string;measurements:Record<string,string>;photos:Partial<Record<PhotoAngle,string>>;notes:string;photoConsent:boolean;recordedBy?:"member"|"trainer"};
export type TransformationReview={id:string;date:string;from:string;to:string;decision:string;observations:string;workoutChanges:string;nutritionChanges:string;nextReview:string};
export const reviewDecisions=['Continue current plan','Review workout','Review nutrition','Review workout and nutrition','Collect more information'] as const;
export function checkInError(entry:TransformationCheckIn,existing:TransformationCheckIn[]) {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)||Number.isNaN(Date.parse(entry.date)))return 'Choose a valid check-in date.';
 if(existing.some(item=>item.date===entry.date&&item.id!==entry.id))return 'There is already a check-in for this date. Edit that entry instead.';
 let populated=false;
 for(const name of measurements){const raw=entry.measurements[name]?.trim();if(!raw)continue;populated=true;const value=Number(raw);if(!Number.isFinite(value)||value<=0||value>(name==='Body Fat %'?100:name==='Weight'?500:300))return `Enter a valid ${name.toLowerCase()} value${name==='Body Fat %'?' between 0 and 100%':''}.`;}
 if(!populated&&!Object.values(entry.photos).some(Boolean))return 'Add at least one measurement or photo.';
 if(Object.values(entry.photos).some(Boolean)&&!entry.photoConsent)return 'Confirm the member agreed to storing these progress photos.';
 return '';
}
export function progressEvidence(data:Store,from:string,to:string) {
 const inRange=(date:string)=>date>=from&&date<=to;
 const planned=Object.keys(data.plans).filter(key=>key.startsWith('alex:')&&inRange(key.slice(5)));
 const logged=Object.keys(data.logs).filter(key=>key.startsWith('alex:')&&inRange(key.slice(5)));
 const matched=planned.filter(key=>!!data.logs[key]).length;
 const foodDays=Object.entries(data.nutrition).filter(([date,n])=>inRange(date)&&Object.values(n.meals).some(items=>items.length>0));
 const totals=foodDays.map(([,n])=>totalNutrition(n));
 const exerciseRecords=new Map<string,{name:string;date:string;load:number;reps:string}[]>();
 for(const key of [...logged].sort()){for(const exercise of data.logs[key].exercises){const best=exercise.sets.filter(set=>set.weight.trim()&&Number.isFinite(Number(set.weight))&&Number(set.weight)>=0).toSorted((a,b)=>Number(b.weight)-Number(a.weight))[0];if(!best||!exercise.name.trim())continue;const name=exercise.name.trim();const record=exerciseRecords.get(name.toLowerCase())??[];record.push({name,date:key.slice(5),load:Number(best.weight),reps:best.reps});exerciseRecords.set(name.toLowerCase(),record);}}
 const exercises=[...exerciseRecords.values()].filter(records=>records.length>1&&records[0].date!==records.at(-1)!.date).slice(0,4).map(records=>({name:records[0].name,first:records[0],last:records.at(-1)!}));
 return {planned:planned.length,logged:logged.length,matched,foodDays:foodDays.length,exercises,calories:totals.length?Math.round(totals.reduce((sum,n)=>sum+n.calories,0)/totals.length):null,protein:totals.length?Math.round(totals.reduce((sum,n)=>sum+n.protein,0)/totals.length):null};
}
