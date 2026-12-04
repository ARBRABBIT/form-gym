import {validKitchenPlan} from "./kitchen";
import type { Store } from "./model";
type Check = (value: unknown) => boolean;
const text: Check = (v) => typeof v === "string";
const number: Check = (v) => typeof v === "number" && Number.isFinite(v);
const object = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const record =
  (check: Check): Check =>
  (v) =>
    object(v) &&
    Object.entries(v).every(
      ([k, value]) =>
        !["__proto__", "constructor", "prototype"].includes(k) && check(value),
    );
const array =
  (check: Check): Check =>
  (v) =>
    Array.isArray(v) && v.length <= 20000 && v.every(check);
const fields =
  (checks: Record<string, Check>): Check =>
  (v) =>
    object(v) && Object.entries(checks).every(([key, check]) => check(v[key]));
const strings = record(text);
const set:Check=(v)=>fields({reps:text,weight:text})(v)&&object(v)&&['rpe','rir'].every(key=>v[key]===undefined||typeof v[key]==='string'&&(v[key]===''||Number.isFinite(Number(v[key]))&&Number(v[key])>=0&&Number(v[key])<=10));
const exercise:Check=(v)=>fields({id:text,name:text,sets:array(set)})(v)&&object(v)&&(v.catalogId===undefined||text(v.catalogId))&&(v.restSeconds===undefined||number(v.restSeconds)&&Number(v.restSeconds)>=0&&Number(v.restSeconds)<=900)&&(v.effortScale===undefined||['rpe','rir'].includes(String(v.effortScale)))&&(v.substitutedFrom===undefined||text(v.substitutedFrom));
const cardio = fields({
  id: text,
  type: text,
  time: text,
  distance: text,
  calories: text,
});
const workout: Check = (v) =>
  fields({
    muscle: text,
    warmup: text,
    cooldown: text,
    notes: text,
    exercises: array(exercise),
    cardio: array(cardio),
    start: text,
    finish: text,
    total: text,
    satisfaction: number,
    version: number,
  })(v) &&
  (!object(v) ||
    v.planSnapshot === undefined ||
    fields({ muscle: text, exercises: array(exercise), cardio: array(cardio) })(
      v.planSnapshot,
    ));
const food = fields({
  id: text,
  product: text,
  serving: text,
  calories: text,
  protein: text,
  carbs: text,
  fat: text,
});
const checks: Record<string, Check> = {
  onboarded: (v) => typeof v === "boolean",
  month: (v) => typeof v === "string" && /^\d{4}-\d{2}$/.test(v),
  profile: strings,
  goalsByMonth: record(array(text)),
  habits: array(fields({ id: text, name: text, marks: array(text) })),
  planner: strings,
  challenge: array(
    (v) => Number.isInteger(v) && Number(v) >= 1 && Number(v) <= 100,
  ),
  challengeTarget: text,
  challengeNote: text,
  weights: array(
    fields({
      id: text,
      date: text,
      weight: text,
      gain: text,
      loss: text,
      notes: text,
    }),
  ),
  measurements: record(strings),
  resultDates: fields({ now: text, previous: text }),
  before: text,
  after: text,
  reviews: record(strings),
  nutrition: record(
    fields({
      metrics: strings,
      water: (v) => number(v) && Number(v) >= 0,
      meals: record(array(food)),
    }),
  ),
  plans: record(workout),
  logs: record(workout),
};
const optional: Record<string, Check> = {
  studio:fields({
    membership:fields({plan:text,status:text,start:text,renewal:text}),
    receipts:array(fields({id:text,date:text,plan:text,amount:number,method:text,status:text})),
    classes:array(fields({id:text,name:text,date:text,time:text,duration:number,coach:text,room:text,capacity:number,bookings:array(fields({memberId:text,status:text}))})),
    messages:array(fields({id:text,memberId:text,date:text,author:v=>v==='Coach'||v==='Member',text,read:v=>typeof v==='boolean'})),
    nutritionPlans:record(v=>validKitchenPlan(v)&&fields({calories:v=>number(v)&&Number(v)>0,protein:v=>number(v)&&Number(v)>=0,carbs:v=>number(v)&&Number(v)>=0,fat:v=>number(v)&&Number(v)>=0,notes:text,updated:text,meals:array(fields({id:text,name:text,time:text,description:text}))})(v)),
    sharing:record(v=>typeof v==='boolean'),
    notifications:array(fields({id:text,title:text,body:text,target:text,date:text,read:v=>typeof v==='boolean'})),
    visits:array(fields({id:text,memberId:text,date:text,in:text,method:text})),
  }),
  memberSessionCheckIns: record(fields({energy:text,soreness:text,notes:text,savedAt:text})),
  trainerChanges: (v)=>Array.isArray(v)&&v.length<=60&&v.every(fields({id:text,at:text,actorId:text,actorName:text,label:text,sections:array(text),patches:array((p)=>object(p)&&text(p.key)&&(p.entry===undefined||text(p.entry))&&(p.path===undefined||array(text)(p.path))&&Object.hasOwn(p,'before')&&Object.hasOwn(p,'after')),undoable:(x)=>typeof x==='boolean'})),
  coachingAssessment: fields({step:number,goal:text,motivation:text,milestone:text,experience:text,days:array(text),duration:text,equipment:text,limitations:text,screening:text,foodPreferences:text,notes:text,firstSession:text,firstTime:text,checkInDay:text,nextReview:text}),
  coachingSessions: array(fields({id:text,date:text,time:text,status:text,energy:text,soreness:text,beforeNotes:text,afterNotes:text,nextAction:text,nextSession:text})),
  coachingWeeklyFeedback: array(fields({id:text,date:text,energy:text,sleepQuality:text,stress:text,hunger:text,soreness:text,barriers:text,wins:text,coachNotes:text,reviewed:(v)=>typeof v==='boolean'})),
  transformationCheckIns: array(fields({id:text,date:text,measurements:strings,photos:strings,notes:text,photoConsent:(v)=>typeof v==='boolean'})),
  transformationReviews: array(fields({id:text,date:text,from:text,to:text,decision:text,observations:text,workoutChanges:text,nutritionChanges:text,nextReview:text})),
  baselineMeasurements: strings,
  setCompletions: record(record(array((v) => typeof v === "boolean"))),
  bodyCompositionScans: array(
    fields({
      id: text,
      date: text,
      source: (v) => ["sample", "manual", "inbody"].includes(String(v)),
      weightKg: number,
      bodyFatPercent: number,
    }),
  ),
  workoutLibrary: array(
    fields({ id: text, name: text, workout, updatedAt: text }),
  ),
  wearablePreference: (v) => ["whoop", "none"].includes(String(v)),
  smartWaterBottle: fields({
    name: text,
    brand: text,
    status: (v) => v === "pending",
  }),
  reminderPreferences: fields({
    enabled: (v) => typeof v === "boolean",
    time: text,
    timezone: text,
    tone: text,
  }),
  challengeAccepted: (v) => typeof v === "boolean",
  onboardingDraft: (v) =>
    object(v) &&
    number(v.step) &&
    array(text)(v.goals) &&
    array(fields({ id: text, name: text, marks: array(text) }))(v.habits),
};
optional.memberChanges=optional.trainerChanges;

export function validJournal(data: unknown): data is Store {
  return (
    object(data) &&
    Object.entries(checks).every(([key, check]) => check(data[key])) &&
    Object.entries(optional).every(
      ([key, check]) => data[key] === undefined || check(data[key]),
    )
  );
}
