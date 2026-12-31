import { redirect } from "next/navigation";

// STEP is now called Secondary.
export default function StepPage() {
  redirect("/secondary");
}
