import { clearExamples, deleteEvents, removeRecord, saveAnnouncement, saveCalendarEntry, saveCalendarItem, saveClass, saveLevelNote, saveResource, saveSettings, signOut } from "@/app/editor/actions";
import { ExampleMark } from "@/components/chrome";
import { EditorForm } from "@/components/editor-form";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatLongDate, WEEKDAY_OPTIONS } from "@/lib/format";
import type { CalendarItem, ClassLevel, HubContent, Resource } from "@/lib/types";
import { SCHEDULES, type CalendarRow } from "@/lib/class-calendar-store";

const field = "grid gap-2";

export function EditorBoard({
  content,
  calendarRows,
  today,
  examples,
  notice,
  tone,
}: {
  content: HubContent;
  calendarRows: CalendarRow[];
  today: string;
  examples: number;
  notice: string;
  tone: string;
}) {
  const { settings, announcements, items, classes, resources } = content;
  const events = items.filter((item) => item.kind === "event");
  const trips = items.filter((item) => item.kind === "trip");

  return (
    <main className="shell py-12 lg:py-16">
      <div className="flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ochre">Volunteer desk</p>
          <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">Update REC And STEP</h1>
          <p className="mt-3 max-w-xl text-muted">
            Publish the weekly note, then add anything the principals sent: a class change, an event, a trip, or a form.
          </p>
        </div>
        <EditorForm action={signOut}>
          <SubmitButton variant="outline">Sign out</SubmitButton>
        </EditorForm>
      </div>

      {notice ? (
        <p className={`sticky top-[84px] z-30 mt-6 border bg-card px-4 py-3 text-sm shadow-sm lg:top-[132px] ${tone === "error" ? "border-[#8d3a32]/40 text-[#8d3a32] dark:text-[#f0c2bc]" : "border-sage/40"}`}>
          {notice}
        </p>
      ) : null}

      {examples > 0 ? (
        <div className="mt-6 flex flex-col gap-4 border border-ochre/30 bg-ochre/5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6">
            {examples} example {examples === 1 ? "item is" : "items are"} on the site so the pages are not blank. Remove them before you share the link. The snack volunteers note stays.
          </p>
          <EditorForm action={clearExamples} confirm="Remove every example item? The snack volunteers note stays.">
            <SubmitButton variant="outline" pendingLabel="Removing…">Remove all examples</SubmitButton>
          </EditorForm>
        </div>
      ) : null}

      <nav className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <a className="hover:text-ochre" href="#announcements">Weekly note</a>
        <a className="hover:text-ochre" href="#settings">Class time & place</a>
        <a className="hover:text-ochre" href="#classes">Class levels</a>
        <a className="hover:text-ochre" href="#levels">Level notes</a>
        <a className="hover:text-ochre" href="#calendars">Class calendars</a>
        <a className="hover:text-ochre" href="#events">Events</a>
        <a className="hover:text-ochre" href="#trips">Field trips</a>
        <a className="hover:text-ochre" href="#resources">Resources</a>
      </nav>

      <section id="announcements" className="scroll-mt-40 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">This week&apos;s note</h2>
        <p className="mt-2 max-w-xl text-sm text-muted">This is the proclamation on the home page. Newest date shows first.</p>
        <EditorForm action={saveAnnouncement} className="mt-6 grid max-w-2xl gap-4">
          <div className={field}>
            <Label htmlFor="announcement-title">Title</Label>
            <Input id="announcement-title" name="title" required maxLength={140} placeholder="This week at REC" />
          </div>
          <div className={field}>
            <Label htmlFor="announcement-date">Date</Label>
            <Input id="announcement-date" name="published_on" type="date" required defaultValue={today} />
          </div>
          <div className={field}>
            <Label htmlFor="announcement-author">From</Label>
            <Input id="announcement-author" name="author" defaultValue="REC Principals" maxLength={80} />
          </div>
          <div className={field}>
            <Label htmlFor="announcement-body">Note</Label>
            <Textarea id="announcement-body" name="body" required maxLength={6000} placeholder="What families need to know before Saturday." />
          </div>
          <SubmitButton className="w-fit">Publish update</SubmitButton>
        </EditorForm>
        <div className="mt-10 grid gap-4">
          {announcements.map((item) => (
            <article key={item.id} className="border border-border bg-card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="font-display text-2xl">{item.title}</h3>
                {item.isExample ? <ExampleMark /> : null}
              </div>
              <p className="mt-1 text-sm text-muted">{formatLongDate(item.publishedOn)} · {item.author}</p>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-ochre">Edit</summary>
                <EditorForm action={saveAnnouncement} className="mt-4 grid gap-4">
                  <input type="hidden" name="id" value={item.id} />
                  <Input name="title" required maxLength={140} defaultValue={item.title} aria-label="Title" />
                  <Input name="published_on" type="date" required defaultValue={item.publishedOn} aria-label="Date" />
                  <Input name="author" maxLength={80} defaultValue={item.author} aria-label="From" />
                  <Textarea name="body" required maxLength={6000} defaultValue={item.body} aria-label="Note" />
                  <SubmitButton className="w-fit">Save note</SubmitButton>
                </EditorForm>
              </details>
              <Remove table="announcements" id={item.id} anchor="announcements" label={item.title} />
            </article>
          ))}
        </div>
      </section>

      <section id="settings" className="scroll-mt-40 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Class time and place</h2>
        <p className="mt-2 text-sm text-muted">Shown in the footer, on the class timings page, and in the today card.</p>
        <EditorForm action={saveSettings} className="mt-6 grid max-w-2xl gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className={field}>
              <Label htmlFor="class-day">Day</Label>
              <select id="class-day" name="class_day" defaultValue={settings.classDay} className="h-10 rounded-[4px] border border-border bg-card px-3 text-sm">
                {WEEKDAY_OPTIONS.map((day) => <option key={day}>{day}</option>)}
              </select>
            </div>
            <div className={field}>
              <Label htmlFor="time-of-day">Part of day</Label>
              <select id="time-of-day" name="time_of_day" defaultValue={settings.timeOfDay} className="h-10 rounded-[4px] border border-border bg-card px-3 text-sm">
                <option value="mornings">mornings</option>
                <option value="afternoons">afternoons</option>
                <option value="evenings">evenings</option>
              </select>
            </div>
            <div className={field}>
              <Label htmlFor="class-time">Time</Label>
              <Input id="class-time" name="class_time" required maxLength={40} defaultValue={settings.classTime} />
            </div>
          </div>
          <div className={field}>
            <Label htmlFor="location">Where to go</Label>
            <Input id="location" name="location" required maxLength={180} defaultValue={settings.location} />
          </div>
          <div className={field}>
            <Label htmlFor="doors">Doors</Label>
            <Textarea id="doors" name="doors_note" required maxLength={400} defaultValue={settings.doorsNote} className="min-h-24" />
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className={field}>
              <Label htmlFor="term-label">Term label</Label>
              <Input id="term-label" name="term_label" required maxLength={40} defaultValue={settings.termLabel} />
            </div>
            <label className="flex h-10 items-center gap-2 text-sm">
              <input type="checkbox" name="term_active" defaultChecked={settings.termActive} className="h-4 w-4 accent-ochre" />
              Term is in session
            </label>
          </div>
          <div className={field}>
            <Label htmlFor="quote">Quote</Label>
            <Textarea id="quote" name="quote" required maxLength={400} defaultValue={settings.quote} className="min-h-24" />
          </div>
          <div className={field}>
            <Label htmlFor="quote-by">Quote attribution</Label>
            <Input id="quote-by" name="quote_attribution" maxLength={80} defaultValue={settings.quoteAttribution} />
          </div>
          <SubmitButton className="w-fit">Save site details</SubmitButton>
        </EditorForm>
      </section>

      <section id="classes" className="scroll-mt-40 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Class levels</h2>
        <EditorForm action={saveClass} className="mt-6 grid max-w-2xl gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Level" name="name" placeholder="Pre-Primary" required maxLength={80} />
            <Field label="Order" name="sort_order" type="number" placeholder="Next" min={0} max={999} />
          </div>
          <div className={field}>
            <Label htmlFor="class-schedule">Schedule</Label>
            <Textarea id="class-schedule" name="schedule" required maxLength={600} placeholder={"Saturday, 6:30–8:00 p.m.\nOne line per grade, for example Grade 7: Saturday 3:30–6:00 pm"} className="min-h-24" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Room" name="room" placeholder="Room 2" maxLength={120} />
            <Field label="Teachers" name="teachers" placeholder="Names" maxLength={180} />
          </div>
          <div className={field}>
            <Label htmlFor="class-notes">Notes</Label>
            <Textarea id="class-notes" name="notes" maxLength={800} className="min-h-20" />
          </div>
          <SubmitButton className="w-fit">Add class level</SubmitButton>
        </EditorForm>
        <div className="mt-8 grid gap-4">
          {classes.map((level) => (
            <ClassEditor key={level.id} level={level} />
          ))}
        </div>
      </section>

      <section id="levels" className="scroll-mt-40 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Level notes</h2>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Pre-Primary, Primary, and Secondary each have a tab in the menu. What you write here is what families read on that tab.
        </p>
        <div className="mt-6 grid gap-6">
          {content.levels.map((level) => (
            <EditorForm key={level.slug} action={saveLevelNote} className="grid max-w-2xl gap-4 border border-border bg-card p-5">
              <input type="hidden" name="slug" value={level.slug} />
              <h3 className="font-display text-2xl tracking-tight">{level.name}</h3>
              <div className={field}>
                <Label htmlFor={`level-${level.slug}`}>Notes for this level</Label>
                <Textarea
                  id={`level-${level.slug}`}
                  name="body"
                  maxLength={8000}
                  defaultValue={level.body}
                  placeholder={`Write the specific notes for ${level.name}.`}
                  className="min-h-64"
                />
              </div>
              <SubmitButton className="w-fit">Save {level.name}</SubmitButton>
            </EditorForm>
          ))}
        </div>
      </section>

      <section id="calendars" className="scroll-mt-40 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Class calendars</h2>
        <p className="mt-2 max-w-xl text-sm text-muted">
          The REC calendar shows on Pre-Primary and Primary. Each Secondary grade shows as a tab on the Secondary page. Add a date, or open one to change or remove it. The next class is picked automatically.
        </p>
        <div className="mt-6 grid gap-4">
          {SCHEDULES.map((schedule) => {
            const rows = calendarRows.filter((row) => row.scheduleKey === schedule.key);
            return (
              <details key={schedule.key} id={`cal-${schedule.key}`} className="scroll-mt-40 border border-border bg-card p-5">
                <summary className="cursor-pointer">
                  <span className="font-display text-2xl tracking-tight">{schedule.key === "rec" ? "REC (Pre-Primary & Primary)" : `Secondary ${schedule.name}`}</span>
                  <span className="ml-3 text-sm text-muted">{rows.length} dates</span>
                </summary>
                <EditorForm action={saveCalendarEntry} className="mt-5 grid gap-4 border border-dashed border-border p-4">
                  <p className="text-sm font-semibold">Add a date</p>
                  <CalendarFields scheduleKey={schedule.key} idPrefix={`new-${schedule.key}`} />
                  <SubmitButton className="w-fit">Add date</SubmitButton>
                </EditorForm>
                <ol className="mt-5 grid gap-2">
                  {rows.map((row) => (
                    <li key={row.id} className="border border-border p-3">
                      <details>
                        <summary className="cursor-pointer text-sm">
                          <span className="font-semibold">{formatLongDate(row.date)}</span>
                          <span className="text-muted"> · {calendarSummary(row)}</span>
                        </summary>
                        <EditorForm action={saveCalendarEntry} className="mt-4 grid gap-4">
                          <input type="hidden" name="id" value={row.id} />
                          <CalendarFields scheduleKey={schedule.key} idPrefix={row.id} row={row} />
                          <SubmitButton className="w-fit">Save date</SubmitButton>
                        </EditorForm>
                        <Remove table="class_calendar_entries" id={row.id} anchor="calendars" label={`${formatLongDate(row.date)} (${schedule.name})`} />
                      </details>
                    </li>
                  ))}
                </ol>
              </details>
            );
          })}
        </div>
      </section>

      <section id="events" className="scroll-mt-40 border-t border-border py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-3xl tracking-tight">Events</h2>
          {events.length > 0 ? (
            <EditorForm action={deleteEvents} confirm="Delete every event? Field trips stay. This cannot be undone.">
              <SubmitButton variant="danger" pendingLabel="Deleting…">Delete events</SubmitButton>
            </EditorForm>
          ) : null}
        </div>
        <ItemForm kind="event" />
        <div className="mt-8 grid gap-4">
          {events.map((item) => <ItemEditor key={item.id} item={item} anchor="events" />)}
        </div>
      </section>

      <section id="trips" className="scroll-mt-40 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Field trips</h2>
        <ItemForm kind="trip" />
        <div className="mt-8 grid gap-4">
          {trips.map((item) => <ItemEditor key={item.id} item={item} anchor="trips" />)}
        </div>
      </section>

      <section id="resources" className="scroll-mt-40 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Resources and forms</h2>
        <p className="mt-2 max-w-xl text-sm text-muted">Paste a link to a PDF or document. Leave it blank until the file is ready.</p>
        <EditorForm action={saveResource} className="mt-6 grid max-w-2xl gap-4">
          <Field label="Title" name="title" required placeholder="Permission form" maxLength={140} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" name="category" placeholder="Forms" maxLength={40} />
            <Field label="Order" name="sort_order" id="resource-order" type="number" placeholder="Next" min={0} max={999} />
          </div>
          <div className={field}>
            <Label htmlFor="resource-description">Description</Label>
            <Textarea id="resource-description" name="description" maxLength={800} className="min-h-20" />
          </div>
          <Field label="Link" name="url" type="text" placeholder="https://" maxLength={500} inputMode="url" />
          <SubmitButton className="w-fit">Add resource</SubmitButton>
        </EditorForm>
        <div className="mt-8 grid gap-4">
          {resources.map((item) => <ResourceEditor key={item.id} item={item} />)}
        </div>
      </section>
    </main>
  );
}

