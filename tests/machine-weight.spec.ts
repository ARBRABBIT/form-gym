import {test,expect,type Page} from '@playwright/test';
import {initialStore,emptyNutrition,type Store} from '../src/lib/model';
import {machineWeight,machineWeightChanged,bodyReadings} from '../src/lib/body-readings';
import {journalFetch} from '../src/lib/local-journal-api';
function fixture(){const data=initialStore();data.sampleData=false;data.onboarded=true;data.profile.Name='Body Member';data.measurements={};data.bodyCompositionScans=[{id:'machine',date:'2026-12-01',source:'inbody',deviceModel:'Gym composition machine',weightKg:73,bodyFatPercent:21,skeletalMuscleMassKg:30}];data.transformationCheckIns=[{id:'waist',date:'2026-11-28',recordedBy:'trainer',measurements:{Waist:'80'},photos:{},photoConsent:false,notes:'Trainer reading'}];data.nutrition={'2026-12-02':{...emptyNutrition(),metrics:{'Weight (kg)':'999','Waist (cm)':'999','Body Fat (%)':'99'}}};return data;}
function seed(data:Store){return{accounts:[{id:'body-member',name:'Body Member',email:'body-member@example.test',role:'member',coachCode:null},{id:'body-coach',name:'Body Coach',email:'body-coach@example.test',role:'trainer',coachCode:'body-code'}],journals:{'body-member':{data,revision:0},'body-coach':{data,revision:0}},links:[['body-coach','body-member']]};}
async function enter(page:Page,trainer=false){await page.clock.setFixedTime(new Date('2026-12-02T06:30:00Z'));await page.setViewportSize({width:390,height:844});await page.addInitScript(({data,trainer})=>{if(!localStorage.getItem('body-seed')){localStorage.setItem('form-local-accounts-v1',JSON.stringify(data));sessionStorage.setItem('form-local-session-v1',trainer?'body-coach':'body-member');localStorage.setItem('body-seed','yes');}},{data:seed(fixture()),trainer});await page.goto('/');if(trainer)await page.getByRole('region',{name:'My members',exact:true}).getByRole('button',{name:/Body Member/}).click();}
const saved=(page:Page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('form-local-accounts-v1')!).journals['body-member'].data as Store);

for(const trainer of [false,true])test(`${trainer?'trainer':'member'} weight history is read-only and machine sourced`,async({page})=>{
 await enter(page,trainer);
 if(trainer){await page.getByRole('button',{name:'Weight summary',exact:true}).click();}
 else{await page.goto('/#weight');}
 await expect(page.getByRole('heading',{name:'Weight history',exact:true}).first()).toBeVisible();
 await expect(page.getByRole('heading',{name:'Machine readings',exact:true})).toBeVisible();
 await expect(page.getByText('73 kg',{exact:false})).toBeVisible();
 await expect(page.getByRole('button',{name:'Add entry',exact:true})).toHaveCount(0);
 await expect(page.locator('input[type=number]')).toHaveCount(0);
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
});
test('machine weight excludes every manual source and ignores future scans',()=>{
 const data=fixture();data.weights=[{id:'legacy',date:'2026-12-02',weight:'999',gain:'',loss:'',notes:''}];data.measurements={'2026-12':{Weight:'998'}};data.bodyCompositionScans!.push({id:'manual',date:'2026-12-02',source:'manual',weightKg:997,bodyFatPercent:20,skeletalMuscleMassKg:null},{id:'future',date:'2026-12-03',source:'inbody',weightKg:74,bodyFatPercent:20,skeletalMuscleMassKg:null});
 expect(machineWeight(data,'2026-12-02')?.weightKg).toBe(73);expect(bodyReadings(data,'2026-12-02')[0].reading?.value).toBe(73);
 data.bodyCompositionScans=data.bodyCompositionScans!.filter(v=>v.source!=='inbody');expect(machineWeight(data,'2026-12-02')).toBeNull();expect(bodyReadings(data,'2026-12-02')[0].reading).toBeNull();
});
test('weight write protection covers legacy and machine paths, allowing unrelated readings',()=>{
 const before=fixture();const edits=[(s:Store)=>{s.weights=[];},(s:Store)=>{s.profile['Starting weight (kg)']='1';},(s:Store)=>{s.measurements={'2026-12':{Weight:'1'}};},(s:Store)=>{s.baselineMeasurements={Weight:'1'};},(s:Store)=>{s.transformationCheckIns![0].measurements.Weight='1';},(s:Store)=>{s.nutrition['2026-12-02'].metrics['Weight (kg)']='1';},(s:Store)=>{s.bodyCompositionScans![0].weightKg=1;},(s:Store)=>{s.bodyCompositionScans=[];}];
 before.weights=[{id:'legacy',date:'2026-12-02',weight:'999',gain:'',loss:'',notes:''}];for(const edit of edits){const after=structuredClone(before);edit(after);expect(machineWeightChanged(before,after)).toBe(true);}
 const allowed=structuredClone(before);allowed.transformationCheckIns![0].measurements.Waist='79';allowed.bodyCompositionScans![0].bodyFatPercent=20;expect(machineWeightChanged(before,allowed)).toBe(false);
});
test('both roles cannot write weight through local persistence',async()=>{
 const names=['localStorage','sessionStorage','location'] as const,previous=names.map(name=>Object.getOwnPropertyDescriptor(globalThis,name));const memory=new Map<string,string>(),session=new Map<string,string>();const storage=(data:Map<string,string>)=>({getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>data.set(key,value),removeItem:(key:string)=>data.delete(key)});
 try{Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage(memory)});Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:storage(session)});Object.defineProperty(globalThis,'location',{configurable:true,value:{origin:'http://form.test'}});const data=fixture();memory.set('form-local-accounts-v1',JSON.stringify(seed(data)));for(const role of ['body-member','body-coach']){memory.set('form-local-accounts-v1',JSON.stringify(seed(data)));session.set('form-local-session-v1',role);const url=role==='body-coach'?'/api/journal?memberId=body-member':'/api/journal';expect((await journalFetch(url,{method:'PATCH',body:JSON.stringify({changes:[{key:'bodyCompositionScans',before:data.bodyCompositionScans,after:[]}]})})).status).toBe(403);for(const key of ['Weight (kg)']){const after=structuredClone(data.nutrition);after['2026-12-02'].metrics[key]='1';expect((await journalFetch(url,{method:'PATCH',body:JSON.stringify({changes:[{key:'nutrition',before:data.nutrition,after}]})})).status).toBe(403);}const current=JSON.parse(memory.get('form-local-accounts-v1')!).journals['body-member'].data.nutrition;const after=structuredClone(current);after['2026-12-02'].water=2;expect((await journalFetch(url,{method:'PATCH',body:JSON.stringify({changes:[{key:'nutrition',before:current,after}]})})).status).toBe(role==='body-coach'?403:200);}
 }finally{names.forEach((name,index)=>{if(previous[index])Object.defineProperty(globalThis,name,previous[index]!);else Reflect.deleteProperty(globalThis,name);});}
});
