import type {NutritionPlan} from './studio-workflows';
import {dateKey,formatDate} from './model';
export const orderStatuses=['Placed','Preparing','Ready','Collected','Cancelled','Unavailable'] as const;
export type OrderStatus=typeof orderStatuses[number];
export type KitchenOrderEvent={id:string;orderId:string;at:string;actorId:string;actorName:string;actorRole:'member'|'kitchen'|'helpdesk';action:'Placed'|'Status changed'|'Estimate updated'|'Approved'|'Declined';fromStatus:OrderStatus|null;toStatus:OrderStatus;reason:string;preparationMinutes?:number};
export type OrderApproval={state:'Pending'|'Approved'|'Declined';requestVersion?:string;decidedAt?:string;decidedBy?:string;reason?:string};
export type KitchenOrder={approval?:OrderApproval;id:string;memberName:string;mealId:string;mealName:string;description:string;mealTime:string;quantity:number;notes:string;status:OrderStatus;reason:string;createdAt:string;updatedAt:string;preview:boolean;serviceDate?:string;auditTrail?:KitchenOrderEvent[];source?:'assigned'|'menu';customizations?:import('./kitchen-menu').MealCustomisation[];preparationMinutes?:number;preparationStartedAt?:string;estimatedReadyAt?:string;demo?:boolean};
export const orderSearchTerm=(value:string)=>value.trim().replace(/^#\s*/,'').toLowerCase();
export const orderReference=(id:string)=>id.slice(0,6).toUpperCase();
export function orderApprovalState(order:KitchenOrder){return order.approval?.state||(order.status==='Placed'?'Pending':'Approved');}
export function orderDisplayStatus(order:KitchenOrder){return order.status==='Placed'&&orderApprovalState(order)==='Pending'?'Awaiting approval':order.approval?.state==='Declined'?'Declined by helpdesk':order.status;}
export function isKitchenApproved(order:KitchenOrder){return orderApprovalState(order)==='Approved';}
export const kitchenNext:Partial<Record<OrderStatus,OrderStatus>>={Placed:'Preparing',Preparing:'Ready',Ready:'Collected'};
export const orderAction:Partial<Record<OrderStatus,string>>={Placed:'Start preparing',Preparing:'Mark ready',Ready:'Mark collected'};
export function orderableMeals(plan:NutritionPlan|undefined){return (plan?.meals||[]).filter(meal=>meal.id&&meal.name.trim()&&meal.kitchenMeal).map(meal=>({...meal,description:meal.description.trim()||meal.kitchenMeal!.name}));}
export function validKitchenPlan(value:unknown):value is NutritionPlan{
 if(!value||typeof value!=='object')return false;
 const plan=value as NutritionPlan;
 return (plan.validFrom===undefined||validServiceDate(plan.validFrom))&&(plan.validUntil===undefined||validServiceDate(plan.validUntil))&&(!plan.validFrom||!plan.validUntil||plan.validUntil>=plan.validFrom)&&typeof plan.updated==='string'&&Array.isArray(plan.meals)&&plan.meals.length<=20&&plan.meals.every(meal=>meal&&['id','name','time','description'].every(key=>typeof meal[key as keyof typeof meal]==='string')&&meal.id.length<=100&&meal.name.length<=150&&meal.description.length<=1500&&(!meal.kitchenMeal||(typeof meal.kitchenMeal.menuItemId==='string'&&meal.kitchenMeal.menuItemId.length<=100&&(meal.kitchenMeal.menuVersion===undefined||typeof meal.kitchenMeal.menuVersion==='string'&&meal.kitchenMeal.menuVersion.length<=15000)&&(meal.kitchenMeal.description===undefined||typeof meal.kitchenMeal.description==='string'&&meal.kitchenMeal.description.length<=1500)&&typeof meal.kitchenMeal.name==='string'&&meal.kitchenMeal.name.length<=150&&!!meal.kitchenMeal.choices&&typeof meal.kitchenMeal.choices==='object'&&!Array.isArray(meal.kitchenMeal.choices)&&Object.keys(meal.kitchenMeal.choices).length<=6&&Object.entries(meal.kitchenMeal.choices).every(([key,value])=>key.length<=100&&typeof value==='string'&&value.length<=100))));
}
export function canMoveOrder(current:OrderStatus,next:OrderStatus,staff:boolean){return staff?kitchenNext[current]===next:current==='Placed'&&next==='Cancelled';}

export function validPreparationMinutes(value:unknown):value is number{return Number.isInteger(value)&&Number(value)>=1&&Number(value)<=180;}
export function preparationEstimate(order:KitchenOrder,now=Date.now()){
 if(order.status==='Placed'&&orderApprovalState(order)==='Pending')return{value:'Awaiting helpdesk approval',detail:'The helpdesk will review your order before it is sent to the kitchen.'};
 if(order.status==='Placed'&&order.approval?.state==='Approved')return order.serviceDate&&validServiceDate(order.serviceDate)&&order.serviceDate>dateKey(new Date(now))?{value:`Scheduled for ${formatDate(order.serviceDate,{day:'numeric',month:'short',year:'numeric'})}`,detail:'Approved by helpdesk. Preparation timing will appear on the pickup day.'}:{value:'Sent to kitchen',detail:'Approved by helpdesk. Preparation time appears when the kitchen starts your meal.'};
 if(order.status==='Placed'&&order.serviceDate&&validServiceDate(order.serviceDate)&&order.serviceDate>dateKey(new Date(now)))return{value:`Scheduled for ${formatDate(order.serviceDate,{day:'numeric',month:'short',year:'numeric'})}`,detail:'Preparation time will appear on the pickup day, once the kitchen starts your order.'};
 if(order.status==='Placed')return{value:'Awaiting kitchen confirmation',detail:'Preparation time will appear once the kitchen starts your order.'};
 if(order.status==='Ready')return{value:'Ready for pickup',detail:'Your meal is ready to collect from the gym kitchen.'};
 if(order.status!=='Preparing')return null;
 const readyAt=order.estimatedReadyAt?Date.parse(order.estimatedReadyAt):NaN;
 if(!Number.isFinite(readyAt))return{value:'Awaiting kitchen estimate',detail:'The kitchen has started your order and will confirm a ready time.'};
 const remaining=Math.ceil((readyAt-now)/60000);
 if(remaining<=0)return{value:'Taking a little longer',detail:'The estimated time has passed. Waiting for an update from the kitchen.'};
 return{value:`About ${remaining} min`,detail:`Estimated ready by ${new Date(readyAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}`};
}

export function validServiceDate(value:unknown):value is string{if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const stamp=new Date(`${value}T12:00:00Z`);return Number.isFinite(stamp.getTime())&&stamp.toISOString().slice(0,10)===value;}
