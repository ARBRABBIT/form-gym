import {test,expect,type Page} from '@playwright/test';
import {initialStore,type Store} from '../src/lib/model';
import {dummyAssessment} from '../src/lib/trainer-coaching';
import {journalFetch} from '../src/lib/local-journal-api';
import {agreedGoal,alignAgreedGoal} from '../src/lib/goal-permissions';
function fixture(onboarding=false){const data=initialStore();data.sampleData=false;data.onboarded=true;data.profile.Name='Goal Member';data.profile['My Goal']='Lose weight';data.coachingAssessment={...dummyAssessment(undefined,true),goal:'Build strength',completedAt:'2026-12-01T07:00:00Z'};if(onboarding){data.onboarded=false;data.onboardingDraft={step:5,goals:[],accepted:false,dayOne:false,target:'',weight:{date:'2026-12-02',weight:'72',gain:'',loss:'',notes:''},habits:[],name:'Goal Member',height:'170',goal:'Gain weight'};}return data;}
function seed(data:Store){return{accounts:[{id:'goal-member',name:'Goal Member',email:'goal-member@example.test',role:'member',coachCode:null},{id:'goal-coach',name:'Goal Coach',email:'goal-coach@example.test',role:'trainer',coachCode:'goal-code'}],journals:{'goal-member':{data,revision:0},'goal-coach':{data,revision:0}},links:[['goal-coach','goal-member']]};}
async function enter(page:Page,trainer=false,onboarding=false){await page.clock.setFixedTime(new Date('2026-12-02T06:30:00Z'));await page.setViewportSize({width:390,height:844});await page.addInitScript(({data,trainer})=>{if(!localStorage.getItem('goal-seed')){localStorage.setItem('form-local-accounts-v1',JSON.stringify(data));sessionStorage.setItem('form-local-session-v1',trainer?'goal-coach':'goal-member');localStorage.setItem('goal-seed','yes');}},{data:seed(fixture(onboarding)),trainer});await page.goto('/');}
async function profile(page:Page){await page.getByRole('button',{name:'Open navigation',exact:true}).click();await page.getByRole('navigation',{name:'Main navigation',exact:true}).getByRole('button',{name:'My profile',exact:true}).click();}
const saved=(page:Page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('form-local-accounts-v1')!).journals['goal-member'].data as Store);

test('member sees trainer-assigned priorities read-only and can open assessment',async({page})=>{
 await enter(page);await page.goto('/#planner');
 const agreed=page.locator('section.panel').filter({has:page.getByRole('heading',{name:'Agreed training goal',exact:true})});await expect(agreed).toContainText('Build strength');
 const priorities=page.getByRole('region',{name:'Monthly priorities',exact:true});await expect(priorities).toContainText('Set by your trainer');await expect(priorities.locator('textarea,input')).toHaveCount(0);
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await agreed.getByRole('button',{name:'View assessment',exact:true}).click();await expect(page.getByRole('heading',{name:'Your assessment',exact:true})).toBeVisible();
});
test('trainer edits monthly priorities through Progress without changing agreed goal',async({page})=>{
 await enter(page,true);await page.getByRole('region',{name:'My members',exact:true}).getByRole('button',{name:/Goal Member/}).click();
 await page.getByRole('navigation',{name:'Member sections',exact:true}).getByRole('button',{name:'Progress',exact:true}).click();
 await page.getByRole('navigation',{name:'Progress sections',exact:true}).getByRole('button',{name:'Monthly priorities',exact:true}).click();
 await page.getByLabel('Monthly priority 1',{exact:true}).fill('Three coached sessions per week');await page.getByLabel('Monthly priority 1',{exact:true}).blur();
 await expect.poll(async()=>(await saved(page)).goalsByMonth['2026-12'][0]).toBe('Three coached sessions per week');expect((await saved(page)).coachingAssessment?.goal).toBe('Build strength');
});
test('members cannot overwrite trainer-assigned monthly priorities',async()=>{
 const names=['localStorage','sessionStorage','location'] as const,previous=names.map(name=>Object.getOwnPropertyDescriptor(globalThis,name));const memory=new Map<string,string>(),session=new Map<string,string>();const storage=(data:Map<string,string>)=>({getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>data.set(key,value),removeItem:(key:string)=>data.delete(key)});
 try{Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage(memory)});Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:storage(session)});Object.defineProperty(globalThis,'location',{configurable:true,value:{origin:'http://form.test'}});const data=fixture();memory.set('form-local-accounts-v1',JSON.stringify(seed(data)));session.set('form-local-session-v1','goal-member');const after={...data.goalsByMonth,'2026-12':['Changed by coach','','','']};const changes=[{key:'goalsByMonth',before:data.goalsByMonth,after}];expect((await journalFetch('/api/journal',{method:'PATCH',body:JSON.stringify({changes})})).status).toBe(403);session.set('form-local-session-v1','goal-coach');expect((await journalFetch('/api/journal?memberId=goal-member',{method:'PATCH',body:JSON.stringify({changes})})).status).toBe(200);
 }finally{names.forEach((name,index)=>{if(previous[index])Object.defineProperty(globalThis,name,previous[index]!);else Reflect.deleteProperty(globalThis,name);});}
});

test('member onboarding preserves trainer priorities despite an old editable draft',async({page})=>{await enter(page,false,true);const before=(await saved(page)).goalsByMonth;await page.getByRole('button',{name:'Make it mine',exact:true}).click();await expect.poll(async()=>(await saved(page)).onboarded).toBe(true);expect((await saved(page)).goalsByMonth).toEqual(before);});
