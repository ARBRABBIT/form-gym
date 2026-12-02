import type {Store} from './model';
const forbidden=new Set(['__proto__','constructor','prototype']);
const plain=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const same=(a:unknown,b:unknown)=>JSON.stringify(a??null)===JSON.stringify(b??null);
/** Three-way merge, retaining edits/deletions and reporting contested leaves instead of guessing. */
export function mergeTrainerJournal(base:Store,local:Store,remote:Store):{data:Store;conflicts:string[]}{
 const conflicts:string[]=[];
 const merge=(b:unknown,l:unknown,r:unknown,path:string):unknown=>{
  if(path==='trainerChanges'||path==='memberChanges')return r; // Only the API can author the saved history.
  if(same(l,r))return l;
  if(same(l,b))return r;
  if(same(r,b))return l;
  if(plain(b)&&plain(l)&&plain(r)){
   const out:Record<string,unknown>={};
   for(const key of new Set([...Object.keys(b),...Object.keys(l),...Object.keys(r)]))if(!forbidden.has(key)){const value=merge(b[key],l[key],r[key],path?`${path}.${key}`:key);if(value!==undefined)out[key]=value;}
   return out;
  }
  if(Array.isArray(b)&&Array.isArray(l)&&Array.isArray(r)){
   const byId=[...b,...l,...r].every(value=>plain(value)&&typeof value.id==='string');
   if(byId){
    const ids=new Set([...r,...l,...b].map(value=>value.id as string));
    return [...ids].map(id=>merge(b.find(v=>v.id===id),l.find(v=>v.id===id),r.find(v=>v.id===id),`${path}[${id}]`)).filter(value=>value!==undefined);
   }
   // Positional set arrays can merge independently edited fields only if their structure agrees.
   if(b.length===l.length&&b.length===r.length)return b.map((value,index)=>merge(value,l[index],r[index],`${path}[${index}]`));
  }
  conflicts.push(path);return l;
 };
 return {data:merge(base,local,remote,'') as Store,conflicts};
}
export function trainerDraftKey(actor:string,member:string){return `form-trainer-pending-v1:${encodeURIComponent(actor)}:${encodeURIComponent(member)}`;}
export type TrainerPendingDraft={version:1;actor:string;member:string;at:string;base:Store;data:Store};
