import { prisma } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/auth";
import { formatGBP } from "@/lib/pricing";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";

export const metadata = {
  title: "Admin",
};

type Props = {
  searchParams: Promise<{ q?: string; status?: string; payment?: string }>;
};

function statusBadge(status: string) {
  const map: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-800",
    CONFIRMED: "bg-sage-soft text-sage",
    COMPLETED: "bg-bg-soft text-muted",
    CANCELLED: "bg-red-50 text-red-700",
    PAID: "bg-sage-soft text-sage",
    PARTIALLY_PAID: "bg-amber-50 text-amber-800",
    FAILED: "bg-red-50 text-red-700",
    REFUNDED: "bg-bg-soft text-muted",
  };
  return map[status] || "bg-bg-soft text-muted";
}

export default async function AdminPage({ searchParams }: Props) {
  const authed = await isAdminAuthenticated();
  if (!authed) return <AdminLoginForm />;

  const { q, status, payment } = await searchParams;

  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    where: {
      AND: [
        status ? { status } : {},
        payment ? { paymentStatus: payment } : {},
        q
          ? {
              OR: [
                { reference: { contains: q } },
                { customerName: { contains: q } },
                { customerEmail: { contains: q } },
                { address: { contains: q } },
                { serviceLabel: { contains: q } },
              ],
            }
          : {},
      ],
    },
  });

  const upcoming = bookings.filter(
    (b) => b.status === "CONFIRMED" || b.status === "PENDING"
  ).length;
  const paid = bookings.filter(
    (b) => b.paymentStatus === "PAID" || b.paymentStatus === "PARTIALLY_PAID"
  ).length;
  const pendingPay = bookings.filter((b) => b.paymentStatus === "PENDING").length;

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:px-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="section-label">Dashboard</p>
          <h1 className="mt-2 text-2xl font-semibold text-ink">Bookings</h1>
        </div>
        <AdminLogoutButton />
      </div>

      <div className="mt-8 grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-bg-soft px-4 py-4">
          <p className="text-[12px] text-muted">Active / upcoming</p>
          <p className="mt-1 text-2xl font-semibold text-ink">{upcoming}</p>
        </div>
        <div className="rounded-2xl bg-bg-soft px-4 py-4">
          <p className="text-[12px] text-muted">Paid / partial</p>
          <p className="mt-1 text-2xl font-semibold text-ink">{paid}</p>
        </div>
        <div className="rounded-2xl bg-bg-soft px-4 py-4">
          <p className="text-[12px] text-muted">Pending payment</p>
          <p className="mt-1 text-2xl font-semibold text-ink">{pendingPay}</p>
        </div>
      </div>

      <form className="mt-8 flex flex-wrap gap-2" method="get">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search name, email, reference…"
          className="input-field max-w-xs flex-1"
        />
        <select name="status" defaultValue={status || ""} className="input-field w-auto">
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <select name="payment" defaultValue={payment || ""} className="input-field w-auto">
          <option value="">All payments</option>
          <option value="PENDING">Pending Payment</option>
          <option value="PAID">Paid</option>
          <option value="PARTIALLY_PAID">Partially Paid</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        <button type="submit" className="btn-primary !rounded-xl !py-2.5">
          Filter
        </button>
      </form>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[900px] text-left text-[13px]">
          <thead className="border-b border-line bg-bg-soft text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Service</th>
              <th className="px-4 py-3 font-medium">When</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Paid</th>
              <th className="px-4 py-3 font-medium">Remaining</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Stripe</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-muted">
                  No bookings yet.
                </td>
              </tr>
            )}
            {bookings.map((b) => (
              <tr key={b.id} className="border-b border-line/70 align-top">
                <td className="px-4 py-3 font-medium text-ink">{b.reference || "—"}</td>
                <td className="px-4 py-3">
                  <div className="font-medium text-ink">{b.customerName}</div>
                  <div className="text-muted">{b.customerEmail}</div>
                  <div className="text-muted">{b.customerPhone}</div>
                  <div className="mt-1 max-w-[200px] text-muted">{b.address}</div>
                </td>
                <td className="px-4 py-3">
                  <div>{b.serviceLabel}</div>
                  {b.extrasLabel && (
                    <div className="mt-1 text-muted">{b.extrasLabel}</div>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {b.preferredDate}
                  <br />
                  {b.preferredTime}
                </td>
                <td className="px-4 py-3">{formatGBP(b.totalAmountPence)}</td>
                <td className="px-4 py-3">{formatGBP(b.amountPaidPence)}</td>
                <td className="px-4 py-3">{formatGBP(b.remainingPence)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium ${statusBadge(b.paymentStatus)}`}
                  >
                    {b.paymentStatus.replace("_", " ")}
                  </span>
                  {b.paidAt && (
                    <div className="mt-1 text-[11px] text-muted">
                      {new Date(b.paidAt).toLocaleString("en-GB")}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-muted">
                  {b.stripePaymentId || b.stripeSessionId || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
