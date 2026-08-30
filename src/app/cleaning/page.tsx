import Link from "next/link";
import { CLEANING_SERVICES } from "@/lib/pricing";

export const metadata = {
  title: "Cleaning Services",
};

export default function CleaningPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
      <p className="section-label">Cleaning</p>
      <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-ink md:text-5xl">
        Professional cleaning for every space.
      </h1>
      <p className="mt-5 max-w-xl text-[17px] text-muted">
        From regular home cleans to end-of-tenancy deep cleans — book online in minutes.
      </p>
      <div className="mt-16 grid gap-10 md:grid-cols-2">
        {CLEANING_SERVICES.map((s) => (
          <div key={s.id} className="border-t border-line pt-8">
            <h2 className="text-xl font-semibold text-ink">{s.label}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.description}</p>
            <Link href="/book" className="mt-5 inline-block text-[14px] font-medium text-sage">
              Book this service →
            </Link>
          </div>
        ))}
      </div>
      <div className="mt-16">
        <Link href="/book" className="btn-primary">
          Book Now
        </Link>
      </div>
    </div>
  );
}
