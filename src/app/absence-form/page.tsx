import { PageIntro } from "@/components/chrome";
import { AbsenceForm } from "./form";

export const metadata = { title: "Absence Form" };

export default function AbsenceFormPage() {
  return (
    <main className="shell py-14 lg:py-20">
      <PageIntro
        eyebrow="Pre-Primary · Primary · Secondary"
        title="Absence Form"
        lede="Let the principals know when your child will miss class. Please fill in one form for each child."
      />
      <div className="mt-10 max-w-2xl">
        <AbsenceForm />
      </div>
    </main>
  );
}
