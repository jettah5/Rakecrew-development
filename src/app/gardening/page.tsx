import Link from "next/link";

export const metadata = {
  title: "Gardening",
};

export default function GardeningPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <p className="section-label">Gardening</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink md:text-5xl">
        Outdoor care, when you need it.
      </h1>
      <p className="mt-5 text-[17px] leading-relaxed text-muted">
        Lawn care, hedges, tidy-ups and more. Gardening is available alongside our
        cleaning services — request a quote and we&apos;ll tailor a plan for your space.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/quote" className="btn-primary">
          Request a Quote
        </Link>
        <Link href="/book" className="btn-secondary">
          Book Cleaning
        </Link>
      </div>
    </div>
  );
}
