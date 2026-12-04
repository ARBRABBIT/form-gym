import {test,expect} from '@playwright/test';
test('Kitchen entry only signs in existing accounts',async({page})=>{
 await page.route('**/api/kitchen/session',route=>route.fulfill({json:{previewAvailable:true}}));
 await page.route('**/api/kitchen/orders?**',route=>route.fulfill({json:{orders:[],nextCursor:null,syncedAt:new Date().toISOString()}}));
 let submitted:unknown;
 await page.route('**/api/account',route=>{submitted=route.request().postDataJSON();return route.fulfill({json:{account:{name:'Kitchen staff',role:'kitchen'}}});});
 await page.goto('/kitchen');
 await expect(page.getByRole('heading',{name:'Welcome to the kitchen.'})).toBeVisible();
 await expect(page.getByRole('button',{name:/Create kitchen|Sign up/i})).toHaveCount(0);
 await expect(page.getByLabel('Your name')).toHaveCount(0);await expect(page.getByLabel('Kitchen access code')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Open local preview'})).toBeVisible();
 await page.getByLabel('Email address').fill('staff@example.test');await page.getByLabel('Password',{exact:true}).fill('Existing-password-123');
 await page.getByRole('button',{name:'Open kitchen',exact:true}).click();
 await expect(page.getByRole('navigation',{name:'Kitchen workspace'})).toBeVisible();
 expect(submitted).toEqual({role:'kitchen',signup:false,email:'staff@example.test',password:'Existing-password-123'});
});
test('Kitchen registration is rejected by the API',async({request})=>{
 const response=await request.post('/api/account',{headers:{Origin:'http://localhost:3000'},data:{role:'kitchen',signup:true,name:'Blocked registration',email:`blocked-${Date.now()}@example.test`,password:'Example-password-123',kitchenCode:'any-code'}});
 expect(response.status()).toBe(403);expect((await response.json()).error).toContain('Kitchen sign-up is disabled');
});
