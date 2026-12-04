import {test,expect} from '@playwright/test';
import {newMemberStore,TODAY} from '../src/lib/model';
import {createMemberWorkspace,addDays} from '../src/lib/studio-workflows';
import {dummyAssessment,dummySessions} from '../src/lib/trainer-coaching';
import {ownerOverview} from '../src/lib/owner-overview';
import type {OwnerSnapshot} from '../src/lib/owner-data';
function fixture():OwnerSnapshot{
 const record=newMemberStore('member@example.test','Overview Member');record.studio=createMemberWorkspace(false);record.studio.classes=[];
 record.studio.receipts=[{id:'paid',date:TODAY,plan:'Performance',amount:3999,method:'UPI',status:'Paid'},{id:'pending',date:TODAY,plan:'Performance',amount:1000,method:'UPI',status:'Pending'},{id:'outside',date:addDays(TODAY,-40),plan:'Performance',amount:9000,method:'UPI',status:'Paid'}];
 record.studio.visits=[{id:'in',memberId:'alex',date:TODAY,in:'07:00',method:'Reception'},{id:'out',memberId:'alex',date:TODAY,in:'06:00',out:'07:00',method:'Reception'},{id:'old',memberId:'alex',date:addDays(TODAY,-40),in:'07:00',method:'Reception'}];
 record.coachingAssessment={...dummyAssessment(undefined,true),completedAt:TODAY};record.coachingSessions=dummySessions();
 return {people:[{id:'overview-member',name:'Overview Member',email:'member@example.test',role:'member'},{id:'overview-pending',name:'Pending Member',email:'pending@example.test',role:'member'},{id:'overview-trainer',name:'Overview Trainer',email:'trainer@example.test',role:'trainer'}],links:[['overview-trainer','overview-member']],journals:{'overview-member':{data:record,revision:0}},orders:[],menu:[],changes:[],syncedAt:new Date().toISOString(),preview:true};
}
test('overview aggregates saved range records without counting pending receipts or stale open visits',()=>{
 const data=fixture(),m=ownerOverview(data,TODAY,TODAY,TODAY);
 expect(m.collections).toBe(3999);expect(m.pending).toBe(1000);expect(m.visits).toBe(2);expect(m.inStudio).toBe(1);
 expect(m.revenueValues).toEqual([3999]);expect(m.revenueDates).toEqual([TODAY]);expect(m.visitValues.at(-1)).toBe(2);
 expect(m.coaching.assessed).toBe(1);expect(m.membership.unassigned).toBe(1);expect(m.membership.unrecorded).toBe(1);expect(m.connections.wearables).toBeNull();
 const empty=ownerOverview({...data,people:[],journals:{}},TODAY,TODAY,TODAY);expect(empty.collections).toBe(0);expect(empty.members).toEqual([]);
});
test('original owner charts show connected metrics, scoped links and responsive ledgers',async({page})=>{
 const data=fixture();
 await page.addInitScript(data=>{localStorage.setItem('form-owner-demo','false');localStorage.setItem('form-local-accounts-v1',JSON.stringify({accounts:data.people,links:data.links,journals:data.journals}));},data);
 await page.route('**/api/owner/session',route=>route.fulfill({json:{previewAvailable:true,previewActive:true}}));
 await page.route('**/api/owner?preview=1',route=>route.fulfill({json:{...data,people:[],journals:{}}}));
 await page.goto('/admin');
 const overview=page.getByRole('region',{name:'Business overview',exact:true});
 await expect(page.getByRole('heading',{name:'A stronger studio starts here.'})).toBeVisible();
 await expect(overview.getByRole('heading',{name:'Steady growth. Stronger together.'})).toBeVisible();
 await expect(overview.getByRole('heading',{name:'Room for movement.'})).toBeVisible();
 for(const name of ['Memberships & people','Coaching & workouts','Nutrition','Progress & reviews','Kitchen service','Connections & coverage'])await expect(overview.getByRole('region',{name,exact:true})).toBeVisible();
 await expect(overview.getByRole('region',{name:'Recorded collections chart'})).toContainText('₹3,999');
 const from=overview.getByLabel('From date'),to=overview.getByLabel('To date');await from.fill(TODAY);await to.fill(TODAY);
 await expect(overview.getByRole('group',{name:'Revenue by period'}).getByRole('button')).toHaveCount(1);
 await overview.getByRole('region',{name:'Recorded collections chart'}).getByRole('button',{name:'View payments',exact:true}).click();await expect(page.getByRole('heading',{name:'Payments',exact:true}).first()).toBeVisible();
 await page.getByRole('navigation',{name:'Owner navigation'}).getByRole('button',{name:'Overview',exact:true}).click();
 await overview.getByRole('region',{name:'Studio attention'}).getByRole('button',{name:/Overview Member Starting plan/}).click();
 await expect(page.getByRole('navigation',{name:'Owner member sections'}).getByRole('button',{name:'Workouts',exact:true})).toHaveAttribute('aria-current','page');
 await expect(page.locator('.owner-member-journey')).toContainText('Overview Member');
 await page.getByRole('navigation',{name:'Owner navigation'}).getByRole('button',{name:'Overview',exact:true}).click();
 await page.screenshot({path:'/tmp/owner-overview-desktop.png',fullPage:true});
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:1000});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.setViewportSize({width:390,height:844});await page.getByRole('region',{name:'Kitchen service',exact:true}).scrollIntoViewIfNeeded();await expect(page.getByRole('region',{name:'Kitchen service',exact:true})).toBeInViewport();await page.screenshot({path:'/tmp/owner-overview-mobile-detail.png'});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'/tmp/owner-overview-mobile.png'});
});
