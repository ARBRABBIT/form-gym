import {muscleLabels,type MuscleGroup} from './workout-muscles';
export type CatalogExercise={id:string;name:string;equipment:string;muscles:MuscleGroup[];assisting:MuscleGroup[];movement:string;increment:number;aliases:string[]};
type Row=[string,string,string,MuscleGroup[],MuscleGroup[],string,number,string[]?];
// Original curated catalogue. IDs describe exercises, never individual workout slots.
const rows:Row[]=[
 ['barbell-bench-press','Barbell bench press','Barbell',['chest'],['triceps','front-shoulders'],'horizontal-press',2.5,['bench press']],
 ['dumbbell-bench-press','Dumbbell bench press','Dumbbells',['chest'],['triceps','front-shoulders'],'horizontal-press',2],
 ['incline-dumbbell-press','Incline dumbbell press','Dumbbells',['chest'],['triceps','front-shoulders'],'incline-press',2],
 ['incline-barbell-press','Incline barbell press','Barbell',['chest'],['triceps','front-shoulders'],'incline-press',2.5],
 ['machine-chest-press','Machine chest press','Machine',['chest'],['triceps','front-shoulders'],'horizontal-press',2.5],
 ['push-up','Push-up','Bodyweight',['chest'],['triceps','front-shoulders'],'horizontal-press',0,['push up','pushup']],
 ['cable-chest-fly','Cable chest fly','Cable',['chest'],[],'chest-fly',2.5,['cable fly']],
 ['dumbbell-chest-fly','Dumbbell chest fly','Dumbbells',['chest'],[],'chest-fly',2,['chest fly']],
 ['seated-cable-row','Seated cable row','Cable',['lats','traps-middle'],['biceps','rear-shoulders'],'horizontal-pull',2.5],
 ['one-arm-dumbbell-row','One-arm dumbbell row','Dumbbells',['lats','traps-middle'],['biceps','rear-shoulders'],'horizontal-pull',2,['dumbbell row']],
 ['barbell-row','Barbell row','Barbell',['lats','traps-middle'],['biceps','rear-shoulders'],'horizontal-pull',2.5,['bent over row']],
 ['chest-supported-row','Chest-supported row','Machine',['lats','traps-middle'],['biceps','rear-shoulders'],'horizontal-pull',2.5],
 ['lat-pulldown','Lat pulldown','Cable',['lats'],['biceps'],'vertical-pull',2.5],
 ['pull-up','Pull-up','Bodyweight',['lats'],['biceps'],'vertical-pull',0,['pull up','pullup']],
 ['assisted-pull-up','Assisted pull-up','Machine',['lats'],['biceps'],'assisted-pull',0],
 ['barbell-back-squat','Barbell back squat','Barbell',['quads','glutes'],['adductors','abdominals'],'squat',2.5,['back squat','squat']],
 ['goblet-squat','Goblet squat','Dumbbells',['quads','glutes'],['abdominals'],'squat',2],
 ['bodyweight-squat','Bodyweight squat','Bodyweight',['quads','glutes'],[],'squat',0],
 ['leg-press','Leg press','Machine',['quads','glutes'],['adductors'],'squat',5],
 ['hack-squat','Hack squat','Machine',['quads','glutes'],[],'squat',5],
 ['romanian-deadlift','Romanian deadlift','Barbell',['hamstrings','glutes'],['lowerback'],'hinge',2.5,['rdl']],
 ['dumbbell-rdl','Dumbbell Romanian deadlift','Dumbbells',['hamstrings','glutes'],['lowerback'],'hinge',2],
 ['hip-thrust','Hip thrust','Barbell',['glutes'],['hamstrings'],'hip-extension',2.5],
 ['glute-bridge','Glute bridge','Bodyweight',['glutes'],['hamstrings'],'hip-extension',0],
 ['leg-extension','Leg extension','Machine',['quads'],[],'knee-extension',2.5],
 ['seated-leg-curl','Seated leg curl','Machine',['hamstrings'],[],'knee-flexion',2.5,['leg curl']],
 ['lying-leg-curl','Lying leg curl','Machine',['hamstrings'],[],'knee-flexion',2.5],
 ['dumbbell-lunge','Dumbbell lunge','Dumbbells',['quads','glutes'],['hamstrings'],'single-leg',2],
 ['split-squat','Split squat','Bodyweight',['quads','glutes'],['hamstrings'],'single-leg',0],
 ['dumbbell-shoulder-press','Dumbbell shoulder press','Dumbbells',['front-shoulders'],['triceps'],'vertical-press',2,['shoulder press']],
 ['barbell-overhead-press','Barbell overhead press','Barbell',['front-shoulders'],['triceps'],'vertical-press',2.5,['overhead press']],
 ['machine-shoulder-press','Machine shoulder press','Machine',['front-shoulders'],['triceps'],'vertical-press',2.5],
 ['lateral-raise','Lateral raise','Dumbbells',['front-shoulders'],[],'shoulder-raise',1],
 ['cable-lateral-raise','Cable lateral raise','Cable',['front-shoulders'],[],'shoulder-raise',1],
 ['reverse-fly','Reverse fly','Dumbbells',['rear-shoulders'],['traps-middle'],'rear-shoulder',1],
 ['face-pull','Face pull','Cable',['rear-shoulders'],['traps-middle'],'rear-shoulder',2.5],
 ['dumbbell-biceps-curl','Dumbbell biceps curl','Dumbbells',['biceps'],['forearms'],'elbow-flexion',1,['biceps curl']],
 ['cable-biceps-curl','Cable biceps curl','Cable',['biceps'],['forearms'],'elbow-flexion',2.5],
 ['barbell-curl','Barbell curl','Barbell',['biceps'],['forearms'],'elbow-flexion',2.5],
 ['triceps-pushdown','Triceps pushdown','Cable',['triceps'],[],'elbow-extension',2.5],
 ['overhead-triceps-extension','Overhead triceps extension','Dumbbells',['triceps'],[],'elbow-extension',1],
 ['standing-calf-raise','Standing calf raise','Machine',['calves'],[],'calf-raise',2.5,['calf raise']],
 ['seated-calf-raise','Seated calf raise','Machine',['calves'],[],'calf-raise',2.5],
 ['plank','Plank','Bodyweight',['abdominals'],['obliques'],'isometric',0],
 ['dead-bug','Dead bug','Bodyweight',['abdominals'],['obliques'],'core',0],
 ['cable-crunch','Cable crunch','Cable',['abdominals'],[],'core',2.5],
 ['back-extension','Back extension','Bodyweight',['lowerback'],['glutes','hamstrings'],'back-extension',0],
];
export const exerciseCatalog:CatalogExercise[]=rows.map(([slug,name,equipment,muscles,assisting,movement,increment,aliases=[]])=>({id:`form:${slug}`,name,equipment,muscles,assisting,movement,increment,aliases}));
export const normalExerciseName=(name:string)=>name.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function catalogExercise(exercise:{name:string;catalogId?:string}){
 const name=normalExerciseName(exercise.name);
 return exerciseCatalog.find(item=>item.id===exercise.catalogId&&[item.name,...item.aliases].some(alias=>normalExerciseName(alias)===name))||exerciseCatalog.find(item=>[item.name,...item.aliases].some(alias=>normalExerciseName(alias)===name));
}
export function exerciseIdentity(exercise:{name:string;catalogId?:string}){return catalogExercise(exercise)?.id||`custom:${normalExerciseName(exercise.name)}`;}
export function searchExercises(query:string,equipment='',muscle='',substituteFor?:string){
 const words=normalExerciseName(query).split(' ').filter(Boolean),source=exerciseCatalog.find(item=>item.id===substituteFor);
 return exerciseCatalog.filter(item=>(!equipment||item.equipment===equipment)&&(!muscle||item.muscles.includes(muscle as MuscleGroup)||item.assisting.includes(muscle as MuscleGroup))&&words.every(word=>normalExerciseName([item.name,...item.aliases,item.equipment,...item.muscles,...item.muscles.map(m=>muscleLabels[m]),...item.assisting.map(m=>muscleLabels[m])].join(' ')).includes(word))&&(!source||item.id!==source.id&&item.movement===source.movement));
}
