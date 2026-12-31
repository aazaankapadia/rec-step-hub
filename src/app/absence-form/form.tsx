"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ABSENCE_GRADES, type AbsenceState } from "@/lib/absence";
import { submitAbsence } from "./actions";

const field = "grid gap-2";

export function AbsenceForm() {
  const [state, action, pending] = useActionState<AbsenceState, FormData>(submitAbsence, null);

  if (state?.ok) {
    return (
      <div className="border border-border bg-card p-6 sm:p-8" role="status">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-sage" />
          <div>
            <p className="font-display text-2xl tracking-tight">Absence sent</p>
            <p className="mt-2 text-[15px] leading-6 text-muted">{state.message}</p>
            <a href="/absence-form" className="mt-5 inline-block text-sm font-medium text-ochre hover:underline">
              Report another absence
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-5 border border-border bg-card p-6 sm:p-8">
      <div className={field}>
        <Label htmlFor="child_name">1. Name of Child</Label>
        <Input id="child_name" name="child_name" required maxLength={120} autoComplete="off" />
      </div>
      <div className={field}>
        <Label htmlFor="grade">2. Grade</Label>
        <select
          id="grade"
          name="grade"
          required
          defaultValue=""
          className="flex h-10 w-full rounded-[4px] border border-border bg-card px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-ochre"
        >
          <option value="" disabled>
            Choose a grade
          </option>
          {ABSENCE_GRADES.map((grade) => (
            <option key={grade} value={grade}>
              {grade}
            </option>
          ))}
        </select>
      </div>
      <div className={field}>
        <Label htmlFor="parent_name">3. Parent&apos;s Name</Label>
        <Input id="parent_name" name="parent_name" required maxLength={120} autoComplete="name" />
      </div>
      <div className={field}>
        <Label htmlFor="absence_date">4. Date of Absence</Label>
        <Input id="absence_date" name="absence_date" type="date" required className="w-fit min-w-48" />
      </div>
      <div className={field}>
        <Label htmlFor="reason">5. Reason for Absence</Label>
        <Textarea id="reason" name="reason" required maxLength={1000} className="min-h-28" />
      </div>
      {state && !state.ok ? (
        <p className="text-sm font-medium text-red-700 dark:text-red-400" role="alert">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="w-fit">
        {pending ? "Sending…" : "Send absence"}
      </Button>
    </form>
  );
}
