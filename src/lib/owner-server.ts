import 'server-only';
import {createHash,randomBytes} from 'node:crypto';
import type {NextRequest} from 'next/server';
import {currentAccount,OWNER_COOKIE} from './accounts';
import {kitchenDb,previewAvailable} from './kitchen-server';
export const OWNER_PREVIEW_COOKIE='form-owner-preview';
const digest=(token:string)=>createHash('sha256').update(token).digest('hex');
export function ownerPreview(request:NextRequest){if(!previewAvailable())return false;const token=request.cookies.get(OWNER_PREVIEW_COOKIE)?.value;if(!token)return false;return !!kitchenDb().prepare("SELECT 1 FROM kitchen_preview_sessions WHERE token=? AND scope='owner' AND expires>?").get(digest(token),Date.now());}
export function openOwnerPreview(){const token=randomBytes(32).toString('base64url');kitchenDb().prepare('INSERT INTO kitchen_preview_sessions VALUES(?,?,?,?,?)').run(digest(token),'owner','local-owner','Local owner',Date.now()+8*3600000);return token;}
export function ownerAllowed(request:NextRequest){return request.nextUrl.searchParams.get('preview')==='1'?ownerPreview(request):currentAccount(request,OWNER_COOKIE)?.role==='owner';}

export function closeOwnerPreview(request:NextRequest){const token=request.cookies.get(OWNER_PREVIEW_COOKIE)?.value;if(token)kitchenDb().prepare("DELETE FROM kitchen_preview_sessions WHERE token=? AND scope='owner'").run(digest(token));}
