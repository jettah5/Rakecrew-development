import Link from "next/link";
import { CLEANING_SERVICES } from "@/lib/pricing";

const steps = [
  {
    n: "01",
    title: "Choose Your Service",
    body: "Select the type of cleaning you need.",
  },
  {
    n: "02",
    title: "Enter Your Location",
    body: "Enter your UK postcode and confirm your exact property address.",
  },
  {
    n: "03",
    title: "Book & Pay Securely",
    body: "Choose your date and time, pay securely, and receive instant confirmation.",
  },
];

const trust = [
  "Trusted Cleaning Professionals",
  "Secure Online Payments",
  "Easy Online Booking",
  "Flexible Scheduling",
  "Dedicated Customer Support",
];

export default function HomePage() {
  return (
    <>
      {/* Hero — brand first, no slider */}
      <section className="relative min-h-[88vh] overflow-hidden border-b border-line">
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden
          style={{
            background:
              "radial-gradient(ellipse 90% 70% at 15% 10%, #dceee4 0%, transparent 50%), radial-gradient(ellipse 70% 50% at 90% 80%, #eef1ea 0%, transparent 45%), linear-gradient(165deg, #f7f8f5 0%, #eef1ea 100%)",
          }}
        />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-center px-5 py-20 md:px-8 md:py-28">
          <p className="animate-fade-up font-display text-[clamp(3.5rem,12vw,8.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-ink">
            Rakecrew
          </p>
          <h1 className="animate-fade-up animate-delay-1 mt-8 max-w-2xl text-[1.75rem] font-bold leading-[1.15] tracking-tight text-ink md:text-[2.75rem]">
            Professional Cleaning, Made Simple.
          </h1>
          <p className="animate-fade-up animate-delay-2 mt-5 max-w-lg text-[17px] leading-relaxed text-muted md:text-[19px]">
            Book trusted cleaning professionals for your home or business in just a
            few simple steps.
          </p>
          <div className="animate-fade-up animate-delay-3 mt-10 flex flex-wrap gap-3">
            <Link href="/book" className="btn-primary">
              Book a Cleaning
            </Link>
            <Link href="/quote" className="btn-secondary">
              Get a Quote
            </Link>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <p className="section-label">Cleaning services</p>
          <h2 className="font-display mt-4 max-w-2xl text-4xl font-bold tracking-tight text-ink md:text-5xl">
            Clean homes.
            <br />
            Clear process.
          </h2>
          <div className="mt-16 grid gap-x-12 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {CLEANING_SERVICES.map((s) => (
              <div key={s.id} className="group">
                <div className="mb-5 h-1 w-12 rounded-full bg-sage transition-all duration-300 group-hover:w-20" />
                <h3 className="text-[1.15rem] font-bold tracking-tight text-ink">{s.label}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-16">
            <Link href="/book" className="btn-primary">
              Book Now
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-line bg-bg-soft">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
          <p className="section-label">How it works</p>
          <h2 className="font-display mt-4 text-4xl font-bold tracking-tight text-ink md:text-5xl">
            Three steps. That&apos;s it.
          </h2>
          <div className="mt-16 grid gap-12 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.n} className="animate-soft-rise">
                <span className="font-display text-5xl font-bold text-sage/25">{step.n}</span>
                <h3 className="mt-4 text-[1.2rem] font-bold text-ink">{step.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-24">
          <p className="section-label">Why Rakecrew</p>
          <h2 className="font-display mt-4 max-w-xl text-4xl font-bold tracking-tight text-ink md:text-5xl">
            Built on trust.
          </h2>
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trust.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 rounded-2xl bg-bg-soft px-5 py-5 text-[15px] font-semibold text-ink"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage text-[12px] font-bold text-white">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Secondary gardening */}
      <section className="border-t border-line bg-bg">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 py-16 md:flex-row md:items-center md:px-8 md:py-20">
          <div>
            <p className="section-label">Also from Rakecrew</p>
            <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-ink md:text-4xl">
              Gardening & outdoor care
            </h2>
            <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
              Need help beyond cleaning? Request a quote for gardening and outdoor
              maintenance across the UK.
            </p>
          </div>
          <Link href="/gardening" className="btn-secondary shrink-0">
            Learn more
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-5 py-20 text-center md:px-8 md:py-24">
          <p className="font-display text-[clamp(2.5rem,8vw,5rem)] font-extrabold tracking-tight">
            Rakecrew
          </p>
          <p className="mx-auto mt-4 max-w-md text-[17px] text-white/65">
            Professional cleaning services. Booked simply.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href="/book"
              className="inline-flex rounded-full bg-white px-7 py-4 text-[15px] font-bold text-ink transition hover:bg-sage-soft"
            >
              Book a Cleaning
            </Link>
            <Link
              href="/quote"
              className="inline-flex rounded-full border border-white/30 px-7 py-4 text-[15px] font-bold text-white transition hover:bg-white/10"
            >
              Get a Quote
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
