"use client";
import KitchenMealVisual from './kitchen-meal-visual';
type LiveStatus='Placed'|'Preparing'|'Ready';
export default function KitchenServiceOverview({counts,loaded,now}:{counts:Record<LiveStatus,number>;loaded:boolean;now:number}){
 const total=counts.Placed+counts.Preparing+counts.Ready;
 return <section className="kitchen-pass-overview" aria-label="Kitchen service"><div className="kitchen-pass-banner"><div className="kitchen-pass-copy"><h1>Kitchen service</h1><div className="kitchen-pass-total" role="img" aria-label={loaded?`${total} live orders: ${counts.Placed} placed, ${counts.Preparing} preparing, ${counts.Ready} ready`:'Loading live orders'}><strong aria-hidden="true">{loaded?total:'—'}</strong><span aria-hidden="true">Live orders</span></div><p>{new Date(now).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}</p></div><div className="kitchen-pass-food" aria-hidden="true"><KitchenMealVisual name="Paneer & quinoa bowl" sample decorative/></div></div></section>;
}
