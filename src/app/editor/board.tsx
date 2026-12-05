import { clearExamples, removeRecord, saveAnnouncement, saveCalendarItem, saveClass, saveResource, saveSettings, signOut } from "@/app/editor/actions";
import { ExampleMark } from "@/components/chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatLongDate, WEEKDAY_OPTIONS } from "@/lib/format";
import type { CalendarItem, ClassLevel, HubContent, Resource } from "@/lib/types";

const field = "grid gap-2";

export function EditorBoard({
  content,
  today,
  examples,
  notice,
  tone,
}: {
  content: HubContent;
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
          <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">Update REC Hub</h1>
          <p className="mt-3 max-w-xl text-muted">
            Publish the weekly note, then add anything the principals sent: a class change, an event, a trip, or a form.
          </p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="outline">Sign out</Button>
        </form>
      </div>

      {notice ? (
        <p className={`mt-6 border px-4 py-3 text-sm ${tone === "error" ? "border-[#8d3a32]/30 bg-[#8d3a32]/5" : "border-sage/30 bg-sage/10"}`}>
          {notice}
        </p>
      ) : null}

      {examples > 0 ? (
        <div className="mt-6 flex flex-col gap-4 border border-ochre/30 bg-ochre/5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6">
            {examples} example {examples === 1 ? "item is" : "items are"} on the site so the pages are not blank. Remove them before you share the link. The snack volunteers note stays.
          </p>
          <form action={clearExamples}>
            <Button type="submit" variant="outline">Remove all examples</Button>
          </form>
        </div>
      ) : null}

      <nav className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <a className="hover:text-ochre" href="#announcements">Weekly note</a>
        <a className="hover:text-ochre" href="#settings">Class time & place</a>
        <a className="hover:text-ochre" href="#classes">Class levels</a>
        <a className="hover:text-ochre" href="#events">Events</a>
        <a className="hover:text-ochre" href="#trips">Field trips</a>
        <a className="hover:text-ochre" href="#resources">Resources</a>
      </nav>

      <section id="announcements" className="scroll-mt-28 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">This week&apos;s note</h2>
        <p className="mt-2 max-w-xl text-sm text-muted">This is the proclamation on the home page. Newest date shows first.</p>
        <form action={saveAnnouncement} className="mt-6 grid max-w-2xl gap-4">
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
          <Button type="submit" className="w-fit">Publish update</Button>
        </form>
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
                <form action={saveAnnouncement} className="mt-4 grid gap-4">
                  <input type="hidden" name="id" value={item.id} />
                  <Input name="title" required maxLength={140} defaultValue={item.title} aria-label="Title" />
                  <Input name="published_on" type="date" required defaultValue={item.publishedOn} aria-label="Date" />
                  <Input name="author" maxLength={80} defaultValue={item.author} aria-label="From" />
                  <Textarea name="body" required maxLength={6000} defaultValue={item.body} aria-label="Note" />
                  <Button type="submit" className="w-fit">Save note</Button>
                </form>
              </details>
              <Remove table="announcements" id={item.id} anchor="announcements" />
            </article>
          ))}
        </div>
      </section>

      <section id="settings" className="scroll-mt-28 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Class time and place</h2>
        <p className="mt-2 text-sm text-muted">Shown in the footer, on the class timings page, and in the today card.</p>
        <form action={saveSettings} className="mt-6 grid max-w-2xl gap-4">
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
              <input type="checkbox" name="term_active" defaultChecked={settings.termActive} className="h-4 w-4 accent-[#151723]" />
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
          <Button type="submit" className="w-fit">Save site details</Button>
        </form>
      </section>

      <section id="classes" className="scroll-mt-28 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Class levels</h2>
        <form action={saveClass} className="mt-6 grid max-w-2xl gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Level" name="name" placeholder="Pre-Primary" required />
            <Field label="Order" name="sort_order" type="number" placeholder="1" />
          </div>
          <Field label="Schedule" name="schedule" placeholder="Saturday, 6:30–8:00 p.m." required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Room" name="room" placeholder="Room 2" />
            <Field label="Teachers" name="teachers" placeholder="Names" />
          </div>
          <div className={field}>
            <Label htmlFor="class-notes">Notes</Label>
            <Textarea id="class-notes" name="notes" maxLength={800} className="min-h-20" />
          </div>
          <Button type="submit" className="w-fit">Add class level</Button>
        </form>
        <div className="mt-8 grid gap-4">
          {classes.map((level) => (
            <ClassEditor key={level.id} level={level} />
          ))}
        </div>
      </section>

      <section id="events" className="scroll-mt-28 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Events</h2>
        <ItemForm kind="event" />
        <div className="mt-8 grid gap-4">
          {events.map((item) => <ItemEditor key={item.id} item={item} anchor="events" />)}
        </div>
      </section>

      <section id="trips" className="scroll-mt-28 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Field trips</h2>
        <ItemForm kind="trip" />
        <div className="mt-8 grid gap-4">
          {trips.map((item) => <ItemEditor key={item.id} item={item} anchor="trips" />)}
        </div>
      </section>

      <section id="resources" className="scroll-mt-28 border-t border-border py-12">
        <h2 className="font-display text-3xl tracking-tight">Resources and forms</h2>
        <p className="mt-2 max-w-xl text-sm text-muted">Paste a link to a PDF or document. Leave it blank until the file is ready.</p>
        <form action={saveResource} className="mt-6 grid max-w-2xl gap-4">
          <Field label="Title" name="title" required placeholder="Permission form" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" name="category" placeholder="Forms" />
            <Field label="Order" name="sort_order" id="resource-order" type="number" placeholder="1" />
          </div>
          <div className={field}>
            <Label htmlFor="resource-description">Description</Label>
            <Textarea id="resource-description" name="description" maxLength={800} className="min-h-20" />
          </div>
          <Field label="Link" name="url" type="url" placeholder="https://" />
          <Button type="submit" className="w-fit">Add resource</Button>
        </form>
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
}: {
  label: string;
  name: string;
  id?: string;
  placeholder?: string;
  required?: boolean;
  type?: string;
}) {
  const fieldId = id ?? name;
  return (
    <div className={field}>
      <Label htmlFor={fieldId}>{label}</Label>
      <Input id={fieldId} name={name} type={type} required={required} maxLength={180} placeholder={placeholder} />
    </div>
  );
}

