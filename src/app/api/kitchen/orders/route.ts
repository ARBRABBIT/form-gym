import {NextRequest,NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {readJournal,throttle,currentAccount,canAccess,accountDb} from '@/lib/accounts';
import {kitchenActor,kitchenDb,readOrder,previewSession,appendOrderEvent,withOrderAudit} from '@/lib/kitchen-server';
import {canMoveOrder,orderableMeals,validKitchenPlan,validPreparationMinutes,validServiceDate,isKitchenApproved,type KitchenOrder,type OrderStatus,type KitchenOrderEvent} from '@/lib/kitchen';
import {menuItem} from '@/lib/kitchen-menu-server';
import {kitchenRecipeVersion,resolveMealChoices,type MealCustomisation} from '@/lib/kitchen-menu';
import {dateKey} from '@/lib/model';
import {sameOrigin} from '@/lib/whoop';
export const runtime='nodejs';
const json=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(request:NextRequest){
 const params=request.nextUrl.searchParams,trainer=params.get('scope')==='trainer';
 let actor=kitchenActor(request),ownerId=actor?.staff?null:actor?.id;
 if(trainer){
  const preview=params.get('preview')==='1',target=params.get('memberId');
  if(!target||target.length>200)return json({error:'Choose a member.'},400);
  if(preview){const session=previewSession(request,'trainer');if(!session||session.scope!=='trainer')return json({error:'Sign in as trainer.'},401);actor={id:session.subject,name:session.name,staff:false,preview:true};ownerId=`${target}:self`;}
  else{const account=currentAccount(request);if(account?.role!=='trainer')return json({error:'Sign in as trainer.'},401);if(!canAccess(account,target)||!accountDb().prepare("SELECT 1 FROM accounts WHERE id=? AND role='member'").get(target))return json({error:'This member is not linked to you.'},403);actor={id:account.id,name:account.name,staff:false,preview:false};ownerId=target;}
 }
 if(!actor)return json({error:'Sign in to view kitchen orders.'},401);
 const view=params.get('view')||'all',cursor=params.get('before'),limitText=params.get('limit'),limit=limitText===null?50:Number(limitText);
 if(!['all','active','history'].includes(view)||!Number.isInteger(limit)||limit<1||limit>100||cursor!==null&&(!/^\d+$/.test(cursor)||!Number.isSafeInteger(Number(cursor))||Number(cursor)<1))return json({error:'Invalid history page.'},400);
 const clauses=['preview=?'],values:(string|number)[]=[Number(actor.preview)];
 if(ownerId!==null){clauses.push('ownerId=?');values.push(ownerId!);}
 if(actor.staff)clauses.push("((json_extract(payload,'$.approval.state') IS NULL AND json_extract(payload,'$.status')!='Placed') OR json_extract(payload,'$.approval.state')='Approved')");
 if(view==='active')clauses.push("json_extract(payload,'$.status') IN ('Placed','Preparing','Ready')");
 if(view==='history')clauses.push("json_extract(payload,'$.status') IN ('Collected','Cancelled','Unavailable')");
 if(cursor){clauses.push('rowid<?');values.push(Number(cursor));}
 const paging=view==='active'?'':' LIMIT ?';if(paging)values.push(limit+1);
 const rows=kitchenDb().prepare(`SELECT rowid,payload FROM kitchen_orders WHERE ${clauses.join(' AND ')} ORDER BY rowid DESC${paging}`).all(...values) as {rowid:number;payload:string}[];
 const more=view!=='active'&&rows.length>limit,page=more?rows.slice(0,limit):rows;
 return json({orders:page.map(row=>withOrderAudit(JSON.parse(row.payload))),nextCursor:more?String(page.at(-1)!.rowid):null,syncedAt:new Date().toISOString()});
}
export async function POST(request:NextRequest){
 if(!sameOrigin(request))return json({error:'Invalid request origin.'},403);
 if(request.nextUrl.searchParams.get('scope')==='trainer')return json({error:'Trainers can view orders but cannot place them.'},403);
 const actor=kitchenActor(request);if(!actor)return json({error:'Sign in before ordering.'},401);if(actor.staff)return json({error:'Only members can place meal orders.'},403);
 if(!throttle(`kitchen-order:${actor.id}:${actor.preview}`,40))return json({error:'Too many orders. Please try again later.'},429);
 try{
  const body=await request.json();if(typeof body.requestId!=='string'||!/^[a-zA-Z0-9_-]{8,100}$/.test(body.requestId))return json({error:'Invalid order reference.'},400);
  const db=kitchenDb(),existing=db.prepare('SELECT payload FROM kitchen_orders WHERE ownerId=? AND preview=? AND requestId=?').get(actor.id,Number(actor.preview),body.requestId) as {payload:string}|undefined;
  if(existing)return json({order:withOrderAudit(JSON.parse(existing.payload))});
  const today=dateKey(),serviceDate=body.serviceDate??today;
  if(!validServiceDate(serviceDate)||serviceDate<today)return json({error:'Choose today or a future pickup date.'},400);
  let meal:{id:string;name:string;description:string;time:string},customizations:MealCustomisation[];
  if(body.source==='menu'){
   const item=typeof body.menuItemId==='string'?menuItem(body.menuItemId,actor.preview):null;
   if(!item)return json({error:'This menu item is not available.'},404);
   if(!item.available)return json({error:'This meal is currently unavailable.'},409);
   if(body.menuVersion!==JSON.stringify(item))return json({error:'This meal or its options changed. Refresh the menu before ordering.'},409);
   const choices=resolveMealChoices(item,body.customizations);if(choices===null)return json({error:'Choose the required meal options.'},400);
   customizations=choices;meal={id:item.id,name:item.name,description:item.description,time:''};
  }else{
   if(body.source!==undefined&&body.source!=='assigned')return json({error:'Choose an assigned meal or a menu item.'},400);
   const plan=actor.preview?body.previewPlan:readJournal(actor.id)?.data.studio?.nutritionPlans.alex;
   if(!validKitchenPlan(plan))return json({error:'Your trainer has not assigned an orderable meal plan yet.'},409);
   if(body.planVersion!==JSON.stringify(plan))return json({error:'Your meal plan changed. Refresh it before ordering.'},409);
   const assigned=orderableMeals(plan).find(meal=>meal.id===body.mealId);
   if(!assigned?.kitchenMeal)return json({error:'Written guidance cannot be ordered. Your trainer must assign a published kitchen dish.'},403);
   if(!plan.validFrom||!plan.validUntil)return json({error:'Ask your trainer to set the service dates for this meal plan.'},409);
   if(serviceDate<plan.validFrom||serviceDate>plan.validUntil)return json({error:'Choose a pickup date within your trainer-assigned service dates.'},409);
   const item=menuItem(assigned.kitchenMeal.menuItemId,actor.preview);
   if(!item?.available)return json({error:'Your assigned kitchen meal is currently unavailable. Ask your trainer to choose another dish.'},409);
   if(assigned.kitchenMeal.menuVersion!==kitchenRecipeVersion(item))return json({error:'This kitchen recipe changed or needs review. Ask your trainer to reselect and save this meal.'},409);
   const choices=resolveMealChoices(item,assigned.kitchenMeal.choices);if(choices===null)return json({error:'The kitchen options changed. Ask your trainer to update the assignment.'},409);
   customizations=choices;meal={...assigned,name:`${assigned.name} · ${item.name}`,description:item.description+(assigned.description!==assigned.kitchenMeal.name&&assigned.description.trim()?`\nCoach guidance: ${assigned.description}`:'')};
  }
  if(!Number.isInteger(body.quantity)||body.quantity<1||body.quantity>10||typeof body.notes!=='string'||body.notes.length>500)return json({error:'Choose 1–10 portions and notes of up to 500 characters.'},400);
  const now=new Date().toISOString(),order:KitchenOrder={id:randomUUID(),memberName:actor.name,mealId:meal.id,mealName:meal.name,description:meal.description,mealTime:meal.time,quantity:body.quantity,notes:body.notes.trim(),status:'Placed',approval:{state:'Pending'},reason:'',createdAt:now,updatedAt:now,serviceDate,preview:actor.preview,source:body.source==='menu'?'menu':'assigned',customizations};
  db.exec('BEGIN IMMEDIATE');try{
   const inserted=db.prepare('INSERT OR IGNORE INTO kitchen_orders VALUES(?,?,?,?,?)').run(order.id,actor.id,Number(actor.preview),body.requestId,JSON.stringify(order));
   if(inserted.changes)appendOrderEvent(actor.id,actor.preview,{id:randomUUID(),orderId:order.id,at:now,actorId:actor.id,actorName:actor.name,actorRole:'member',action:'Placed',fromStatus:null,toStatus:'Placed',reason:''});
   db.exec('COMMIT');
   if(!inserted.changes){const saved=db.prepare('SELECT payload FROM kitchen_orders WHERE ownerId=? AND preview=? AND requestId=?').get(actor.id,Number(actor.preview),body.requestId) as {payload:string};return json({order:withOrderAudit(JSON.parse(saved.payload))});}
  }catch(error){db.exec('ROLLBACK');throw error;}
  return json({order:withOrderAudit(order)},201);
 }catch{return json({error:'Could not place this order. Retry the same request safely.'},400);}
}
export async function PATCH(request:NextRequest){
 if(!sameOrigin(request))return json({error:'Invalid request origin.'},403);
 if(request.nextUrl.searchParams.get('scope')==='trainer')return json({error:'Trainers can view orders but cannot change them.'},403);
 const actor=kitchenActor(request);if(!actor)return json({error:'Sign in before updating an order.'},401);
 try{
  const body=await request.json();if(typeof body.id!=='string')return json({error:'Choose an order.'},400);
  const row=readOrder(body.id);if(!row||Boolean(row.preview)!==actor.preview||!actor.staff&&row.ownerId!==actor.id)return json({error:'Order not found.'},404);
  const order=row.order;
  if(actor.staff&&body.status==='Unavailable')return json({error:'Only helpdesk can mark an order unavailable.'},403);
  if(actor.staff&&!isKitchenApproved(order))return json({error:'This order must be approved by helpdesk before the kitchen can change it.'},409);
  if(body.expectedStatus!==order.status||body.expectedUpdatedAt!==order.updatedAt)return json({error:'This order or its estimate changed. Refresh before updating it.',order:withOrderAudit(order)},409);
  if(!actor.staff&&['preparationMinutes','estimatedReadyAt','preparationStartedAt'].some(key=>Object.hasOwn(body,key)))return json({error:'Only kitchen staff can set preparation estimates.'},403);
  const estimateEdit=actor.staff&&order.status==='Preparing'&&body.status==='Preparing'&&body.preparationMinutes!==undefined;
  if(['estimatedReadyAt','preparationStartedAt'].some(key=>Object.hasOwn(body,key)))return json({error:'Ready times are calculated by the kitchen service.'},400);
  if(!estimateEdit&&!canMoveOrder(order.status,body.status as OrderStatus,actor.staff))return json({error:'This order cannot move to that status.'},409);
  if(body.status==='Preparing'&&actor.staff&&(!validPreparationMinutes(body.preparationMinutes)||order.serviceDate&&order.serviceDate>dateKey()))return json({error:'Choose 1–180 minutes and start preparation on the service day.'},400);
  if(body.status==='Unavailable'&&(typeof body.reason!=='string'||!body.reason.trim()||body.reason.length>300))return json({error:'Add a short reason for the member.'},400);
  const now=Math.max(Date.now(),Date.parse(order.updatedAt)+1),updatedAt=new Date(now).toISOString();
  const next:KitchenOrder={...order,status:body.status as OrderStatus,reason:body.status==='Unavailable'?body.reason.trim():'',updatedAt,...(body.status==='Preparing'&&actor.staff?{preparationMinutes:body.preparationMinutes,...(order.status==='Placed'?{preparationStartedAt:updatedAt}:{}),estimatedReadyAt:new Date(now+body.preparationMinutes*60000).toISOString()}:{})};
  const event:KitchenOrderEvent={id:randomUUID(),orderId:order.id,at:updatedAt,actorId:actor.id,actorName:actor.name,actorRole:actor.staff?'kitchen':'member',action:estimateEdit?'Estimate updated':'Status changed',fromStatus:order.status,toStatus:next.status,reason:next.reason,...(body.preparationMinutes===undefined?{}:{preparationMinutes:body.preparationMinutes})};
  const db=kitchenDb();db.exec('BEGIN IMMEDIATE');try{const result=db.prepare('UPDATE kitchen_orders SET payload=? WHERE id=? AND payload=?').run(JSON.stringify(next),order.id,JSON.stringify(order));if(!result.changes){db.exec('ROLLBACK');return json({error:'Another person updated this order. Refresh the queue.'},409);}appendOrderEvent(row.ownerId,actor.preview,event);db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}
  return json({order:withOrderAudit(next)});
 }catch{return json({error:'Could not update this order.'},400);}
}
