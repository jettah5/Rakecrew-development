import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { generateBookingReference } from "@/lib/pricing";
import { sendBookingConfirmationEmails } from "@/lib/email";
import Stripe from "stripe";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  let event: Stripe.Event;

  try {
    if (!webhookSecret || !signature) {
      // Allow local testing without webhook secret only in development
      if (process.env.NODE_ENV === "development" && !webhookSecret) {
        event = JSON.parse(body) as Stripe.Event;
      } else {
        return NextResponse.json({ error: "Missing webhook secret" }, { status: 400 });
      }
    } else {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    }
  } catch (err) {
    console.error("[webhook] signature", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.bookingId;

    if (!bookingId) {
      console.error("[webhook] no bookingId in metadata");
      return NextResponse.json({ received: true });
    }

    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) {
      console.error("[webhook] booking not found", bookingId);
      return NextResponse.json({ received: true });
    }

    // Idempotency: already processed
    if (booking.paymentStatus === "PAID" || booking.paymentStatus === "PARTIALLY_PAID") {
      return NextResponse.json({ received: true });
    }

    const amountPaid = session.amount_total ?? 0;
    const paymentType = session.metadata?.paymentType || booking.paymentType;
    const paymentStatus =
      paymentType === "full" || amountPaid >= booking.totalAmountPence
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
        : session.payment_intent?.id || null;

    const updated = await prisma.booking.update({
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

    try {
      await sendBookingConfirmationEmails({
        reference: updated.reference!,
        customerName: updated.customerName,
        customerEmail: updated.customerEmail,
        customerPhone: updated.customerPhone,
        serviceLabel: updated.serviceLabel,
        address: updated.address,
        preferredDate: updated.preferredDate,
        preferredTime: updated.preferredTime,
        requirements: updated.requirements,
        totalAmountPence: updated.totalAmountPence,
        amountPaidPence: updated.amountPaidPence,
        remainingPence: updated.remainingPence,
        paymentStatus: updated.paymentStatus,
        stripePaymentId: updated.stripePaymentId,
      });
    } catch (emailErr) {
      console.error("[webhook] email failed", emailErr);
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const bookingId = session.metadata?.bookingId;
    if (bookingId) {
      await prisma.booking.updateMany({
        where: { id: bookingId, paymentStatus: "PENDING" },
        data: { paymentStatus: "FAILED" },
      });
    }
  }

  return NextResponse.json({ received: true });
}
