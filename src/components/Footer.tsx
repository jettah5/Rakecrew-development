import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-bg-soft">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 md:px-8">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Image src="/logo.png" alt="" width={28} height={28} className="rounded-md" />
            <span className="font-display text-[1.15rem] font-extrabold text-ink">Rakecrew</span>
          </div>
          <p className="max-w-xs text-[14px] leading-relaxed text-muted">
            Professional cleaning services. Booked simply.
          </p>
        </div>
        <div>
          <p className="mb-3 text-[13px] font-bold text-ink">Explore</p>
          <ul className="space-y-2 text-[14px] text-muted">
            <li>
              <Link href="/cleaning" className="hover:text-ink">
                Cleaning Services
              </Link>
            </li>
            <li>
              <Link href="/book" className="hover:text-ink">
                Book a Cleaning
              </Link>
            </li>
            <li>
              <Link href="/quote" className="hover:text-ink">
                Request a Quote
              </Link>
            </li>
            <li>
              <Link href="/gardening" className="hover:text-ink">
                Gardening
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-[13px] font-bold text-ink">Contact</p>
          <ul className="space-y-2 text-[14px] text-muted">
            <li>
              <a href="mailto:sales@rakecrew.com" className="hover:text-ink">
                sales@rakecrew.com
              </a>
            </li>
            <li>
              <a
                href="https://wa.me/447310287294"
                target="_blank"
                rel="noreferrer"
                className="hover:text-ink"
              >
                WhatsApp 07310 287294
              </a>
            </li>
            <li>UK-wide</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line px-5 py-5 text-center text-[12px] text-muted md:px-8">
        © {new Date().getFullYear()} Rakecrew. All rights reserved.
      </div>
    </footer>
  );
}
