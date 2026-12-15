"use client";

import { useEffect, useState } from "react";
import { PLAN_END, PLAN_START, chicagoToday } from "../lib/dates";
import {
  withMilestoneChecked,
  withTaskChecked,
  type Dashboard,
  type TaskView,
  type WeekView,
} from "../lib/model";
import { parseTaskFields, parseNote } from "../lib/validate";

type Editor =
  | { type: "create"; where: string; date: string }
  | { type: "edit"; id: string }
  | { type: "note"; id: string }
  | { type: "delete"; id: string };

async function readJson(res: Response): Promise<{ dashboard?: Dashboard; error?: string }> {
  const data: unknown = await res.json().catch(() => null);
  if (!data || typeof data !== "object") return {};
  return data as { dashboard?: Dashboard; error?: string };
}

async function post(body: unknown): Promise<Dashboard> {
  const res = await fetch("/api/mutate", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify(body),
  });
  const data = await readJson(res);
  if (!res.ok || !data.dashboard) throw new Error(data.error || "Couldn't save that. Try again.");
  return data.dashboard;
}

function Bar({ percent, label }: { percent: number; label: string }) {
  return (
    <div className="bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path d="M2.5 7.2 5.4 10.1 11.5 3.8" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Tracker({ initial }: { initial: Dashboard }) {
  const [data, setData] = useState(initial);
  const [tab, setTab] = useState<"today" | "weeks">("today");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setData(initial);
  }, [initial]);

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "hidden") return;
      if (chicagoToday() === data.today) return;
      fetch("/api/dashboard", { headers: { accept: "application/json" } })
        .then(readJson)
        .then((payload) => {
          if (payload.dashboard) setData(payload.dashboard);
        })
        .catch(() => undefined);
    };
    document.addEventListener("visibilitychange", tick);
    const id = window.setInterval(tick, 60000);
    return () => {
      document.removeEventListener("visibilitychange", tick);
      window.clearInterval(id);
    };
  }, [data.today]);

  async function refresh(): Promise<void> {
    const res = await fetch("/api/dashboard", { headers: { accept: "application/json" } });
    const payload = await readJson(res);
    if (payload.dashboard) setData(payload.dashboard);
  }

  async function run(work: () => Promise<Dashboard>, optimistic?: (current: Dashboard) => Dashboard, keepEditor = false) {
    if (busy) return;
    if (optimistic) setData(optimistic);
    setBusy(true);
    setError(null);
    try {
      setData(await work());
      if (!keepEditor) setEditor(null);
    } catch (caught) {
      const message = caught instanceof Error && caught.message ? caught.message : "Couldn't save that. Try again.";
      setError(message);
      await refresh().catch(() => undefined);
    } finally {
      setBusy(false);
    }
  }

  function toggleTask(task: TaskView) {
    const checked = !task.checked;
    void run(
      () => post({ action: "check-task", id: task.id, checked }),
      (current) => withTaskChecked(current, task.id, checked),
      true,
    );
  }

  function toggleMilestone(week: WeekView) {
    const checked = !week.milestoneChecked;
    void run(
      () => post({ action: "check-milestone", week: week.n, checked }),
      (current) => withMilestoneChecked(current, week.n, checked),
      true,
    );
  }

  const words = Number.isNaN(Number(data.countdown.numberLabel));

  return (
    <div className="wrap">
      <header className="top">
        <div className="top-row">
          <div>
            <p className="eyebrow">{data.viewerFirstName ? `Hi, ${data.viewerFirstName}` : "Financial modeling"}</p>
            <h1>Winter break</h1>
            <p className="class-line">{data.countdown.line}</p>
          </div>
          <div className="count" aria-label={data.countdown.sentence} data-testid="countdown">
            <span className={words ? "count-num words" : "count-num"}>{data.countdown.numberLabel}</span>
            <span className="count-unit">{data.countdown.unit}</span>
          </div>
        </div>
        <div className="stats">
          <div className="stat">
            <Bar percent={data.progress.percent} label={`${data.progress.percent} percent of the plan`} />
            <p data-testid="progress">
              {data.progress.percent}% · {data.progress.done} of {data.progress.total}
            </p>
          </div>
          <div className="streak">
            <b data-testid="streak">{data.streakLabel}</b>
            <span>{data.streakHint}</span>
          </div>
        </div>
        <div className="tabs" role="tablist" aria-label="Plan views">
          <button type="button" role="tab" id="tab-today" aria-controls="panel-today" aria-selected={tab === "today"} onClick={() => setTab("today")}>
            Today
          </button>
          <button type="button" role="tab" id="tab-weeks" aria-controls="panel-weeks" aria-selected={tab === "weeks"} onClick={() => setTab("weeks")}>
            Weeks
          </button>
        </div>
        {busy ? <p className="status" role="status">Saving…</p> : null}
        {error ? <p className="banner" role="alert">{error}</p> : null}
      </header>

      {tab === "today" ? (
        <TodayPanel
          data={data}
          editor={editor}
          busy={busy}
          onEdit={setEditor}
          onToggle={toggleTask}
          onCreate={(fields) => void run(() => post({ action: "create-task", ...fields }))}
          onSave={(id, fields) => void run(() => post({ action: "save-task", id, ...fields }))}
          onNote={(id, note) => void run(() => post({ action: "set-note", id, note }))}
          onDelete={(id) => void run(() => post({ action: "delete-task", id }))}
        />
      ) : (
        <WeeksPanel
          data={data}
          editor={editor}
          busy={busy}
          onEdit={setEditor}
          onToggle={toggleTask}
          onMilestone={toggleMilestone}
          onCreate={(fields) => void run(() => post({ action: "create-task", ...fields }))}
          onSave={(id, fields) => void run(() => post({ action: "save-task", id, ...fields }))}
          onNote={(id, note) => void run(() => post({ action: "set-note", id, note }))}
          onDelete={(id) => void run(() => post({ action: "delete-task", id }))}
        />
      )}
      <footer className="foot">Checks stay saved to your sign-in, on this phone and the next.</footer>
    </div>
  );
}

