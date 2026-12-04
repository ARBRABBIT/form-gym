import type {OwnerSnapshot} from './owner-data';
import {coachingTasks} from './trainer-coaching';
import {TODAY} from './model';
import {addDays} from './studio-workflows';
export type OwnerNotice={id:string;title:string;body:string;source:string;personId?:string;section?:string;view:'Coaching'|'Kitchen'|'Memberships';date:string};
export function ownerNotifications(data:OwnerSnapshot,today=TODAY):OwnerNotice[]{
 const notices:OwnerNotice[]=[];
 for(const person of data.people.filter(person=>person.role==='member')){
  const journal=data.journals[person.id]?.data;if(!journal)continue;
  for(const task of coachingTasks(journal,today))notices.push({id:`coaching:${person.id}:${task.key}:${task.title}`,title:`${person.name} · ${task.title}`,body:task.detail,source:'Coaching',personId:person.id,section:task.view==='assessment'?'Assessment':task.view==='assignment'?'Workouts':task.view==='session'?'Sessions':'Progress',view:'Coaching',date:today});
  const membership=journal.studio?.membership;if(membership?.status==='Active'&&membership.renewal>=today&&membership.renewal<=addDays(today,7))notices.push({id:`membership:${person.id}:${membership.renewal}`,title:`${person.name} · renewal due`,body:`${membership.plan} renews ${membership.renewal}.`,source:'Membership',personId:person.id,view:'Memberships',date:membership.renewal});
 }
 for(const order of data.orders.filter(order=>['Placed','Preparing','Ready'].includes(order.status)||order.status==='Unavailable'&&order.updatedAt.slice(0,10)>=addDays(today,-7)))notices.push({id:`kitchen:${order.id}:${order.updatedAt}`,title:`${order.memberName} · ${order.status}`,body:`${order.mealName} · Pickup ${order.serviceDate||'date not recorded'}${order.reason?` · ${order.reason}`:''}`,source:'Kitchen',view:'Kitchen',date:order.updatedAt});
 return notices.sort((a,b)=>b.date.localeCompare(a.date));
}
