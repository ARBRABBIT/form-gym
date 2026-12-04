import {NextRequest,NextResponse} from 'next/server';
import {kitchenActor} from '@/lib/kitchen-server';
import {seedKitchenDemoOrders} from '@/lib/kitchen-demo';
import {sameOrigin} from '@/lib/whoop';
export const runtime='nodejs';
const json=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:NextRequest){if(!sameOrigin(request))return json({error:'Invalid request origin.'},403);const actor=kitchenActor(request);if(!actor?.staff||!actor.preview)return json({error:'Sample orders are available only in the kitchen local preview.'},403);try{return json(seedKitchenDemoOrders());}catch{return json({error:'Could not load sample orders. Please try again.'},500);}}