function Field({
  label,
  name,
  id,
  placeholder,
  required,
  type = "text",
  maxLength = 180,
  min,
  max,
  inputMode,
}: {
  label: string;
  name: string;
  id?: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
  maxLength?: number;
  min?: number;
  max?: number;
  inputMode?: "url" | "text";
}) {
  const fieldId = id ?? name;
  return (
    <div className={field}>
      <Label htmlFor={fieldId}>{label}</Label>
      <Input
        id={fieldId}
        name={name}
        type={type}
        required={required}
        maxLength={type === "number" ? undefined : maxLength}
        min={min}
        max={max}
        step={type === "number" ? 1 : undefined}
        inputMode={inputMode}
        placeholder={placeholder}
      />
    </div>
  );
}

function Remove({ table, id, anchor, label }: { table: string; id: string; anchor: string; label: string }) {
  return (
    <EditorForm action={removeRecord} className="mt-4" confirm={`Remove “${label}” from the site? This cannot be undone.`}>
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="anchor" value={anchor} />
      <SubmitButton variant="danger" size="sm" pendingLabel="Removing…">Remove</SubmitButton>
    </EditorForm>
  );
}

function ClassEditor({ level }: { level: ClassLevel }) {
  return (
    <article className="border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-2xl">{level.name}</h3>
        {level.isExample ? <ExampleMark /> : null}
      </div>
      <p className="mt-1 whitespace-pre-wrap text-sm text-muted">{level.schedule}</p>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium text-ochre">Edit</summary>
        <EditorForm action={saveClass} className="mt-4 grid gap-4">
          <input type="hidden" name="id" value={level.id} />
          <Input name="name" required maxLength={80} defaultValue={level.name} aria-label="Level" />
          <Input name="sort_order" type="number" min={0} max={999} step={1} defaultValue={level.sortOrder} aria-label="Order" />
          <Textarea name="schedule" required maxLength={600} defaultValue={level.schedule} aria-label="Schedule" className="min-h-24" />
          <Input name="room" maxLength={120} defaultValue={level.room} aria-label="Room" />
          <Input name="teachers" maxLength={180} defaultValue={level.teachers} aria-label="Teachers" />
          <Textarea name="notes" maxLength={800} defaultValue={level.notes} aria-label="Notes" className="min-h-20" />
          <SubmitButton className="w-fit">Save class</SubmitButton>
        </EditorForm>
      </details>
      <Remove table="classes" id={level.id} anchor="classes" label={level.name} />
    </article>
  );
}

