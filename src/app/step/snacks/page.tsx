import { redirect } from "next/navigation";

// Snack sign-ups now have their own tab.
export default function StepSnacksPage() {
  redirect("/snack-sign-ups");
}
