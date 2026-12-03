import type {Store} from './model';
import {sampleCompositionScans} from './body-composition';
export const dailyBodyMetricKeys=['Weight (kg)','Waist (cm)','Body Fat (%)'] as const;
export function memberBodyMetricsChanged(before:Store,after:Store){return [...new Set([...Object.keys(before.nutrition),...Object.keys(after.nutrition)])].some(date=>dailyBodyMetricKeys.some(key=>(before.nutrition[date]?.metrics[key]??'')!==(after.nutrition[date]?.metrics[key]??'')));}
export type BodyReading={value:number;date:string;source:string;priority:number};
function readingCandidates(data:Store){
 const values:Record<string,BodyReading[]>={Weight:[],Waist:[],Fat:[]};
 const add=(key:string,value:unknown,date:string,source:string,priority:number)=>{if(value===null||value===undefined||String(value).trim()==='')return;const number=Number(value);if(Number.isFinite(number)&&(key==='Fat'?number>=0&&number<=100:number>0))values[key].push({value:number,date,source,priority});};
 for(const scan of [...(data.sampleData?sampleCompositionScans():[]),...(data.bodyCompositionScans||[])]){const source=scan.source==='sample'?'Sample scan':scan.source==='inbody'?(scan.deviceModel||'Body composition machine'):scan.recordedBy==='trainer'?'Trainer entry':'Recorded scan';add('Fat',scan.bodyFatPercent,scan.date,source,2);add('Waist',scan.waistCm,scan.date,source,2);}
 for(const item of data.transformationCheckIns||[]){if(item.recordedBy==='member')continue;const source=item.id.startsWith('measurements:')?'Trainer measurement':'Trainer check-in';add('Waist',item.measurements.Waist,item.date,source,3);add('Fat',item.measurements['Body Fat %'],item.date,source,3);}
 for(const [month,measurements] of Object.entries(data.measurements)){const date=month;const source=data.sampleData?'Sample measurements':'Recorded monthly measurements';add('Waist',measurements.Waist,date,source,1);add('Fat',measurements['Body Fat %'],date,source,1);}
 for(const scan of machineWeightHistory(data,'9999-12-31'))add('Weight',scan.weightKg,scan.date,scan.source==='sample'?'Sample scan':scan.deviceModel||'Body composition machine',3);
 return values;
}
export function bodyReadings(data:Store,date:string){
 const values=readingCandidates(data);
 return [{key:'Weight',label:'Weight',unit:'kg'},{key:'Waist',label:'Waist',unit:'cm'},{key:'Fat',label:'Body fat',unit:'%'}].map(item=>({...item,reading:values[item.key].filter(value=>value.date<=date).toReversed().sort((a,b)=>b.date.localeCompare(a.date)||b.priority-a.priority)[0]||null}));
}
export function sharedBodyReading(data:Store,name:string,date:string):BodyReading|null{return bodyReadings(data,date).find(item=>item.key===(name==='Body Fat %'?'Fat':name))?.reading??null;}
export function firstBodyReading(data:Store,name:string,date:string):BodyReading|null{const key=name==='Body Fat %'?'Fat':name;return readingCandidates(data)[key]?.filter(value=>value.date<=date).sort((a,b)=>a.date.localeCompare(b.date)||b.priority-a.priority)[0]??null;}
export const bodyReadingSource=(reading:BodyReading|null)=>reading?`${reading.source} · ${reading.date}${reading.date.length===7?' (day not recorded)':''}`:'No dated reading recorded';
/** Manual waist/fat corrections share the dated transformation measurement record. */
export function writeBodyMeasurement(data:Store,name:'Waist'|'Body Fat %',value:string,date:string):Store{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return data;
 const existing=(data.transformationCheckIns||[]).find(item=>item.date===date);
 if(!existing&&!value.trim())return data;
 const next={...(existing||{id:`measurements:${date}`,date,photos:{},photoConsent:false,notes:''}),recordedBy:'trainer' as const,measurements:{...existing?.measurements,[name]:value}};
 return {...data,transformationCheckIns:[...(data.transformationCheckIns||[]).filter(item=>item.id!==next.id),next]};
}

/** Weight is supplied only by machine scans. Demo scans remain explicitly labelled. */
export function machineWeightHistory(data:Store,date:string){
 return [...(data.sampleData?sampleCompositionScans():[]),...(data.bodyCompositionScans||[])]
 .filter(scan=>(scan.source==='inbody'||(data.sampleData&&scan.source==='sample'))&&scan.date<=date&&Number.isFinite(scan.weightKg)&&scan.weightKg>0)
 .toReversed().sort((a,b)=>b.date.localeCompare(a.date));
}
export function machineWeight(data:Store,date:string){return machineWeightHistory(data,date)[0]??null;}
export const machineWeightPermissionError='Weight is read-only for members and trainers. Readings must come from the body composition machine.';
/** Browser journal edits cannot create, replace, remove or relabel machine weights. */
export function machineWeightChanged(before:Store,after:Store){
 const projection=(s:Store)=>({weights:s.weights,starting:s.profile['Starting weight (kg)'],baseline:s.baselineMeasurements?.Weight,
 monthly:Object.entries(s.measurements).filter(([,v])=>v.Weight).map(([date,v])=>[date,v.Weight]).sort(),
 weekly:(s.transformationCheckIns||[]).filter(v=>v.measurements.Weight).map(v=>[v.id,v.date,v.measurements.Weight]).sort(),
 daily:Object.entries(s.nutrition).filter(([,v])=>v.metrics['Weight (kg)']).map(([date,v])=>[date,v.metrics['Weight (kg)']]).sort(),
 scans:(s.bodyCompositionScans||[]).map(v=>[v.id,v.date,v.source,v.deviceModel,v.weightKg]).sort()});
 return JSON.stringify(projection(before))!==JSON.stringify(projection(after));
}
