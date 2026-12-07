import {test,expect} from '@playwright/test';
import {ownerDemoSnapshot} from '../src/lib/owner-demo';
import {ownerOverview} from '../src/lib/owner-overview';
import {TODAY} from '../src/lib/model';

test('owner sample fixture has coherent linked records and separate sample readings',()=>{
 const sample=ownerDemoSnapshot(),m=ownerOverview(sample,TODAY.slice(0,8)+'01',TODAY,TODAY);
 expect(m.members).toHaveLength(12);expect(m.trainers).toHaveLength(3);expect(m.collections).toBeGreaterThan(0);expect(m.visits).toBeGreaterThan(0);expect(new Set(m.visitValues).size).toBeGreaterThan(1);
 expect(Object.values(sample.journals).some(j=>Object.keys(j.data.logs).length>0)).toBe(true);expect(m.nutrition.entries).toBeGreaterThan(m.nutrition.foodDays);
 expect(m.coaching.assessed).toBe(10);expect(m.nutrition.plans).toBe(10);expect(m.progress.sampleScans).toBe(12);expect(m.progress.machineScans).toBe(0);
 for(const order of sample.orders){expect(sample.journals[order.memberAccountId.replace(/:self$/,'')]).toBeTruthy();expect(order.demo).toBe(true);expect(order.auditTrail!.at(-1)!.toStatus).toBe(order.status);for(let i=1;i<order.auditTrail!.length;i++)expect(order.auditTrail![i].fromStatus).toBe(order.auditTrail![i-1].toStatus);}
 sample.people.pop();expect(ownerDemoSnapshot().people).toHaveLength(17);
});
test('owner preview starts populated and can switch back without writing any shared records',async({page})=>{
 const writes:string[]=[];
 page.on('request',r=>{if(r.method()!=='GET'&&r.url().includes('/api/'))writes.push(r.url());});
 await page.route('**/api/owner/session',route=>route.fulfill({json:{previewAvailable:true,previewActive:true}}));
 await page.route('**/api/owner?preview=1',route=>route.fulfill({json:{people:[],links:[],journals:{},orders:[],menu:[],changes:[],preview:true,syncedAt:new Date().toISOString()}}));
 await page.goto('/admin');await expect(page.getByText('Demo data · Sample studio',{exact:true})).toBeVisible();
 const overview=page.getByRole('region',{name:'Business overview',exact:true});await expect(overview.getByRole('region',{name:'Memberships & people'}).locator('dl')).toContainText('12');
 const nav=page.getByRole('navigation',{name:'Owner navigation'});
 await nav.getByRole('button',{name:'Members',exact:true}).click();await expect(page.getByRole('button',{name:'View Arjun Sharma',exact:true})).toBeVisible();
 await nav.getByRole('button',{name:'Kitchen',exact:true}).click();await expect(page.getByRole('region',{name:'Kitchen oversight'})).toContainText('12 matching orders');
 await nav.getByRole('button',{name:'Settings',exact:true}).click();await expect(page.getByLabel('Studio name')).toHaveAttribute('readonly','');await expect(page.getByRole('button',{name:'Save settings',exact:true})).toHaveCount(0);
 await nav.getByRole('button',{name:'Overview',exact:true}).click();
 await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:'/tmp/owner-demo-desktop.png'});
 await page.setViewportSize({width:390,height:844});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'/tmp/owner-demo-mobile.png'});
 await page.getByRole('button',{name:'Use connected records',exact:true}).click();await expect(page.getByText('Local preview · This browser',{exact:true})).toBeVisible();await expect(overview.getByRole('region',{name:'Memberships & people'}).locator('dd').first()).toHaveText('0');
 await page.reload();await expect(page.getByRole('button',{name:'Show demo data',exact:true})).toBeVisible();expect(writes).toEqual([]);expect(await page.evaluate(()=>localStorage.getItem('form-local-accounts-v1'))).toBeNull();
});

