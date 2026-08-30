import Link from "next/link";

export const metadata = {
  title: "How It Works",
};

const steps = [
  {
    n: "1",
    title: "Choose Your Service",
    body: "Select the type of cleaning you need — regular, deep, end of tenancy, office, or move-in/out.",
  },
  {
    n: "2",
    title: "Enter Your Location",
    body: "Enter your UK postcode, pick your exact address, and tell us about the property.",
  },
  {
    n: "3",
    title: "Book & Pay Securely",
    body: "Pick a date and time, pay a deposit or the full amount via Stripe, and receive instant confirmation.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <p className="section-label">Process</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink md:text-5xl">
        How it works
      </h1>
      <div className="mt-14 space-y-12">
        {steps.map((s) => (
          <div key={s.n} className="flex gap-6">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-soft text-[15px] font-semibold text-sage">
              {s.n}
            </span>
            <div>
              <h2 className="text-xl font-semibold text-ink">{s.title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.body}</p>
            </div>
          </div>
        ))}
      </div>
      <Link href="/book" className="btn-primary mt-14 inline-flex">
        Book Now
      </Link>
    </div>
  );
}
