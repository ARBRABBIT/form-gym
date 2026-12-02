import {test,expect,type Page} from '@playwright/test';
test.use({viewport:{width:390,height:844}});
async function enterTrainer(page:Page){await page.goto('/');await page.getByRole('button',{name:'Log in',exact:true}).click();await page.getByRole('group',{name:'Choose workspace'}).getByRole('button',{name:'Trainer',exact:true}).click();await page.getByRole('button',{name:'Explore the sample journal'}).click();await page.getByRole('button',{name:/AS Arjun Sharma/}).click();}

test('trainer choices retain independent weekdays and accept custom workout and equipment values',async({page})=>{
 await enterTrainer(page);
 await page.getByRole('button',{name:'Start assessment',exact:true}).click();
 await page.getByRole('navigation',{name:'Assessment steps'}).getByRole('button',{name:/Context/}).click();
 const monday=page.getByRole('checkbox',{name:'Monday',exact:true}),thursday=page.getByRole('checkbox',{name:'Thursday',exact:true});
 await monday.uncheck();await thursday.check();await monday.focus();await page.keyboard.press('Space');
 await expect(monday).toBeChecked();await expect(thursday).toBeChecked();
 const equipment=page.getByRole('combobox',{name:'Available equipment or training location',exact:true});
 await equipment.fill('Custom mixed-equipment studio');
 for(const width of [320,390,760,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.getByRole('navigation',{name:'Assessment steps'}).getByRole('button',{name:/Goals/}).click();
 await page.getByRole('navigation',{name:'Assessment steps'}).getByRole('button',{name:/Context/}).click();
 await expect(equipment).toHaveValue('Custom mixed-equipment studio');await expect(monday).toBeChecked();await expect(thursday).toBeChecked();
 await page.getByRole('navigation',{name:'Member sections'}).getByRole('button',{name:'Overview',exact:true}).click();
 await page.getByRole('button',{name:'Session coaching',exact:true}).click();
 await page.getByRole('button',{name:'Review assignment',exact:true}).click();await page.getByRole('button',{name:'Edit assignment',exact:true}).click();
 await page.getByRole('combobox',{name:'Muscle Group',exact:true}).fill('Custom coaching session');
 await page.getByRole('combobox',{name:'Exercise',exact:true}).first().fill('Custom band movement');
 const reps=page.getByRole('spinbutton',{name:'Custom band movement Set 1 Reps',exact:true});
 await reps.fill('10');await page.getByRole('button',{name:'Increase Custom band movement Set 1 Reps',exact:true}).click();await expect(reps).toHaveValue('11');
 const weight=page.getByRole('spinbutton',{name:'Custom band movement Set 1 Weight',exact:true});
 await weight.fill('41.25');await page.getByRole('button',{name:'Increase Custom band movement Set 1 Weight',exact:true}).click();await expect(weight).toHaveValue('43.75');
 await weight.fill('0');await expect(page.getByRole('button',{name:'Decrease Custom band movement Set 1 Weight',exact:true})).toBeDisabled();
 const blank=page.getByRole('spinbutton',{name:'Custom band movement Set 6 Reps',exact:true});await expect(blank).toHaveValue('');await blank.focus();
 await expect(page.getByRole('button',{name:'Decrease Custom band movement Set 6 Reps',exact:true})).toBeDisabled();
 for(const width of [320,390,760,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.setViewportSize({width:390,height:844});
 const editor=page.locator('.trainer-exercise-controls').first();
 await expect(editor.locator('.trainer-set-adjust button:visible')).toHaveCount(24);
 await editor.locator(':scope > summary').click();await editor.locator(':scope > summary').click();
 await expect(editor.locator('.trainer-set-adjust button:visible')).toHaveCount(24);
 await editor.screenshot({path:'/tmp/trainer-exercise-controls.png'});
 await page.getByRole('button',{name:'Add cardio entry',exact:true}).click();
 const cardio=page.getByRole('combobox',{name:'Type',exact:true}).last();
 await cardio.selectOption('Incline walk');await expect(cardio).toHaveValue('Incline walk');
 await cardio.selectOption('__custom__');await page.getByRole('textbox',{name:'Custom cardio type',exact:true}).fill('Sled intervals');
 await page.getByRole('button',{name:'Save assignment',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Custom coaching session',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Edit assignment',exact:true}).click();
 await expect(page.getByRole('combobox',{name:'Type',exact:true}).last()).toHaveValue('Sled intervals');
});

test('member workout, personal template and serving fields use the shared choice controls',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Explore the sample journal'}).click();
 await page.getByRole('navigation',{name:'Mobile navigation'}).getByRole('button',{name:'Workout',exact:true}).click();
 await page.getByRole('button',{name:'Start logging',exact:true}).click();
 await expect(page.getByRole('combobox',{name:'Muscle Group',exact:true})).toBeVisible();
 await expect(page.locator('.suggested-input').first()).toBeVisible();
 await page.evaluate(()=>location.hash='library');await page.getByRole('button',{name:'New workout',exact:true}).click();
 await expect(page.getByRole('combobox',{name:'Muscle Group',exact:true})).toBeVisible();
 await expect(page.locator('.suggested-input').first()).toBeVisible();
 await page.evaluate(()=>location.hash='nutrition');
 const meal=page.locator('.panel').filter({has:page.getByRole('heading',{name:'Breakfast',exact:true})});
 await meal.getByRole('button',{name:'Add food',exact:true}).click();
 const serving=page.getByRole('dialog',{name:'Add to Breakfast',exact:true}).getByRole('combobox',{name:'Serving Size',exact:true});await serving.fill('1 custom serving');await expect(serving).toHaveValue('1 custom serving');
});
