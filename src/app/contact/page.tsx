export const metadata = {
  title: "Contact",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <p className="section-label">Contact</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink md:text-5xl">
        We&apos;re here to help.
      </h1>
      <p className="mt-5 text-[17px] text-muted">
        Reach the Rakecrew team any time — we usually respond the same day.
      </p>
      <ul className="mt-12 space-y-6 text-[16px]">
        <li>
          <span className="block text-[13px] font-medium text-muted">Email</span>
          <a href="mailto:sales@rakecrew.com" className="font-medium text-ink hover:text-sage">
            sales@rakecrew.com
          </a>
        </li>
        <li>
          <span className="block text-[13px] font-medium text-muted">WhatsApp</span>
          <a
            href="https://wa.me/447310287294"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-ink hover:text-sage"
          >
            07310 287294
          </a>
        </li>
        <li>
          <span className="block text-[13px] font-medium text-muted">Coverage</span>
          <span className="font-medium text-ink">UK-wide</span>
        </li>
      </ul>
    </div>
  );
}
