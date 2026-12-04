"use client";
import {SuggestedInput,servingOptions,CircleChoice} from "./selection-controls";
import {sharedBodyReading,writeBodyMeasurement,bodyReadingSource,machineWeight,machineWeightHistory,bodyReadings} from "@/lib/body-readings";
import {agreedGoal} from "@/lib/goal-permissions";
import {workspace} from "./member-studio";
import { useState, useEffect } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  GlassWater,
  MoreVertical,
  Plus,
  Trash2,
} from "./icons";
import { playFeedback } from "@/lib/interaction-feedback";
import WaterCard from "./water-card";
import {WearableActivityCards} from "./daily-activity-cards";
import type {HealthMetrics} from "@/lib/health";
import type { ScreenProps } from "./journal-app";
import {
  TODAY,
  monthlyGoals,
  daysInMonth,
  formatDate,
  monthLabel,
  measurements,
  meals,
  uid,
  emptyNutrition,
  totalNutrition,
  type Food,
  type Store,
} from "@/lib/model";
import {
  Button,
  Field,
  TextArea,
  Section,
  PageHeading,
  Sheet,
  AddButton,
} from "./ui";
import { MiniCalendar } from "./overview";
import MonthPicker from "./month-picker";
import BodyComparison from "./body-comparison";
import { previousMeasurementMonth } from "@/lib/measurement-comparison";
const monthField = (p: ScreenProps) => (
  <MonthPicker
    label="Month and year"
    value={p.data.month}
    onChange={(v) => v && p.update((s) => ({ ...s, month: v }))}
  />
);
const back = (p: ScreenProps) => () => p.navigate("overview");
function SaveJournal({
  p,
  label = "Save changes",
}: {
  p: ScreenProps;
  label?: string;
}) {
  return (
    <div className="form-actions">
      <span>
        {p.trainerMode
          ? "Shared with the member. Changes appear in both views."
          : "Your linked trainer can review and update these entries."}
      </span>
      <Button
        onClick={() => p.update((s) => ({ ...s }), "Journal changes saved")}
      >
        <Check size={16} />
        {label}
      </Button>
    </div>
  );
}
export function Planner(p: ScreenProps) {
  return (
    <>
      <PageHeading
        title="Monthly planner"
        description="Daily notes and trainer-assigned monthly priorities."
        back={back(p)}
      />
      <Section title="Agreed training goal">
        <p>{agreedGoal(p.data)||'Your trainer has not agreed a training goal yet.'}</p>
        <p className="helper">Set with your trainer during the assessment. Monthly priorities below do not change this goal.</p>
        <Button variant="secondary" onClick={()=>p.navigate(p.trainerMode?'assessment-review':'assessment')}>{p.trainerMode?'Review assessment':'View assessment'}</Button>
      </Section>
      <PlannerContent p={p} />
    </>
  );
}
function PlannerContent({ p }: { p: ScreenProps }) {
  const { data, update } = p;
  const [open, setOpen] = useState(""),
    [note, setNote] = useState("");
  const offset = new Date(data.month + "-01T12:00:00").getDay();
  return (
    <>
      <div className="month-control">{monthField(p)}</div>
      <Section title={monthLabel(data.month)}>
        <div className="full-calendar">
          <div className="calendar-weekdays">
            {[
              "Sunday",
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
            ].map((d) => (
              <span key={d}>
                <span className="desktop-only">{d}</span>
                <span className="mobile-only">{d.slice(0, 1)}</span>
              </span>
            ))}
          </div>
          <div className="calendar-cells">
            {Array.from({ length: offset }, (_, i) => (
              <span className="blank-cell" key={i} />
            ))}
            {Array.from({ length: daysInMonth(data.month) }, (_, i) => {
              const key = `${data.month}-${String(i + 1).padStart(2, "0")}`;
              return (
                <button
                  key={key}
                  className={key === TODAY ? "today" : ""}
                  onClick={() => {
                    setNote(data.planner[key] || "");
                    setOpen(key);
                  }}
                >
                  <strong>{i + 1}</strong>
                  {data.planner[key] && (
                    <>
                      <span className="calendar-note">{data.planner[key]}</span>
                      <i className="calendar-note-dot" />
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </Section>
      <section
        className="monthly-goal-section"
        aria-label="Monthly priorities"
      >
        <h2>Monthly priorities</h2>
        <p className="section-description">
          {p.trainerMode
            ? "Set the member’s priorities for this month. These support the agreed training goal."
            : "Set by your trainer · Read-only. Your trainer updates these monthly priorities."}
        </p>
        <div className="monthly-goal-cards">
          {monthlyGoals(data).map((g, i) => (
            <article
              className={`monthly-goal-card goal-tone-${i + 1}`}
              key={i}
            >
              {!p.trainerMode?<p className="monthly-priority-reading">{g||'Not assigned by your trainer'}</p>:<TextArea
                label={`Monthly priority ${i + 1}`}
                value={g}
                placeholder="A priority to support the member’s training goal"
                onChange={(v) =>
                  update((s) => ({
                    ...s,
                    goalsByMonth: {
                      ...s.goalsByMonth,
                      [s.month]: monthlyGoals(s).map((a, j) =>
                        i === j ? v : a,
                      ),
                    },
                  }))
                }
              />}
              <div className="monthly-goal-dial" aria-hidden="true"><span className="monthly-goal-numeral"><span>0</span><span>{i+1}</span></span></div>
            </article>
          ))}
        </div>
      </section>
      {open && (
        <Sheet title={formatDate(open)} onClose={() => setOpen("")}>
          {p.trainerMode?<><TextArea
            label="Your plan for this date"
            value={note}
            onChange={setNote}
            placeholder="A workout, a reminder, a moment for yourself…"
          />
          <Button
            className="full-width"
            onClick={() => {
              update(
                (s) => ({ ...s, planner: { ...s.planner, [open]: note } }),
                "Planner entry saved",
              );
              setOpen("");
            }}
          >
            Save entry <Check size={16} />
          </Button></>:<p className="monthly-priority-reading">{note||'No plan recorded by your trainer for this date.'}</p>}
        </Sheet>
      )}
    </>
  );
}
export function Habits(p: ScreenProps) {
  const { data, update, date } = p;
  const readOnly = !p.trainerMode;
  const Day = readOnly ? "span" : "button";
  const DailyStatus = readOnly ? "div" : "button";
  const [monthly, setMonthly] = useState(false);
  const [newHabit, setNewHabit] = useState("");
  const [pendingDelete, setPendingDelete] = useState<{ id: string; name: string } | null>(null);
  const toggle = (id: string, d: string) =>
    !readOnly && update((s) => ({
      ...s,
      habits: s.habits.map((h) =>
        h.id === id
          ? {
              ...h,
              marks: h.marks.includes(d)
                ? h.marks.filter((v) => v !== d)
                : [...h.marks, d],
            }
          : h,
      ),
    }));
  return (
    <>
      <PageHeading
        title="Habit tracker"
        description={readOnly?"Recorded by your trainer · View-only daily checkmarks and monthly totals.":"Manage daily checkmarks and monthly totals for this member."}
        back={back(p)}
      />
      {monthField(p)}
      <div className="filter-bar habit-toolbar">
        <div className="segmented">
          <button
            className={!monthly ? "selected" : ""}
            onClick={() => setMonthly(false)}
          >
            Daily checklist
          </button>
          <button
            className={monthly ? "selected" : ""}
            onClick={() => setMonthly(true)}
          >
            Monthly view
          </button>
        </div>
        <time className="habit-context-date" dateTime={monthly ? data.month : date}>
          {monthly ? monthLabel(data.month) : <>
            <span>{new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { weekday: "long" })}</span>
            <span>{new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
          </>}
        </time>
      </div>
      <div className="habit-card-list" aria-label="Habits">
        {data.habits.length === 0 && (
          <p className="empty-state">
            {readOnly?"Your trainer has not assigned any habits yet.":"Your next good habit starts here. Add one below."}
          </p>
        )}
        {data.habits.map((h) => (
          <article key={h.id} className="panel habit-detail" data-readonly={readOnly} aria-label={h.name || "Habit"}>
            <div className="habit-detail-heading">
              {readOnly?<div className="habit-name-reading"><span>Habit</span><h3>{h.name||'Unnamed habit'}</h3></div>:<Field
                label="Habit name"
                value={h.name}
                onChange={(v) =>
                  update((s) => ({
                    ...s,
                    habits: s.habits.map((a) =>
                      a.id === h.id ? { ...a, name: v } : a,
                    ),
                  }))
                }
              />}
              <strong className="habit-total">
                {h.marks.filter((d) => d.startsWith(data.month)).length}
                <span>Total this month</span>
              </strong>
              {!readOnly&&<details className="habit-actions" onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.open = false;
              }} onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.currentTarget.open = false;
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}>
                <summary className="icon-button" aria-label={`Options for ${h.name}`}>
                  <MoreVertical size={20} />
                </summary>
                <div className="habit-action-popover">
                  <button type="button" onClick={(event) => {
                    event.currentTarget.closest("details")!.open = false;
                    setPendingDelete({ id: h.id, name: h.name });
                  }}>Delete</button>
                </div>
              </details>}
            </div>
            {h.kind && (
              <p className="helper">
                {h.kind === "break"
                  ? "Habit to break · Days recorded as avoided."
                  : "Habit to build · Days recorded as practised."}
              </p>
            )}
            {monthly ? (
              <div className="habit-month-grid">
                {Array.from({ length: daysInMonth(data.month) }, (_, i) => {
                  const d = `${data.month}-${String(i + 1).padStart(2, "0")}`;
                  return (
                    <Day
                      aria-label={`${h.name}, ${formatDate(d)}${readOnly?(h.marks.includes(d)?', completed':', not completed'):''}`}
                      aria-pressed={readOnly?undefined:h.marks.includes(d)}
                      className={h.marks.includes(d) ? "marked" : ""}
                      key={d}
                      onClick={readOnly?undefined:() => toggle(h.id, d)}
                    >
                      {String(i + 1).padStart(2, "0")}
                      {h.marks.includes(d) && <Check size={10} />}
                    </Day>
                  );
                })}
              </div>
            ) : (
              <DailyStatus
                className={`daily-check ${h.marks.includes(date) ? "checked" : ""}`}
                onClick={readOnly?undefined:() => toggle(h.id, date)}
              >
                <span className="check-box">
                  {h.marks.includes(date) && <Check size={13} />}
                </span>
                {h.marks.includes(date) ? "Completed today" : readOnly?"Not completed":"Mark complete"}
              </DailyStatus>
            )}
          </article>
        ))}
        {!readOnly&&<div className="panel inline-add habit-add">
          <Field
            label="New habit"
            value={newHabit}
            onChange={setNewHabit}
            placeholder="Something worth repeating"
          />
          <Button
            variant="secondary"
            disabled={!newHabit.trim()}
            onClick={() => {
              update(
                (s) => ({
                  ...s,
                  habits: [
                    ...s.habits,
                    { id: uid(), name: newHabit.trim(), marks: [] },
                  ],
                }),
                "New habit added",
              );
              setNewHabit("");
            }}
          >
            <Plus size={16} />
            Add habit
          </Button>
        </div>}
      </div>
      {!readOnly&&pendingDelete && <Sheet title="Delete habit?" onClose={() => setPendingDelete(null)}>
        <p>Delete “{pendingDelete.name}” and its checkmarks? This cannot be undone.</p>
        <div className="form-actions">
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>Cancel</Button>
          <Button onClick={() => {
            update((s) => ({ ...s, habits: s.habits.filter((habit) => habit.id !== pendingDelete.id) }), "Habit removed");
            setPendingDelete(null);
          }}>Delete habit</Button>
        </div>
      </Sheet>}
    </>
  );
}
export function Challenge(p: ScreenProps) {
  const { data, update } = p;
  const [showAll, setShowAll] = useState(false);
  const lastMarked = data.challenge.length ? Math.max(...data.challenge) : 0;
  const collapsedCount = Math.min(100, Math.ceil(lastMarked / 5) * 5 + 10);
  const visibleCount = showAll ? 100 : collapsedCount;
  return (
    <>
      <PageHeading
        title="100-day challenge"
        description={p.trainerMode?"Record the member’s challenge target and completed days.":"Trainer-recorded challenge · Read-only."}
        back={back(p)}
      />
      <section className="panel" aria-label="100-day challenge">
        {p.trainerMode?<Field
          label="Target"
          value={data.challengeTarget}
          onChange={(v) => update((s) => ({ ...s, challengeTarget: v }))}
          placeholder="What will you commit to?"
        />:<div className="monthly-priority-reading"><h2>Target</h2><p>{data.challengeTarget||'Your trainer has not set a challenge yet.'}</p></div>}
        <div className="challenge-progress">
          <strong>
            {data.challenge.length}
            <span> / 100 days complete</span>
          </strong>
          <span>{data.challenge.length}%</span>
        </div>
        <div className="progress-track">
          <div style={{ width: `${data.challenge.length}%` }} />
        </div>
        <div className="challenge-grid">
          {Array.from({ length: visibleCount }, (_, i) => (
            <button
              key={i}
              disabled={!p.trainerMode}
              aria-label={`Challenge day ${i + 1}`}
              aria-pressed={data.challenge.includes(i + 1)}
              className={data.challenge.includes(i + 1) ? "marked" : ""}
              onClick={() =>
                update((s) => ({
                  ...s,
                  challenge: s.challenge.includes(i + 1)
                    ? s.challenge.filter((n) => n !== i + 1)
                    : [...s.challenge, i + 1],
                }))
              }
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {data.challenge.includes(i + 1) && <Check size={12} />}
            </button>
          ))}
        </div>
        {collapsedCount < 100 && (
          <div className="challenge-show-more">
            <Button
              variant="secondary"
              onClick={() => setShowAll((current) => !current)}
            >
              {showAll ? "Show less" : "Show more"}
            </Button>
          </div>
        )}
        {p.trainerMode?<TextArea
          label="Note"
          value={data.challengeNote}
          onChange={(v) => update((s) => ({ ...s, challengeNote: v }))}
        />:<div className="monthly-priority-reading"><h2>Trainer note</h2><p>{data.challengeNote||'No note recorded.'}</p></div>}
      </section>
      {p.trainerMode&&<SaveJournal p={p} />}
    </>
  );
}
export function WeightTracker(p: ScreenProps) {
 const scans=machineWeightHistory(p.data,`${p.data.month}-31`);
 const rows=scans.filter(scan=>scan.date.startsWith(p.data.month));
 return <><PageHeading title="Weight history" description="Read-only · Weight comes from the body composition machine." back={back(p)}/><div className="month-control">{monthField(p)}</div><Section title="Machine readings">{!rows.length?<p className="empty-state">No body composition machine readings for this month.</p>:rows.map(scan=><div className="weight-entry" key={scan.id}><div><strong>{formatDate(scan.date,{day:'numeric',month:'short'})}</strong><span>{scan.source==='sample'?'Sample scan':scan.deviceModel||'Body composition machine'}</span></div><div className="weight-values"><strong>{scan.weightKg} <small>kg</small></strong></div></div>)}</Section></>;
}
function ProfileFields({ p }: { p: ScreenProps }) {
  return (
    <>
      <div className="form-grid">
        {["Name", "Height (cm)"].map((label, i) => (
          <Field
            key={label}
            label={label}
            value={p.data.profile[label] || ""}
            type={i ? "number" : "text"}
            onChange={(v) =>
              p.update((s) => ({ ...s, profile: { ...s.profile, [label]: v } }))
            }
          />
        ))}
      </div>
      <div className="goal-picker"><p>Agreed training goal</p><strong>{agreedGoal(p.data)||'Awaiting trainer assessment'}</strong>{p.trainerMode&&<Button variant="secondary" onClick={()=>p.navigate('assessment-review')}>Edit assessment goal</Button>}</div>
    </>
  );
}
function MeasurementFields({p,readOnly=!p.trainerMode}:{p:ScreenProps;readOnly?:boolean}){
 const recordingDate=p.data.resultDates.now?.startsWith(p.data.month)?p.data.resultDates.now:p.date.startsWith(p.data.month)?p.date:'';
 const cutoff=`${p.data.month}-31`,previousCutoff=`${previousMeasurementMonth(p.data.month)}-31`;
 return <div className="monthly-measurement-ledger"><div className="measurement-header"><span>Measurements</span><span>Now</span><span>Vs. Last Month</span></div>{measurements.map((name,index)=>{
  const shared=['Weight','Waist','Body Fat %'].includes(name),reading=shared?sharedBodyReading(p.data,name,cutoff):null,previous=shared?sharedBodyReading(p.data,name,previousCutoff):null;
  const value=shared?(reading?.value.toString()||''):p.data.measurements[p.data.month]?.[name]||'';
  const last=shared?(previous?.value.toString()||''):p.data.measurements[previousMeasurementMonth(p.data.month)]?.[name]||'';
  return <div key={name} className="measurement-row"><label htmlFor={`measurement-${index}`}>{name}<small>{name==='Weight'?'kg':name==='Body Fat %'?'%':'cm'}</small></label><div className="measurement-current">{readOnly||name==='Weight'?<span className="progress-readonly-value" aria-label={`${name} Now`}>{value||'—'}</span>:<input id={`measurement-${index}`} aria-label={`${name} Now`} type="number" min="0" max={name==='Body Fat %'?'100':undefined} step="any" placeholder="—" value={value} disabled={shared&&(!recordingDate||recordingDate>TODAY)} onChange={event=>{const value=event.target.value;p.update(data=>name==='Waist'||name==='Body Fat %'?writeBodyMeasurement(data,name,value,recordingDate):({...data,measurements:{...data.measurements,[data.month]:{...data.measurements[data.month],[name]:value}}}));}}/>}{shared&&<small className="measurement-source">{bodyReadingSource(reading)}</small>}</div><div className="measurement-previous" data-missing={!last.trim()}><span>{last||'Unavailable'}</span>{shared&&<small className="measurement-source">{bodyReadingSource(previous)}</small>}</div></div>;
 })}<p className="helper">Waist and body fat use shared dated readings across Overview and Progress. Weight comes from the body composition machine. {p.trainerMode&&(recordingDate&&recordingDate<=TODAY?`Monthly entry records a trainer measurement on ${recordingDate}.`:'Choose a Now date on or before today to record a measurement.')}</p></div>;
}
export function Results(p: ScreenProps&{readOnly?:boolean}) {
  if(p.readOnly)return <div className="progress-readonly"><PageHeading title="Your measurements" description="Recorded by your trainer. Read-only." back={back(p)}/><div className="month-control">{monthField(p)}</div><BodyComparison p={p} readOnly/><Section title="Your starting point"><dl className="trainer-journal-records">{[['Name',p.data.profile.Name],['Starting weight',machineWeightHistory(p.data,TODAY).at(-1)?.weightKg?.toString()],['Height',p.data.profile['Height (cm)']],['Goal',agreedGoal(p.data)]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value||'Not recorded'}</dd></div>)}</dl></Section><div className="two-col"><Section title="Before"><p>{p.data.before||'Not recorded by your trainer'}</p></Section><Section title="After"><p>{p.data.after||'Not recorded by your trainer'}</p></Section></div><Section title="Your measurements"><MeasurementFields p={p} readOnly/><dl className="trainer-journal-records"><div><dt>Now date</dt><dd>{p.data.resultDates.now||'Not recorded'}</dd></div><div><dt>Comparison date</dt><dd>{p.data.resultDates.previous||'Not recorded'}</dd></div></dl></Section></div>;
  return (
    <>
      <PageHeading
        title={
          p.trainerMode
            ? "Member’s starting point & results"
            : "My starting point & results"
        }
        description="Baseline details, measurements and results."
        back={back(p)}
      />
      <div className="month-control">{monthField(p)}</div>
      <BodyComparison p={p} />
      <Section title={p.trainerMode ? "Member profile" : "My Starting Point"}>
        <ProfileFields p={p} />
      </Section>
      <div className="two-col">
        <Section title="Before">
          <TextArea
            label="Before area"
            value={p.data.before}
            onChange={(v) => p.update((s) => ({ ...s, before: v }))}
            placeholder="Record your starting point…"
          />
        </Section>
        <Section title="After">
          <TextArea
            label="After area"
            value={p.data.after}
            onChange={(v) => p.update((s) => ({ ...s, after: v }))}
            placeholder="Reflect on where you are now…"
          />
        </Section>
      </div>
      <Section title="Your measurements">
        <MeasurementFields p={p} />
        <div className="form-grid result-dates">
          <Field
            label="Now — Date"
            type="date"
            value={p.data.resultDates.now}
            onChange={(v) =>
              p.update((s) => ({
                ...s,
                resultDates: { ...s.resultDates, now: v },
              }))
            }
          />
          <Field
            label="Vs. Last Month — Date"
            type="date"
            value={p.data.resultDates.previous}
            onChange={(v) =>
              p.update((s) => ({
                ...s,
                resultDates: { ...s.resultDates, previous: v },
              }))
            }
          />
        </div>
      </Section>
      <Section title="Body measurement guide">
        <div className="measurement-guide">
          {measurements.slice(0, 8).map((m) => (
            <div key={m}>
              <span className="guide-line" />
              <strong>{m}</strong>
              <span>
                {
                  (
                    {
                      Neck: "Around the base of the neck",
                      Shoulders: "Around the widest part of both shoulders",
                      Chest: "Around the fullest part of the chest",
                      Bicep: "Around the widest part of the upper arm",
                      Waist: "Around your natural waist",
                      Hip: "Around the widest part of the hips",
                      Thigh: "Around the fullest part of the thigh",
                      Calf: "Around the widest part of the calf",
                    } as Record<string, string>
                  )[m]
                }
              </span>
            </div>
          ))}
        </div>
      </Section>
      <SaveJournal p={p} />
    </>
  );
}
export function Review(p: ScreenProps) {
  const questions = [
    "What were the biggest wins?",
    "What areas were lacking and why?",
    "How will I improve next month and how?",
  ];
  return (
    <>
      <PageHeading
        title="Monthly review"
        description="Measurements and reflections for the selected month."
        back={back(p)}
      />
      <div className="month-control">{monthField(p)}</div>
      <Section title="Measurements">
        <p className="helper">Read-only summary. Your trainer updates measurements in Progress → Monthly measurements. Weight comes from the body composition machine.</p>
        <MeasurementFields p={p} readOnly />
      </Section>
      <Section title="A moment to reflect">
        <p className="helper">{p.trainerMode?'Record your monthly review for the member.':'Recorded by your trainer · Read-only.'}</p>
        {!p.trainerMode?<dl className="trainer-journal-records">{questions.map(q=><div key={q}><dt>{q}</dt><dd>{p.data.reviews[p.data.month]?.[q]||'Your trainer has not added this reflection yet.'}</dd></div>)}</dl>:questions.map((q) => (
          <TextArea
            key={q}
            label={q}
            value={p.data.reviews[p.data.month]?.[q] || ""}
            onChange={(v) =>
              p.update((s) => ({
                ...s,
                reviews: {
                  ...s.reviews,
                  [s.month]: { ...s.reviews[s.month], [q]: v },
                },
              }))
            }
          />
        ))}
      </Section>
      {p.trainerMode&&<SaveJournal p={p} label="Save monthly review" />}
    </>
  );
}
type FoodDraft = { meal: string; item: Food };
function FoodEditorPage({
  title,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="trainer-food-editor" aria-label={title}>
      {children}
    </section>
  );
}
export function DailyCheckInSection(p: ScreenProps&{wearableHealth?:HealthMetrics;wearableLoading?:boolean;wearableError?:string}) {
  const { data, update, date } = p;
  const n = data.nutrition[date] || emptyNutrition();
  const readings = bodyReadings(data,date);
  const put = (next: typeof n, message?: string) =>
    update(
      (s) => ({ ...s, nutrition: { ...s.nutrition, [date]: next } }),
      message,
    );
  return (
    <>
      <Section
        title={p.trainerMode ? "Member’s daily check-in" : "Your daily check-in"}
        className={p.trainerMode ? "daily-checkin-section" : ""}
      >
        <WearableActivityCards {...p} health={p.wearableHealth} loading={p.wearableLoading} error={p.wearableError}/>
        <section className="body-readings" aria-label="Body measurements"><h3>Body measurements</h3><dl className="body-readings-grid">{readings.map(({key,label,unit,reading})=><div key={key}><dt>{label}</dt><dd><strong>{reading?reading.value.toLocaleString('en-IN',{maximumFractionDigits:1}):'—'}</strong><span>{unit}</span></dd></div>)}</dl><details className="body-reading-sources"><summary>Sources &amp; dates</summary><dl>{readings.map(({key,label,reading})=><div key={key}><dt>{label}</dt><dd>{reading?<>{reading.source}<span>{formatDate(reading.date.length===7?`${reading.date}-01`:reading.date,{...(reading.date.length===7?{}:{day:'numeric'}),month:'short',year:'numeric'})}{reading.date.length===7?' · Day not recorded':''}</span></>:'No reading recorded'}</dd></div>)}</dl></details>{p.trainerMode&&<Button variant="secondary" onClick={()=>p.navigate('baseline')}>Record body measurements</Button>}</section>
        {!p.trainerMode&&<>
            <div className="water-entry">
              <div>
                <strong>Water</strong>
                <span>
                  {n.water.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })}{" "}
                  L logged · 1 mark = 1 L
                </span>
                <button
                  type="button"
                  className="water-tracker-link"
                  onClick={() => p.navigate("water")}
                >
                  Open water tracker <ArrowRight size={14} />
                </button>
              </div>
              <div className="water-drops">
                {Array.from({ length: 6 }, (_, i) => (
                  <button
                    key={i}
                    aria-label={`Water ${i + 1} L`}
                    aria-pressed={n.water > i}
                    onClick={(event) => {
                      playFeedback(event.currentTarget, "complete");
                      put({ ...n, water: n.water === i + 1 ? i : i + 1 });
                    }}
                  >
                    <GlassWater size={26} />
                  </button>
                ))}
              </div>
            </div>
          </>}
      </Section>
      {p.trainerMode && (
        <WaterCard
          readOnly
          liters={n.water}
          onOpen={() => p.navigate("water")}
          onChange={(water) => put({ ...n, water })}
        />
      )}
    </>
  );
}
export function NutritionScreen(
  p: ScreenProps & {
    foodEditor?: FoodDraft | null;
    onFoodEdit?: (food: FoodDraft | null) => void;
  },
) {
  const { data, update, date, setDate } = p;
  const n = data.nutrition[date] || emptyNutrition();
  const [localFood, setLocalFood] = useState<FoodDraft | null>(null);
  const food = !p.trainerMode?null:p.foodEditor || localFood;
  const setFood = (next: FoodDraft | null) => {
    if(!p.trainerMode)return;
    if (p.onFoodEdit) p.onFoodEdit(next);
    else setLocalFood(next);
  };
  const FoodContainer = p.trainerMode ? FoodEditorPage : Sheet;
  const put = (next: typeof n) => {if(!p.trainerMode)return;
    update((s) => ({ ...s, nutrition: { ...s.nutrition, [date]: next } }));};
  const totals = totalNutrition(n);
  const nutrients = ["calories", "protein", "carbs", "fat"] as const;
  return (
    <>
      {!p.foodEditor && (
        <>
          <PageHeading
            title="Food & nutrition"
            description="Meals, nutrition totals and assigned targets."
            back={back(p)}
          />
          {p.trainerMode&&<section className="trainer-tool-permission" aria-label="Food diary permissions"><h2>Member food diary</h2><p>Add and update this member’s meals here. Assigned nutrition targets are managed separately.</p><Button variant="secondary" onClick={()=>p.navigate('nutrition-plan')}>{workspace(data).nutritionPlans.alex?'Edit nutrition plan':'Assign nutrition plan'}</Button></section>}
          {!p.trainerMode&&<section className="trainer-tool-permission member-food-entry" aria-label="Food diary permissions"><div className="member-food-entry-heading"><h2>Your food diary</h2><span>Read-only</span></div><p>Meals and nutrition, updated by your trainer.</p><div className="member-food-entry-actions"><Button variant="secondary" onClick={()=>p.navigate('kitchen-menu')}>Browse kitchen menu</Button><Button variant="ghost" onClick={()=>p.navigate('meal-plan')}>Assigned meals</Button></div></section>}
          <div className="month-control">
            <Field
              label="Journal date"
              type="date"
              value={date}
              onChange={(v) => v && setDate(v)}
            />
          </div>
          <Section
            title={
              p.trainerMode ? "Daily nutrition totals" : "Your daily total"
            }
          >
            <div className="daily-totals">
              {nutrients.map((k) => (
                <div key={k}>
                  <span>{k[0].toUpperCase() + k.slice(1)}</span>
                  <strong>
                    {totals[k]} <small>{k === "calories" ? "kcal" : "g"}</small>
                  </strong>
                </div>
              ))}
            </div>
            <div className="goal-comparison">
              <strong>Vs. Goal</strong>
              <span>{workspace(data).nutritionPlans.alex ? `${totals.calories} / ${workspace(data).nutritionPlans.alex.calories} kcal · ${totals.protein} / ${workspace(data).nutritionPlans.alex.protein} g protein` : "Target unavailable"}</span>
            </div>
          </Section>
          {meals.map((meal) => {
            const subtotal = totalNutrition({
              ...emptyNutrition(),
              meals: { [meal]: n.meals[meal] || [] },
            });
            return (
              <Section
                key={meal}
                title={meal}
                action={p.trainerMode?
                  <Button
                    variant="ghost"
                    onClick={() =>
                      setFood({
                        meal,
                        item: {
                          id: uid(),
                          product: "",
                          serving: "",
                          calories: "",
                          protein: "",
                          carbs: "",
                          fat: "",
                        },
                      })
                    }
                  >
                    <Plus size={16} />
                    Add food
                  </Button>:undefined
                }
              >
                {!n.meals[meal]?.length && (
                  <p className="empty-meal">No food items logged.</p>
                )}
                {n.meals[meal]?.map((f) => (
                  <div className="food-row" key={f.id}>
                    {!p.trainerMode?<div className="food-reading"><strong>{f.product}</strong><span>{f.serving||'Serving not recorded'} · {f.calories||0} kcal</span><small>P {f.protein||0}g · C {f.carbs||0}g · F {f.fat||0}g</small></div>:<button onClick={() => setFood({ meal, item: { ...f } })}>
                      <strong>{f.product}</strong>
                      <span>
                        {f.serving || "Serving not recorded"} ·{" "}
                        {f.calories || 0} kcal
                      </span>
                      <small>
                        P {f.protein || 0}g · C {f.carbs || 0}g · F {f.fat || 0}
                        g
                      </small>
                    </button>}
                    {p.trainerMode&&<button
                      className="icon-button"
                      aria-label={`Remove ${f.product}`}
                      onClick={() =>
                        put({
                          ...n,
                          meals: {
                            ...n.meals,
                            [meal]: n.meals[meal].filter((a) => a.id !== f.id),
                          },
                        })
                      }
                    >
                      <Trash2 size={16} />
                    </button>}
                  </div>
                ))}
                <div className="meal-subtotal">
                  <strong>Subtotal</strong>
                  <span>{subtotal.calories} kcal</span>
                  <span>
                    P {subtotal.protein}g · C {subtotal.carbs}g · F{" "}
                    {subtotal.fat}g
                  </span>
                </div>
              </Section>
            );
          })}
          {p.trainerMode&&<SaveJournal p={p} label="Save daily journal" />}
        </>
      )}
      {food && (
        <FoodContainer
          title={`Add to ${food.meal}`}
          onClose={() => setFood(null)}
        >
          <form className="food-entry-composer"
            onSubmit={(e) => {
              e.preventDefault();
              put({
                ...n,
                meals: {
                  ...n.meals,
                  [food.meal]: [
                    ...(n.meals[food.meal] || []).filter(
                      (f) => f.id !== food.item.id,
                    ),
                    food.item,
                  ],
                },
              });
              setFood(null);
              update((s) => ({ ...s }), "Food item saved");
            }}
          >
            <div className="food-entry-identity">
              <label className="food-entry-product"><span>Product <small>*</small></span><input required aria-label="Product" value={food.item.product} placeholder="What did you eat?" onChange={e=>setFood({...food,item:{...food.item,product:e.target.value}})}/></label>
              <label className="food-entry-serving"><span>Serving Size</span>{(p.trainerMode||p.memberTools)?<SuggestedInput options={servingOptions} aria-label="Serving Size" value={food.item.serving} placeholder="e.g. 150 g, 1 cup" onChange={e=>setFood({...food,item:{...food.item,serving:e.target.value}})}/>:<input aria-label="Serving Size" value={food.item.serving} placeholder="e.g. 150 g, 1 cup" onChange={e=>setFood({...food,item:{...food.item,serving:e.target.value}})}/>}</label>
            </div>
            <label className="food-entry-energy"><span>Calories</span><div className="food-entry-reading"><input type="number" aria-label="Calories (kcal)" min="0" step="any" value={food.item.calories} placeholder="—" onChange={e=>setFood({...food,item:{...food.item,calories:e.target.value}})}/><small>kcal</small></div></label>
            <div className="food-entry-macros" role="group" aria-label="Macronutrients">
              {(['protein','carbs','fat'] as const).map(k=><label key={k} className="food-entry-macro"><span>{k[0].toUpperCase()+k.slice(1)}</span><div className="food-entry-reading"><input type="number" aria-label={`${k[0].toUpperCase()+k.slice(1)} (g)`} min="0" step="any" value={food.item[k]} placeholder="—" onChange={e=>setFood({...food,item:{...food.item,[k]:e.target.value}})}/><small>g</small></div></label>)}
            </div>
            <Button type="submit" className="full-width">
              Save food item <Check size={16} />
            </Button>
          </form>
        </FoodContainer>
      )}
    </>
  );
}
