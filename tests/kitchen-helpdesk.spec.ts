import {test,expect,type APIRequestContext} from '@playwright/test';
import {menuOrder} from './kitchen-test-fixtures';
import {preparationEstimate,isKitchenApproved,orderApprovalState,type KitchenOrder} from '../src/lib/kitchen';
const endpoint='/api/kitchen/helpdesk/orders';
async function member(client:APIRequestContext,origin:string,name:string){const opened=await client.post('/api/kitchen/session',{headers:{Origin:origin},data:{scope:'member',subject:`helpdesk-${crypto.randomUUID()}`,name}});expect(opened.status()).toBe(200);}
async function order(client:APIRequestContext,origin:string){const response=await client.post('/api/kitchen/orders?preview=1',{headers:{Origin:origin},data:{...await menuOrder(client,`helpdesk-${crypto.randomUUID()}`),notes:'Peanut allergy. Dressing on the side.'}});expect(response.status(),await response.text()).toBe(201);return(await response.json()).order as KitchenOrder;}
async function openDesk(client:APIRequestContext,origin:string){expect((await client.post('/api/kitchen/helpdesk/session',{headers:{Origin:origin}})).status()).toBe(200);}
async function approve(client:APIRequestContext,origin:string,item:KitchenOrder){return client.patch(endpoint,{headers:{Origin:origin},data:{id:item.id,decision:'Approved',expectedUpdatedAt:item.updatedAt}});}
test('orders require helpdesk approval before kitchen access, with a full audited preparation flow',async({playwright,baseURL})=>{
 const origin=baseURL!,m=await playwright.request.newContext({baseURL:origin}),k=await playwright.request.newContext({baseURL:origin}),d=await playwright.request.newContext({baseURL:origin});try{
 await member(m,origin,'Approval API Member');let item=await order(m,origin);expect(item.approval?.state).toBe('Pending');expect(preparationEstimate(item)?.value).toBe('Awaiting helpdesk approval');
 await k.post('/api/kitchen/session',{headers:{Origin:origin},data:{scope:'kitchen',direct:true}});
 expect((await(await k.get('/api/kitchen/orders?scope=kitchen&preview=1&view=active')).json()).orders.some((o:KitchenOrder)=>o.id===item.id)).toBe(false);
 expect((await k.patch('/api/kitchen/orders?scope=kitchen&preview=1',{headers:{Origin:origin},data:{id:item.id,expectedStatus:'Placed',expectedUpdatedAt:item.updatedAt,status:'Preparing',preparationMinutes:20}})).status()).toBe(409);
 expect((await approve(m,origin,item)).status()).toBe(401);expect((await approve(k,origin,item)).status()).toBe(401);
 await openDesk(d,origin);expect((await(await d.get(endpoint+'?view=Pending&search='+item.id)).json()).orders).toHaveLength(1);
 const original=item,approved=await approve(d,origin,item);expect(approved.status(),await approved.text()).toBe(200);item=(await approved.json()).order;expect(item.approval?.state).toBe('Approved');expect(item.auditTrail?.at(-1)?.actorRole).toBe('helpdesk');expect(item.auditTrail?.at(-1)?.action).toBe('Approved');
 expect((await approve(d,origin,original)).status()).toBe(200);
 expect((await(await k.get('/api/kitchen/orders?scope=kitchen&preview=1&view=active')).json()).orders.some((o:KitchenOrder)=>o.id===item.id)).toBe(true);
 expect((await(await m.get('/api/kitchen/orders?preview=1&view=active')).json()).orders.find((o:KitchenOrder)=>o.id===item.id).approval.state).toBe('Approved');
 for(const status of ['Preparing','Ready','Collected']){const changed=await k.patch('/api/kitchen/orders?scope=kitchen&preview=1',{headers:{Origin:origin},data:{id:item.id,expectedStatus:item.status,expectedUpdatedAt:item.updatedAt,status,...(status==='Preparing'?{preparationMinutes:20}:{})}});expect(changed.status(),await changed.text()).toBe(200);item=(await changed.json()).order;}
 expect(item.auditTrail?.map(event=>event.action)).toEqual(['Placed','Approved','Status changed','Status changed','Status changed']);
 }finally{await Promise.all([m.dispose(),k.dispose(),d.dispose()]);}
});
test('declines require a reason, stay out of kitchen and are visible to the member',async({playwright,baseURL})=>{
 const origin=baseURL!,m=await playwright.request.newContext({baseURL:origin}),d=await playwright.request.newContext({baseURL:origin});try{await member(m,origin,'Decline API Member');const item=await order(m,origin);await openDesk(d,origin);
 const data={id:item.id,expectedUpdatedAt:item.updatedAt,decision:'Declined'};
 expect((await d.patch(endpoint,{headers:{Origin:origin},data:{...data,reason:''}})).status()).toBe(400);
 expect((await d.patch(endpoint,{headers:{Origin:'http://unrelated.test'},data:{...data,reason:'Unavailable'}})).status()).toBe(403);
 const response=await d.patch(endpoint,{headers:{Origin:origin},data:{...data,reason:'Unable to meet the allergy preparation requirement.'}});expect(response.status()).toBe(200);
 const history=(await(await m.get('/api/kitchen/orders?preview=1&view=history')).json()).orders.find((o:KitchenOrder)=>o.id===item.id);expect(history.approval.state).toBe('Declined');expect(history.reason).toContain('allergy');expect(history.status).toBe('Unavailable');expect((await approve(d,origin,item)).status()).toBe(409);
 }finally{await m.dispose();await d.dispose();}
});
test('member cancellation and simultaneous helpdesk decisions cannot overwrite each other',async({playwright,baseURL})=>{
 const origin=baseURL!,m=await playwright.request.newContext({baseURL:origin}),d=await playwright.request.newContext({baseURL:origin});try{await member(m,origin,'Concurrent API Member');await openDesk(d,origin);const cancelled=await order(m,origin);
 expect((await m.patch('/api/kitchen/orders?preview=1',{headers:{Origin:origin},data:{id:cancelled.id,status:'Cancelled',expectedStatus:'Placed',expectedUpdatedAt:cancelled.updatedAt}})).status()).toBe(200);expect((await approve(d,origin,cancelled)).status()).toBe(409);
 expect((await(await d.get(endpoint+'?view=Pending&search='+cancelled.id)).json()).orders).toHaveLength(0);
 const pending=await order(m,origin),responses=await Promise.all([approve(d,origin,pending),d.patch(endpoint,{headers:{Origin:origin},data:{id:pending.id,expectedUpdatedAt:pending.updatedAt,decision:'Declined',reason:'Unable to prepare.'}})]);expect(responses.map(r=>r.status()).sort()).toEqual([200,409]);
 }finally{await m.dispose();await d.dispose();}
});
test('helpdesk UI approves and declines real orders, preserves notes and fits phone and desktop',async({page,playwright,baseURL})=>{
 const origin=baseURL!,m=await playwright.request.newContext({baseURL:origin}),name=`UI Member ${crypto.randomUUID().slice(0,6)}`;try{await member(m,origin,name);const first=await order(m,origin),second=await order(m,origin);
 await page.goto('/kitchen-dashboard');await expect(page.getByRole('heading',{name:'Order approvals',exact:true})).toBeVisible();await page.getByRole('textbox',{name:'Search approval orders'}).fill(name);const card=page.getByRole('article',{name:`Approval order ${first.id}`,exact:true});await expect(card).toContainText('Peanut allergy. Dressing on the side.');await expect(card).toContainText('Pending approval');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:1000});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.screenshot({path:'/tmp/helpdesk-desktop.png',fullPage:true});await page.setViewportSize({width:390,height:844});await page.screenshot({path:'/tmp/helpdesk-mobile.png',fullPage:true});
 await card.getByRole('button',{name:'Approve',exact:true}).click();await expect(card).toHaveCount(0);await expect(page.getByRole('status').filter({hasText:'approved and sent to Kitchen'})).toBeVisible();
 const next=page.getByRole('article',{name:`Approval order ${second.id}`,exact:true});await next.getByRole('button',{name:'Review',exact:true}).click();let dialog=page.getByRole('dialog',{name:'Review order',exact:true});await expect(dialog).toContainText('Peanut allergy');await dialog.getByRole('button',{name:'Decline with reason',exact:true}).click();dialog=page.getByRole('dialog',{name:'Decline order',exact:true});await expect(dialog.getByRole('button',{name:'Decline order',exact:true})).toBeDisabled();await dialog.getByRole('textbox',{name:'Decline reason'}).fill('Kitchen cannot safely meet the allergy requirement today.');await dialog.screenshot({path:'/tmp/helpdesk-review.png'});await dialog.getByRole('button',{name:'Decline order',exact:true}).click();await expect(next).toHaveCount(0);
 await page.getByRole('navigation',{name:'Approval views'}).getByRole('button',{name:'Declined',exact:true}).click();await expect(next).toContainText('cannot safely meet');await page.getByRole('textbox',{name:'Search approval orders'}).fill('no-such-order-reference');await expect(page.getByRole('heading',{name:'No matching orders.',exact:true})).toBeVisible();await page.getByRole('button',{name:'Clear filters',exact:true}).click();await expect(page.getByRole('textbox',{name:'Search approval orders'})).toHaveValue('');
 }finally{await m.dispose();}
});

test('older unstarted orders need review while existing preparation stays accepted',()=>{const legacy:KitchenOrder={id:'legacy',memberName:'Member',mealId:'lunch',mealName:'Lunch',description:'Saved meal',mealTime:'13:00',quantity:1,notes:'',status:'Placed',reason:'',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),preview:true};expect(orderApprovalState(legacy)).toBe('Pending');expect(isKitchenApproved(legacy)).toBe(false);expect(preparationEstimate(legacy)?.value).toBe('Awaiting helpdesk approval');expect(isKitchenApproved({...legacy,status:'Preparing'})).toBe(true);expect(isKitchenApproved({...legacy,status:'Collected'})).toBe(true);});
