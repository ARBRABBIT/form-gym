import {test,expect} from '@playwright/test';
import {menuOrder,approveKitchenOrder} from './kitchen-test-fixtures';
import {preparationEstimate,type KitchenOrder} from '../src/lib/kitchen';
const plan={calories:2100,protein:130,carbs:240,fat:60,updated:'2026-12-04',notes:'Trainer plan',meals:[{id:'lunch',name:'Lunch',time:'13:00',description:'Grilled paneer, quinoa and vegetables.'}]};
test('preparation estimates show pending, remaining, overdue and ready states honestly',()=>{
 const now=Date.parse('2026-12-04T08:00:00Z'),order:KitchenOrder={id:'example',memberName:'Member',mealId:'lunch',mealName:'Lunch',description:'Assigned lunch',mealTime:'13:00',quantity:1,notes:'',status:'Placed',reason:'',createdAt:new Date(now).toISOString(),updatedAt:new Date(now).toISOString(),preview:true};
 expect(preparationEstimate(order,now)?.value).toBe('Awaiting helpdesk approval');order.status='Preparing';expect(preparationEstimate(order,now)?.value).toBe('Awaiting kitchen estimate');order.estimatedReadyAt=new Date(now+20*60000).toISOString();expect(preparationEstimate(order,now)?.value).toBe('About 20 min');expect(preparationEstimate(order,now+19*60000)?.value).toBe('About 1 min');expect(preparationEstimate(order,now+20*60000)?.value).toBe('Taking a little longer');expect(order.status).toBe('Preparing');order.status='Ready';expect(preparationEstimate(order,now)?.value).toBe('Ready for pickup');for(const status of ['Collected','Cancelled','Unavailable'] as const){order.status=status;expect(preparationEstimate(order,now)).toBeNull();}
});
test('only kitchen staff set or revise estimates, with server timing and stale edit protection',async({playwright})=>{
 const origin='http://localhost:3000',headers={Origin:origin},member=await playwright.request.newContext({baseURL:origin}),staff=await playwright.request.newContext({baseURL:origin}),id=crypto.randomUUID();
 try{
  await member.post('/api/kitchen/session',{headers,data:{scope:'member',subject:`estimate-${id}`,name:'Estimate Member'}});await staff.post('/api/kitchen/session',{headers,data:{scope:'kitchen'}});
  const created=await member.post('/api/kitchen/orders?preview=1',{headers,data:{...await menuOrder(member,`test-eta-${id}`),estimatedReadyAt:'2099-01-01T00:00:00Z',preparationMinutes:1}});expect(created.status(),await created.text()).toBe(201);const initial=await approveKitchenOrder(staff,(await created.json()).order);expect(initial.estimatedReadyAt).toBeUndefined();
  const patch={id:initial.id,expectedStatus:'Placed',expectedUpdatedAt:initial.updatedAt,status:'Preparing'};
  expect((await member.patch('/api/kitchen/orders?preview=1',{headers,data:{...patch,preparationMinutes:10}})).status()).toBe(403);
  for(const minutes of [undefined,0,-1,181,1.5,'20',null]){const response=await staff.patch('/api/kitchen/orders?scope=kitchen&preview=1',{headers,data:{...patch,preparationMinutes:minutes}});expect(response.status(),String(minutes)).toBe(400);}
  expect((await staff.patch('/api/kitchen/orders?scope=kitchen&preview=1',{headers,data:{...patch,preparationMinutes:15,estimatedReadyAt:'2099-01-01T00:00:00Z'}})).status()).toBe(400);
  const preparing=await staff.patch('/api/kitchen/orders?scope=kitchen&preview=1',{headers,data:{...patch,preparationMinutes:15}});expect(preparing.status(),await preparing.text()).toBe(200);const first=(await preparing.json()).order;expect(Date.parse(first.estimatedReadyAt)-Date.parse(first.updatedAt)).toBe(15*60000);expect(first.preparationStartedAt).toBe(first.updatedAt);
  const changed=await staff.patch('/api/kitchen/orders?scope=kitchen&preview=1',{headers,data:{id:first.id,expectedStatus:'Preparing',expectedUpdatedAt:first.updatedAt,status:'Preparing',preparationMinutes:30}});expect(changed.status(),await changed.text()).toBe(200);const second=(await changed.json()).order;expect(second.preparationStartedAt).toBe(first.preparationStartedAt);expect(second.preparationMinutes).toBe(30);expect(Date.parse(second.estimatedReadyAt)-Date.parse(second.updatedAt)).toBe(30*60000);
  const stale=await staff.patch('/api/kitchen/orders?scope=kitchen&preview=1',{headers,data:{id:first.id,expectedStatus:'Preparing',expectedUpdatedAt:first.updatedAt,status:'Preparing',preparationMinutes:45}});expect(stale.status()).toBe(409);
  expect((await staff.patch('/api/kitchen/orders?scope=kitchen&preview=1',{headers,data:{id:first.id,expectedStatus:'Preparing',status:'Preparing',preparationMinutes:45}})).status()).toBe(409);
  const listed=await(await member.get('/api/kitchen/orders?preview=1')).json();expect(listed.orders.find((order:KitchenOrder)=>order.id===first.id).estimatedReadyAt).toBe(second.estimatedReadyAt);
 }finally{await member.dispose();await staff.dispose();}
});
