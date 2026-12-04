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
 snapshot.people.push({id:'owner-demo-kitchen',name:'Kitchen team',email:'kitchen@demo.form.test',role:'kitchen'},{id:'owner-demo-owner',name:'Studio owner',email:'owner@demo.form.test',role:'owner'});
 names.forEach((name,i)=>{
  const id=`owner-demo-member-${i}`,data=initialStore(),coachId=`owner-demo-trainer-${i%3}`;
  snapshot.people.push({id,name,email:`member${i+1}@demo.form.test`,role:'member',wearableConnected:i<8});
  if(i!==11)snapshot.links.push([coachId,id]);
  data.sampleData=true;data.profile={...data.profile,Name:name};data.account={email:`member${i+1}@demo.form.test`};
  data.studio=createMemberWorkspace(true);
  data.studio.membership={plan:i%3===0?'Performance':'Essential',status:i===10?'Frozen':i===11?'Cancelled':'Active',start:addDays(today,-60-i),renewal:addDays(today,i<3?i+1:12+i)};
  data.studio.receipts=Array.from({length:3},(_,j)=>({id:`DEMO-${i}-${j}`,date:addDays(today,-j*10-(i%3)),plan:data.studio!.membership.plan,amount:i%3===0?4999:2999,method:['UPI','Card','Cash'][i%3],status:i>8&&j===0?'Pending' as const:'Paid' as const}));
  data.studio.visits=Array.from({length:28},(_,j)=>({id:`demo-visit-${i}-${j}`,memberId:'alex',date:addDays(today,-j),in:`${String(6+i%4).padStart(2,'0')}:15`,out:j===0&&i<4?undefined:'10:00',method:'Reception' as const})).filter((_,j)=>(i+j)%4!==0);
  data.studio.classes=Array.from({length:3},(_,j)=>({id:`demo-class-${j}`,name:['Strength foundations','Mobility & reset','Functional circuit'][j],date:today,time:['06:30','08:00','18:00'][j],duration:45,coach:coaches[j],room:['Strength floor','Studio 01','Training floor'][j],capacity:16,bookings:i%3===j?[{memberId:'alex',status:'Confirmed' as const}]:[]}));
  data.coachingAssessment=i<10?{...dummyAssessment(undefined,true),goal:['Build strength','Lose weight','Improve fitness'][i%3],firstSession:addDays(today,-21),nextReview:addDays(today,i%4===0?-1:4),completedAt:at(addDays(today,-22)),dummyData:true}:undefined;
  data.coachingSessions=dummySessions(today).map((s,j)=>({...s,id:`demo-session-${i}-${j}`,time:`${String(7+i%4).padStart(2,'0')}:00`,status:j===2?(['In progress','Completed','Partially completed','Missed','Rescheduled'] as const)[i%5]:s.status}));
  if(i>=9)data.plans={};
  data.memberSessionCheckIns={[today]:{energy:'Good',soreness:'Sample: mild post-training soreness.',notes:'Sample readiness check-in.',savedAt:at(today,'06:00')}};
  data.coachingWeeklyFeedback=[{id:`demo-week-${i}`,date:addDays(today,-2),recordedBy:'trainer',energy:'Good',sleepQuality:'Good',stress:'Usual',hunger:'Usual',soreness:'Sample: no movement difficulties.',barriers:'Sample: busy work schedule.',wins:'Sample: attended the planned sessions.',coachNotes:'Sample: keep the current routine and review next week.',reviewed:i%3!==0}];
  data.transformationCheckIns=[{id:`demo-checkin-${i}`,date:addDays(today,-2),measurements:{Waist:String(79+i),Chest:String(94+i)},photos:{},photoConsent:false,recordedBy:'trainer',notes:'Sample weekly measurements. No member photos are stored.'}];
  data.transformationReviews=i<8?[{id:`demo-review-${i}`,date:addDays(today,-1),from:addDays(today,-14),to:addDays(today,-2),decision:'Continue current plan',observations:'Sample: attendance is consistent.',workoutChanges:'Sample: maintain the prescribed progression.',nutritionChanges:'Sample: keep meals consistent.',nextReview:addDays(today,i%3===0?-1:6)}]:[];
  data.bodyCompositionScans=[{id:`demo-scan-${i}`,date:addDays(today,-3),source:'sample',deviceModel:'Sample report',weightKg:68+i,bodyFatPercent:18+i*.5,skeletalMuscleMassKg:29+i*.4}];
  data.nutrition={};
  for(let j=0;j<7;j++){
   const n=emptyNutrition();n.water=1750+i*50;n.meals.Breakfast=[{id:`demo-food-${i}-${j}`,product:'Sample oats & yogurt bowl',serving:'1 bowl',calories:'420',protein:'25',carbs:'52',fat:'12'}];data.nutrition[addDays(today,-j)]=n;
  }
  const dish=snapshot.menu[i%snapshot.menu.length];
  data.studio.nutritionPlans=i<10?{alex:{validFrom:addDays(today,-7),validUntil:addDays(today,7),updated:at(addDays(today,-3)),calories:2100+i*50,protein:120,carbs:240,fat:70,notes:'Sample trainer-assigned plan for the owner demo.',meals:[{id:`demo-meal-${i}`,name:'Lunch',time:'13:00',description:dish.description,kitchenMeal:{menuItemId:dish.id,name:dish.name,description:dish.description,menuVersion:kitchenRecipeVersion(dish),choices:Object.fromEntries(dish.optionGroups.filter(g=>g.required).map(g=>[g.id,g.choices[0]]))}}]}}:{};
  snapshot.journals[id]={data,revision:1,updatedAt:at(today),updatedBy:coachId};
  data.trainerChanges=[];
  snapshot.changes.push({id:i+1,accountId:id,actorId:coachId,fields:'Sample coaching and nutrition update',at:at(today,`0${7+i%3}:00`)});
 });
 const statuses:OrderStatus[]=['Placed','Preparing','Ready','Collected','Collected','Unavailable','Cancelled','Placed','Preparing','Ready','Collected','Preparing'];
 statuses.forEach((status,i)=>{
  const dish=snapshot.menu[i%snapshot.menu.length],member=snapshot.people.find(p=>p.id===`owner-demo-member-${i}`)!,id=`owner-demo-order-${i}`,createdAt=at(today,`0${7+i%3}:10`),reason=status==='Unavailable'?'Sample: ingredient unavailable.':status==='Cancelled'?'Sample: member cancelled before preparation.':'';
  const audit:NonNullable<OwnerSnapshot['kitchenEvents']>=[{id:`${id}-placed`,orderId:id,at:createdAt,actorId:member.id,actorName:member.name,actorRole:'member',action:'Placed',fromStatus:null,toStatus:'Placed',reason:''}];
  const transitions:OrderStatus[]=status==='Collected'?['Preparing','Ready','Collected']:status==='Ready'?['Preparing','Ready']:status==='Placed'?[]:[status];
  transitions.forEach((next,j)=>audit.push({id:`${id}-status-${j}`,orderId:id,at:at(today,`10:${String(j*10).padStart(2,'0')}`),actorId:next==='Cancelled'?member.id:'owner-demo-kitchen',actorName:next==='Cancelled'?member.name:'Kitchen team',actorRole:next==='Cancelled'?'member':'kitchen',action:'Status changed',fromStatus:j?transitions[j-1]:'Placed',toStatus:next,reason:next===status?reason:''}));
  snapshot.orders.push({id,memberAccountId:`${member.id}:self`,memberName:member.name,mealId:`demo-meal-${i}`,mealName:dish.name,description:dish.description,mealTime:'13:00',quantity:i%4===0?2:1,notes:'Sample order for the owner dashboard.',status,reason,createdAt,updatedAt:audit.at(-1)!.at,preview:true,demo:true,source:'assigned',serviceDate:today,auditTrail:audit,preparationMinutes:status==='Preparing'?20:undefined,estimatedReadyAt:status==='Preparing'?new Date(Date.now()+15*60000).toISOString():undefined});
  snapshot.kitchenEvents!.push(...audit);
 });
 return snapshot;
}
