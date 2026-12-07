"use client";
import {useEffect,useState} from 'react';
import {preparationEstimate,type KitchenOrder} from '@/lib/kitchen';
import {Clock3} from './icons';
export default function OrderPreparationEstimate({order}:{order:KitchenOrder}){
 const [now,setNow]=useState(()=>Date.now());
 useEffect(()=>{if(!['Preparing','Placed'].includes(order.status))return;const timer=setInterval(()=>setNow(Date.now()),15000);return()=>clearInterval(timer);},[order.status]);
 useEffect(()=>setNow(Date.now()),[order.updatedAt]);
 const estimate=preparationEstimate(order,now);if(!estimate)return null;
 return <div className="kitchen-estimate" aria-label="Preparation estimate"><Clock3 size={20}/><div><span>Preparation estimate</span><strong>{estimate.value}</strong><p>{estimate.detail}</p></div></div>;
}