function ItemForm({ kind }: { kind: "event" | "trip" }) {
  const prefix = kind === "trip" ? "new-trip" : "new-event";
  return (
    <EditorForm action={saveCalendarItem} className="mt-6 grid max-w-2xl gap-4">
      <input type="hidden" name="kind" value={kind} />
      <div className={field}>
        <Label htmlFor={`${prefix}-title`}>Title</Label>
        <Input id={`${prefix}-title`} name="title" required maxLength={140} placeholder={kind === "trip" ? "Library visit" : "Family evening"} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={field}>
          <Label htmlFor={`${prefix}-date`}>Date</Label>
          <Input id={`${prefix}-date`} name="starts_on" type="date" required />
        </div>
        <div className={field}>
          <Label htmlFor={`${prefix}-start`}>Start</Label>
          <Input id={`${prefix}-start`} name="start_time" maxLength={40} placeholder="6:30 p.m." />
        </div>
        <div className={field}>
          <Label htmlFor={`${prefix}-end`}>End</Label>
          <Input id={`${prefix}-end`} name="end_time" maxLength={40} placeholder="8:00 p.m." />
        </div>
      </div>
      <div className={field}>
        <Label htmlFor={`${prefix}-where`}>Location</Label>
        <Input id={`${prefix}-where`} name="location" maxLength={180} placeholder="Main hall" />
      </div>
      <div className={field}>
        <Label htmlFor={`${prefix}-summary`}>Summary</Label>
        <Textarea id={`${prefix}-summary`} name="summary" maxLength={400} className="min-h-20" />
      </div>
      <div className={field}>
        <Label htmlFor={`${prefix}-details`}>Details</Label>
        <Textarea id={`${prefix}-details`} name="details" maxLength={4000} className="min-h-24" />
      </div>
      <div className={field}>
        <Label htmlFor={`${prefix}-bring`}>What to bring</Label>
        <Textarea id={`${prefix}-bring`} name="bring" maxLength={800} className="min-h-20" />
      </div>
      {kind === "trip" ? (
        <>
          <div className={field}>
            <Label htmlFor={`${prefix}-permission`}>Permission note</Label>
            <Textarea id={`${prefix}-permission`} name="permission_note" maxLength={800} className="min-h-20" />
          </div>
          <div className={field}>
            <Label htmlFor={`${prefix}-form`}>Permission form link</Label>
            <Input id={`${prefix}-form`} name="form_url" type="text" inputMode="url" maxLength={500} placeholder="https://" />
          </div>
        </>
      ) : null}
      <SubmitButton className="w-fit">{kind === "trip" ? "Add field trip" : "Add event"}</SubmitButton>
    </EditorForm>
  );
}

