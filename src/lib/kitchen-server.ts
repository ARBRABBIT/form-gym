import 'server-only';
import {createHash,randomBytes} from 'node:crypto';
import type {NextRequest} from 'next/server';
import {accountDb,currentAccount,KITCHEN_COOKIE} from './accounts';
import type {KitchenOrder} from './kitchen';
export function kitchenDb(){const db=accountDb();db.exec(`
 CREATE TABLE IF NOT EXISTS kitchen_preview_sessions(token TEXT PRIMARY KEY,scope TEXT NOT NULL,subject TEXT NOT NULL,name TEXT NOT NULL,expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS kitchen_orders(id TEXT PRIMARY KEY,ownerId TEXT NOT NULL,preview INTEGER NOT NULL,requestId TEXT NOT NULL,payload TEXT NOT NULL,UNIQUE(ownerId,preview,requestId));
 CREATE TABLE IF NOT EXISTS kitchen_menu(id TEXT PRIMARY KEY,preview INTEGER NOT NULL,payload TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS kitchen_order_events(id INTEGER PRIMARY KEY AUTOINCREMENT,orderId TEXT NOT NULL,ownerId TEXT NOT NULL,preview INTEGER NOT NULL,payload TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS kitchen_inventory(id TEXT PRIMARY KEY,preview INTEGER NOT NULL,payload TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS kitchen_inventory_movements(id INTEGER PRIMARY KEY AUTOINCREMENT,itemId TEXT NOT NULL,preview INTEGER NOT NULL,payload TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS kitchen_inventory_requests(preview INTEGER NOT NULL,requestId TEXT NOT NULL,payload TEXT NOT NULL,PRIMARY KEY(preview,requestId));
 CREATE INDEX IF NOT EXISTS kitchen_inventory_history ON kitchen_inventory_movements(itemId,preview,id);
 CREATE INDEX IF NOT EXISTS kitchen_inventory_scope ON kitchen_inventory(preview);
 CREATE INDEX IF NOT EXISTS kitchen_events_order ON kitchen_order_events(orderId,preview,id);
 CREATE INDEX IF NOT EXISTS kitchen_orders_owner ON kitchen_orders(ownerId,preview);
 `);return db;}
