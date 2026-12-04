import {test,expect} from '@playwright/test';
import {ownerDemoSnapshot} from '../src/lib/owner-demo';
import {ownerOverview} from '../src/lib/owner-overview';
import {TODAY} from '../src/lib/model';

test('owner sample fixture has coherent linked records and separate sample readings',()=>{
 const sample=ownerDemoSnapshot(),m=ownerOverview(sample,TODAY.slice(0,8)+'01',TODAY,TODAY);
 expect(m.members).toHaveLength(12);expect(m.trainers).toHaveLength(3);expect(m.collections).toBeGreaterThan(0);expect(m.visits).toBeGreaterThan(0);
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
