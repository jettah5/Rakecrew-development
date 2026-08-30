import Link from "next/link";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { formatGBP, generateBookingReference } from "@/lib/pricing";
import { sendBookingConfirmationEmails } from "@/lib/email";

export const metadata = {
  title: "Booking Confirmed",
};

type Props = {
  searchParams: Promise<{ session_id?: string }>;
};

export default async function BookingSuccessPage({ searchParams }: Props) {
  const { session_id } = await searchParams;

  let booking = session_id
    ? await prisma.booking.findFirst({ where: { stripeSessionId: session_id } })
    : null;

  // Fallback: if webhook hasn't fired yet in local/test, sync from Stripe session
  if (booking && booking.paymentStatus === "PENDING" && session_id) {
    try {
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.retrieve(session_id);
      if (session.payment_status === "paid") {
        const amountPaid = session.amount_total ?? 0;
        const paymentStatus =
          booking.paymentType === "full" || amountPaid >= booking.totalAmountPence
            ? "PAID"
            : "PARTIALLY_PAID";
        const remaining =
          paymentStatus === "PAID"
            ? 0
            : Math.max(0, booking.totalAmountPence - amountPaid);
        const reference = booking.reference || generateBookingReference();
        const paymentIntentId =
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : null;

        booking = await prisma.booking.update({
          where: { id: booking.id },
          data: {
            reference,
            status: "CONFIRMED",
            paymentStatus,
            amountPaidPence: amountPaid,
            remainingPence: remaining,
            stripePaymentId: paymentIntentId,
            paidAt: new Date(),
          },
        });

        // Send emails if webhook missed (dev); webhook path is still primary
        if (booking.reference) {
          await sendBookingConfirmationEmails({
            reference: booking.reference,
            customerName: booking.customerName,
            customerEmail: booking.customerEmail,
            customerPhone: booking.customerPhone,
            serviceLabel: booking.serviceLabel,
            address: booking.address,
            preferredDate: booking.preferredDate,
            preferredTime: booking.preferredTime,
            requirements: booking.requirements,
            totalAmountPence: booking.totalAmountPence,
            amountPaidPence: booking.amountPaidPence,
            remainingPence: booking.remainingPence,
            paymentStatus: booking.paymentStatus,
            stripePaymentId: booking.stripePaymentId,
          }).catch(() => undefined);
        }
      }
    } catch (e) {
      console.error("[success] stripe sync", e);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-20 text-center md:py-28">
      <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-sage-soft text-2xl text-sage">
        ✓
      </div>
      <h1 className="text-3xl font-semibold tracking-tight text-ink md:text-4xl">
        You&apos;re All Booked!
      </h1>
      <p className="mt-4 text-[16px] text-muted">
        A confirmation email has been sent to your email address.
      </p>

      {booking && (
        <div className="mt-10 rounded-3xl border border-line bg-white p-6 text-left text-[14px]">
          <ul className="space-y-3">
            <li className="flex justify-between gap-4">
              <span className="text-muted">Payment</span>
              <span className="font-medium text-sage">Confirmed</span>
            </li>
            <li className="flex justify-between gap-4">
              <span className="text-muted">Reference</span>
              <span className="font-medium text-ink">{booking.reference || "Processing…"}</span>
            </li>
            <li className="flex justify-between gap-4">
              <span className="text-muted">Service</span>
              <span className="font-medium text-ink">{booking.serviceLabel}</span>
            </li>
            <li className="flex justify-between gap-4">
              <span className="text-muted">Date & time</span>
              <span className="font-medium text-ink">
                {booking.preferredDate} · {booking.preferredTime}
              </span>
            </li>
            <li className="flex justify-between gap-4">
              <span className="text-muted">Paid</span>
              <span className="font-medium text-ink">
                {formatGBP(booking.amountPaidPence)}
              </span>
            </li>
            {booking.remainingPence > 0 && (
              <li className="flex justify-between gap-4">
                <span className="text-muted">Remaining</span>
                <span className="font-medium text-ink">
                  {formatGBP(booking.remainingPence)}
                </span>
              </li>
            )}
          </ul>
        </div>
      )}

      <Link href="/" className="btn-primary mt-10 inline-flex">
        Back to home
      </Link>
    </div>
  );
}