export const previewAvailable=()=>process.env.NEXT_PUBLIC_ACCOUNT_MODE!=='server'&&(process.env.NODE_ENV==='development'||process.env.FORM_ALLOW_KITCHEN_PREVIEW==='1');
const digest=(token:string)=>createHash('sha256').update(token).digest('hex');
export const previewCookie=(staff:boolean|'trainer')=>staff==='trainer'?'form-kitchen-preview-trainer':staff?'form-kitchen-preview-staff':'form-kitchen-preview-member';
export function previewSession(request:NextRequest,staff:boolean|'trainer'){if(!previewAvailable())return null;const token=request.cookies.get(previewCookie(staff))?.value;if(!token)return null;return kitchenDb().prepare('SELECT scope,subject,name FROM kitchen_preview_sessions WHERE token=? AND expires>?').get(digest(token),Date.now()) as {scope:string;subject:string;name:string}|undefined;}
export function makePreviewSession(staff:boolean|'trainer',subject:string,name:string){const token=randomBytes(32).toString('base64url'),db=kitchenDb();db.prepare('DELETE FROM kitchen_preview_sessions WHERE expires<?').run(Date.now());db.prepare('INSERT INTO kitchen_preview_sessions VALUES(?,?,?,?,?)').run(digest(token),staff==='trainer'?'trainer':staff?'kitchen':'member',subject,name,Date.now()+8*3600000);return token;}
export const KITCHEN_WORKSPACE_COOKIE='form-kitchen-workspace';
export function kitchenWorkspaceSession(request:NextRequest){
 const token=request.cookies.get(KITCHEN_WORKSPACE_COOKIE)?.value;if(!token)return null;
 const session=kitchenDb().prepare("SELECT subject,name FROM kitchen_preview_sessions WHERE token=? AND scope='kitchen-workspace' AND expires>?").get(digest(token),Date.now()) as {subject:string;name:string}|undefined;
 if(!session||!['live','preview'].includes(session.subject)||session.subject==='preview'&&!previewAvailable())return null;
 return {id:'kitchen-workstation',name:session.name,staff:true,preview:session.subject==='preview'};
}
export function makeKitchenWorkspaceSession(preview:boolean){
 const token=randomBytes(32).toString('base64url'),db=kitchenDb();
 db.prepare('DELETE FROM kitchen_preview_sessions WHERE expires<?').run(Date.now());
 db.prepare('INSERT INTO kitchen_preview_sessions VALUES(?,?,?,?,?)').run(digest(token),'kitchen-workspace',preview?'preview':'live','Kitchen workstation',Date.now()+8*3600000);
 return token;
}
export function kitchenActor(request:NextRequest){const staff=request.nextUrl.searchParams.get('scope')==='kitchen',preview=request.nextUrl.searchParams.get('preview')==='1';const workspace=staff?kitchenWorkspaceSession(request):null;if(workspace&&workspace.preview===preview)return workspace;if(preview){const session=previewSession(request,staff);if(!session||session.scope!==(staff?'kitchen':'member'))return null;return{id:session.subject,name:session.name,staff,preview};}const account=currentAccount(request,staff?KITCHEN_COOKIE:undefined);if(!account||account.role!==(staff?'kitchen':'member'))return null;return{id:account.id,name:account.name,staff,preview};}
export function readOrder(id:string){const row=kitchenDb().prepare('SELECT ownerId,preview,payload FROM kitchen_orders WHERE id=?').get(id) as {ownerId:string;preview:number;payload:string}|undefined;return row?{...row,order:JSON.parse(row.payload) as KitchenOrder}:null;}

export function orderAuditTrail(id:string,preview:boolean){return(kitchenDb().prepare('SELECT payload FROM kitchen_order_events WHERE orderId=? AND preview=? ORDER BY id').all(id,Number(preview)) as {payload:string}[]).map(row=>JSON.parse(row.payload) as import('./kitchen').KitchenOrderEvent);}
export function appendOrderEvent(ownerId:string,preview:boolean,event:import('./kitchen').KitchenOrderEvent){kitchenDb().prepare('INSERT INTO kitchen_order_events(orderId,ownerId,preview,payload) VALUES(?,?,?,?)').run(event.orderId,ownerId,Number(preview),JSON.stringify(event));}
export function withOrderAudit(order:KitchenOrder){return {...order,auditTrail:orderAuditTrail(order.id,order.preview)};}

export const HELPDESK_COOKIE='form-kitchen-helpdesk';
export function helpdeskSession(request:NextRequest){
 const token=request.cookies.get(HELPDESK_COOKIE)?.value;if(!token)return null;
 const row=kitchenDb().prepare("SELECT subject,name FROM kitchen_preview_sessions WHERE token=? AND scope='kitchen-helpdesk' AND expires>?").get(digest(token),Date.now()) as {subject:string;name:string}|undefined;
 if(!row||!['live','preview'].includes(row.subject)||row.subject==='preview'&&!previewAvailable())return null;
 return {id:'kitchen-helpdesk',name:row.name,preview:row.subject==='preview'};
}
export function makeHelpdeskSession(preview:boolean){
 const token=randomBytes(32).toString('base64url'),db=kitchenDb();
 db.prepare('DELETE FROM kitchen_preview_sessions WHERE expires<?').run(Date.now());
 db.prepare('INSERT INTO kitchen_preview_sessions VALUES(?,?,?,?,?)').run(digest(token),'kitchen-helpdesk',preview?'preview':'live','Helpdesk',Date.now()+8*3600000);return token;
}
