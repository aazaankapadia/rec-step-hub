import { redirect } from "next/navigation";

// This page moved: its information now lives on the Announcements home page and
// on each level page.
export default function MovedPage() {
  redirect("/");
}
