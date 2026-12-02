import {test,expect,type Page} from '@playwright/test';
import {initialStore,emptyWorkout,type Workout} from '../src/lib/model';
import {searchExercises,exerciseIdentity} from '../src/lib/exercise-catalog';
import {progressionSuggestions,applyProgression,previousExerciseSessions} from '../src/lib/trainer-training';
import {recordTrainerChange,canUndoTrainerChange,undoTrainerChange} from '../src/lib/trainer-change-history';
import {parseWorkoutHistory,applyWorkoutImport} from '../src/lib/trainer-workout-import';
import {mergeTrainerJournal,trainerDraftKey} from '../src/lib/trainer-sync';
import {validJournal} from '../src/lib/journal-validation';
const bench=(id='bench'):Workout=>({...emptyWorkout(),muscle:'Upper',exercises:[{id,name:'Barbell bench press',sets:[{reps:'10',weight:'40'},{reps:'10',weight:'40'}]}]});
test('catalogue filters, aliases and substitutions use stable IDs',()=>{
 expect(exerciseIdentity({name:'bench press'})).toBe('form:barbell-bench-press');
 expect(exerciseIdentity({name:'Custom band exercise'})).toBe('custom:custom band exercise');
 expect(searchExercises('mid back').map(e=>e.name)).toContain('Seated cable row');
 expect(searchExercises('press','Machine','chest').map(e=>e.name)).toContain('Machine chest press');
 const alternatives=searchExercises('','','','form:barbell-bench-press');expect(alternatives.some(e=>e.name==='Dumbbell bench press')).toBe(true);expect(alternatives.some(e=>e.name==='Barbell bench press'||e.name==='Barbell row')).toBe(false);
});
test('progression requires comparable saved performance and effort; applying never saves or double-increases',()=>{
 const data=initialStore();data.logs={};const plan=bench();const log=bench('actual-id');log.exercises[0].sets=log.exercises[0].sets.map(s=>({...s,rpe:'7'}));data.logs['alex:2026-11-25']=log;
 const exercise=plan.exercises[0];expect(previousExerciseSessions(data,exercise,'2026-11-26')).toHaveLength(1);
 const suggestion=progressionSuggestions(data,plan,'2026-11-26')[0];expect(suggestion.action).toBe('increase');const next=applyProgression(plan,suggestion);expect(next.exercises[0].sets[0].weight).toBe('42.5');expect(plan.exercises[0].sets[0].weight).toBe('40');expect(progressionSuggestions(data,next,'2026-11-26')[0].action).toBe('hold');
 delete log.exercises[0].sets[0].rpe;expect(progressionSuggestions(data,plan,'2026-11-26')[0].action).toBe('hold');
 log.exercises[0].sets[0].reps='8';expect(progressionSuggestions(data,plan,'2026-11-26')[0].action).toBe('hold');data.logs['alex:2026-11-24']=structuredClone(log);expect(progressionSuggestions(data,plan,'2026-11-26')[0].action).toBe('reduce');
 data.logs['alex:2026-11-24'].exercises[0].sets[0].weight='20';expect(progressionSuggestions(data,plan,'2026-11-26')[0].action).toBe('hold');
});
test('Undo preserves unrelated records and refuses changed records',()=>{
 const base=initialStore();const next={...base,plans:{...base.plans,'alex:2026-12-01':bench()}};const edited=recordTrainerChange(base,next,{id:'coach',name:'Coach'},'Saved assignment');const change=edited.trainerChanges!.at(-1)!;
 expect(change.actorId).toBe('coach');expect(validJournal(edited)).toBe(true);expect(canUndoTrainerChange(edited,change)).toBe(true);
 const unrelated={...edited,logs:{...edited.logs,'alex:2026-11-01':bench()}};const undone=undoTrainerChange(unrelated,change);expect(undone.error).toBeUndefined();expect(undone.data.logs).toEqual(unrelated.logs);expect(undone.data.plans).toEqual(base.plans);
 const newer=structuredClone(edited);newer.plans['alex:2026-12-01'].notes='Newer member edit';expect(canUndoTrainerChange(newer,change)).toBe(false);expect(undoTrainerChange(newer,change).data).toBe(newer);
});
test('CSV imports validate quoted cells, units, effort, duplicates and unsupported dates without overwriting',()=>{
 const header='date,workout,exercise,reps,weight,unit,rpe,rir\r\n';
 const parsed=parseWorkoutHistory('\uFEFF'+header+'2026-11-25,"Upper, body",Barbell bench press,10,100,lb,7,\r\n2026-11-25,"Upper, body",Barbell bench press,8,100,lb,8,','2026-12-02');
 expect(parsed.errors).toEqual([]);expect(parsed.rows).toBe(2);const imported=parsed.workouts['alex:2026-11-25'];expect(imported.exercises[0].sets[0].weight).toBe('45.36');expect(imported.exercises[0].catalogId).toBe('form:barbell-bench-press');
 const base=initialStore();base.logs={};expect(validJournal(applyWorkoutImport(base,parsed))).toBe(true);const first=applyWorkoutImport(base,parsed);expect(applyWorkoutImport(first,parsed).logs).toEqual(first.logs);expect(base.logs).toEqual({});
 for(const row of ['2026-02-30,Upper,Bench,10,40,kg,,','2027-01-01,Upper,Bench,10,40,kg,,','2026-11-25,Upper,Bench,-1,40,kg,,','2026-11-25,Upper,Bench,10,NaN,kg,,','2026-11-25,Upper,Bench,10,40,kg,8,2','2026-11-25,Upper,Bench,10,40,kg,11,']){const bad=parseWorkoutHistory(header+row,'2026-12-02');expect(bad.errors.length).toBeGreaterThan(0);expect(bad.workouts).toEqual({});}
 const mixed=parseWorkoutHistory(header+'2026-11-25,A,Bench,10,40,kg,,\n2026-11-25,B,Bench,10,40,kg,,');expect(mixed.errors.length).toBeGreaterThan(0);expect(mixed.workouts).toEqual({});
 expect(parseWorkoutHistory(header+'2026-11-25,"Unclosed,Bench,10,40,kg,,').errors.length).toBe(1);
});
test('three-way sync merges independent fields and ID entries, but reports contested values and deletions',()=>{
 const base=initialStore();base.plans={'alex:2026-12-01':bench()};const local=structuredClone(base),remote=structuredClone(base);
 local.plans['alex:2026-12-01'].exercises[0].sets[0].reps='12';remote.plans['alex:2026-12-01'].exercises[0].sets[1].weight='45';remote.logs['alex:2026-11-01']=bench();
 const merged=mergeTrainerJournal(base,local,remote);expect(merged.conflicts).toEqual([]);expect(merged.data.plans['alex:2026-12-01'].exercises[0].sets).toEqual([{reps:'12',weight:'40'},{reps:'10',weight:'45'}]);expect(merged.data.logs).toEqual(remote.logs);
 remote.plans['alex:2026-12-01'].exercises[0].sets[0].reps='8';expect(mergeTrainerJournal(base,local,remote).conflicts).toHaveLength(1);
 delete remote.plans['alex:2026-12-01'];expect(mergeTrainerJournal(base,local,remote).conflicts.length).toBeGreaterThan(0);
 expect(trainerDraftKey('a','b')).not.toBe(trainerDraftKey('b','a'));expect(trainerDraftKey('a','b:c')).not.toBe(trainerDraftKey('a:b','c'));
});
async function enter(page:Page){await page.clock.install({time:new Date('2026-12-01T06:30:00Z')});await page.goto('/');await page.getByRole('button',{name:'Log in',exact:true}).click();await page.getByRole('group',{name:'Choose workspace'}).getByRole('button',{name:'Trainer',exact:true}).click();await page.getByRole('button',{name:'Explore the sample journal'}).click();await page.getByRole('button',{name:/AS Arjun Sharma/}).click();}
async function tools(page:Page){await page.getByRole('navigation',{name:'Member sections'}).getByRole('button',{name:'Workouts',exact:true}).click();await page.getByRole('navigation',{name:'Workout sections'}).getByRole('button',{name:'History',exact:true}).click();}
test('trainer can substitute, approve a saved edit, undo it and import history without replacing dates',async({page})=>{
 await enter(page);await page.getByRole('button',{name:'Session coaching',exact:true}).click();await page.getByRole('button',{name:'Review assignment',exact:true}).click();await page.getByRole('button',{name:'Edit assignment',exact:true}).click();
 const editor=page.locator('.trainer-exercise-controls').first();await editor.getByRole('button',{name:'Find substitute',exact:true}).click();const sheet=page.getByRole('dialog',{name:'Find a substitute',exact:true});await sheet.getByLabel('Equipment',{exact:true}).selectOption('Dumbbells');await sheet.getByRole('button',{name:'Substitute Dumbbell bench press',exact:true}).click();await expect(editor.getByRole('combobox',{name:'Exercise',exact:true})).toHaveValue('Dumbbell bench press');await expect(editor.getByRole('spinbutton',{name:'Dumbbell bench press Set 1 Weight',exact:true})).toHaveValue('40');await page.getByRole('button',{name:'Save assignment',exact:true}).click();
 await tools(page);await expect(page.getByText('Trainer access · Can edit this member’s training',{exact:true})).toBeVisible();await page.getByRole('button',{name:/Undo Assigned workout updated/}).click();await page.getByRole('dialog',{name:'Undo this change?',exact:true}).getByRole('button',{name:'Confirm Undo',exact:true}).click();
 const csv='date,workout,exercise,reps,weight,unit,rpe,rir\n2026-10-01,Imported upper,Barbell bench press,10,40,kg,7,\n2026-10-01,Imported upper,Barbell bench press,10,40,kg,7,\n';
 await page.getByLabel('Choose workout history CSV').setInputFiles({name:'history.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});await expect(page.getByText('2 sets · 1 new workouts · 0 existing dates skipped')).toBeVisible();await page.getByRole('button',{name:'Confirm history import',exact:true}).click();await expect(page.getByRole('status').filter({hasText:'Import applied'})).toBeVisible();
 await page.getByLabel('Choose workout history CSV').setInputFiles({name:'history.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});await expect(page.getByText('2 sets · 0 new workouts · 1 existing dates skipped')).toBeVisible();await expect(page.getByRole('button',{name:'Confirm history import',exact:true})).toBeDisabled();
 for(const width of [320,390,760,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}await page.screenshot({path:'/tmp/trainer-training-tools.png',fullPage:true});await page.setViewportSize({width:390,height:844});await page.clock.runFor(700);await page.screenshot({path:'/tmp/trainer-training-tools-mobile.png',fullPage:true});
});
test('trainer actual logging saves effort and rest timer follows real elapsed time',async({page})=>{
 await enter(page);await page.getByRole('navigation',{name:'Member sections'}).getByRole('button',{name:'Workouts',exact:true}).click();await page.getByRole('navigation',{name:'Workout sections'}).getByRole('button',{name:'Actual log',exact:true}).click();await page.getByRole('button',{name:/Edit member’s actual log|Record actual log/,exact:true}).click();const editor=page.locator('.trainer-exercise-controls').first();const timer=editor.getByRole('timer');await expect(timer).toHaveText('01:30');await editor.getByRole('button',{name:'Start rest',exact:true}).click();await page.clock.runFor(10000);await expect(timer).toHaveText('01:20');await editor.getByRole('button',{name:'Pause rest',exact:true}).click();await page.clock.runFor(5000);await expect(timer).toHaveText('01:20');await editor.getByRole('button',{name:'Reset rest',exact:true}).click();await expect(timer).toHaveText('01:30');
 await editor.getByLabel('Barbell bench press Set 1 RPE',{exact:true}).selectOption('8');await editor.getByRole('button',{name:'Start rest',exact:true}).click();await page.clock.runFor(5000);await page.getByRole('button',{name:/Save workout log|Update workout log/,exact:true}).click();await page.getByRole('button',{name:'Edit member’s actual log',exact:true}).click();await expect(page.getByLabel('Barbell bench press Set 1 RPE',{exact:true})).toHaveValue('8');await expect(page.locator('.trainer-exercise-controls').first().getByRole('timer')).toHaveText('01:25');await page.setViewportSize({width:390,height:844});await page.locator('.trainer-exercise-controls').first().screenshot({path:'/tmp/trainer-exercise-tools-mobile.png'});
 for(const width of [320,390,760,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
});

test('trainer pending edits survive reload, merge an independent member change, and clear after sync',async({page})=>{
 const member=initialStore();member.onboarded=true;member.sampleData=false;member.profile.Name='Sync Member';member.plans={'alex:2026-12-01':bench()};member.logs={};
 const own=initialStore();own.onboarded=true;own.sampleData=false;
 await page.clock.setFixedTime(new Date('2026-12-01T06:30:00Z'));
 await page.addInitScript(({member,own})=>{
  if(!localStorage.getItem('trainer-sync-fixture')){localStorage.setItem('form-local-accounts-v1',JSON.stringify({accounts:[{id:'sync-coach',name:'Sync Coach',email:'coach@test.local',role:'trainer',coachCode:'test-code'},{id:'sync-member',name:'Sync Member',email:'member@test.local',role:'member',coachCode:null}],journals:{'sync-coach':{data:own,revision:0},'sync-member':{data:member,revision:0}},links:[['sync-coach','sync-member']]}));localStorage.setItem('trainer-sync-fixture','yes');}
  sessionStorage.setItem('form-local-session-v1','sync-coach');const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key==='form-local-accounts-v1'&&localStorage.getItem('trainer-block-writes'))throw new DOMException('Simulated storage outage','QuotaExceededError');return original.call(this,key,value);};
 },{member,own});
 await page.goto('/');await page.getByRole('region',{name:'My members',exact:true}).getByRole('button',{name:/Sync Member/}).click();await page.getByRole('navigation',{name:'Member sections'}).getByRole('button',{name:'Workouts',exact:true}).click();await page.getByRole('button',{name:'Edit assignment',exact:true}).click();await page.getByRole('combobox',{name:'Muscle Group',exact:true}).fill('Pending trainer prescription');await page.evaluate(()=>localStorage.setItem('trainer-block-writes','yes'));await page.getByRole('button',{name:'Save assignment',exact:true}).click();
 const cacheKey=trainerDraftKey('sync-coach','sync-member');await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),cacheKey)).toContain('Pending trainer prescription');
 await page.reload();await page.getByRole('region',{name:'My members',exact:true}).getByRole('button',{name:/Sync Member/}).click();await page.getByRole('navigation',{name:'Member sections'}).getByRole('button',{name:'Workouts',exact:true}).click();await expect(page.getByText('Pending trainer prescription',{exact:true}).first()).toBeVisible();
 await page.evaluate(()=>{localStorage.removeItem('trainer-block-writes');const saved=JSON.parse(localStorage.getItem('form-local-accounts-v1')!);saved.journals['sync-member'].data.plans['alex:2026-12-01'].warmup='Independent member note';localStorage.setItem('form-local-accounts-v1',JSON.stringify(saved));window.dispatchEvent(new Event('online'));});
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('form-local-accounts-v1')!).journals['sync-member'].data.plans['alex:2026-12-01'].muscle)).toBe('Pending trainer prescription');
 await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),cacheKey)).toBeNull();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('form-local-accounts-v1')!).journals['sync-member'].data);expect(saved.plans['alex:2026-12-01'].warmup).toBe('Independent member note');expect(saved.trainerChanges.at(-1).actorId).toBe('sync-coach');expect(saved.trainerChanges.at(-1).actorName).toBe('Sync Coach');
 await page.getByRole('button',{name:'Edit assignment',exact:true}).click();await page.getByRole('combobox',{name:'Muscle Group',exact:true}).fill('Local draft still editing');
 await page.evaluate(()=>{const saved=JSON.parse(localStorage.getItem('form-local-accounts-v1')!);saved.journals['sync-member'].data.plans['alex:2026-12-01'].warmup='New member edit while the trainer is editing';localStorage.setItem('form-local-accounts-v1',JSON.stringify(saved));window.dispatchEvent(new Event('focus'));});
 await expect(page.getByRole('alert').filter({hasText:'saved assignment changed'})).toBeVisible();await expect(page.getByRole('button',{name:'Save assignment',exact:true})).toBeDisabled();await page.getByRole('button',{name:'Load saved assignment',exact:true}).click();await expect(page.getByRole('combobox',{name:'Muscle Group',exact:true})).toHaveValue('Pending trainer prescription');await expect(page.getByRole('button',{name:'Save assignment',exact:true})).toBeEnabled();
});

