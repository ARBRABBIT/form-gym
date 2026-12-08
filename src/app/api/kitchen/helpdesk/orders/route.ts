import {NextRequest,NextResponse} from 'next/server';
import {randomUUID} from 'node:crypto';
import {appendOrderEvent,helpdeskSession,kitchenDb,readOrder,withOrderAudit} from '@/lib/kitchen-server';
import {orderApprovalState,isKitchenApproved,orderSearchTerm,type KitchenOrder,type KitchenOrderEvent} from '@/lib/kitchen';
import {sameOrigin} from '@/lib/whoop';
import {dateKey} from '@/lib/model';
export const runtime='nodejs';
const json=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
// Older unstarted orders also require review; work already in progress stays accepted.
const state="CASE WHEN json_extract(payload,'$.status')='Cancelled' THEN 'Cancelled' ELSE COALESCE(json_extract(payload,'$.approval.state'),CASE WHEN json_extract(payload,'$.status')='Placed' THEN 'Pending' ELSE 'Approved' END) END";
export async function GET(request:NextRequest){
 const actor=helpdeskSession(request);if(!actor)return json({error:'Open the helpdesk workspace first.'},401);
 const params=request.nextUrl.searchParams,view=params.get('view')||'Pending',search=orderSearchTerm(params.get('search')||''),pickup=params.get('pickup')||'all',cursor=params.get('before'),stage=params.get('stage')||'All';
 if(!['Pending','Approved','Declined','All'].includes(view)||!['All','Placed','Preparing','Ready','Completed'].includes(stage)||!['all','today','upcoming'].includes(pickup)||search.length>200||cursor!==null&&(!/^\d+$/.test(cursor)||!Number.isSafeInteger(Number(cursor))||Number(cursor)<1))return json({error:'Invalid order filter.'},400);
 const db=kitchenDb(),clauses=['preview=?'],values:(string|number)[]=[Number(actor.preview)];
 if(view!=='All'){clauses.push(`${state}=?`);values.push(view);}
 if(search){clauses.push("(instr(lower(json_extract(payload,'$.memberName')),lower(?))>0 OR instr(lower(json_extract(payload,'$.mealName')),lower(?))>0 OR instr(lower(id),lower(?))>0)");values.push(search,search,search);}
 if(pickup!=='all'){clauses.push(`json_extract(payload,'$.serviceDate')${pickup==='today'?'=':'>'}?`);values.push(dateKey());}
 if(stage!=='All'){clauses.push("json_extract(payload,'$.status')=?");values.push(stage==='Completed'?'Collected':stage);}
 const matchingTotal=(db.prepare(`SELECT COUNT(*) AS total FROM kitchen_orders WHERE ${clauses.join(' AND ')}`).get(...values) as {total:number}).total;
 if(cursor){clauses.push('rowid<?');values.push(Number(cursor));}
 const rows=db.prepare(`SELECT rowid,payload FROM kitchen_orders WHERE ${clauses.join(' AND ')} ORDER BY rowid DESC LIMIT 51`).all(...values) as {rowid:number;payload:string}[];
 const counts=Object.fromEntries((db.prepare(`SELECT ${state} AS state,COUNT(*) AS total FROM kitchen_orders WHERE preview=? GROUP BY state`).all(Number(actor.preview)) as {state:string;total:number}[]).map(row=>[row.state,row.total]));
 const page=rows.slice(0,50);return json({orders:page.map(row=>withOrderAudit(JSON.parse(row.payload))),counts,matchingTotal,nextCursor:rows.length>50?String(page.at(-1)!.rowid):null,syncedAt:new Date().toISOString()});
}
export async function PATCH(request:NextRequest){
 if(!sameOrigin(request))return json({error:'Invalid request origin.'},403);
 const actor=helpdeskSession(request);if(!actor)return json({error:'Open the helpdesk workspace first.'},401);
 try{
  const body=await request.json();if(typeof body.id!=='string'||!['Approved','Declined','Unavailable'].includes(body.decision))return json({error:'Choose an order and approval decision.'},400);
  const row=readOrder(body.id);if(!row||!!row.preview!==actor.preview)return json({error:'Order not found.'},404);
  const order=row.order;
  const unavailable=body.decision==='Unavailable';
  // A repeated successful decision is safe, but conflicting decisions are rejected.
  if(!unavailable&&order.approval?.state===body.decision&&body.expectedUpdatedAt===order.approval?.requestVersion)return json({order:withOrderAudit(order)});
  if(body.expectedUpdatedAt!==order.updatedAt||(unavailable?(!isKitchenApproved(order)||!['Placed','Preparing'].includes(order.status)):order.status!=='Placed'||orderApprovalState(order)!=='Pending'))return json({error:'This order changed or was already reviewed. Refresh the dashboard.',order:withOrderAudit(order)},409);
  if((body.decision==='Declined'||unavailable)&&(typeof body.reason!=='string'||!body.reason.trim()||body.reason.trim().length>300))return json({error:'Add a reason of up to 300 characters for the member.'},400);
  const updatedAt=new Date(Math.max(Date.now(),Date.parse(order.updatedAt)+1)).toISOString(),reason=body.decision==='Declined'||unavailable?body.reason.trim():'';
  const next:KitchenOrder={...order,updatedAt,status:body.decision==='Declined'||unavailable?'Unavailable':'Placed',reason,...(!unavailable?{approval:{state:body.decision as 'Approved'|'Declined',decidedAt:updatedAt,decidedBy:actor.name,reason,requestVersion:order.updatedAt}}:{})};
  const event:KitchenOrderEvent={id:randomUUID(),orderId:order.id,at:updatedAt,actorId:actor.id,actorName:actor.name,actorRole:'helpdesk',action:unavailable?'Status changed':body.decision==='Approved'?'Approved':'Declined',fromStatus:order.status,toStatus:next.status,reason};
  const db=kitchenDb();db.exec('BEGIN IMMEDIATE');try{const changed=db.prepare('UPDATE kitchen_orders SET payload=? WHERE id=? AND payload=?').run(JSON.stringify(next),order.id,JSON.stringify(order));if(!changed.changes){db.exec('ROLLBACK');return json({error:'Another person updated this order. Refresh the dashboard.'},409);}appendOrderEvent(row.ownerId,actor.preview,event);db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}
  return json({order:withOrderAudit(next)});
 }catch{return json({error:'Could not save the approval decision.'},400);}
}
export async function POST(request:NextRequest){
 if(!sameOrigin(request))return json({error:'Invalid request origin.'},403);
 const actor=helpdeskSession(request);if(!actor?.preview)return json({error:'Sample orders are available in local preview only.'},403);
 const db=kitchenDb(),now=new Date().toISOString();let inserted=0;
 const samples=[['Arjun Sharma','Paneer & quinoa bowl','No peanuts. Keep dressing on the side.'],['Meera Iyer','Breakfast protein bowl','Use lactose-free yogurt.'],['Rohan Patel','Grilled chicken bowl','Mild seasoning, please.']];
 db.exec('BEGIN IMMEDIATE');try{samples.forEach(([name,meal,notes],index)=>{const order:KitchenOrder={id:randomUUID(),memberName:name,mealId:`helpdesk-sample-${index}`,mealName:meal,description:'Sample meal for the helpdesk approval flow.',mealTime:'13:00',quantity:index===2?2:1,notes,status:'Placed',approval:{state:'Pending'},reason:'',createdAt:now,updatedAt:now,serviceDate:dateKey(),preview:true,demo:true};const result=db.prepare('INSERT OR IGNORE INTO kitchen_orders VALUES(?,?,?,?,?)').run(order.id,'helpdesk-demo',1,`helpdesk-sample-v1-${index}`,JSON.stringify(order));if(result.changes){inserted++;appendOrderEvent('helpdesk-demo',true,{id:randomUUID(),orderId:order.id,at:now,actorId:'helpdesk-demo-member',actorName:name,actorRole:'member',action:'Placed',fromStatus:null,toStatus:'Placed',reason:''});}});db.exec('COMMIT');return json({inserted});}catch{db.exec('ROLLBACK');return json({error:'Could not load sample orders.'},500);}
}