function Remove({ table, id, anchor }: { table: string; id: string; anchor: string }) {
  return (
    <form action={removeRecord} className="mt-4">
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="anchor" value={anchor} />
      <Button type="submit" variant="danger" size="sm">Remove</Button>
    </form>
  );
}

function ClassEditor({ level }: { level: ClassLevel }) {
  return (
    <article className="border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-2xl">{level.name}</h3>
        {level.isExample ? <ExampleMark /> : null}
      </div>
      <p className="mt-1 text-sm text-muted">{level.schedule}</p>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium text-ochre">Edit</summary>
        <form action={saveClass} className="mt-4 grid gap-4">
          <input type="hidden" name="id" value={level.id} />
          <Input name="name" required maxLength={80} defaultValue={level.name} aria-label="Level" />
          <Input name="sort_order" type="number" defaultValue={level.sortOrder} aria-label="Order" />
          <Input name="schedule" required maxLength={120} defaultValue={level.schedule} aria-label="Schedule" />
          <Input name="room" maxLength={120} defaultValue={level.room} aria-label="Room" />
          <Input name="teachers" maxLength={180} defaultValue={level.teachers} aria-label="Teachers" />
          <Textarea name="notes" maxLength={800} defaultValue={level.notes} aria-label="Notes" className="min-h-20" />
          <Button type="submit" className="w-fit">Save class</Button>
        </form>
      </details>
      <Remove table="classes" id={level.id} anchor="classes" />
    </article>
  );
}

function ItemForm({ kind }: { kind: "event" | "trip" }) {
  const prefix = kind === "trip" ? "new-trip" : "new-event";
  return (
    <form action={saveCalendarItem} className="mt-6 grid max-w-2xl gap-4">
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
            <Input id={`${prefix}-form`} name="form_url" type="url" maxLength={500} placeholder="https://" />
          </div>
        </>
      ) : null}
      <Button type="submit" className="w-fit">{kind === "trip" ? "Add field trip" : "Add event"}</Button>
    </form>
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
        <form action={saveCalendarItem} className="mt-4 grid gap-4">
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
              <Input id={`${prefix}-form`} name="form_url" type="url" maxLength={500} defaultValue={item.formUrl} aria-label="Permission form link" />
            </>
          ) : null}
          <Button type="submit" className="w-fit">Save</Button>
        </form>
      </details>
      <Remove table="calendar_items" id={item.id} anchor={anchor} />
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
        <form action={saveResource} className="mt-4 grid gap-4">
          <input type="hidden" name="id" value={item.id} />
          <Input name="title" required maxLength={140} defaultValue={item.title} aria-label="Title" />
          <Input name="category" maxLength={40} defaultValue={item.category} aria-label="Category" />
          <Input name="sort_order" type="number" defaultValue={item.sortOrder} aria-label="Order" />
          <Textarea name="description" maxLength={800} defaultValue={item.description} aria-label="Description" className="min-h-20" />
          <Input name="url" type="url" maxLength={500} defaultValue={item.url} aria-label="Link" placeholder="https://" />
          <Button type="submit" className="w-fit">Save resource</Button>
        </form>
      </details>
      <Remove table="resources" id={item.id} anchor="resources" />
    </article>
  );
}
