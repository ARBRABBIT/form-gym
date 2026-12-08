"use client";
import {Button} from './ui';
import KitchenMealVisual from './kitchen-meal-visual';
import {ArrowRight,CalendarDays,Clock3,ClipboardList,MoreVertical} from './icons';
import {dateKey,formatDate} from '@/lib/model';
import {addDays} from '@/lib/studio-workflows';
import {kitchenNext,orderAction,preparationEstimate,orderReference,type KitchenOrder,type OrderStatus} from '@/lib/kitchen';

export function pickupLabel(order:KitchenOrder,today=dateKey()){
 if(!order.serviceDate)return 'Not recorded';
 if(order.serviceDate===today)return 'Today';
 if(order.serviceDate===addDays(today,1))return 'Tomorrow';
 return formatDate(order.serviceDate,{day:'numeric',month:'short',year:'numeric'});
}
export default function KitchenOrderTicket({order,now,busy,blocked,onDetails,onAction}:{order:KitchenOrder;now:number;busy:boolean;blocked:boolean;onDetails:()=>void;onAction:(order:KitchenOrder,status:OrderStatus)=>void}){
 const historical=['Collected','Cancelled','Unavailable'].includes(order.status);
 const future=!!order.serviceDate&&order.serviceDate>dateKey(new Date(now)),next=kitchenNext[order.status],estimate=order.status==='Preparing'?preparationEstimate(order,now):null;
 return <article className={`kitchen-glass kitchen-order kitchen-ticket-card kitchen-order-${order.status.toLowerCase()}`} aria-label={`Order ${orderReference(order.id)}`}>
  <header><span className="kitchen-ticket">#{orderReference(order.id)}{order.demo&&<small className="kitchen-ticket-sample">Sample</small>}</span><span className="workflow-badge">{order.status}</span></header>
  <div className="kitchen-ticket-cover"><div className="kitchen-ticket-food"><KitchenMealVisual name={order.mealName} sample={!!order.demo||order.preview}/></div><span className="kitchen-ticket-quantity" aria-label={`${order.quantity} ${order.quantity===1?'portion':'portions'}`}>×{order.quantity} <small>{order.quantity===1?'portion':'portions'}</small></span></div>
  <div className="kitchen-ticket-body">
  <div className="kitchen-order-title"><h3>{order.mealName}</h3></div>
  <div className="kitchen-ticket-member-row"><span className="kitchen-ticket-member-name">{order.memberName}</span></div>
  <div className="kitchen-ticket-logistics"><div><span><CalendarDays size={14}/>Pickup</span><strong>{pickupLabel(order,dateKey(new Date(now)))}</strong></div><div><span><Clock3 size={14}/>Placed at</span><strong>{historical?new Date(order.createdAt).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'}):new Date(order.createdAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</strong></div></div>
  {!!order.customizations?.length&&<div className="kitchen-ticket-choices" aria-label="Meal customisations">{order.customizations.map((choice,index)=><span key={`${choice.label}-${index}`} title={`${choice.label}: ${choice.value}`} aria-label={`${choice.label}: ${choice.value}`}>{choice.value}</span>)}</div>}
  {order.notes&&<div className="kitchen-ticket-note"><ClipboardList size={16}/><p><span>Prep note</span>{order.notes}</p></div>}
  {order.reason&&<div className="kitchen-ticket-note"><ClipboardList size={16}/><p><span>Kitchen note</span>{order.reason}</p></div>}
  {estimate&&<div className="kitchen-ticket-eta" aria-label="Preparation estimate"><Clock3 size={16}/><strong>{estimate.value}</strong>{order.estimatedReadyAt&&Date.parse(order.estimatedReadyAt)>now&&<span>by {new Date(order.estimatedReadyAt).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span>}</div>}
  <footer className="kitchen-ticket-footer">{next?<Button disabled={busy||blocked||future} onClick={()=>onAction(order,next)}>{busy?'Updating…':future?`Scheduled for ${formatDate(order.serviceDate!,{day:'numeric',month:'short',year:'numeric'})}`:orderAction[order.status]}{!future&&<ArrowRight size={16}/>}</Button>:<span className="kitchen-ticket-complete">{order.status==='Collected'?'Picked up':order.status}</span>}<button type="button" className="kitchen-ticket-details" aria-label={`Order details ${orderReference(order.id)}`} title="Order details" onClick={onDetails}><MoreVertical size={20}/></button></footer>
  </div>
 </article>;
}
