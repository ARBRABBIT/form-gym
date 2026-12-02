import {test,expect,type Page} from '@playwright/test';
async function enter(page:Page){await page.goto('/');await page.getByRole('button',{name:'Log in',exact:true}).click();await page.getByRole('group',{name:'Choose workspace'}).getByRole('button',{name:'Trainer',exact:true}).click();await page.getByRole('button',{name:'Explore the sample journal'}).click();}
async function choose(page:Page,label:string,value:string){await page.getByRole('group',{name:label,exact:true}).getByRole('radio',{name:value,exact:true}).check();}
async function editNote(page:Page,label:string,value:string,finish=true){await page.getByRole('button',{name:`Edit ${label}`,exact:true}).click();await page.getByLabel(label,{exact:true}).fill(value);if(finish)await page.getByRole('button',{name:`Finish editing ${label}`,exact:true}).click();}
async function wrapUp(page:Page){await page.getByRole('navigation',{name:'Session coaching phase'}).getByRole('button',{name:'Wrap up',exact:true}).click();}
async function memberNav(page:Page,label:string){await page.getByRole('navigation',{name:'Member sections',exact:true}).getByRole('button',{name:label,exact:true}).click();}
test.use({viewport:{width:390,height:844}});
test('trainer home leads a first assessment into the member’s starting plan',async({page})=>{
 await enter(page);await expect(page.getByRole('region',{name:'Coaching attention queue'})).toBeVisible();await page.getByRole('button',{name:/MI Meera Iyer/}).click();await expect(page.getByRole('region',{name:'Member coaching journey'})).toContainText('Assessment pending');await page.getByRole('button',{name:'Start assessment',exact:true}).click();
 await expect(page.getByRole('status').filter({hasText:'Dummy data loaded'})).toBeVisible();await expect(page.getByRole('button',{name:'Edit Why this goal matters',exact:true})).not.toBeEmpty();await choose(page,'Main goal','Build strength');await editNote(page,'Why this goal matters','Feel confident training independently.');await editNote(page,'First agreed milestone','Learn the starting routine.');await page.getByRole('button',{name:'Save & continue',exact:true}).click();await choose(page,'Training experience','First time in a gym');await page.getByLabel('Monday',{exact:true}).check();await page.getByLabel('Thursday',{exact:true}).check();await choose(page,'Session duration','45 min');await expect(page.getByLabel('Screening review status',{exact:true})).toHaveValue('Reviewed with member');await page.getByRole('button',{name:'Save & continue',exact:true}).click();await page.getByRole('button',{name:'Record baseline photos & measurements',exact:true}).click();const modal=page.getByRole('dialog',{name:'Weekly transformation check-in'});await modal.getByLabel('Waist (cm)',{exact:true}).fill('80');await modal.getByRole('button',{name:'Save check-in',exact:true}).click();await page.getByRole('button',{name:'Back to Member assessment',exact:true}).click();await expect(page.getByText('1 measurements',{exact:false})).toBeVisible();await page.getByRole('button',{name:'Save & continue',exact:true}).click();await page.getByRole('button',{name:'Create starting workout',exact:true}).click();await page.getByLabel('Muscle Group',{exact:true}).fill('First full-body session');await page.getByRole('button',{name:'Add exercise',exact:true}).click();await page.getByLabel('Exercise',{exact:true}).fill('Bodyweight squat');await page.getByRole('button',{name:'Save assignment',exact:false}).click();await page.getByRole('button',{name:'Save & continue',exact:true}).click();await page.getByLabel('First session time',{exact:false}).fill('09:00');await page.getByLabel('Weekly check-in day',{exact:true}).selectOption('Monday');await page.getByRole('button',{name:'Complete assessment',exact:true}).click();await expect(page.getByRole('region',{name:'Member coaching journey'})).toContainText('Ready for first session');
 await page.getByRole('button',{name:'Start session',exact:true}).click();await choose(page,'Member-reported energy','Good');await page.getByRole('button',{name:'Start session & open workout',exact:true}).click();await expect(page.getByRole('heading',{name:'Member’s workout log',exact:true})).toBeVisible();await page.getByRole('button',{name:'Back to Workouts',exact:true}).click();await expect(page.locator('.coach-session')).toContainText('In progress');await wrapUp(page);await choose(page,'Session outcome','Completed');await editNote(page,'Member feedback and coaching notes','Member completed the introductory visit.');await page.getByRole('button',{name:'Save session outcome',exact:true}).click();await memberNav(page,'Overview');await expect(page.getByRole('region',{name:'Member coaching journey'})).toContainText('Active coaching');
});
test('weekly conversations protect drafts and appear in the trainer review queue',async({page})=>{
 await enter(page);await page.getByRole('button',{name:/AS Arjun Sharma/}).click();await page.getByRole('button',{name:'Weekly conversation',exact:true}).click();await editNote(page,'What got in the way?','Busy work schedule.',false);await memberNav(page,'Overview');const guard=page.getByRole('dialog',{name:'Discard unsaved changes?'});await expect(guard).toBeVisible();await guard.getByRole('button',{name:'Keep editing',exact:true}).click();await expect(page.getByLabel('What got in the way?',{exact:true})).toHaveValue('Busy work schedule.');await page.getByRole('button',{name:'Save responses',exact:true}).click();await memberNav(page,'Overview');await page.getByRole('button',{name:'Back to members',exact:true}).click();const queue=page.getByRole('region',{name:'Coaching attention queue'});await expect(queue).toContainText('Weekly feedback to review');await queue.getByRole('button',{name:/Arjun Sharma.*Weekly feedback to review/}).click();await expect(page.getByRole('button',{name:'Edit What got in the way?',exact:true})).toContainText('Busy work schedule.');await page.getByRole('button',{name:'Mark reviewed',exact:true}).click();
 for(const width of [320,390,760,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
});

test('journey stages require an actual plan and retain completed onboarding after its first date',async()=>{
 const {initialStore,emptyWorkout}=await import('../src/lib/model');
 const {emptyAssessment,coachingStage,coachingTasks}=await import('../src/lib/trainer-coaching');
 const {validJournal}=await import('../src/lib/journal-validation');
 const data=initialStore();
 data.coachingAssessment={...emptyAssessment(),goal:'Build strength',motivation:'Train independently',experience:'First time in a gym',days:['Monday'],duration:'45',screening:'Reviewed with member',firstSession:'2026-11-01',firstTime:'09:00',checkInDay:'Monday',nextReview:'2026-12-07',completedAt:'2026-11-01T09:00:00Z'};
 data.plans={'alex:2026-11-01':emptyWorkout()};
 expect(coachingStage(data,'2026-11-30').label).toBe('Starting plan pending');
 data.plans['alex:2026-11-01'].exercises=[{id:'squat',name:'Squat',sets:[{reps:'8',weight:'20'}]}];
 expect(coachingStage(data,'2026-11-30').label).toBe('Ready for first session');
 data.coachingSessions=[{id:'visit',date:'2026-11-01',time:'09:00',status:'Completed',energy:'Good',soreness:'',beforeNotes:'',afterNotes:'Introductory session',nextAction:'Repeat routine',nextSession:'2026-12-01',nextSessionTime:'09:00'}];
 expect(coachingStage(data,'2026-11-30').label).toBe('Active coaching');
 expect(coachingTasks(data,'2026-12-07').some(task=>task.key==='review')).toBe(true);
 expect(validJournal(data)).toBe(true);
});

test('screening validation opens Context so the trainer can resolve it',async({page})=>{
 await enter(page);
 await page.getByRole('button',{name:/MI Meera Iyer/}).click();
 await page.getByRole('button',{name:'Start assessment',exact:true}).click();
 const steps=page.getByRole('navigation',{name:'Assessment steps'});
 await steps.getByRole('button',{name:/Context/}).click();
 await page.getByLabel('Screening review status',{exact:true}).selectOption('Further advice requested');
 await steps.getByRole('button',{name:/Schedule/}).click();
 await page.getByRole('button',{name:'Complete assessment',exact:true}).click();
 await expect(page.getByLabel('Screening review status',{exact:true})).toBeVisible();
 await expect(page.locator('.coach-error')).toContainText('Review the screening conversation');
 await page.getByLabel('Screening review status',{exact:true}).selectOption('Reviewed with member');
 await steps.getByRole('button',{name:/Schedule/}).click();
 await page.getByRole('button',{name:'Complete assessment',exact:true}).click();
 await expect(page.getByRole('region',{name:'Member coaching journey'})).not.toContainText('Assessment pending');
});

test('starting workout review opens the saved assignment when another date is selected',async({page})=>{
 await page.clock.setFixedTime(new Date('2026-11-30T06:30:00Z'));
 await enter(page);
 await page.getByRole('button',{name:/AS Arjun Sharma/}).click();
 await page.getByRole('button',{name:'Member journal date',exact:true}).click();
 const calendar=page.getByRole('dialog',{name:'Choose date',exact:true});
 await calendar.getByRole('button',{name:/Friday, November 27/,exact:false}).click();
 await page.getByRole('button',{name:'Start assessment',exact:true}).click();
 await page.getByRole('navigation',{name:'Assessment steps'}).getByRole('button',{name:/Starting plan/}).click();
 await expect(page.locator('.coach-starting-plan-date')).toContainText('Lower body strength');
 await page.getByRole('button',{name:'Review starting workout',exact:true}).click();
 await expect(page.getByRole('button',{name:'Member journal date',exact:true})).toHaveAttribute('data-date','2026-11-30');
 await expect(page.getByRole('heading',{name:'Lower body strength',exact:true})).toBeVisible();
 await expect(page.getByLabel('Muscle Group',{exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Edit assignment',exact:true}).click();
 await expect(page.getByLabel('Muscle Group',{exact:true})).toHaveValue('Lower body strength');
 await expect(page.getByLabel('Exercise',{exact:true}).first()).toHaveValue('Barbell back squat');
 await page.getByLabel('Muscle Group',{exact:true}).fill('Reviewed lower body');
 await page.getByRole('button',{name:'Save assignment',exact:false}).click();
 await expect(page.getByRole('heading',{name:'Reviewed lower body',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Back to Member assessment',exact:true}).click();
 await expect(page.locator('.coach-starting-plan-date')).toContainText('Reviewed lower body');
});

test('sample sessions show editable readiness, outcomes and dated history without replacing edits',async({page})=>{
 await enter(page);
 await page.getByRole('button',{name:/AS Arjun Sharma/}).click();
 await page.getByRole('button',{name:'Session coaching',exact:true}).click();
 const history=page.getByRole('region',{name:'Session history'});
 await expect(history.getByRole('button')).toHaveCount(3);
 await expect(history).toContainText('Partially completed');
 await expect(page.getByRole('button',{name:'Edit Pre-session notes',exact:true})).not.toBeEmpty();
 await expect(page.getByRole('group',{name:'Member-reported energy',exact:true}).getByRole('radio',{name:'Good',exact:true})).toBeChecked();await wrapUp(page);
 await editNote(page,'Member feedback and coaching notes','Coach-edited sample session.');
 await page.getByRole('button',{name:'Save session outcome',exact:true}).click();
 await history.getByRole('button').last().click();
 await wrapUp(page);await expect(page.getByRole('group',{name:'Session outcome',exact:true}).getByRole('radio',{name:'Completed',exact:true})).toBeChecked();
 await history.getByRole('button').first().click();await wrapUp(page);
 await expect(page.getByRole('button',{name:'Edit Member feedback and coaching notes',exact:true})).toContainText('Coach-edited sample session.');
});

test('coaching choices and feeling sliders work with the keyboard and preserve unrecorded values',async({page})=>{
 await enter(page);await page.getByRole('button',{name:/MI Meera Iyer/}).click();
 await page.getByRole('button',{name:'Start assessment',exact:true}).click();
 const goals=page.getByRole('group',{name:'Main goal',exact:true});
 await goals.getByRole('radio',{name:'Lose weight',exact:true}).check();
 await goals.getByRole('radio',{name:'Lose weight',exact:true}).focus();await page.keyboard.press('ArrowRight');
 await expect(goals.getByRole('radio',{name:'Build strength',exact:true})).toBeChecked();
 await page.getByRole('navigation',{name:'Assessment steps'}).getByRole('button',{name:/Context/}).click();
 for(const width of [320,390,760,920,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const days=await page.getByRole('checkbox').evaluateAll(inputs=>inputs.map(input=>({width:input.closest('label')!.getBoundingClientRect().width,height:input.closest('label')!.getBoundingClientRect().height})));for(const day of days){expect(day.width).toBeGreaterThanOrEqual(44);expect(day.height).toBeGreaterThanOrEqual(44);}}
 await page.getByRole('button',{name:'Back to Overview',exact:true}).click();
 await page.getByRole('button',{name:'Weekly conversation',exact:true}).click();
 await expect(page.locator('.coach-weekly textarea')).toHaveCount(0);const energy=page.getByRole('slider',{name:'Energy',exact:true});
 await expect(energy).toHaveAttribute('aria-valuetext','Not shared');
 await energy.focus();await page.keyboard.press('End');await expect(energy).toHaveAttribute('aria-valuetext','Very high');
 await page.keyboard.press('Home');await expect(energy).toHaveAttribute('aria-valuetext','Not shared');
 await page.keyboard.press('ArrowRight');await expect(energy).toHaveAttribute('aria-valuetext','Very low');
 await page.getByRole('button',{name:'Save responses',exact:true}).click();
 for(const width of [320,390,760,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const bounds=await energy.boundingBox();expect(bounds!.height).toBeGreaterThanOrEqual(44);}
});

test('planned muscle preview starts neutral and isolates the selected group with the appropriate view',async({page})=>{
 test.setTimeout(60000);
 // Keep the upper-body sample assignment stable as the real date changes.
 await page.clock.install({time:new Date('2026-12-01T10:00:00+05:30')});
 await enter(page);
 await page.getByRole('button',{name:/AS Arjun Sharma/}).click();
 await page.getByRole('button',{name:'Session coaching',exact:true}).click();
 const preview=page.locator('.coach-anatomy-scene');
 const stage=preview.locator('.muscle-stage');
 await expect(stage).toHaveAttribute('data-model-state','ready',{timeout:45000});
 await expect(stage).toHaveAttribute('data-highlighted-count','0');
 await expect(page.locator('.coach-session-time-fact')).toHaveCSS('backdrop-filter','blur(2px) saturate(1.1)');
 const choices=page.locator('.coach-focus-choices');
 const manifest=await (await page.request.get('/anatomy/manifest.json')).json();
 const count=(muscle:string)=>manifest.regions.filter((region:{muscle:string})=>region.muscle===muscle).reduce((total:number,region:{meshNames:string[]})=>total+region.meshNames.length,0);
 await choices.getByRole('button',{name:'Triceps',exact:true}).click();
 await expect(choices.getByRole('button',{name:'Triceps',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(stage).toHaveAttribute('data-highlighted-count',String(count('triceps')));
 await expect(preview.locator('.muscle-viewer')).toHaveAttribute('data-view','back');
 await choices.getByRole('button',{name:'Chest',exact:true}).click();
 await expect(stage).toHaveAttribute('data-highlighted-count',String(count('chest')));
 await expect(preview.locator('.muscle-viewer')).toHaveAttribute('data-view','front');
 await expect(choices.getByRole('button',{name:'Triceps',exact:true})).toHaveAttribute('aria-pressed','false');
 await choices.getByRole('button',{name:'Chest',exact:true}).click();
 await expect(stage).toHaveAttribute('data-highlighted-count','0');
});

test('completed assessment review stays read-only until the trainer explicitly edits',async({page})=>{
 await enter(page);await page.getByRole('button',{name:/AS Arjun Sharma/}).click();
 await page.getByRole('button',{name:'Start assessment',exact:true}).click();
 const steps=page.getByRole('navigation',{name:'Assessment steps'});
 await steps.getByRole('button',{name:/Schedule/}).click();
 await page.getByRole('button',{name:'Complete assessment',exact:true}).click();
 await page.getByRole('button',{name:'View assessment',exact:true}).click();
 await expect(page.getByRole('status').filter({hasText:'Completed assessment · Read-only'})).toBeVisible();
 for(const label of ['Goals','Context','Baseline','Starting plan','Schedule']){
  await steps.getByRole('button',{name:new RegExp(label)}).click();
  await expect(page.getByRole('region',{name:'Completed assessment details'})).toBeVisible();
  await expect(page.locator('.coach-assessment input,.coach-assessment textarea,.coach-assessment select')).toHaveCount(0);
  for(const width of [320,390,760,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
  await page.setViewportSize({width:390,height:844});await page.locator('.coach-review-brief').screenshot({path:`/tmp/assessment-brief-${label.replaceAll(' ','-')}.png`});
 }
 await expect(page.getByRole('button',{name:'Complete assessment',exact:true})).toHaveCount(0);
 await steps.getByRole('button',{name:/Goals/}).click();
 for(const width of [320,390,760,1440]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
 await page.setViewportSize({width:390,height:844});
 await page.locator('.coach-assessment-workspace').screenshot({path:'/tmp/assessment-readonly.png'});
 await page.getByRole('button',{name:'Edit assessment',exact:true}).click();
 await expect(page.getByRole('status').filter({hasText:'Changes save as you go'})).toBeVisible();
 await choose(page,'Main goal','Improve fitness');
 await steps.getByRole('button',{name:/Schedule/}).click();
 await page.getByRole('button',{name:'Finish editing',exact:true}).click();
 await page.getByRole('button',{name:'View assessment',exact:true}).click();
 await expect(page.getByRole('region',{name:'Completed assessment details'})).toContainText('Improve fitness');
 await expect(page.locator('.coach-assessment input,.coach-assessment textarea,.coach-assessment select')).toHaveCount(0);
});

test('pending assessment details and stage tile always open read-only instead of inheriting the editor',async({page})=>{
 await enter(page);await page.getByRole('button',{name:/AS Arjun Sharma/}).click();
 await page.getByRole('button',{name:'Assessment details',exact:true}).click();
 await expect(page.getByRole('region',{name:'Pending assessment details'})).toBeVisible();
 await expect(page.getByRole('status').filter({hasText:'Assessment details · Read-only'})).toBeVisible();
 await expect(page.locator('.coach-assessment input,.coach-assessment textarea,.coach-assessment select')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Complete assessment',exact:true})).toHaveCount(0);
 await page.getByRole('navigation',{name:'Assessment steps'}).getByRole('button',{name:/Context/}).click();
 await expect(page.locator('.coach-assessment input,.coach-assessment textarea,.coach-assessment select')).toHaveCount(0);
 await page.getByRole('button',{name:'Continue assessment',exact:true}).click();
 await expect(page.getByRole('combobox',{name:'Available equipment or training location',exact:true})).toBeVisible();
 await memberNav(page,'Overview');
 await page.getByRole('button',{name:'Open assessment · next step',exact:true}).click();
 await expect(page.getByRole('region',{name:'Pending assessment details'})).toBeVisible();
 await expect(page.locator('.coach-assessment input,.coach-assessment textarea,.coach-assessment select')).toHaveCount(0);
 await page.setViewportSize({width:390,height:844});await page.locator('.coach-assessment-workspace').screenshot({path:'/tmp/pending-assessment-review.png'});
 await memberNav(page,'Overview');await page.getByRole('button',{name:'Start assessment',exact:true}).click();
 await expect(page.getByRole('combobox',{name:'Available equipment or training location',exact:true})).toBeVisible();
});

test('Ready for your review assessment tasks open read-only for each member',async({page})=>{
 await enter(page);
 for(const name of ['Arjun Sharma','Meera Iyer','Rohan Patel']){
  const queue=page.getByRole('region',{name:'Coaching attention queue'});
  await queue.getByRole('button',{name:new RegExp(`${name}.*Assessment to complete`)}).click();
  await expect(page.getByRole('region',{name:'Pending assessment details'})).toBeVisible();
  await expect(page.getByRole('status').filter({hasText:'Assessment details · Read-only'})).toBeVisible();
  await expect(page.locator('.coach-assessment input,.coach-assessment textarea,.coach-assessment select')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Complete assessment',exact:true})).toHaveCount(0);
  await memberNav(page,'Overview');
  await page.getByRole('button',{name:'Back to members',exact:true}).click();
 }
 await page.getByRole('region',{name:'Coaching attention queue'}).getByRole('button',{name:/Arjun Sharma.*Assessment to complete/}).click();
 await page.getByRole('button',{name:'Continue assessment',exact:true}).click();
 await expect(page.getByRole('group',{name:'Main goal',exact:true})).toBeVisible();
});
