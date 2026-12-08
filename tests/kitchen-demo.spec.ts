import {test,expect} from '@playwright/test';
test('sample kitchen orders are labelled, idempotent and preview-staff only',async({playwright,page})=>{
 const origin='http://localhost:3002',headers={Origin:origin},staff=await playwright.request.newContext({baseURL:origin}),member=await playwright.request.newContext({baseURL:origin});
 try{
  expect((await staff.post('/api/kitchen/demo-orders?scope=kitchen&preview=1',{headers})).status()).toBe(403);
  expect((await staff.post('/api/kitchen/session',{headers,data:{scope:'kitchen'}})).status()).toBe(200);
  const seeded=await staff.post('/api/kitchen/demo-orders?scope=kitchen&preview=1',{headers});expect(seeded.status(),await seeded.text()).toBe(200);expect((await seeded.json()).total).toBe(8);
  const queue=await(await staff.get('/api/kitchen/orders?scope=kitchen&preview=1')).json(),samples=queue.orders.filter((order:{demo?:boolean})=>order.demo);
  expect(samples).toHaveLength(8);expect(new Set(samples.map((order:{id:string})=>order.id)).size).toBe(8);expect(samples.every((order:{preview:boolean;description:string})=>order.preview&&order.description.length>0)).toBe(true);
  const repeated=await staff.post('/api/kitchen/demo-orders?scope=kitchen&preview=1',{headers});expect((await repeated.json()).inserted).toBe(0);const after=await(await staff.get('/api/kitchen/orders?scope=kitchen&preview=1')).json();expect(after.orders.filter((order:{demo?:boolean})=>order.demo)).toEqual(samples);
  await member.post('/api/kitchen/session',{headers,data:{scope:'member',subject:`demo-test-${crypto.randomUUID()}`,name:'Sample test member'}});expect((await member.post('/api/kitchen/demo-orders?preview=1',{headers})).status()).toBe(403);expect((await(await member.get('/api/kitchen/orders?preview=1')).json()).orders).toEqual([]);expect((await staff.get('/api/kitchen/orders?scope=kitchen')).status()).toBe(401);
  await page.context().addCookies((await staff.storageState()).cookies);await page.setViewportSize({width:390,height:844});await page.goto(origin);await expect(page.getByRole('button',{name:'Load sample orders',exact:true})).toBeVisible();await page.getByRole('navigation',{name:'Kitchen workspace'}).getByRole('button',{name:'History',exact:true}).click();await expect(page.locator('.kitchen-sample-label').first()).toHaveText('Sample order');await page.getByRole('button',{name:'Load sample orders',exact:true}).click();await expect(page.getByRole('button',{name:'Load sample orders',exact:true})).toBeEnabled();
  for(const width of [320,390,1440]){await page.setViewportSize({width,height:1000});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
  await page.screenshot({path:'/tmp/form-kitchen-sample-orders.png',fullPage:true});
 }finally{await staff.dispose();await member.dispose();}
});
