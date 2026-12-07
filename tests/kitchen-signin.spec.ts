import {test,expect} from '@playwright/test';
for(const preview of [true,false])test(`Kitchen opens directly with ${preview?'preview':'production'} workspace data`,async({page})=>{
 let posted:unknown,accountRequests=0;
 await page.route('**/api/kitchen/session',route=>{if(route.request().method()==='POST'){posted=route.request().postDataJSON();return route.fulfill({json:{ok:true,workspace:{name:'Kitchen workstation',preview}}});}return route.fulfill({json:{account:null,workspace:null,previewAvailable:preview}});});
 await page.route('**/api/account',route=>{accountRequests++;return route.fulfill({status:500,json:{error:'Unexpected account request'}});});
 await page.route('**/api/kitchen/orders?**',route=>{expect(route.request().url().includes('preview=1')).toBe(preview);return route.fulfill({json:{orders:[],nextCursor:null,syncedAt:new Date().toISOString()}});});
 await page.route('**/api/kitchen/menu?**',route=>route.fulfill({json:{items:[]}}));
 await page.goto('/kitchen');
 await expect(page.getByRole('navigation',{name:'Kitchen workspace'})).toBeVisible();
 await expect(page.getByLabel('Email address')).toHaveCount(0);await expect(page.getByLabel('Password',{exact:true})).toHaveCount(0);await expect(page.getByRole('button',{name:/Sign out|Sign up|Open local preview|Open kitchen/i})).toHaveCount(0);
 expect(posted).toEqual({scope:'kitchen',direct:true});expect(accountRequests).toBe(0);
 await page.getByRole('navigation',{name:'Kitchen workspace'}).getByRole('button',{name:'Menu',exact:true}).click();await expect(page.getByRole('button',{name:'Add menu item'})).toBeVisible();
 await page.setViewportSize({width:425,height:844});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`/tmp/kitchen-direct-${preview?'preview':'production'}.png`});
});
test('direct local entry receives a scoped session without account privileges',async({request})=>{
 const headers={Origin:'http://localhost:3000'};
 expect((await request.post('/api/kitchen/session',{headers:{Origin:'http://other.test'},data:{scope:'kitchen',direct:true}})).status()).toBe(403);
 const opened=await request.post('/api/kitchen/session',{headers,data:{scope:'kitchen',direct:true}});expect(opened.status()).toBe(200);expect((await opened.json()).workspace.preview).toBe(true);
 const session=await request.get('/api/kitchen/session');expect((await session.json()).workspace.preview).toBe(true);
 expect((await request.get('/api/kitchen/orders?scope=kitchen&preview=1&view=active')).status()).toBe(200);
 expect((await request.get('/api/kitchen/menu?scope=kitchen&preview=1')).status()).toBe(200);
 expect((await request.get('/api/kitchen/orders?preview=1')).status()).toBe(401);
 expect((await request.get('/api/kitchen/orders?scope=kitchen')).status()).toBe(401);
 expect((await request.get('/api/owner')).status()).toBe(403);
 const blocked=await request.post('/api/account',{headers,data:{role:'kitchen',signup:true,name:'Blocked registration',email:`blocked-${Date.now()}@example.test`,password:'Example-password-123'}});expect(blocked.status()).toBe(403);
});
test('connection errors offer reconnect without showing the archived access screen',async({page})=>{
 let offline=true;await page.route('**/api/kitchen/session',route=>{return offline?route.fulfill({status:503,json:{error:'Offline'}}):route.fulfill({json:{workspace:{name:'Kitchen workstation',preview:true}}});});
 await page.route('**/api/kitchen/orders?**',route=>route.fulfill({json:{orders:[],nextCursor:null,syncedAt:new Date().toISOString()}}));
 await page.goto('/kitchen');await expect(page.getByRole('button',{name:'Reconnect kitchen'})).toBeVisible();offline=false;await page.getByRole('button',{name:'Reconnect kitchen'}).click();await expect(page.getByRole('navigation',{name:'Kitchen workspace'})).toBeVisible();await expect(page.getByLabel('Email address')).toHaveCount(0);
});
test('production server opens the live workspace without an account',async({page})=>{
 const url=process.env.KITCHEN_PRODUCTION_URL;test.skip(!url,'Requires an isolated production server.');
 await page.goto(`${url}/kitchen`);await expect(page.getByRole('navigation',{name:'Kitchen workspace'})).toBeVisible();
 await expect(page.getByLabel('Email address')).toHaveCount(0);await expect(page.getByText('Kitchen workstation',{exact:true})).toBeVisible();
 const session=await page.request.get(`${url}/api/kitchen/session`);expect((await session.json()).workspace.preview).toBe(false);
 expect((await page.request.get(`${url}/api/kitchen/orders?scope=kitchen&view=active`)).status()).toBe(200);
 expect((await page.request.get(`${url}/api/kitchen/orders?scope=kitchen&preview=1`)).status()).toBe(401);
 expect((await page.request.get(`${url}/api/kitchen/orders`)).status()).toBe(401);
 expect((await page.request.get(`${url}/api/owner`)).status()).toBe(403);
 const created=await page.request.post(`${url}/api/kitchen/menu?scope=kitchen`,{headers:{Origin:url!},data:{item:{name:'Production direct-entry test',category:'Snacks',description:'Test fixture in isolated database.',ingredientNotes:'',available:true,optionGroups:[]}}});expect(created.status()).toBe(201);
 await page.getByRole('navigation',{name:'Kitchen workspace'}).getByRole('button',{name:'Menu',exact:true}).click();await expect(page.getByRole('heading',{name:'Production direct-entry test',exact:true})).toBeVisible();
 await page.reload();await expect(page.getByRole('navigation',{name:'Kitchen workspace'})).toBeVisible();
});
