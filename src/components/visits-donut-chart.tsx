"use client";

import {useId} from "react";
import {dateLabel} from "@/lib/studio-workflows";
import styles from "@/app/admin/admin.module.css";

export default function VisitsDonutChart({values,dates,selected,onSelect}:{values:number[];dates:string[];selected:number;onSelect:(index:number)=>void}) {
 const id=useId().replace(/:/g,"");
 const total=values.reduce((sum,value)=>sum+value,0);
 let offset=0;
 return <div className={styles.visitsDonutLayout} role="group" aria-label="Daily visits by date">
  <div className={styles.visitsDonut}>
   <svg viewBox="0 0 280 280" aria-hidden="true">
    <defs>
     <linearGradient id={`${id}-glass`} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#fff" stopOpacity=".3"/><stop offset=".25" stopColor="#fff" stopOpacity=".04"/><stop offset=".7" stopColor="#fff" stopOpacity=".07"/><stop offset="1" stopColor="#fff" stopOpacity=".22"/></linearGradient>
     <linearGradient id={`${id}-selected`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".45"/><stop offset=".4" stopColor="#fff" stopOpacity=".13"/><stop offset="1" stopColor="#fff" stopOpacity=".3"/></linearGradient>
     <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".95"/><stop offset=".35" stopColor="#fff" stopOpacity=".15"/><stop offset=".7" stopColor="#fff" stopOpacity=".25"/><stop offset="1" stopColor="#fff" stopOpacity=".7"/></linearGradient>
    </defs>
    {total===0&&<circle cx="140" cy="140" r="100" fill="none" stroke="#ffffff35" strokeWidth="32"/>}
    {values.map((value,index)=>{
     const start=offset;const sweep=total>0?value/total*360:0;offset+=sweep;
     if(sweep===0)return null;
     const point=(angle:number,radius=100)=>{const radians=(angle-90)*Math.PI/180;return [140+radius*Math.cos(radians),140+radius*Math.sin(radians)];};
     const gap=Math.min(23,sweep*.65);
     const [x1,y1]=point(start+gap/2),[x2,y2]=point(start+sweep-gap/2);
     const middle=start+sweep/2;
     const [labelX,labelY]=point(middle);
     const path=`M ${x1} ${y1} A 100 100 0 ${sweep-gap>180?1:0} 1 ${x2} ${y2}`;
     const active=selected===index;
     let rotation=middle;
     if(rotation>90&&rotation<270)rotation+=180;
     return <g key={index}>
      <defs><mask id={`${id}-edge-${index}`} maskUnits="userSpaceOnUse" x="0" y="0" width="280" height="280"><path d={path} fill="none" stroke="#fff" strokeWidth="34" strokeLinecap="round"/><path d={path} fill="none" stroke="#000" strokeWidth="31.5" strokeLinecap="round"/></mask></defs>
      <path className={styles.visitsDonutSegment} data-selected={active} d={path} fill="none" stroke={`url(#${id}-${active?"selected":"glass"})`} strokeWidth="34" strokeLinecap="round" onClick={()=>onSelect(index)}/>
      <path d={path} fill="none" stroke={`url(#${id}-rim)`} strokeWidth="34" strokeLinecap="round" mask={`url(#${id}-edge-${index})`} opacity={active?1:.65} pointerEvents="none"/>
      {sweep>=22&&<g transform={`translate(${labelX} ${labelY}) rotate(${rotation})`} className={styles.visitsDonutPercent} data-selected={active} pointerEvents="none"><rect x="-17" y="-10" width="34" height="20" rx="10" fill={active?"#ffffff26":"#ffffff0d"} stroke="#fff" strokeOpacity={active?.45:.18} strokeWidth=".6"/><text textAnchor="middle" dominantBaseline="central" fill="#fff">{Math.round(value/total*100)}%</text></g>}
     </g>;
    })}
   </svg>
   <div className={styles.visitsDonutReading}><span>Visits in 7 days</span><strong>{total}</strong></div>
  </div>
  <div className={styles.visitsDonutSide}><div className={styles.attendanceSummary}><strong>{total}</strong><span>visits in 7 days<br/><b>Recorded reception entries</b></span></div>
  <div className={styles.visitsDonutLegend} aria-label="Select a visit date">{values.map((value,index)=><button key={dates[index]} type="button" aria-label={`${dateLabel(dates[index])}: ${value} visits`} aria-pressed={selected===index} onClick={()=>onSelect(index)}><i aria-hidden="true"/><span>{dateLabel(dates[index])}</span><strong>{value}</strong></button>)}</div>
  </div>
 </div>;
}
