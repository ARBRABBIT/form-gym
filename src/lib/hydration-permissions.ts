import type {Store} from './model';
export function memberHydrationChanged(before:Store,after:Store){
 const dates=new Set([...Object.keys(before.nutrition),...Object.keys(after.nutrition)]);
 return [...dates].some(date=>(before.nutrition[date]?.water??0)!==(after.nutrition[date]?.water??0))||JSON.stringify(before.smartWaterBottle??null)!==JSON.stringify(after.smartWaterBottle??null);
}
export const hydrationPermissionError='Only the member can log water or manage bottle settings. Trainers can view hydration read-only.';
