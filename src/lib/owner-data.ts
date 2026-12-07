import type {Store} from './model';
import type {KitchenMenuItem} from './kitchen-menu';
import type {KitchenOrder} from './kitchen';
export type OwnerPerson={id:string;name:string;email:string;role:'member'|'trainer'|'kitchen'|'owner';wearableConnected?:boolean};
export type OwnerJournal={data:Store;revision:number;updatedAt?:string|null;updatedBy?:string|null};
export type OwnerOrder=KitchenOrder&{memberAccountId:string};
export type OwnerTrainerProfile={bio:string;specialities:string[];qualifications:string[];experienceYears:number;joined:string;availability:string[];notes:string};
export type OwnerSnapshot={trainerProfiles?:Record<string,OwnerTrainerProfile>;people:OwnerPerson[];links:[string,string][];journals:Record<string,OwnerJournal>;menu:KitchenMenuItem[];orders:OwnerOrder[];kitchenEvents?:import('./kitchen').KitchenOrderEvent[];changes:{id:number;accountId:string;actorId:string;fields:string;at:string}[];syncedAt:string;preview:boolean};
