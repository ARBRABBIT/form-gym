"use client";
import {useEffect,useState} from 'react';
import {emptyHealth,sampleHealth,type HealthMetrics} from '@/lib/health';
export function useWearableHealth({date,sampleData=false,memberId,enabled=true}:{date:string;sampleData?:boolean;memberId?:string;enabled?:boolean}){
 const scope=JSON.stringify([date,memberId,sampleData]);
 const [snapshot,setSnapshot]=useState<{scope:string;health:HealthMetrics}>(()=>({scope,health:emptyHealth(date)}));
 const setHealth=(health:HealthMetrics)=>setSnapshot({scope,health});
 const [loading,setLoading]=useState(true),[error,setError]=useState(''),[refresh,setRefresh]=useState(0);
  useEffect(() => {
    if (!enabled) return;
    if (sampleData) {
      setHealth(sampleHealth(date));
      setLoading(false);
      setError("");
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setHealth(emptyHealth(date));
    const timezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
    fetch(
      `/api/whoop/metrics?${new URLSearchParams({ date: date, timezone, ...(memberId ? { memberId: memberId } : {}) })}`,
      { cache: "no-store", signal: controller.signal },
    )
      .then(async (response) => {
        const body = await response.json();
        if (controller.signal.aborted) return;
        if (body.date !== date) throw new Error();
        if (!response.ok) {
          setHealth({
            ...emptyHealth(date, body.configured, body.connected),
          });
          setError(
            body.error === "reconnect"
              ? "WHOOP needs to be reconnected."
              : "WHOOP couldn’t sync. Your journal entries are still here.",
          );
          return;
        }
        setHealth(body);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Couldn’t check WHOOP. Try refreshing when you’re online.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [date, refresh, sampleData, memberId, enabled]);
 return {health:snapshot.scope===scope?snapshot.health:emptyHealth(date),loading,error,setRefresh};
}
