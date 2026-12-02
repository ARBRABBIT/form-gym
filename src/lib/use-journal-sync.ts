"use client";
import { journalFetch, LOCAL_ACCOUNTS } from "@/lib/local-journal-api";
import { useCallback, useEffect, useRef, useState } from "react";
import {validJournal} from "./journal-validation";
import {mergeTrainerJournal,trainerDraftKey,type TrainerPendingDraft} from "./trainer-sync";
import type { Store } from "./model";
const pendingSaves = new Set<() => Promise<boolean>>();
export async function flushAllJournals() {
  const results = await Promise.all([...pendingSaves].map((save) => save()));
  return results.every(Boolean);
}
const encoded = (value: unknown) => JSON.stringify(value ?? null);
export function useJournalSync(id?: string, enabled = true, trainerActor?: string) {
  const [data, setData] = useState<Store | null>(null);
  const [loadedId, setLoadedId] = useState<string | undefined>(undefined);
  const [status, setStatus] = useState("Opening saved journal…");
  const [conflict, setConflict] = useState<Store | null>(null);
  const [error, setError] = useState(false);
  const current = useRef<Store | null>(null),
    base = useRef<Store | null>(null),
    busy = useRef(false),
    blocked = useRef(false);
  const persist = useRef<()=>void>(()=>{});
  const cacheFailed = useRef(false);
  const runner = useRef<(() => Promise<void>) | null>(null);
  const flush = useCallback(async () => {
    while (busy.current)
      await new Promise((resolve) => setTimeout(resolve, 30));
    await runner.current?.();
    return (
      !blocked.current && encoded(current.current) === encoded(base.current)
    );
  }, []);
  const endpoint = `/api/journal${id ? `?memberId=${encodeURIComponent(id)}` : ""}`;
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    current.current = null;
    base.current = null;
    blocked.current = false;
    busy.current = false;
    setData(null);
    setConflict(null);
    setError(false);
    const cacheKey=trainerActor&&id?trainerDraftKey(trainerActor,id):null;
    cacheFailed.current=false;
    persist.current=()=>{
      if(!cacheKey||!base.current||!current.current)return;
      try{
        if(encoded(current.current)===encoded(base.current))localStorage.removeItem(cacheKey);
        else {const pending:TrainerPendingDraft={version:1,actor:trainerActor!,member:id!,at:new Date().toISOString(),base:base.current,data:current.current};localStorage.setItem(cacheKey,JSON.stringify(pending));}
        cacheFailed.current=false;
      }catch{cacheFailed.current=true;}
    };
    if(cacheKey){try{
      const raw=localStorage.getItem(cacheKey),pending=raw?JSON.parse(raw) as TrainerPendingDraft:null;
      if(pending?.version===1&&pending.actor===trainerActor&&pending.member===id&&validJournal(pending.base)&&validJournal(pending.data)){
        base.current=pending.base;current.current=pending.data;setData(pending.data);setLoadedId(id);setStatus('Recovered pending journal changes. Checking access and syncing…');
      }
    }catch{setStatus('Could not recover the pending draft. Opening the saved journal…');}}
    const tick = async () => {
      if (busy.current || blocked.current) return;
      busy.current = true;
      try {
        const snapshot = current.current;
        const changes =
          snapshot && base.current
            ? Object.keys({ ...base.current, ...snapshot })
                .filter(
                  (key) =>
                    !["account", "sampleData", "memberJournals", "trainerChanges", "memberChanges"].includes(
                      key,
                    ) &&
                    encoded(base.current![key as keyof Store]) !==
                      encoded(snapshot[key as keyof Store]),
                )
                .map((key) => ({
                  key,
                  before: base.current![key as keyof Store] ?? null,
                  after: snapshot[key as keyof Store] ?? null,
                }))
            : [];
        persist.current();
        const response = await journalFetch(
          endpoint,
          changes.length
            ? {
                method: "PATCH",
                signal: AbortSignal.timeout(12000),
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ changes }),
              }
            : { cache: "no-store", signal: AbortSignal.timeout(12000) },
        );
        const body = await response.json();
        if (!active) return;
        if (response.status === 401 || response.status === 403 || response.status === 404) {
          blocked.current = true;
          if(cacheKey){try{localStorage.removeItem(cacheKey);}catch{}}
          current.current = null;
          base.current = null;
          setData(null);
          setStatus(body.error);
          setError(true);
          return;
        }
        if (response.status === 409) {
          if(trainerActor&&base.current&&current.current&&validJournal(body.data)){
            const result=mergeTrainerJournal(base.current,current.current,body.data);
            if(!result.conflicts.length){base.current=body.data;current.current=result.data;setData(result.data);setLoadedId(id);setError(false);setStatus('Merged independent edits. Saving your changes…');persist.current();return;}
            setStatus(`Conflicting edits in ${result.conflicts.length} field${result.conflicts.length===1?'':'s'}. Your draft is retained for review.`);
          }
          blocked.current = true;
          setConflict(body.data);
          if(!trainerActor)setStatus(body.error);
          persist.current();
          setError(true);
          return;
        }
        if (!response.ok || !body.data)
          throw new Error(
            body.error ||
              "Unable to sync. Your changes remain on screen; retrying.",
          );
        // Keep edits made while this request was in flight, and merge unrelated remote changes.
        const latest = current.current;
        let next = { ...body.data } as Store;
        if(trainerActor&&snapshot&&latest){
          const merged=mergeTrainerJournal(snapshot,latest,body.data);
          next=merged.data;
          if(merged.conflicts.length){
            blocked.current=true;setConflict(body.data);setError(true);
            setStatus('The saved journal and your in-flight edit overlap. Review the versions before continuing.');
            current.current=next;setData(next);persist.current();return;
          }
        } else if (snapshot && latest)
          for (const key of Object.keys(latest) as (keyof Store)[])
            if (encoded(latest[key]) !== encoded(snapshot[key]))
              Object.assign(next, { [key]: latest[key] });
        setLoadedId(id);
        base.current = body.data;
        if (encoded(current.current) !== encoded(next)) {
          current.current = next;
          setData(next);
        }
        persist.current();
        setError(false);
        setStatus(
          encoded(current.current) !== encoded(base.current)
            ? "Saving changes…"
            : changes.length
              ? (LOCAL_ACCOUNTS ? "Saved in this browser" : "All changes saved")
              : (LOCAL_ACCOUNTS ? "Saved in this browser" : "Up to date"),
        );
      } catch (error) {
        if (active) {
          setError(true);
          setStatus(
            trainerActor&&current.current&&base.current&&encoded(current.current)!==encoded(base.current)
              ? cacheFailed.current?'Offline draft could not be stored. Keep this page open and free browser storage before leaving.':'Unable to sync. Your changes are saved on this device and will retry automatically.'
              : error instanceof Error?error.message:'Unable to sync. Retrying…',
          );
        }
      } finally {
        if (active) busy.current = false;
      }
    };
    runner.current = tick;
    pendingSaves.add(flush);
    void tick();
    const interval = setInterval(tick, 1500);
    const unload = (event: BeforeUnloadEvent) => {
      if (encoded(current.current) !== encoded(base.current)) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", unload);
    const focus = () => void tick();
    window.addEventListener("focus", focus);
    if(trainerActor)window.addEventListener("online",focus);
    return () => {
      active = false;
      runner.current = null;
      persist.current=()=>{};
      pendingSaves.delete(flush);
      clearInterval(interval);
      window.removeEventListener("beforeunload", unload);
      window.removeEventListener("focus", focus);
      window.removeEventListener("online",focus);
    };
  }, [endpoint, enabled, flush, trainerActor]);
  const update = useCallback((fn: (s: Store) => Store) => {
    if (!current.current) return;
    const next = fn(current.current);
    current.current = next;
    setData(next);
    persist.current();
    setStatus("Saving changes…");
    void runner.current?.();
  }, []);
  const resolve = useCallback(
    (keepLocal: boolean) => {
      if (!conflict) return;
      if(trainerActor&&keepLocal&&base.current&&current.current){
        current.current=mergeTrainerJournal(base.current,current.current,conflict).data;setData(current.current);
      }
      base.current = conflict;
      if (!keepLocal) {
        current.current = conflict;
        setData(conflict);
      }
      persist.current();
      setConflict(null);
      blocked.current = false;
      setError(false);
      setStatus(
        keepLocal ? "Saving your reviewed version…" : "Saved version loaded",
      );
    },
    [conflict,trainerActor],
  );
  return {
    data: loadedId === id ? data : null,
    update,
    status,
    error,
    conflict,
    resolve,
    flush,
  };
}
