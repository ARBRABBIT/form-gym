"use client";

const numericValue=(value:string|undefined)=>{
  if(!value?.trim())return null;
  const number=Number(value.replaceAll(",",""));
  return Number.isFinite(number)&&number>=0?number:null;
};

export default function DailyActivityCards({sleep,steps,onEdit}:{sleep?:string;steps?:string;onEdit:()=>void}) {
  const sleepValue=numericValue(sleep),stepsValue=numericValue(steps);
  const sleepReading=sleepValue?.toLocaleString("en-IN",{maximumFractionDigits:1})??"—";
  const stepsReading=stepsValue?.toLocaleString("en-IN",{maximumFractionDigits:0})??"—";
  return <section className="daily-activity-cards" aria-label="Daily activity">
    <button type="button" className="activity-metric-card activity-sleep-card" aria-label="Edit sleep entry" onClick={onEdit}>
      <span className="activity-card-header"><span className="activity-card-title">Sleep</span><span className="activity-card-subtitle">Duration</span></span>
      <span className="activity-card-reading" aria-label={`Sleep duration: ${sleepValue===null?"Not recorded":`${sleepReading} hours`}`}><strong>{sleepReading}</strong><span>hrs</span></span>
      <span className="activity-sleep-wave" aria-hidden="true" data-recorded={sleepValue!==null}>
        {[16,30,52,78,66,72,65,79,52,31,17].map((height,index)=><i key={index} style={{height:`${height}%`}}/>)}
      </span>
    </button>
    <button type="button" className="activity-metric-card activity-steps-card" aria-label="Edit steps entry" onClick={onEdit}>
      <span className="activity-card-header"><span className="activity-card-title">Steps</span><span className="activity-card-subtitle">Daily move</span></span>
      <span className="activity-card-reading" aria-label={`Daily steps: ${stepsValue===null?"Not recorded":stepsReading}`}><strong>{stepsReading}</strong><span>steps</span></span>
      <span className="activity-steps-dots" aria-hidden="true" data-recorded={stepsValue!==null}>
        {Array.from({length:8},(_,index)=><i key={index} className={index<5?"activity-dot-strong":""}/>)}
      </span>
    </button>
  </section>;
}
