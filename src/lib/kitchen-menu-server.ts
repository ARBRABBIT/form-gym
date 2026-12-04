import 'server-only';
import {kitchenDb} from './kitchen-server';
import {sampleKitchenMenu,type KitchenMenuItem} from './kitchen-menu';
export function menuItems(preview:boolean){return(kitchenDb().prepare('SELECT payload FROM kitchen_menu WHERE preview=? ORDER BY rowid').all(Number(preview)) as {payload:string}[]).map(row=>JSON.parse(row.payload) as KitchenMenuItem);}
export function menuItem(id:string,preview:boolean){const row=kitchenDb().prepare('SELECT payload FROM kitchen_menu WHERE id=? AND preview=?').get(id,Number(preview)) as {payload:string}|undefined;return row?JSON.parse(row.payload) as KitchenMenuItem:null;}
export function seedKitchenMenu(){const db=kitchenDb();for(const sample of sampleKitchenMenu){const item:KitchenMenuItem={...sample,updatedAt:new Date().toISOString()};db.prepare('INSERT OR IGNORE INTO kitchen_menu VALUES(?,?,?)').run(item.id,1,JSON.stringify(item));}}