test('saved account history uses the authenticated trainer and rejects forged history or unshared access',async({playwright})=>{
 const baseURL='http://localhost:3000',headers={Origin:baseURL};
 const trainer=await playwright.request.newContext({baseURL}),member=await playwright.request.newContext({baseURL});
 try{
  const signup=async(request:typeof trainer,role:string)=>{const response=await request.post('/api/account',{headers,data:{signup:true,name:`History ${role}`,email:`history-${crypto.randomUUID()}@example.test`,password:'History-test-password-5812',role}});expect(response.status(),await response.text()).toBe(200);return (await response.json()).account;};
  const coach=await signup(trainer,'trainer'),person=await signup(member,'member'),url=`/api/journal?memberId=${person.id}`;
  expect((await trainer.get(url)).status()).toBe(403);expect((await member.post('/api/members',{headers,data:{code:coach.coachCode}})).ok()).toBe(true);
  const saved=(await (await trainer.get(url)).json()).data;
  const response=await trainer.patch(url,{headers,data:{changes:[{key:'plans',before:saved.plans,after:{...saved.plans,'alex:2026-12-01':bench()}}]}});expect(response.status(),await response.text()).toBe(200);const updated=(await response.json()).data;
  expect(updated.trainerChanges.at(-1).actorId).toBe(coach.id);expect(updated.trainerChanges.at(-1).actorName).toBe('History trainer');expect(updated.trainerChanges.at(-1).sections).toContain('Workout plans');
  expect((await trainer.patch(url,{headers,data:{changes:[{key:'trainerChanges',before:updated.trainerChanges,after:[]}]}})).status()).toBe(400);
  expect((await trainer.patch(url,{headers,data:{changes:[{key:'plans',before:saved.plans,after:{}}]}})).status()).toBe(409);
  expect((await member.delete('/api/members',{headers,data:{trainerId:coach.id}})).ok()).toBe(true);expect((await trainer.get(url)).status()).toBe(403);
 }finally{await trainer.dispose();await member.dispose();}
});
