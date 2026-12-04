"use client";

import {addDays,dateLabel} from "@/lib/studio-workflows";
import {money} from "@/lib/admin-demo";
import styles from "@/app/admin/admin.module.css";

export default function RevenueBarChart({values,dates,end,selected,onSelect}:{values:number[];dates:string[];end:string;selected:number|null;onSelect:(index:number)=>void}) {
  const peak=Math.max(1,...values);
  const magnitude=10**Math.floor(Math.log10(peak));
  const maximum=Math.ceil(peak/magnitude)*magnitude;
  const active=selected??values.indexOf(Math.max(...values));
  const tickLabel=(value:number)=>value>=1000?`₹${Number((value/1000).toFixed(1))}k`:money(Math.round(value));
  return <div className={styles.referenceBarChart} role="group" aria-label="Revenue by period">
    <div className={styles.referenceBarScale} aria-hidden="true">{[1,2/3,1/3,0].map(fraction=><span key={fraction} style={{top:`${(1-fraction)*100}%`}}>{tickLabel(maximum*fraction)}</span>)}</div>
    <div className={styles.referenceBarScroll} tabIndex={0} aria-label="Scroll collection periods">
      <div className={styles.referenceBarPlot}>
        <div className={styles.referenceBarGrid} aria-hidden="true">{[0,1,2,3].map(index=><i key={index}/>)}</div>
        <div className={styles.referenceBarColumns} style={{gridTemplateColumns:`repeat(${Math.max(1,values.length)},minmax(0,1fr))`}}>
          {values.map((value,index)=>{
            const last=index===values.length-1?end:addDays(dates[index+1],-1);
            const firstDay=Number(dates[index].slice(-2)),lastDay=Number(last.slice(-2));
            const periodLabel=lastDay>firstDay?`${firstDay}–${lastDay}`:String(firstDay);
            return <button key={index} type="button" className={styles.referenceBarTarget} aria-label={`${dateLabel(dates[index])}: ${money(value)}`} aria-pressed={active===index} onClick={()=>onSelect(index)}>
              <span className={styles.referenceBarFill} data-empty={value===0} style={{height:`${value/maximum*100}%`}} aria-hidden="true">
                {active===index&&<><span className={styles.referenceBarTooltip}>{money(value)}</span><span className={styles.referenceBarPin}/></>}
              </span>
              <span className={styles.referenceBarDate} aria-hidden="true">{periodLabel}</span>
            </button>;
          })}
        </div>
      </div>
    </div>
  </div>;
}
