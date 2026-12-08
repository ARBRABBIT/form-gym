'use client';
import {useCallback,useEffect,useState} from 'react';
/** Section-only URL state: safe to prerender, and restores refresh/Back/Forward. */
export function useWorkspaceSection<T extends string>(sections:readonly T[],fallback:T){
 const [section,setSection]=useState<T>(fallback);
 useEffect(()=>{const restore=()=>{const value=new URL(window.location.href).searchParams.get('section')?.toLowerCase();setSection(sections.find(item=>item.toLowerCase()===value)||fallback);};restore();window.addEventListener('popstate',restore);return()=>window.removeEventListener('popstate',restore);},[sections,fallback]);
 const select=useCallback((value:T)=>{if(!sections.includes(value))return;setSection(value);const url=new URL(window.location.href),next=value.toLowerCase();if(url.searchParams.get('section')===next)return;url.searchParams.set('section',next);window.history.pushState(null,'',`${url.pathname}${url.search}${url.hash}`);},[sections]);
 return [section,select] as const;
}
