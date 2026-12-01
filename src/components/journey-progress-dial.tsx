"use client";
import {useId} from 'react';

/** Four independent completion states; a later stage need not imply earlier ones. */
export default function JourneyProgressDial({active}:{active:boolean[]}){
 const id=useId();
 const value=active.filter(Boolean).length;
 const point=(degrees:number,radius:number)=>{const a=degrees*Math.PI/180;return [110+radius*Math.cos(a),106+radius*Math.sin(a)];};
 const arc=(start:number,end:number,radius=80)=>{const a=point(start,radius),b=point(end,radius);return `M ${a[0]} ${a[1]} A ${radius} ${radius} 0 0 1 ${b[0]} ${b[1]}`;};
 // 24-unit round caps extend 8.6 degrees at each end; 24 degrees leaves a clear gap.
 const paths=active.map((_,index)=>arc(-90+index*90+12,-90+(index+1)*90-12));
 return <div className="journey-progress-dial" role="img" aria-label={`Stages recorded: ${value} of ${active.length}`}>
  <svg viewBox="0 0 220 244" aria-hidden="true">
   <defs>
    <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="white" stopOpacity=".95"/><stop offset=".35" stopColor="white" stopOpacity=".15"/><stop offset=".7" stopColor="white" stopOpacity=".2"/><stop offset="1" stopColor="white" stopOpacity=".7"/></linearGradient>
    <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="white" stopOpacity=".62"/><stop offset=".35" stopColor="white" stopOpacity=".3"/><stop offset=".65" stopColor="white" stopOpacity=".16"/><stop offset="1" stopColor="white" stopOpacity=".42"/></linearGradient>
    <radialGradient id={`${id}-lens`} cx="30%" cy="8%" r="100%"><stop stopColor="white" stopOpacity=".18"/><stop offset=".55" stopColor="white" stopOpacity=".02"/><stop offset="1" stopColor="white" stopOpacity=".09"/></radialGradient>
    <mask id={`${id}-edge`} maskUnits="userSpaceOnUse" x="0" y="0" width="220" height="220">{paths.map((d,i)=><g key={i}><path d={d} fill="none" stroke="white" strokeWidth="24" strokeLinecap="round"/><path d={d} fill="none" stroke="black" strokeWidth="22.5" strokeLinecap="round"/></g>)}</mask>
   </defs>
   {Array.from({length:16},(_,i)=>{const angle=-90+i*22.5,a=point(angle,100),b=point(angle,i%4===0?96:98);return <line className="journey-optical-tick" key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]}/>;})}
   {paths.map((d,i)=><g key={i} data-recorded={active[i]} className="journey-optical-segment"><path className="journey-optical-body" d={d} stroke={`url(#${id}-glass)`}/><path className="journey-optical-edge" d={d} stroke={`url(#${id}-rim)`} mask={`url(#${id}-edge)`}/><path className="journey-optical-glint" d={arc(-72,-18,86)} transform={`rotate(${i*90} 110 106)`}/></g>)}
   <circle cx="110" cy="106" r="53" fill={`url(#${id}-lens)`} stroke={`url(#${id}-rim)`} strokeWidth=".8"/>
   <path d={arc(225,279,47)} className="journey-lens-glint"/>
  </svg>
  <div className="journey-optical-reading"><strong>{String(value).padStart(2,'0')}</strong><span>/ {String(active.length).padStart(2,'0')}</span></div>
  <small>Stages recorded</small>
 </div>;
}