type Fields = { title: string; date: string; minutes: number | null; href: string | null; note: string };
type PanelProps = {
  data: Dashboard;
  editor: Editor | null;
  busy: boolean;
  onEdit: (editor: Editor | null) => void;
  onToggle: (task: TaskView) => void;
  onCreate: (fields: Fields) => void;
  onSave: (id: string, fields: Fields) => void;
  onNote: (id: string, note: string) => void;
  onDelete: (id: string) => void;
};

function clampDate(today: string): string {
  if (today < PLAN_START) return PLAN_START;
  if (today > PLAN_END) return PLAN_END;
  return today;
}

function TodayPanel(props: PanelProps) {
  const { data } = props;
  return (
    <section className="panel" role="tabpanel" id="panel-today" aria-labelledby="tab-today" data-testid="today">
      <h2>{data.todayLabel}</h2>
      <p className="zone">Central time</p>
      {data.currentWeek ? (
        <p className="context">
          Week {data.currentWeek.n} · {data.currentWeek.theme} · {data.currentWeek.progress.done} of {data.currentWeek.progress.total}
        </p>
      ) : null}
      <p className="lede">{data.todayMessage}</p>
      <div className="card">
        {data.todayTasks.map((task) => (
          <TaskBlock key={task.id} task={task} {...props} />
        ))}
        {props.editor?.type === "create" && props.editor.where === "today" ? (
          <TaskForm
            data={data}
            date={props.editor.date}
            busy={props.busy}
            submitLabel="Add task"
            onCancel={() => props.onEdit(null)}
            onSubmit={props.onCreate}
          />
        ) : (
          <button className="add" type="button" disabled={props.busy} onClick={() => props.onEdit({ type: "create", where: "today", date: clampDate(data.today) })}>
            Add a task
          </button>
        )}
      </div>
      {data.overdueGroups.length > 0 ? (
        <section className="card gentle" data-testid="earlier">
          <h2>From earlier</h2>
          <p className="lede">Still open, whenever you are ready.</p>
          {data.overdueGroups.map((group) => (
            <div key={group.date}>
              <p className="group-label">{group.label}</p>
              {group.tasks.map((task) => (
                <TaskBlock key={task.id} task={task} {...props} />
              ))}
            </div>
          ))}
        </section>
      ) : null}
    </section>
  );
}

