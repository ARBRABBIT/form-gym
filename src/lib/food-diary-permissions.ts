import type {Store} from './model';
/** Actual meals are trainer-managed; other nutrition fields keep their existing permissions. */
export function actualMealsChanged(before:Store,after:Store):boolean{
 const entries=(store:Store,date:string)=>Object.entries(store.nutrition?.[date]?.meals||{}).filter(([,foods])=>foods.length).sort(([a],[b])=>a.localeCompare(b)).map(([meal,foods])=>[meal,foods.map(food=>Object.entries(food).sort(([a],[b])=>a.localeCompare(b)))]);
 return [...new Set([...Object.keys(before.nutrition||{}),...Object.keys(after.nutrition||{})])].some(date=>JSON.stringify(entries(before,date))!==JSON.stringify(entries(after,date)));
}
export const foodDiaryPermissionError='Only the trainer can change meal entries. Members can view their food diary read-only.';
