import {NextRequest,NextResponse} from 'next/server';
import {HELPDESK_COOKIE,helpdeskSession,makeHelpdeskSession,previewAvailable} from '@/lib/kitchen-server';
import {seedKitchenMenu} from '@/lib/kitchen-menu-server';
import {sameOrigin} from '@/lib/whoop';
export const runtime='nodejs';
const json=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(request:NextRequest){return json({workspace:helpdeskSession(request)});}
export async function POST(request:NextRequest){
 if(!sameOrigin(request))return json({error:'Invalid request origin.'},403);
 const preview=previewAvailable();if(preview)seedKitchenMenu();
 const response=json({workspace:{id:'kitchen-helpdesk',name:'Helpdesk',preview}});
 response.cookies.set(HELPDESK_COOKIE,makeHelpdeskSession(preview),{httpOnly:true,sameSite:'lax',secure:request.nextUrl.protocol==='https:',path:'/',maxAge:8*3600});return response;
}
