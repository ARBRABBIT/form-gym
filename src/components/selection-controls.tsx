"use client";

import { useId, useState, type InputHTMLAttributes } from "react";
import { Check } from "./icons";

/** Native suggestions preserve custom entries, keyboard support and form values. */
export function SuggestedInput({options,...props}:InputHTMLAttributes<HTMLInputElement>&{options:readonly string[]}) {
  const id=useId();
  const choices=Array.from(new Set(options.filter(Boolean)));
  return <span className="suggested-input"><input {...props} list={choices.length?id:undefined}/>{choices.length>0&&<><datalist id={id}>{choices.map(value=><option key={value} value={value}/>)}</datalist></>}</span>;
}

export function CircleChoice({label,hint,type='checkbox',className='',...props}:Omit<InputHTMLAttributes<HTMLInputElement>,'type'|'children'> & {label:string;hint?:string;type?:'checkbox'|'radio';className?:string}) {
  return <label className={`circle-choice ${className}`}><input {...props} type={type} aria-label={props['aria-label']??label}/><span className="circle-choice-mark" aria-hidden="true"><Check size={12}/></span><span className="circle-choice-label">{label}{hint&&<small>{hint}</small>}</span></label>;
}

export const workoutFocusOptions=['Full body strength','Upper body strength','Lower body strength','Push day','Pull day','Leg day','Core & conditioning','Mobility & recovery'];
export const exerciseOptions=['Barbell bench press','Dumbbell bench press','Incline dumbbell press','Seated cable row','Lat pulldown','Pull-up','Barbell back squat','Bodyweight squat','Romanian deadlift','Leg press','Leg extension','Leg curl','Shoulder press','Lateral raise','Biceps curl','Triceps pushdown','Calf raise','Plank'];
export const equipmentOptions=['Full gym','Home gym','Dumbbells','Barbells & plates','Resistance bands','Bodyweight only'];
export const cardioOptions=['Walking','Incline walk','Running','Treadmill','Cycling','Rowing','Elliptical','Stair climber','Swimming','Skipping'];
export const servingOptions=['100 g','150 g','200 g','1 cup','1 bowl','1 piece','1 scoop','250 ml'];

/** A real native dropdown, with an explicit path for custom cardio activities. */
export function CardioTypeSelect({value,onChange}:{value:string;onChange:(value:string)=>void}){
 const [custom,setCustom]=useState(false);
 const extra=value&&!cardioOptions.includes(value);
 return <div className="cardio-type-select"><label className="field"><span>Type</span><select aria-label="Type" value={custom?'__custom__':value} onChange={event=>{if(event.target.value==='__custom__'){setCustom(true);return;}setCustom(false);onChange(event.target.value);}}><option value="">Choose cardio</option>{extra&&<option value={value}>{value}</option>}{cardioOptions.map(option=><option key={option} value={option}>{option}</option>)}<option value="__custom__">Other / custom</option></select></label>{custom&&<label className="field"><span>Custom cardio type</span><input aria-label="Custom cardio type" autoFocus value={value} placeholder="e.g. Sled intervals" onChange={event=>onChange(event.target.value)}/></label>}</div>;
}
