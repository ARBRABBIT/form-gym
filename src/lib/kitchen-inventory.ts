export const inventoryUnits=['kg','g','L','ml','pcs'] as const;
export const inventoryCategories=['Produce','Protein','Dairy','Grains','Pantry','Packaging','Other'] as const;
export type InventoryUnit=typeof inventoryUnits[number];
export type InventoryItem={id:string;name:string;category:string;unit:InventoryUnit;quantity:number;minimum:number;supplier:string;expiresOn:string;archived:boolean;sample?:boolean;updatedAt:string};
export type InventoryAction='Restock'|'Use'|'Waste'|'Stock count'|'Details updated'|'Archived'|'Restored'|'Opening balance';
export type InventoryMovement={id:string;itemId:string;action:InventoryAction;before:number;after:number;delta:number;unit:InventoryUnit;note:string;actor:string;at:string};
export function validStockQuantity(value:unknown,unit:InventoryUnit){return typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=1000000&&Math.abs(value*1000-Math.round(value*1000))<0.000001&&(unit!=='pcs'||Number.isInteger(value));}
export const stockNumber=(value:number)=>value.toLocaleString('en-IN',{maximumFractionDigits:3});
export const stockState=(item:InventoryItem)=>item.archived?'Archived':item.quantity===0?'Out of stock':item.quantity<=item.minimum?'Low stock':'In stock';
export function expiryDue(item:InventoryItem,today:string){if(!item.expiresOn||item.archived)return false;const end=new Date(`${today}T12:00:00Z`);end.setUTCDate(end.getUTCDate()+7);return item.quantity>0&&item.expiresOn<=end.toISOString().slice(0,10);}
