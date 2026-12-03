"use client";
import {useWearableHealth} from './use-wearable-health';
import type {HealthMetrics} from '@/lib/health';
import type {ScreenProps} from './journal-app';
export function WearableActivityCards(p:Pick<ScreenProps,'date'|'data'|'healthMemberId'>&{health?:HealthMetrics;loading?:boolean;error?:string}){
 const fetched=useWearableHealth({date:p.date,sampleData:p.data.sampleData,memberId:p.healthMemberId,enabled:!p.health});
 const health=p.health||fetched.health,loading=p.health?p.loading:fetched.loading,error=p.health?p.error:fetched.error;
 const source=p.data.sampleData?'Sample wearable data':loading?'Loading wearable readings…':error?'Wearable readings unavailable':!health.connected?'No wearable connected':health.sleepHours==null||health.steps==null?'Some readings unavailable from wearable':'Wearable readings';
 return <div className="wearable-activity"><DailyActivityCards sleep={health.sleepHours==null?undefined:String(health.sleepHours)} steps={health.steps==null?undefined:String(health.steps)}/><p className="wearable-activity-source" role="status">{source}</p></div>;
}


const numericValue=(value:string|undefined)=>{
  if(!value?.trim())return null;
  const number=Number(value.replaceAll(",",""));
  return Number.isFinite(number)&&number>=0?number:null;
};

export default function DailyActivityCards({sleep,steps}:{sleep?:string;steps?:string}) {
  const sleepValue=numericValue(sleep),stepsValue=numericValue(steps);
  const sleepReading=sleepValue?.toLocaleString("en-IN",{maximumFractionDigits:1})??"—";
  const stepsReading=stepsValue?.toLocaleString("en-IN",{maximumFractionDigits:0})??"—";
  return <section className="daily-activity-cards" aria-label="Daily activity">
    <article className="activity-metric-card activity-sleep-card" aria-label="Sleep duration">
      <span className="activity-card-header"><span className="activity-card-title">Sleep</span><span className="activity-card-subtitle">Duration</span></span>
      <span className="activity-card-reading" aria-label={`Sleep duration: ${sleepValue===null?"Not recorded":`${sleepReading} hours`}`}><strong>{sleepReading}</strong><span>hrs</span></span>
      <span className="activity-sleep-wave" aria-hidden="true" data-recorded={sleepValue!==null}>
        {[16,30,52,78,66,72,65,79,52,31,17].map((height,index)=><i key={index} style={{height:`${height}%`}}/>)}
      </span>
    </article>
    <article className="activity-metric-card activity-steps-card" aria-label="Daily steps">
      <span className="activity-card-header"><span className="activity-card-title">Steps</span><span className="activity-card-subtitle">Daily move</span></span>
      <span className="activity-card-reading" aria-label={`Daily steps: ${stepsValue===null?"Not recorded":stepsReading}`}><strong>{stepsReading}</strong><span>steps</span></span>
      <span className="activity-steps-dots" aria-hidden="true" data-recorded={stepsValue!==null}>
        {Array.from({length:8},(_,index)=><i key={index} className={index<5?"activity-dot-strong":""}/>)}
      </span>
    </article>
  </section>;
}