function ItemEditor({ item, anchor }: { item: CalendarItem; anchor: string }) {
  const prefix = item.id;
  return (
    <article className="border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-2xl">{item.title}</h3>
        {item.isExample ? <ExampleMark /> : null}
      </div>
      <p className="mt-1 text-sm text-muted">{formatLongDate(item.startsOn)}{item.location ? ` · ${item.location}` : ""}</p>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium text-ochre">Edit</summary>
        <EditorForm action={saveCalendarItem} className="mt-4 grid gap-4">
          <input type="hidden" name="id" value={item.id} />
          <input type="hidden" name="kind" value={item.kind} />
          <Input name="title" required maxLength={140} defaultValue={item.title} aria-label="Title" />
          <div className="grid gap-4 sm:grid-cols-3">
            <Input name="starts_on" type="date" required defaultValue={item.startsOn} aria-label="Date" />
            <Input name="start_time" maxLength={40} defaultValue={item.startTime} aria-label="Start" />
            <Input name="end_time" maxLength={40} defaultValue={item.endTime} aria-label="End" />
          </div>
          <Input name="location" maxLength={180} defaultValue={item.location} aria-label="Location" />
          <Textarea name="summary" maxLength={400} defaultValue={item.summary} aria-label="Summary" className="min-h-20" />
          <Textarea name="details" maxLength={4000} defaultValue={item.details} aria-label="Details" className="min-h-24" />
          <Textarea name="bring" maxLength={800} defaultValue={item.bring} aria-label="What to bring" className="min-h-20" />
          {item.kind === "trip" ? (
            <>
              <Textarea name="permission_note" maxLength={800} defaultValue={item.permissionNote} aria-label="Permission note" className="min-h-20" />
              <Input id={`${prefix}-form`} name="form_url" type="text" inputMode="url" maxLength={500} defaultValue={item.formUrl} aria-label="Permission form link" />
            </>
          ) : null}
          <SubmitButton className="w-fit">Save</SubmitButton>
        </EditorForm>
      </details>
      <Remove table="calendar_items" id={item.id} anchor={anchor} label={item.title} />
    </article>
  );
}

