import {initialStore,TODAY,emptyNutrition} from './model';
import {addDays,createMemberWorkspace} from './studio-workflows';
import {dummyAssessment,dummySessions} from './trainer-coaching';
import {sampleKitchenMenu,kitchenRecipeVersion} from './kitchen-menu';
import type {OwnerSnapshot} from './owner-data';
import type {OrderStatus} from './kitchen';

/** An isolated, read-only fixture. Never persisted to accounts, journals or Kitchen. */
export function ownerDemoSnapshot(today=TODAY):OwnerSnapshot{
 const names=['Arjun Sharma','Meera Iyer','Rohan Patel','Ananya Rao','Kabir Singh','Sara Ali','Vikram Shah','Nisha Gupta','Dev Malhotra','Priya Nair','Aarav Joshi','Isha Kapoor'];
 const coaches=['Kabir Mehta','Ananya Sen','Vikram Rao'];
 const at=(date:string,time='09:00')=>new Date(`${date}T${time}:00+05:30`).toISOString();
 const snapshot:OwnerSnapshot={preview:true,syncedAt:new Date().toISOString(),people:[],links:[],journals:{},orders:[],menu:sampleKitchenMenu.map(item=>({...item,updatedAt:at(today)})),changes:[],kitchenEvents:[]};
 coaches.forEach((name,i)=>snapshot.people.push({id:`owner-demo-trainer-${i}`,name,email:`coach${i+1}@demo.form.test`,role:'trainer'}));
 snapshot.trainerProfiles=Object.fromEntries(coaches.map((name,i)=>[`owner-demo-trainer-${i}`,{
  bio:[
   'Builds strong foundations through clear technique coaching and steady strength progression.',
   'Helps members move with confidence through strength, mobility and consistent daily habits.',
   'Coaches practical strength and conditioning sessions around each member’s starting point.'
  ][i],
  specialities:[['Strength foundations','Compound lifts','Beginner coaching'],['Mobility','Functional strength','Movement technique'],['Conditioning','Strength endurance','Training consistency']][i],
  qualifications:[['Sample: Certified personal trainer','Sample: Strength coaching workshop'],['Sample: Certified personal trainer','Sample: Mobility coaching workshop'],['Sample: Certified personal trainer','Sample: Conditioning workshop']][i],
  experienceYears:[6,5,4][i],joined:addDays(today,-[420,310,260][i]),
  availability:[['Monday–Friday · 06:00–11:00','Saturday · 07:00–10:00'],['Monday–Friday · 07:00–12:00','Saturday · 08:00–11:00'],['Monday–Friday · 16:00–21:00','Saturday · 09:00–12:00']][i],
  notes:'Sample coaching profile. Prioritise technique, review weekly check-ins and agree plan changes with each member.'
 }]));

 snapshot.people.push({id:'owner-demo-kitchen',name:'Kitchen team',email:'kitchen@demo.form.test',role:'kitchen'},{id:'owner-demo-owner',name:'Studio owner',email:'owner@demo.form.test',role:'owner'});
 names.forEach((name,i)=>{
  const id=`owner-demo-member-${i}`,data=initialStore(),coachId=`owner-demo-trainer-${i%3}`;
  snapshot.people.push({id,name,email:`member${i+1}@demo.form.test`,role:'member',wearableConnected:i<8});
  if(i!==11)snapshot.links.push([coachId,id]);
  data.sampleData=true;data.profile={...data.profile,Name:name};data.account={email:`member${i+1}@demo.form.test`};
  data.studio=createMemberWorkspace(true);
  data.studio.membership={plan:i%3===0?'Performance':'Essential',status:i===10?'Frozen':i===11?'Cancelled':'Active',start:addDays(today,-60-i),renewal:addDays(today,i<3?i+1:12+i)};
  data.studio.receipts=Array.from({length:3},(_,j)=>({id:`DEMO-${i}-${j}`,date:addDays(today,-j*10-(i%3)),plan:data.studio!.membership.plan,amount:i%3===0?4999:2999,method:['UPI','Card','Cash'][i%3],status:i>8&&j===0?'Pending' as const:'Paid' as const}));
  data.studio.visits=Array.from({length:28},(_,j)=>({id:`demo-visit-${i}-${j}`,memberId:'alex',date:addDays(today,-j),in:`${String(6+i%4).padStart(2,'0')}:15`,out:j===0&&i<4?undefined:'10:00',method:'Reception' as const})).filter((_,j)=>i<[9,7,12,8,10,6,11][j%7]);
  data.studio.classes=Array.from({length:14},(_,day)=>Array.from({length:3},(_,j)=>({id:`demo-class-${day}-${j}`,name:['Strength foundations','Mobility & reset','Functional circuit'][j],date:addDays(today,day-6),time:['06:30','08:00','18:00'][j],duration:45,coach:coaches[j],room:['Strength floor','Studio 01','Training floor'][j],capacity:16,bookings:i%3===j?[{memberId:'alex',status:'Confirmed' as const}]:[]}))).flat();
  data.coachingAssessment=i<10?{...dummyAssessment(undefined,true),goal:['Build strength','Lose weight','Improve fitness'][i%3],firstSession:addDays(today,-21),nextReview:addDays(today,i%4===0?-1:4),completedAt:at(addDays(today,-22)),dummyData:true}:undefined;
  data.coachingSessions=dummySessions(today).map((s,j)=>({...s,id:`demo-session-${i}-${j}`,time:`${String(7+i%4).padStart(2,'0')}:00`,status:j===2?(['In progress','Completed','Partially completed','Missed','Rescheduled'] as const)[i%5]:s.status}));
  const template=Object.values(data.plans)[0];data.plans=i<9&&template?{[`alex:${today}`]:template}:{};
  if(i<6){const assigned=data.plans[`alex:${today}`];if(assigned)data.logs[`alex:${today}`]={...structuredClone(assigned),start:'07:00',finish:'07:45',total:'45',satisfaction:75+i*3,notes:'Sample: completed assigned strength exercises with coach supervision.'};}
  data.studio.messages=[{id:`demo-feedback-${i}`,memberId:'alex',date:addDays(today,-1),author:'Coach',text:['Your squat depth and control improved this week. Keep the same load and focus on a steady lowering phase.','You attended every planned session this week. Keep meals regular and prioritise your scheduled rest day.','Your weekly measurements have been recorded. We will review training consistency before changing your plan.'][i%3],read:i%3===0}];

  data.memberSessionCheckIns={[today]:{energy:'Good',soreness:'Sample: mild post-training soreness.',notes:'Sample readiness check-in.',savedAt:at(today,'06:00')}};
  data.coachingWeeklyFeedback=[{id:`demo-week-${i}`,date:addDays(today,-2),recordedBy:'trainer',energy:'Good',sleepQuality:'Good',stress:'Usual',hunger:'Usual',soreness:'Sample: no movement difficulties.',barriers:'Sample: busy work schedule.',wins:'Sample: attended the planned sessions.',coachNotes:'Sample: keep the current routine and review next week.',reviewed:i%3!==0}];
  data.transformationCheckIns=[{id:`demo-checkin-${i}`,date:addDays(today,-2),measurements:{Waist:String(79+i),Chest:String(94+i)},photos:{},photoConsent:false,recordedBy:'trainer',notes:'Sample weekly measurements. No member photos are stored.'}];
  data.transformationReviews=i<8?[{id:`demo-review-${i}`,date:addDays(today,-1),from:addDays(today,-14),to:addDays(today,-2),decision:'Continue current plan',observations:'Sample: attendance is consistent.',workoutChanges:'Sample: maintain the prescribed progression.',nutritionChanges:'Sample: keep meals consistent.',nextReview:addDays(today,i%3===0?-1:6)}]:[];
  data.bodyCompositionScans=[{id:`demo-scan-${i}`,date:addDays(today,-3),source:'sample',deviceModel:'Sample report',weightKg:68+i,bodyFatPercent:18+i*.5,skeletalMuscleMassKg:29+i*.4}];
  data.nutrition={};
  for(let j=0;j<7;j++){
   const n=emptyNutrition();n.water=1750+i*50;n.meals.Breakfast=[{id:`demo-food-${i}-${j}-breakfast`,product:i%2?'Eggs on wholegrain toast':'Oats & yogurt bowl',serving:'1 plate',calories:'420',protein:'25',carbs:'52',fat:'12'}];n.meals.Lunch=[{id:`demo-food-${i}-${j}-lunch`,product:i%2?'Chicken & rice bowl':'Paneer & quinoa bowl',serving:'1 bowl',calories:'620',protein:'38',carbs:'72',fat:'20'}];n.meals.Dinner=[{id:`demo-food-${i}-${j}-dinner`,product:'Dal, rice & seasonal vegetables',serving:'1 plate',calories:'540',protein:'22',carbs:'80',fat:'14'}];data.nutrition[addDays(today,-j)]=n;
  }
  const dish=snapshot.menu[i%snapshot.menu.length];
  data.studio.nutritionPlans=i<10?{alex:{validFrom:addDays(today,-7),validUntil:addDays(today,7),updated:at(addDays(today,-3)),calories:2100+i*50,protein:120,carbs:240,fat:70,notes:'Sample trainer-assigned plan for the owner demo.',meals:[{id:`demo-meal-${i}`,name:'Lunch',time:'13:00',description:dish.description,kitchenMeal:{menuItemId:dish.id,name:dish.name,description:dish.description,menuVersion:kitchenRecipeVersion(dish),choices:Object.fromEntries(dish.optionGroups.filter(g=>g.required).map(g=>[g.id,g.choices[0]]))}}]}}:{};
  snapshot.journals[id]={data,revision:1,updatedAt:at(today),updatedBy:coachId};
  data.trainerChanges=[];
  snapshot.changes.push({id:i+1,accountId:id,actorId:coachId,fields:'Sample coaching and nutrition update',at:at(today,`0${7+i%3}:00`)});
 });
 const statuses:OrderStatus[]=['Placed','Preparing','Ready','Collected','Collected','Unavailable','Cancelled','Placed','Preparing','Ready','Collected','Preparing'];
 statuses.forEach((status,i)=>{
  const dish=snapshot.menu[i%snapshot.menu.length],member=snapshot.people.find(p=>p.id===`owner-demo-member-${i}`)!,id=`D${(i+1).toString(16).padStart(5,'0')}-owner-demo-order-${i}`,createdAt=at(today,`0${7+i%3}:10`),reason=status==='Unavailable'?'Sample: ingredient unavailable.':status==='Cancelled'?'Sample: member cancelled before preparation.':'';
  const audit:NonNullable<OwnerSnapshot['kitchenEvents']>=[{id:`${id}-placed`,orderId:id,at:createdAt,actorId:member.id,actorName:member.name,actorRole:'member',action:'Placed',fromStatus:null,toStatus:'Placed',reason:''}];
  const transitions:OrderStatus[]=status==='Collected'?['Preparing','Ready','Collected']:status==='Ready'?['Preparing','Ready']:status==='Placed'?[]:[status];
  transitions.forEach((next,j)=>audit.push({id:`${id}-status-${j}`,orderId:id,at:at(today,`10:${String(j*10).padStart(2,'0')}`),actorId:next==='Cancelled'?member.id:'owner-demo-kitchen',actorName:next==='Cancelled'?member.name:'Kitchen team',actorRole:next==='Cancelled'?'member':'kitchen',action:'Status changed',fromStatus:j?transitions[j-1]:'Placed',toStatus:next,reason:next===status?reason:''}));
  snapshot.orders.push({id,memberAccountId:`${member.id}:self`,memberName:member.name,mealId:`demo-meal-${i}`,mealName:dish.name,description:dish.description,mealTime:'13:00',quantity:i%4===0?2:1,notes:'Sample order for the owner dashboard.',status,reason,createdAt,updatedAt:audit.at(-1)!.at,preview:true,demo:true,source:'assigned',serviceDate:today,auditTrail:audit,preparationMinutes:status==='Preparing'?20:undefined,estimatedReadyAt:status==='Preparing'?new Date(Date.now()+15*60000).toISOString():undefined});
  snapshot.kitchenEvents!.push(...audit);
 });
 return snapshot;
}
