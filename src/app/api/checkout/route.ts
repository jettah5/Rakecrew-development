import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import {
  CLEANING_SERVICES,
  EXTRAS,
  calculatePrice,
  type CleaningServiceId,
  type ExtraId,
} from "@/lib/pricing";

const schema = z.object({
  service: z.enum(["regular", "deep", "end_of_tenancy", "office", "move"]),
  postcode: z.string().min(2),
  address: z.string().min(5),
  bedrooms: z.number().int().min(0).max(10),
  bathrooms: z.number().int().min(0).max(10),
  propertyType: z.string().optional(),
  propertySize: z.string().optional(),
  extras: z.array(z.string()).default([]),
  preferredDate: z.string().min(4),
  preferredTime: z.string().min(2),
  requirements: z.string().optional(),
  paymentType: z.enum(["deposit", "full"]),
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(8),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const extras = data.extras.filter((id): id is ExtraId =>
      EXTRAS.some((e) => e.id === id)
    ) as ExtraId[];

    const pricing = calculatePrice({
      service: data.service as CleaningServiceId,
      bedrooms: data.bedrooms,
      bathrooms: data.bathrooms,
      propertySize: data.propertySize,
      extras,
    });

    const amountDue =
      data.paymentType === "full" ? pricing.totalPence : pricing.depositPence;
    const remaining =
      data.paymentType === "full" ? 0 : pricing.remainingPence;

    const serviceLabel =
      CLEANING_SERVICES.find((s) => s.id === data.service)?.label || data.service;
    const extrasLabel = extras
      .map((id) => EXTRAS.find((e) => e.id === id)?.label)
      .filter(Boolean)
      .join(", ");

    const booking = await prisma.booking.create({
      data: {
        status: "PENDING",
        paymentStatus: "PENDING",
        service: data.service,
        serviceLabel,
        postcode: data.postcode,
        address: data.address,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        propertyType: data.propertyType,
        propertySize: data.propertySize,
        extras: JSON.stringify(extras),
        extrasLabel,
        requirements: data.requirements || null,
        preferredDate: data.preferredDate,
        preferredTime: data.preferredTime,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        totalAmountPence: pricing.totalPence,
        amountPaidPence: 0,
        remainingPence: remaining,
        paymentType: data.paymentType,
      },
    });

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const stripe = getStripe();

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: data.customerEmail,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "gbp",
            unit_amount: amountDue,
            product_data: {
              name:
                data.paymentType === "full"
                  ? `${serviceLabel} — Full payment`
                  : `${serviceLabel} — 50% deposit`,
              description: `${data.preferredDate} at ${data.preferredTime} · ${data.address}`,
            },
          },
        },
      ],
      metadata: {
        bookingId: booking.id,
        paymentType: data.paymentType,
      },
      success_url: `${siteUrl}/booking/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/book?cancelled=1`,
    });

    await prisma.booking.update({
      where: { id: booking.id },
      data: { stripeSessionId: session.id },
    });

    return NextResponse.json({ url: session.url, bookingId: booking.id });
  } catch (err) {
    console.error("[checkout]", err);
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid booking details", details: err.flatten() },
        { status: 400 }
      );
    }
    const message =
      err instanceof Error ? err.message : "Unable to start checkout";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