function ResourceEditor({ item }: { item: Resource }) {
  return (
    <article className="border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-2xl">{item.title}</h3>
        {item.isExample ? <ExampleMark /> : null}
      </div>
      <p className="mt-1 text-sm text-muted">{item.category}</p>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium text-ochre">Edit</summary>
        <EditorForm action={saveResource} className="mt-4 grid gap-4">
          <input type="hidden" name="id" value={item.id} />
          <Input name="title" required maxLength={140} defaultValue={item.title} aria-label="Title" />
          <Input name="category" maxLength={40} defaultValue={item.category} aria-label="Category" />
          <Input name="sort_order" type="number" min={0} max={999} step={1} defaultValue={item.sortOrder} aria-label="Order" />
          <Textarea name="description" maxLength={800} defaultValue={item.description} aria-label="Description" className="min-h-20" />
          <Input name="url" type="text" inputMode="url" maxLength={500} defaultValue={item.url} aria-label="Link" placeholder="https://" />
          <SubmitButton className="w-fit">Save resource</SubmitButton>
        </EditorForm>
      </details>
      <Remove table="resources" id={item.id} anchor="resources" label={item.title} />
    </article>
  );
}

function calendarSummary(row: CalendarRow): string {
  if (row.kind === "off") return `No class: ${row.note || "day off"}`;
  if (row.kind === "event") return `Event: ${row.topic}`;
  const label = [row.week ? `Week ${row.week}` : "", row.unit].filter(Boolean).join(" · ") || "Class";
  return [label, row.topic, row.note].filter(Boolean).join(" · ");
}