test('owner demo is available without an account while connected records stay behind sign-in',async({page})=>{
 const writes:string[]=[];let liveReads=0;
 page.on('request',r=>{if(r.method()!=='GET'&&r.url().includes('/api/'))writes.push(r.url());});
 await page.route('**/api/owner/session',route=>route.fulfill({json:{account:null,previewActive:false,previewAvailable:false}}));
 await page.route('**/api/owner',route=>{liveReads++;return route.fulfill({status:403,json:{error:'Owner sign-in required.'}});});
 await page.goto('/admin');await page.getByRole('button',{name:'View demo dashboard',exact:true}).click();
 await expect(page.getByText('Demo data · Sample studio',{exact:true})).toBeVisible();
 await expect(page.getByRole('region',{name:'Business overview'})).toContainText('Recorded collections');
 const nav=page.getByRole('navigation',{name:'Owner navigation'});await nav.getByRole('button',{name:'Members',exact:true}).click();await page.getByRole('button',{name:'View Arjun Sharma',exact:true}).click();
 await page.getByRole('navigation',{name:'Owner member sections'}).getByRole('combobox',{name:'More member sections'}).selectOption('Feedback');await expect(page.locator('.owner-member-journey')).toContainText('Your squat depth and control improved this week.');
 await nav.getByRole('button',{name:'Overview',exact:true}).click();await page.getByRole('button',{name:'Use connected records',exact:true}).click();
 await expect(page.getByRole('button',{name:'Sign in as owner',exact:true})).toBeVisible();expect(liveReads).toBe(0);expect(writes).toEqual([]);
});

test('sample trainer details show profiles, workload and linked member navigation without personal journals',async({page})=>{
 await page.route('**/api/owner/session',r=>r.fulfill({json:{previewAvailable:false,account:null}}));
 await page.goto('/admin');await page.getByRole('button',{name:'View demo dashboard',exact:true}).click();
 const nav=page.getByRole('navigation',{name:'Owner navigation'});
 for(const name of ['Kabir Mehta','Ananya Sen','Vikram Rao']){
  await nav.getByRole('button',{name:'Coaching',exact:true}).click();await page.getByRole('button',{name:`View ${name}`,exact:true}).click();
  const trainer=page.getByRole('region',{name:'Trainer overview',exact:true});await expect(trainer.getByRole('heading',{name,exact:true})).toBeVisible();await expect(trainer).not.toContainText('No journal saved for this account.');
  const tabs=page.getByRole('navigation',{name:'Owner trainer sections'});await tabs.getByRole('button',{name:'Schedule',exact:true}).click();await expect(trainer.getByRole('region',{name:'Trainer schedule'})).toContainText('coached sessions');
  await tabs.getByRole('button',{name:'Activity',exact:true}).click();await expect(trainer).toContainText('Recent coaching activity');await expect(trainer.locator('details').first()).toBeVisible();
  await tabs.getByRole('button',{name:'Profile',exact:true}).click();await expect(trainer).toContainText('Qualifications and experience are sample content.');await expect(trainer).toContainText('Sample: Certified personal trainer');
  await expect(trainer.getByRole('button',{name:/Edit|Save|Upload/})).toHaveCount(0);await trainer.getByRole('button',{name:'Back to people',exact:true}).click();
 }
 await nav.getByRole('button',{name:'Trainers',exact:true}).click();await page.getByRole('button',{name:'View Ananya Sen',exact:true}).click();
 const trainer=page.getByRole('region',{name:'Trainer overview',exact:true});await expect(trainer.getByRole('button',{name:'View Meera Iyer',exact:true})).toBeVisible();await expect(trainer.getByRole('button',{name:'View Kabir Singh',exact:true})).toBeVisible();await expect(trainer.getByRole('button',{name:'View Nisha Gupta',exact:true})).toBeVisible();await expect(trainer.getByRole('button',{name:'View Aarav Joshi',exact:true})).toBeVisible();
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:1000});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.screenshot({path:'/tmp/owner-trainer-demo-desktop.png',fullPage:true});await page.setViewportSize({width:390,height:844});await page.screenshot({path:'/tmp/owner-trainer-demo-mobile.png'});
 await trainer.getByRole('button',{name:'View Meera Iyer',exact:true}).click();await expect(nav.getByRole('button',{name:'Coaching',exact:true})).toHaveAttribute('aria-current','page');await expect(page.getByRole('heading',{name:'Meera Iyer',exact:true})).toBeVisible();await expect(page.getByRole('navigation',{name:'Owner member sections'})).toBeVisible();
});