function WeeksPanel(props: PanelProps & { onMilestone: (week: WeekView) => void }) {
  return (
    <section className="panel" role="tabpanel" id="panel-weeks" aria-labelledby="tab-weeks" data-testid="weeks">
      {props.data.weeks.map((week) => (
        <article key={week.n} className={week.current ? "card week current" : "card week"} data-testid={`week-${week.n}`}>
          {week.current ? <p className="pill">This week</p> : null}
          <h2>{week.heading}</h2>
          <p className="caption">{week.caption}</p>
          <div className="week-progress">
            <Bar percent={week.progress.percent} label={`${week.heading}, ${week.progress.done} of ${week.progress.total}`} />
            <p>
              {week.progress.done} of {week.progress.total}
            </p>
          </div>
          <p className="intro">{week.intro}</p>
          {week.off ? <p className="off">{week.off}</p> : null}
          <div className="tasks">
            {week.tasks.map((task) => (
              <TaskBlock key={task.id} task={task} {...props} />
            ))}
          </div>
          <div className="milestone">
            <div className="task-main">
              <button
                className="check"
                type="button"
                role="checkbox"
                aria-checked={week.milestoneChecked}
                aria-label={`Done when: ${week.done}`}
                disabled={props.busy}
                data-testid={`milestone-${week.n}`}
                onClick={() => props.onMilestone(week)}
              >
                <i>{week.milestoneChecked ? <CheckIcon /> : null}</i>
              </button>
              <div className="task-body">
                <p className="kicker">Done when</p>
                <p className={week.milestoneChecked ? "task-title done" : "task-title"}>{week.done}</p>
              </div>
            </div>
          </div>
          {props.editor?.type === "create" && props.editor.where === `week-${week.n}` ? (
            <TaskForm
              data={props.data}
              date={props.editor.date}
              busy={props.busy}
              submitLabel="Add task"
              onCancel={() => props.onEdit(null)}
              onSubmit={props.onCreate}
            />
          ) : (
            <button
              className="add"
              type="button"
              disabled={props.busy}
              onClick={() => props.onEdit({ type: "create", where: `week-${week.n}`, date: defaultWeekDate(week, props.data.today) })}
            >
              Add a task
            </button>
          )}
        </article>
      ))}
    </section>
  );
}

function defaultWeekDate(week: WeekView, today: string): string {
  if (today >= week.start && today <= week.end) return today;
  if (today < week.start) return week.start;
  return week.end;
}

