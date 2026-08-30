import { Resend } from "resend";
import { formatGBP } from "./pricing";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

function bankDetailsBlock(): string {
  const name = process.env.BANK_ACCOUNT_NAME || "";
  const number = process.env.BANK_ACCOUNT_NUMBER || "";
  const sort = process.env.BANK_SORT_CODE || "";
  const bank = process.env.BANK_NAME || "";
  if (!name && !number) return "";
  return `
    <p style="margin-top:24px"><strong>Remaining balance payment</strong></p>
    <p>Please pay the remaining balance on completion via bank transfer:</p>
    <ul>
      <li>Name: ${name}</li>
      <li>Account: ${number}</li>
      <li>Sort code: ${sort}</li>
      <li>Bank: ${bank}</li>
    </ul>
  `;
}

type BookingEmailData = {
  reference: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceLabel: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  requirements?: string | null;
  totalAmountPence: number;
  amountPaidPence: number;
  remainingPence: number;
  paymentStatus: string;
  stripePaymentId?: string | null;
};

export async function sendBookingConfirmationEmails(data: BookingEmailData) {
  const resend = getResend();
  const from = process.env.EMAIL_FROM || "Rakecrew <onboarding@resend.dev>";
  const adminEmail = process.env.ADMIN_EMAIL || "sales@rakecrew.com";

  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#1d1d1f; max-width:560px; margin:0 auto;">
      <h1 style="font-size:24px; font-weight:600;">Your Rakecrew Booking is Confirmed</h1>
      <p>Hi ${data.customerName},</p>
      <p>Thank you for booking with Rakecrew. Here are your details:</p>
      <ul>
        <li><strong>Booking reference:</strong> ${data.reference}</li>
        <li><strong>Service:</strong> ${data.serviceLabel}</li>
        <li><strong>Address:</strong> ${data.address}</li>
        <li><strong>Date:</strong> ${data.preferredDate}</li>
        <li><strong>Time:</strong> ${data.preferredTime}</li>
        <li><strong>Amount paid:</strong> ${formatGBP(data.amountPaidPence)}</li>
        <li><strong>Total price:</strong> ${formatGBP(data.totalAmountPence)}</li>
        ${
          data.remainingPence > 0
            ? `<li><strong>Remaining balance:</strong> ${formatGBP(data.remainingPence)}</li>`
            : ""
        }
        <li><strong>Payment status:</strong> ${data.paymentStatus.replace("_", " ")}</li>
      </ul>
      ${data.remainingPence > 0 ? bankDetailsBlock() : ""}
      <p style="margin-top:24px">Questions? Email <a href="mailto:sales@rakecrew.com">sales@rakecrew.com</a> or WhatsApp 07310 287294.</p>
      <p>— The Rakecrew team</p>
    </div>
  `;

  const adminHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#1d1d1f;">
      <h1>New Rakecrew Booking</h1>
      <ul>
        <li><strong>Reference:</strong> ${data.reference}</li>
        <li><strong>Customer:</strong> ${data.customerName}</li>
        <li><strong>Email:</strong> ${data.customerEmail}</li>
        <li><strong>Phone:</strong> ${data.customerPhone}</li>
        <li><strong>Service:</strong> ${data.serviceLabel}</li>
        <li><strong>Address:</strong> ${data.address}</li>
        <li><strong>Date:</strong> ${data.preferredDate}</li>
        <li><strong>Time:</strong> ${data.preferredTime}</li>
        <li><strong>Requirements:</strong> ${data.requirements || "—"}</li>
        <li><strong>Total:</strong> ${formatGBP(data.totalAmountPence)}</li>
        <li><strong>Paid:</strong> ${formatGBP(data.amountPaidPence)}</li>
        <li><strong>Remaining:</strong> ${formatGBP(data.remainingPence)}</li>
        <li><strong>Payment status:</strong> ${data.paymentStatus}</li>
        <li><strong>Stripe payment ID:</strong> ${data.stripePaymentId || "—"}</li>
      </ul>
    </div>
  `;

  if (!resend) {
    console.warn("[email] RESEND_API_KEY missing — logging emails instead");
    console.info("[email:customer]", data.customerEmail, data.reference);
    console.info("[email:admin]", adminEmail, data.reference);
    return;
  }

  await Promise.all([
    resend.emails.send({
      from,
      to: data.customerEmail,
      subject: "Your Rakecrew Booking is Confirmed",
      html: customerHtml,
    }),
    resend.emails.send({
      from,
      to: adminEmail,
      subject: `New booking ${data.reference} — ${data.serviceLabel}`,
      html: adminHtml,
    }),
  ]);
}

type QuoteEmailData = {
  name: string;
  email: string;
  phone: string;
  service: string;
  postcode: string;
  address: string;
  description: string;
};

export async function sendQuoteEmails(data: QuoteEmailData) {
  const resend = getResend();
  const from = process.env.EMAIL_FROM || "Rakecrew <onboarding@resend.dev>";
  const adminEmail = process.env.ADMIN_EMAIL || "sales@rakecrew.com";

  const customerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#1d1d1f;">
      <h1>We've received your quote request</h1>
      <p>Hi ${data.name},</p>
      <p>Thanks for contacting Rakecrew. Our team will review your request and get back to you shortly.</p>
      <p>— The Rakecrew team</p>
    </div>
  `;

  const adminHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color:#1d1d1f;">
      <h1>New quote request</h1>
      <ul>
        <li><strong>Name:</strong> ${data.name}</li>
        <li><strong>Email:</strong> ${data.email}</li>
        <li><strong>Phone:</strong> ${data.phone}</li>
        <li><strong>Service:</strong> ${data.service}</li>
        <li><strong>Postcode:</strong> ${data.postcode}</li>
        <li><strong>Address:</strong> ${data.address}</li>
        <li><strong>Description:</strong> ${data.description}</li>
      </ul>
    </div>
  `;

  if (!resend) {
    console.warn("[email] RESEND_API_KEY missing — logging quote emails");
    return;
  }

  await Promise.all([
    resend.emails.send({
      from,
      to: data.email,
      subject: "We've received your Rakecrew quote request",
      html: customerHtml,
    }),
    resend.emails.send({
      from,
      to: adminEmail,
      subject: `Quote request — ${data.service} (${data.postcode})`,
      html: adminHtml,
    }),
  ]);
}