test('connected trainers without personal journals show linked work without inventing profiles',async({page})=>{
 const source=ownerDemoSnapshot();delete source.trainerProfiles;source.preview=false;
 await page.addInitScript(()=>localStorage.setItem('form-owner-demo','false'));
 await page.route('**/api/owner/session',r=>r.fulfill({json:{account:{name:'Owner'},previewAvailable:false}}));await page.route('**/api/owner',r=>r.fulfill({json:source}));
 await page.goto('/admin');await page.getByRole('navigation',{name:'Owner navigation'}).getByRole('button',{name:'Trainers',exact:true}).click();await page.getByRole('button',{name:'View Ananya Sen',exact:true}).click();
 await expect(page.getByRole('region',{name:'Trainer overview',exact:true})).toContainText('Trainer profile details have not been recorded.');await page.getByRole('navigation',{name:'Owner trainer sections'}).getByRole('button',{name:'Profile',exact:true}).click();await expect(page.getByRole('region',{name:'Trainer overview',exact:true})).toContainText('Not recorded');await expect(page.getByText('Sample: Certified personal trainer',{exact:true})).toHaveCount(0);
});

test('owner workout summaries use dates and names without merging records, and menu search matches its tab',async({page})=>{
 const data=ownerDemoSnapshot(),member=data.people.find(person=>person.name==='Arjun Sharma')!,journal=data.journals[member.id].data;
 const workout=structuredClone(Object.values(journal.plans)[0]);
 journal.plans={'alex:2026-12-07':{...workout,templateName:'Strength A'},'alex:2026-12-01':{...workout,templateName:'Strength A'},'legacy-key':{...workout,templateName:'',muscle:''}};
 journal.logs={'alex:2026-12-02':{...workout,templateName:'',muscle:'Upper body strength'}};
 await page.route('**/api/owner/session',r=>r.fulfill({json:{account:{name:'Test owner'},previewAvailable:false}}));
 await page.route('**/api/owner',r=>r.fulfill({json:{...data,preview:false}}));
 await page.goto('/admin');const nav=page.getByRole('navigation',{name:'Owner navigation'});await nav.getByRole('button',{name:'Coaching',exact:true}).click();await page.getByRole('button',{name:'View Arjun Sharma',exact:true}).click();await page.getByRole('navigation',{name:'Owner member sections'}).getByRole('button',{name:'Workouts',exact:true}).click();
 const plans=page.getByRole('region',{name:'Assigned workouts',exact:true}),logs=page.getByRole('region',{name:'Actual workout logs',exact:true});
 await expect(plans.locator(':scope > .owner-record-array > details')).toHaveCount(3);await expect(plans).not.toContainText('alex:');await expect(plans).not.toContainText('legacy-key');await expect(plans.locator('summary').filter({hasText:'Strength A'})).toHaveCount(2);await expect(plans).toContainText('Dec 7, 2026');await expect(plans).toContainText('Dec 1, 2026');await expect(plans).toContainText('Date not recorded · Workout 3');
 await logs.locator('summary').filter({hasText:'Dec 2, 2026 · Upper body strength'}).click();await expect(logs).toContainText(workout.exercises[0].name);
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:1000});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.setViewportSize({width:1440,height:1000});await plans.screenshot({path:'/tmp/owner-workout-readable-labels.png'});
 await nav.getByRole('button',{name:'Kitchen',exact:true}).click();const tabs=page.getByRole('group',{name:'Owner Kitchen views'});await tabs.getByRole('button',{name:'Menu',exact:true}).click();const search=page.getByRole('textbox',{name:'Search Kitchen records',exact:true});await expect(search).toHaveAttribute('placeholder','Search meals or categories');await search.fill(data.menu[0].category);await expect(page.getByRole('region',{name:'Kitchen oversight'})).toContainText(data.menu[0].name);await search.fill('');await tabs.getByRole('button',{name:'Orders',exact:true}).click();await expect(search).toHaveAttribute('placeholder','Meal, member or order reference');
});
