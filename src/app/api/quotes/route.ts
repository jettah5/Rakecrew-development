import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendQuoteEmails } from "@/lib/email";
import { getServiceLabel } from "@/lib/pricing";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const name = String(form.get("name") || "").trim();
    const email = String(form.get("email") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const service = String(form.get("service") || "").trim();
    const postcode = String(form.get("postcode") || "").trim();
    const address = String(form.get("address") || "").trim();
    const description = String(form.get("description") || "").trim();

    if (!name || !email || !phone || !service || !postcode || !address || !description) {
      return NextResponse.json({ error: "Please fill in all required fields" }, { status: 400 });
    }
    if (!email.includes("@")) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    let photoCount = 0;
    for (let i = 0; i < 3; i++) {
      const f = form.get(`photo${i}`);
      if (f && typeof f !== "string") photoCount++;
    }

    const serviceLabel = getServiceLabel(service) || service;

    await prisma.quoteRequest.create({
      data: {
        name,
        email,
        phone,
        service: serviceLabel,
        postcode,
        address,
        description,
        photoCount,
      },
    });

    await sendQuoteEmails({
      name,
      email,
      phone,
      service: serviceLabel,
      postcode,
      address,
      description: photoCount
        ? `${description}\n\n(${photoCount} photo(s) attached on submission — view in admin or follow up with customer.)`
        : description,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[quotes]", err);
    return NextResponse.json({ error: "Unable to submit quote request" }, { status: 500 });
  }
}
