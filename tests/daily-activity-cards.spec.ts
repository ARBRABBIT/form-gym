import {test,expect} from '@playwright/test';
async function enter(page:import('@playwright/test').Page){await page.goto('/');await page.getByRole('button',{name:'Explore the sample journal'}).click();}
test('sleep and steps cards show the edited daily readings and preserve weight',async({page})=>{
 await enter(page);await page.getByRole('button',{name:'Edit sleep entry',exact:true}).click();await expect(page).toHaveURL(/#nutrition$/);
 await page.getByLabel('Sleep (hours)',{exact:true}).fill('7.1');await page.getByLabel('Steps',{exact:true}).fill('8040');
 await page.evaluate(()=>{location.hash='overview'});
 const cards=page.getByRole('region',{name:'Daily activity',exact:true});await expect(cards.locator('.activity-sleep-card')).toContainText('7.1');await expect(cards.locator('.activity-steps-card')).toContainText('8,040');
 await expect(page.locator('.wellness-ledger-single')).toContainText('Weight');
 await cards.getByRole('button',{name:'Edit steps entry',exact:true}).click();await expect(page.getByLabel('Steps',{exact:true})).toHaveValue('8040');
 await page.getByLabel('Sleep (hours)',{exact:true}).fill('');await page.getByLabel('Steps',{exact:true}).fill('0');await page.evaluate(()=>{location.hash='overview'});
 await expect(cards.locator('.activity-sleep-card strong')).toHaveText('—');await expect(cards.locator('.activity-steps-card strong')).toHaveText('0');
});
test('activity cards stay paired and readable across phone and desktop widths',async({page})=>{
 await enter(page);
 for(const width of [320,390,760,1440]){
  await page.setViewportSize({width,height:1000});const cards=page.getByRole('region',{name:'Daily activity',exact:true});
  await expect(cards).toBeVisible();const [sleep,steps]=await cards.locator('.activity-metric-card').evaluateAll(elements=>elements.map(element=>{const {x,y,width,height}=element.getBoundingClientRect();return {x,y,width,height};}));
  expect(sleep).not.toBeNull();expect(steps).not.toBeNull();expect(Math.abs(sleep!.y-steps!.y)).toBeLessThan(2);expect(steps!.x).toBeGreaterThan(sleep!.x+sleep!.width);
  for(const card of await cards.locator('.activity-metric-card').all()){
   const header=await card.locator('.activity-card-header').boundingBox(),reading=await card.locator('.activity-card-reading').boundingBox();
   expect(header!.y+header!.height).toBeLessThan(reading!.y);
  }
  expect(await cards.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