function TaskBlock(props: PanelProps & { task: TaskView }) {
  const { task, editor } = props;
  const editing = editor?.type === "edit" && editor.id === task.id;
  const noting = editor?.type === "note" && editor.id === task.id;
  const deleting = editor?.type === "delete" && editor.id === task.id;
  if (editing) {
    return (
      <TaskForm
        data={props.data}
        date={task.date}
        task={task}
        busy={props.busy}
        submitLabel="Save"
        onCancel={() => props.onEdit(null)}
        onSubmit={(fields) => props.onSave(task.id, fields)}
      />
    );
  }
  return (
    <div className={task.checked ? "task done" : "task"} data-testid="task" data-task-id={task.id}>
      <div className="task-main">
        <button
          className="check"
          type="button"
          role="checkbox"
          aria-checked={task.checked}
          aria-label={task.checked ? `Mark not done: ${task.title}` : `Mark complete: ${task.title}`}
          disabled={props.busy}
          onClick={() => props.onToggle(task)}
        >
          <i>{task.checked ? <CheckIcon /> : null}</i>
        </button>
        <div className="task-body">
          <p className="task-title">{task.title}</p>
          <p className="task-meta">{task.meta}</p>
          {task.href && task.linkLabel ? (
            <a href={task.href} target="_blank" rel="noopener noreferrer">
              {task.linkLabel}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
          {task.note ? <p className="note">{task.note}</p> : null}
          <div className="actions">
            <button type="button" disabled={props.busy} onClick={() => props.onEdit({ type: "note", id: task.id })}>
              {task.note ? "Edit note" : "Add a note"}
            </button>
            <button type="button" disabled={props.busy} onClick={() => props.onEdit({ type: "edit", id: task.id })}>
              Edit
            </button>
            <button className="danger" type="button" disabled={props.busy} onClick={() => props.onEdit({ type: "delete", id: task.id })}>
              Delete
            </button>
          </div>
        </div>
      </div>
      {noting ? (
        <NoteForm
          note={task.note}
          busy={props.busy}
          onCancel={() => props.onEdit(null)}
          onSubmit={(note) => props.onNote(task.id, note)}
        />
      ) : null}
      {deleting ? (
        <div className="editor confirm">
          <p>Remove this task? It leaves your list.</p>
          <div className="form-actions">
            <button className="secondary" type="button" disabled={props.busy} onClick={() => props.onEdit(null)}>
              Keep it
            </button>
            <button className="secondary danger" type="button" disabled={props.busy} onClick={() => props.onDelete(task.id)}>
              Remove
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function NoteForm({
  note,
  busy,
  onCancel,
  onSubmit,
}: {
  note: string;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (note: string) => void;
}) {
  const [value, setValue] = useState(note);
  const [localError, setLocalError] = useState<string | null>(null);
  return (
    <form
      className="editor"
      onSubmit={(event) => {
        event.preventDefault();
        const parsed = parseNote(value);
        if (!parsed.ok) {
          setLocalError(parsed.error);
          return;
        }
        onSubmit(parsed.value);
      }}
    >
      <label>
        Note
        <textarea value={value} maxLength={400} onChange={(event) => setValue(event.target.value)} />
      </label>
      {localError ? <p className="banner" role="alert">{localError}</p> : null}
      <div className="form-actions">
        <button className="primary" type="submit" disabled={busy}>Save note</button>
        <button className="secondary" type="button" disabled={busy} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function TaskForm({
  data,
  date,
  task,
  busy,
  submitLabel,
  onCancel,
  onSubmit,
}: {
  data: Dashboard;
  date: string;
  task?: TaskView;
  busy: boolean;
  submitLabel: string;
  onCancel: () => void;
  onSubmit: (fields: Fields) => void;
}) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [day, setDay] = useState(date);
  const [minutes, setMinutes] = useState(task?.minutes ? String(task.minutes) : "");
  const [href, setHref] = useState(task?.href ?? "");
  const [note, setNote] = useState(task?.note ?? "");
  const [localError, setLocalError] = useState<string | null>(null);
  return (
    <form
      className="editor"
      onSubmit={(event) => {
        event.preventDefault();
        const parsed = parseTaskFields({
          title,
          date: day,
          minutes: minutes.trim() === "" ? null : Number(minutes),
          href,
          note,
        });
        if (!parsed.ok) {
          setLocalError(parsed.error);
          return;
        }
        onSubmit(parsed.value);
      }}
    >
      <label>
        Day
        <select value={day} onChange={(event) => setDay(event.target.value)}>
          {data.weeks.map((week) => (
            <optgroup key={week.n} label={`Week ${week.n}`}>
              {week.dates.map((option) => (
                <option key={option.date} value={option.date}>{option.label}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label>
        Task
        <input value={title} maxLength={240} onChange={(event) => setTitle(event.target.value)} required />
      </label>
      <label>
        Minutes, optional
        <input
          inputMode="numeric"
          value={minutes}
          placeholder="60 is an hour"
          onChange={(event) => setMinutes(event.target.value.replace(/[^\d]/g, "").slice(0, 3))}
        />
      </label>
      <label>
        Link, optional
        <input inputMode="url" placeholder="https://" value={href} onChange={(event) => setHref(event.target.value)} />
      </label>
      <label>
        Note, optional
        <textarea value={note} maxLength={400} onChange={(event) => setNote(event.target.value)} />
      </label>
      {localError ? <p className="banner" role="alert">{localError}</p> : null}
      <div className="form-actions">
        <button className="primary" type="submit" disabled={busy}>{submitLabel}</button>
        <button className="secondary" type="button" disabled={busy} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
