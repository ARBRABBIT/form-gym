import {test,expect} from '@playwright/test';
import {initialStore,emptyNutrition,type Store} from '../src/lib/model';
import {createMemberWorkspace} from '../src/lib/studio-workflows';
import {recordTrainerChange,canUndoTrainerChange,undoTrainerChange} from '../src/lib/trainer-change-history';
import {validJournal} from '../src/lib/journal-validation';
const actor={id:'history-coach',name:'History Coach'};
const meal={id:'meal',product:'Oats',serving:'1 bowl',calories:'300',protein:'10',carbs:'40',fat:'8'};
function fixture(){const data=initialStore();data.sampleData=false;data.onboarded=true;data.profile.Name='History Member';data.trainerChanges=[];data.studio=createMemberWorkspace(false);data.nutrition={'2026-12-02':{...emptyNutrition(),meals:{Breakfast:[meal]}}};data.goalsByMonth={'2026-12':['Train three days','','','']};data.reviews={'2026-12':{'What were the biggest wins?':'Improved consistency'}};data.studio.nutritionPlans.alex={calories:2000,protein:120,carbs:230,fat:60,notes:'Starting targets',meals:[],updated:'2026-12-02'};return data;}
const changes:Record<string,(data:Store)=>void>={
 'Meal entries':data=>{data.nutrition['2026-12-02'].meals.Breakfast[0].product='Trainer updated oats';},
 'Nutrition plans':data=>{data.studio!.nutritionPlans.alex.calories=2100;},
 'Monthly priorities':data=>{data.goalsByMonth['2026-12'][0]='Train four days';},
 'Monthly reviews':data=>{data.reviews['2026-12']['What were the biggest wins?']='Improved strength';},
};
for(const [section,edit] of Object.entries(changes))test(`${section} history restores affected records and preserves unrelated changes`,()=>{
 const before=fixture(),after=structuredClone(before);edit(after);
 const recorded=recordTrainerChange(before,after,actor),change=recorded.trainerChanges!.at(-1)!;
 expect(change.sections).toEqual([section]);expect(change.actorId).toBe(actor.id);expect(validJournal(recorded)).toBe(true);
 const unrelated=structuredClone(recorded);unrelated.nutrition['2026-12-02'].water=4;unrelated.studio!.messages.push({id:'feedback',memberId:'alex',date:'2026-12-02',author:'Coach',text:'Keep going',read:true});unrelated.studio!.sharing.alex=true;unrelated.goalsByMonth['2027-01']=['Next month','','',''];unrelated.reviews['2027-01']={'What were the biggest wins?':'Another month'};
 const undone=undoTrainerChange(unrelated,change);expect(undone.error).toBeUndefined();expect(validJournal(undone.data)).toBe(true);
 expect(undone.data.nutrition['2026-12-02'].meals).toEqual(before.nutrition['2026-12-02'].meals);expect(undone.data.nutrition['2026-12-02'].water).toBe(4);expect(undone.data.studio!.nutritionPlans).toEqual(before.studio!.nutritionPlans);expect(undone.data.studio!.messages).toEqual(unrelated.studio!.messages);expect(undone.data.studio!.sharing.alex).toBe(true);expect(undone.data.goalsByMonth['2026-12']).toEqual(before.goalsByMonth['2026-12']);expect(undone.data.reviews['2026-12']).toEqual(before.reviews['2026-12']);expect(undone.data.goalsByMonth['2027-01']).toEqual(unrelated.goalsByMonth['2027-01']);expect(undone.data.reviews['2027-01']).toEqual(unrelated.reviews['2027-01']);
 const newer=structuredClone(recorded);edit(newer);
 if(section==='Meal entries')newer.nutrition['2026-12-02'].meals.Breakfast[0].protein='20';
 if(section==='Nutrition plans')newer.studio!.nutritionPlans.alex.notes='Later notes';
 if(section==='Monthly priorities')newer.goalsByMonth['2026-12'][1]='Later priority';
 if(section==='Monthly reviews')newer.reviews['2026-12']['Later question']='Later review';
 expect(canUndoTrainerChange(newer,change)).toBe(false);expect(undoTrainerChange(newer,change).data).toBe(newer);
});
test('meal history ignores water-only changes and handles new and deleted meal days',()=>{
 const before=fixture(),water=structuredClone(before);water.nutrition['2026-12-03']={...emptyNutrition(),water:3};expect(recordTrainerChange(before,water,actor).trainerChanges).toEqual([]);
 for(const remove of [false,true]){const after=structuredClone(before);if(remove)delete after.nutrition['2026-12-02'];else after.nutrition['2026-12-03']={...emptyNutrition(),meals:{Lunch:[meal]}};const recorded=recordTrainerChange(before,after,actor),result=undoTrainerChange(recorded,recorded.trainerChanges!.at(-1)!);expect(result.error).toBeUndefined();expect(validJournal(result.data)).toBe(true);expect(result.data.nutrition['2026-12-02'].meals).toEqual(before.nutrition['2026-12-02'].meals);if(!remove)expect(result.data.nutrition['2026-12-03'].meals).toEqual({});}
});
test('trainer can review new history sections and Undo through the member workout history',async({page})=>{
 let data=fixture();for(const [section,edit] of Object.entries(changes)){const after=structuredClone(data);edit(after);data=recordTrainerChange(data,after,actor,`Saved ${section}`);}
 await page.clock.setFixedTime(new Date('2026-12-02T06:30:00Z'));
 await page.addInitScript(data=>{if(localStorage.getItem('history-coverage-seed'))return;localStorage.setItem('history-coverage-seed','yes');localStorage.setItem('form-local-accounts-v1',JSON.stringify({accounts:[{id:'history-member',name:'History Member',email:'history-member@example.test',role:'member',coachCode:null},{id:'history-coach',name:'History Coach',email:'history-coach@example.test',role:'trainer',coachCode:'history-code'}],journals:{'history-member':{data,revision:0},'history-coach':{data,revision:0}},links:[['history-coach','history-member']]}));sessionStorage.setItem('form-local-session-v1','history-coach');},data);
 await page.goto('/');await page.getByRole('region',{name:'My members',exact:true}).getByRole('button',{name:/History Member/}).click();await page.getByRole('navigation',{name:'Member sections'}).getByRole('button',{name:'Workouts',exact:true}).click();await page.getByRole('navigation',{name:'Workout sections'}).getByRole('button',{name:'History',exact:true}).click();
 for(const section of Object.keys(changes))await expect(page.getByRole('button',{name:`Undo Saved ${section}`,exact:true})).toBeEnabled();
 for(const section of Object.keys(changes)){await page.getByRole('button',{name:`Undo Saved ${section}`,exact:true}).click();await page.getByRole('dialog',{name:'Undo this change?',exact:true}).getByRole('button',{name:'Confirm Undo',exact:true}).click();await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('form-local-accounts-v1')!).journals['history-member'].revision)).toBeGreaterThan(0);}
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('form-local-accounts-v1')!).journals['history-member'].data as Store);
 expect(saved.nutrition).toEqual(fixture().nutrition);expect(saved.goalsByMonth).toEqual(fixture().goalsByMonth);expect(saved.reviews).toEqual(fixture().reviews);expect(saved.studio!.nutritionPlans).toEqual(fixture().studio!.nutritionPlans);
});

test('monthly and nutrition-plan additions and deletions can be undone',()=>{
 for(const key of ['goalsByMonth','reviews','nutritionPlans'] as const){
  for(const remove of [false,true]){
   const before=fixture(),after=structuredClone(before);
   const target=key==='nutritionPlans'?after.studio!.nutritionPlans:after[key];
   const entry=key==='nutritionPlans'?'alex':'2026-12';
   if(remove)delete target[entry];else{delete (key==='nutritionPlans'?before.studio!.nutritionPlans:before[key])[entry];}
   const recorded=recordTrainerChange(before,after,actor),result=undoTrainerChange(recorded,recorded.trainerChanges!.at(-1)!);
   expect(result.error).toBeUndefined();expect(validJournal(result.data)).toBe(true);
   expect(key==='nutritionPlans'?result.data.studio!.nutritionPlans:result.data[key]).toEqual(key==='nutritionPlans'?before.studio!.nutritionPlans:before[key]);
  }
 }
});
