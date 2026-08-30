import { QuoteForm } from "@/components/QuoteForm";

export const metadata = {
  title: "Request a Quote",
};

export default function QuotePage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-12 md:px-8 md:py-16">
      <p className="section-label">Quote</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink md:text-4xl">
        Request a Quote
      </h1>
      <p className="mt-4 text-[16px] text-muted">
        Prefer a custom quote? Tell us about the job and we&apos;ll get back to you.
      </p>
      <div className="mt-10">
        <QuoteForm />
      </div>
    </div>
  );
}
