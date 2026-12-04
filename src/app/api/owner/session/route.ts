import {NextRequest,NextResponse} from 'next/server';
import {currentAccount,deleteSession,OWNER_COOKIE} from '@/lib/accounts';
import {ownerPreview,openOwnerPreview,closeOwnerPreview,OWNER_PREVIEW_COOKIE} from '@/lib/owner-server';
import {previewAvailable} from '@/lib/kitchen-server';
import {seedKitchenMenu} from '@/lib/kitchen-menu-server';
import {sameOrigin} from '@/lib/whoop';
export const runtime='nodejs';
const json=(body:object,status=200)=>NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(request:NextRequest){const account=currentAccount(request,OWNER_COOKIE);return json({account:account?.role==='owner'?{id:account.id,name:account.name}:null,previewActive:ownerPreview(request),previewAvailable:previewAvailable()});}
export async function POST(request:NextRequest){if(!sameOrigin(request))return json({error:'Invalid request origin.'},403);if(!previewAvailable())return json({error:'Owner local preview is not enabled.'},403);seedKitchenMenu();const response=json({ok:true});response.cookies.set(OWNER_PREVIEW_COOKIE,openOwnerPreview(),{httpOnly:true,sameSite:'lax',secure:request.nextUrl.protocol==='https:',path:'/',maxAge:8*3600});return response;}
export async function DELETE(request:NextRequest){if(!sameOrigin(request))return json({error:'Invalid request origin.'},403);const preview=request.nextUrl.searchParams.get('preview')==='1';if(preview)closeOwnerPreview(request);else deleteSession(request,OWNER_COOKIE);const response=json({ok:true});response.cookies.set(preview?OWNER_PREVIEW_COOKIE:OWNER_COOKIE,'',{path:'/',maxAge:0});return response;}
