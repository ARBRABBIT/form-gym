import {emptyWorkout,uid,TODAY,type Store,type Workout} from './model';
import {catalogExercise,normalExerciseName} from './exercise-catalog';
export const workoutCsvTemplate='date,workout,exercise,reps,weight,unit,rpe,rir\n2026-11-25,Upper body,Barbell bench press,10,40,kg,7,\n2026-11-25,Upper body,Barbell bench press,10,40,kg,8,\n';
export type WorkoutImport={workouts:Record<string,Workout>;errors:string[];rows:number};
// RFC-style quoted cells, including escaped quotes and embedded newlines. No eval or formula execution.
function csvRows(text:string):string[][]{
 const rows:string[][]=[];let row:string[]=[],cell='',quoted=false,closed=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
  if(c==='"'){if(cell||closed)throw Error('Unexpected quote in CSV.');quoted=true;continue;}
  if(c===','||c==='\n'||c==='\r'){row.push(cell);cell='';closed=false;if(c!==','){if(c==='\r'&&text[i+1]==='\n')i++;if(row.some(v=>v.trim()))rows.push(row);row=[];}continue;}
  if(closed&&!/\s/.test(c))throw Error('Unexpected text after a quoted cell.');if(!closed)cell+=c;
 }
 if(quoted)throw Error('Unclosed quote in CSV.');row.push(cell);if(row.some(v=>v.trim()))rows.push(row);return rows;
}
export function parseWorkoutHistory(text:string,today=TODAY):WorkoutImport{
 const out:WorkoutImport={workouts:{},errors:[],rows:0};
 if(text.length>1000000)return {...out,errors:['Choose a CSV smaller than 1 MB.']};
 try{
 const rows=csvRows(text.replace(/^\uFEFF/,''));if(rows.length<2)throw Error('Include a header and at least one set.');if(rows.length>2001)throw Error('Import at most 2,000 sets at a time.');
 const headers=rows.shift()!.map(v=>v.trim().toLowerCase());
 const required=['date','workout','exercise','reps','weight'];for(const name of required)if(!headers.includes(name))throw Error(`Missing column: ${name}. Download the template for the supported format.`);
 if(new Set(headers).size!==headers.length)throw Error('Duplicate column names are not supported.');
 const allowed=[...required,'unit','rpe','rir'];if(headers.some(v=>!allowed.includes(v)))throw Error('Unrecognised columns. Use the provided workout history template.');
 rows.forEach((cells,index)=>{
  const fail=(msg:string)=>{if(out.errors.length<20)out.errors.push(`Row ${index+2}: ${msg}`);};
  if(cells.length!==headers.length){fail('Column count does not match the header.');return;}
  const r=Object.fromEntries(headers.map((h,i)=>[h,cells[i].trim()]));out.rows++;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isFinite(Date.parse(r.date))||new Date(r.date).toISOString().slice(0,10)!==r.date||r.date>today){fail('Use a real, past or current date as YYYY-MM-DD.');return;}
  if(!r.workout||r.workout.length>120||!r.exercise||r.exercise.length>120){fail('Provide workout and exercise names (up to 120 characters).');return;}
  if(!/^\d+$/.test(r.reps)||Number(r.reps)<1||Number(r.reps)>1000||!/^\d+(\.\d+)?$/.test(r.weight)||Number(r.weight)>2000){fail('Reps must be 1–1,000 and weight 0–2,000.');return;}
  const unit=(r.unit||'kg').toLowerCase();if(!['kg','lb','lbs'].includes(unit)){fail('Unit must be kg or lb.');return;}
  if([r.rpe,r.rir].some(v=>v&&(!/^\d+(\.\d+)?$/.test(v)||Number(v)>10))||r.rpe&&r.rir){fail('Provide either RPE or RIR from 0–10, not both.');return;}
  const key=`alex:${r.date}`,workout=out.workouts[key]||{...emptyWorkout(),muscle:r.workout,version:1};
  if(workout.muscle!==r.workout){fail('Only one workout per day is supported; combine or separate the dates first.');return;}
  let exercise=workout.exercises.find(e=>normalExerciseName(e.name)===normalExerciseName(r.exercise));
  if(!exercise){exercise={id:uid(),name:r.exercise,catalogId:catalogExercise({name:r.exercise})?.id,sets:[]};workout.exercises.push(exercise);}
  if(exercise.sets.length>=20){fail('At most 20 sets per exercise are supported.');return;}
  const effort=r.rir?'rir':r.rpe?'rpe':undefined;
  if(effort&&exercise.effortScale&&exercise.effortScale!==effort){fail('Use one effort scale per exercise per day.');return;}
  if(effort)exercise.effortScale=effort;
  exercise.sets.push({reps:r.reps,weight:String(Math.round(Number(r.weight)*(unit==='kg'?1:0.45359237)*100)/100),...(r.rpe?{rpe:r.rpe}:{}),...(r.rir?{rir:r.rir}:{})});out.workouts[key]=workout;
 });
 if(out.errors.length)out.workouts={};
 }catch(error){out.errors=[error instanceof Error?error.message:'Could not read CSV.'];out.workouts={};}return out;
}
export function applyWorkoutImport(data:Store,preview:WorkoutImport){
 if(preview.errors.length)return data;
 const additions=Object.fromEntries(Object.entries(preview.workouts).filter(([key])=>!data.logs[key]).map(([key,workout])=>[key,{...workout,savedAt:new Date().toISOString()}]));
 return {...data,logs:{...data.logs,...additions}};
}
