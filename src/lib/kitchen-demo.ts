import 'server-only';
import {randomUUID} from 'node:crypto';
import {kitchenDb} from './kitchen-server';
import type {KitchenOrder,OrderStatus} from './kitchen';
const samples:{member:string;meal:string;description:string;time:string;quantity:number;status:OrderStatus;notes:string;minutes:number;reason?:string}[]=[
 {member:'Arjun Sharma',meal:'Protein breakfast bowl',description:'Oats, Greek yogurt, banana and chia seeds. Serve the fruit on the side.',time:'08:00',quantity:1,status:'Placed',notes:'No peanuts. Please check the ingredients before preparing.',minutes:3},
 {member:'Meera Iyer',meal:'Paneer & quinoa lunch',description:'Grilled paneer, quinoa and steamed seasonal vegetables with mint yogurt.',time:'13:00',quantity:1,status:'Placed',notes:'Mild seasoning. Pack the dressing separately.',minutes:6},
 {member:'Rohan Patel',meal:'Chicken & rice bowl',description:'Grilled chicken, brown rice, broccoli and roasted carrots.',time:'13:00',quantity:2,status:'Preparing',notes:'One portion without chili. Label the two boxes separately.',minutes:12},
 {member:'Ananya Rao',meal:'Post-workout smoothie',description:'Milk, banana, oats and the protein powder specified in the assigned meal.',time:'10:30',quantity:1,status:'Ready',notes:'Use lactose-free milk as noted in the meal instructions.',minutes:16},
 {member:'Kabir Singh',meal:'Lentil & rice lunch',description:'Yellow lentil dal, rice, sautéed spinach and cucumber salad.',time:'13:00',quantity:1,status:'Ready',notes:'Keep the salad in a separate container.',minutes:20},
 {member:'Sara Ali',meal:'Egg & toast breakfast',description:'Two eggs, wholegrain toast, sautéed mushrooms and a small fruit bowl.',time:'08:30',quantity:1,status:'Collected',notes:'Eggs fully cooked, please.',minutes:32},
 {member:'Vikram Shah',meal:'Roasted vegetable wrap',description:'Wholegrain wrap with roasted vegetables, hummus and salad greens.',time:'19:00',quantity:1,status:'Unavailable',notes:'No onion.',minutes:25,reason:'Wholegrain wraps are unavailable. Please contact your trainer before choosing a substitute.'},
 {member:'Nisha Gupta',meal:'Yogurt & fruit snack',description:'Plain yogurt, seasonal berries and a small portion of granola.',time:'16:00',quantity:1,status:'Cancelled',notes:'Granola in a separate cup.',minutes:18},
];
export function seedKitchenDemoOrders(){
 const db=kitchenDb(),now=Date.now();let inserted=0;
 db.exec('BEGIN IMMEDIATE');
 try{samples.forEach((sample,index)=>{const createdAt=new Date(now-sample.minutes*60000).toISOString(),order:KitchenOrder={id:randomUUID(),memberName:sample.member,mealId:`demo-meal-${index+1}`,mealName:sample.meal,description:sample.description,mealTime:sample.time,quantity:sample.quantity,notes:sample.notes,status:sample.status,reason:sample.reason||'',createdAt,updatedAt:createdAt,preview:true,demo:true};const result=db.prepare('INSERT OR IGNORE INTO kitchen_orders VALUES(?,?,?,?,?)').run(order.id,'kitchen-demo',1,`sample-v1-${index+1}`,JSON.stringify(order));inserted+=Number(result.changes);});db.exec('COMMIT');return{inserted,total:samples.length};}
 catch(error){db.exec('ROLLBACK');throw error;}
}
