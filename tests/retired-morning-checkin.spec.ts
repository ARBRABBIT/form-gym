import {test,expect,type Page} from '@playwright/test';
import {initialStore,emptyNutrition,type Store} from '../src/lib/model';
import {dummyAssessment} from '../src/lib/trainer-coaching';
function fixture(){const data=initialStore();data.sampleData=false;data.onboarded=true;data.profile.Name='Body Member';data.coachingAssessment={...dummyAssessment(undefined,true),firstSession:'2026-12-04',completedAt:'2026-12-01T06:00:00Z'};data.plans={'alex:2026-12-04':{...Object.values(data.plans)[0],muscle:'Future lower-body plan'}};data.resultDates.now='2026-12-02';data.memberSessionCheckIns={'2026-12-02':{energy:'Usual',soreness:'Member soreness',notes:'Member note',savedAt:'2026-12-02T06:00:00Z'}};data.measurements={};data.bodyCompositionScans=[{id:'machine',date:'2026-12-01',source:'inbody',deviceModel:'Gym composition machine',weightKg:73,bodyFatPercent:21,skeletalMuscleMassKg:30}];data.transformationCheckIns=[{id:'waist',date:'2026-11-28',recordedBy:'trainer',measurements:{Waist:'80'},photos:{},photoConsent:false,notes:'Trainer reading'}];data.nutrition={'2026-12-02':{...emptyNutrition(),meals:{Breakfast:[{id:'privacy-meal',product:'Privacy example meal',serving:'1 bowl',calories:'300',protein:'10',carbs:'40',fat:'8'}]},metrics:{'Weight (kg)':'999','Waist (cm)':'999','Body Fat (%)':'99'}}};return data;}
function seed(data:Store){return{accounts:[{id:'body-member',name:'Body Member',email:'body-member@example.test',role:'member',coachCode:null},{id:'body-coach',name:'Body Coach',email:'body-coach@example.test',role:'trainer',coachCode:'body-code'}],journals:{'body-member':{data,revision:0},'body-coach':{data,revision:0}},links:[['body-coach','body-member']]};}
async function enter(page:Page,trainer=false){await page.clock.setFixedTime(new Date('2026-12-02T06:30:00Z'));await page.setViewportSize({width:390,height:844});await page.addInitScript(({data,trainer})=>{if(!localStorage.getItem('body-seed')){localStorage.setItem('form-local-accounts-v1',JSON.stringify(data));sessionStorage.setItem('form-local-session-v1',trainer?'body-coach':'body-member');localStorage.setItem('body-seed','yes');}},{data:seed(fixture()),trainer});await page.goto('/');if(trainer)await page.getByRole('region',{name:'My members',exact:true}).getByRole('button',{name:/Body Member/}).click();}
const saved=(page:Page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('form-local-accounts-v1')!).journals['body-member'].data as Store);

for(const trainer of [false,true])test(`${trainer?'trainer':'member'} recovery has no manual check-in and retired bookmarks stay closed`,async({page})=>{
 await page.route('**/api/whoop/metrics?**',route=>route.fulfill({json:{date:new URL(route.request().url()).searchParams.get('date'),configured:true,connected:true,recovery:81,hrv:65,hrvBaseline:60,sleepHours:7.5,steps:8040}}));
 await enter(page,trainer);const before=(await saved(page)).weights;
 await expect(page.locator('.recovery-card-score')).toContainText('81');
 await expect(page.getByRole('button',{name:'Morning reminders',exact:true})).toHaveCount(0);
 await page.getByRole('link',{name:'Overall body details',exact:true}).click();
 await expect(page.getByRole('region',{name:'Overall body details',exact:true})).toBeVisible();
 await expect(page.locator('.health-recovery strong')).toContainText('81');
 await expect(page.getByRole('button',{name:'Morning check-in',exact:true})).toHaveCount(0);
 await expect(page.locator('.health-body-footer')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Refresh WHOOP metrics',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:trainer?'Member journal date':'Health details date',exact:true})).toBeVisible();
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.evaluate(()=>{location.hash='morning';});await expect(page).toHaveURL(/#overview$/);await expect(page.getByRole('dialog',{name:'Morning check-in',exact:true})).toHaveCount(0);
 expect((await saved(page)).weights).toEqual(before);
 if(!trainer){await page.goto('/#profile');await expect(page.getByRole('button',{name:/Morning reminders/})).toHaveCount(0);}
});
