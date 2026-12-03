import {test,expect,type Page} from '@playwright/test';
import {initialStore} from '../src/lib/model';
import {createMemberWorkspace} from '../src/lib/studio-workflows';
async function enter(page:Page,role='trainer',hash='trainer'){
 await page.clock.setFixedTime(new Date('2026-12-02T06:30:00Z'));
 const member=initialStore();member.sampleData=false;member.onboarded=true;member.profile.Name='Route Member';member.studio=createMemberWorkspace(false);member.studio.nutritionPlans.alex={calories:2300,protein:140,carbs:260,fat:70,notes:'Selected member targets',meals:[],updated:'2026-12-02'};
 const trainer=structuredClone(member);trainer.studio!.nutritionPlans.alex.notes='Trainer root journal must not appear';
 await page.addInitScript(({member,trainer,role})=>{if(localStorage.getItem('route-seed'))return;localStorage.setItem('route-seed','yes');sessionStorage.setItem('form-local-session-v1',role==='trainer'?'route-coach':'route-member');localStorage.setItem('form-local-accounts-v1',JSON.stringify({accounts:[{id:'route-member',name:'Route Member',email:'route-member@example.test',role:'member',coachCode:null},{id:'route-coach',name:'Route Coach',email:'route-coach@example.test',role:'trainer',coachCode:'route-code'}],journals:{'route-member':{data:member,revision:0},'route-coach':{data:trainer,revision:0}},links:[['route-coach','route-member']]}));},{member,trainer,role});
 await page.goto(`/#${hash}`);
}
const choose=(page:Page)=>page.getByRole('region',{name:'My members',exact:true}).getByRole('button',{name:/Route Member/}).click();
test('trainer opening a member nutrition link first chooses a member',async({page})=>{
 await enter(page,'trainer','meal-plan');await expect(page).toHaveURL(/#trainer-nutrition$/);
 await expect(page.getByRole('region',{name:'My members',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Your nutrition plan.',exact:true})).toHaveCount(0);
 await choose(page);await expect(page.getByRole('heading',{name:'Member nutrition plan',exact:true})).toBeVisible();await expect(page.getByText('Selected member targets',{exact:true})).toBeVisible();await expect(page.getByText('Trainer root journal must not appear',{exact:true})).toHaveCount(0);
});
test('trainer hash links retain the selected member and open equivalent trainer destinations',async({page})=>{
 await enter(page);await choose(page);
 await page.evaluate(()=>{location.hash='meal-plan';});await expect(page).toHaveURL(/#trainer-nutrition$/);await expect(page.getByRole('heading',{name:'Member nutrition plan',exact:true})).toBeVisible();await expect(page.getByText('Selected member targets',{exact:true})).toBeVisible();
 for(const hash of ['feedback','inbox']){await page.evaluate(hash=>{location.hash=hash;},hash);await expect(page).toHaveURL(/#trainer-feedback$/);await expect(page.getByRole('heading',{name:'Feedback for Route Member',exact:true})).toBeVisible();await expect(page.getByLabel('Coach feedback',{exact:true})).toBeVisible();}
 await page.evaluate(()=>{location.hash='meal-plan';});await expect(page.getByText('Selected member targets',{exact:true})).toBeVisible();await expect(page.getByRole('region',{name:'My members',exact:true})).toHaveCount(0);
});
for(const hash of ['membership','classes','attendance','onboarding'])test(`trainer cannot render the member-only ${hash} page`,async({page})=>{
 await enter(page,'trainer',hash);await expect(page).toHaveURL(/#trainer$/);await expect(page.getByRole('region',{name:'My members',exact:true})).toBeVisible();await expect(page.locator('.studio-flows')).toHaveCount(0);
});
test('member nutrition and feedback links still open member read-only pages',async({page})=>{
 await enter(page,'member','meal-plan');await expect(page.getByRole('heading',{name:'Your nutrition plan.',exact:true})).toBeVisible();await expect(page).toHaveURL(/#meal-plan$/);await expect(page.getByText('Selected member targets',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Edit nutrition plan',exact:true})).toHaveCount(0);
 await page.evaluate(()=>{location.hash='feedback';});await expect(page.getByRole('heading',{name:'Feedback from your coach',exact:true})).toBeVisible();await expect(page.getByLabel('Coach feedback',{exact:true})).toHaveCount(0);
});