function CalendarFields({ scheduleKey, idPrefix, row }: { scheduleKey: string; idPrefix: string; row?: CalendarRow }) {
  const id = (name: string) => `${idPrefix}-${name}`;
  return (
    <>
      <input type="hidden" name="schedule_key" value={scheduleKey} />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className={field}>
          <Label htmlFor={id("date")}>Date</Label>
          <Input id={id("date")} name="entry_date" type="date" required defaultValue={row?.date} />
        </div>
        <div className={field}>
          <Label htmlFor={id("kind")}>Type</Label>
          <select id={id("kind")} name="kind" defaultValue={row?.kind ?? "class"} className="h-10 rounded-[4px] border border-border bg-card px-3 text-sm">
            <option value="class">Class</option>
            <option value="off">No class</option>
            <option value="event">Event</option>
          </select>
        </div>
        <div className={field}>
          <Label htmlFor={id("week")}>Week number</Label>
          <Input id={id("week")} name="week" inputMode="numeric" maxLength={2} placeholder="e.g. 8" defaultValue={row?.week ?? ""} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={field}>
          <Label htmlFor={id("unit")}>Unit (classes only)</Label>
          <Input id={id("unit")} name="unit" maxLength={60} placeholder="e.g. 2.3 or Field Trip A" defaultValue={row?.unit} />
        </div>
        <div className={field}>
          <Label htmlFor={id("topic")}>Topic, or event name</Label>
          <Input id={id("topic")} name="topic" maxLength={200} placeholder="e.g. Faith and revelation" defaultValue={row?.topic} />
        </div>
      </div>
      <div className={field}>
        <Label htmlFor={id("note")}>Reminder, or reason for no class</Label>
        <Input id={id("note")} name="note" maxLength={200} placeholder="e.g. Winter Break, or Bring a water bottle" defaultValue={row?.note} />
      </div>
    </>
  );
}
