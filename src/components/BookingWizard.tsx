"use client";

import { useMemo, useState } from "react";
import {
  CLEANING_SERVICES,
  EXTRAS,
  calculatePrice,
  formatGBP,
  type CleaningServiceId,
  type ExtraId,
} from "@/lib/pricing";

const TIMES = ["08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];

type AddressHit = { display: string; lat: string; lon: string };

const STEPS = [
  "Service",
  "Location",
  "Property",
  "Schedule",
  "Summary",
  "Payment",
];

export function BookingWizard() {
  const [step, setStep] = useState(0);
  const [service, setService] = useState<CleaningServiceId | null>(null);
  const [postcode, setPostcode] = useState("");
  const [addresses, setAddresses] = useState<AddressHit[]>([]);
  const [address, setAddress] = useState("");
  const [manualAddress, setManualAddress] = useState(false);
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [bedrooms, setBedrooms] = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [propertyType, setPropertyType] = useState("flat");
  const [propertySize, setPropertySize] = useState("medium");
  const [extras, setExtras] = useState<ExtraId[]>([]);
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("09:00");
  const [requirements, setRequirements] = useState("");
  const [paymentType, setPaymentType] = useState<"deposit" | "full">("deposit");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const pricing = useMemo(() => {
    if (!service) return null;
    return calculatePrice({ service, bedrooms, bathrooms, propertySize, extras });
  }, [service, bedrooms, bathrooms, propertySize, extras]);

  const payNow = pricing
    ? paymentType === "full"
      ? pricing.totalPence
      : pricing.depositPence
    : 0;

  async function lookupAddress() {
    setLookupError("");
    setLookingUp(true);
    try {
      const res = await fetch(`/api/address?postcode=${encodeURIComponent(postcode)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Lookup failed");
      setAddresses(data.addresses || []);
      if ((data.addresses || []).length === 0) {
        setLookupError("No addresses found. Enter your address manually.");
        setManualAddress(true);
      }
    } catch (e) {
      setLookupError(e instanceof Error ? e.message : "Lookup failed");
      setManualAddress(true);
    } finally {
      setLookingUp(false);
    }
  }

  function toggleExtra(id: ExtraId) {
    setExtras((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function canNext(): boolean {
    if (step === 0) return !!service;
    if (step === 1) return !!postcode.trim() && !!address.trim();
    if (step === 2) return bedrooms >= 0 && bathrooms >= 0;
    if (step === 3) return !!preferredDate && !!preferredTime;
    if (step === 4) return true;
    if (step === 5) {
      return (
        name.trim().length > 1 &&
        email.includes("@") &&
        phone.trim().length >= 8
      );
    }
    return false;
  }

  async function proceedToPayment() {
    if (!service || !pricing) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service,
          postcode,
          address,
          bedrooms,
          bathrooms,
          propertyType,
          propertySize,
          extras,
          preferredDate,
          preferredTime,
          requirements,
          paymentType,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      throw new Error("No payment URL returned");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 md:px-8 md:py-16">
      <p className="section-label">Book a cleaning</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink md:text-4xl">
        Let’s get you booked.
      </h1>

      {/* Progress */}
      <div className="mt-10 flex gap-1.5">
        {STEPS.map((label, i) => (
          <div key={label} className="flex-1">
            <div
              className={`h-1 rounded-full transition-colors ${
                i <= step ? "bg-sage" : "bg-line"
              }`}
            />
            <p className="mt-2 hidden text-[11px] text-muted sm:block">{label}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-3xl border border-line bg-white p-6 md:p-8">
        {step === 0 && (
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-ink">Choose your service</h2>
            {CLEANING_SERVICES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setService(s.id)}
                className={`w-full rounded-2xl border px-5 py-4 text-left transition ${
                  service === s.id
                    ? "border-sage bg-sage-soft"
                    : "border-line hover:border-ink/30"
                }`}
              >
                <span className="block text-[15px] font-semibold text-ink">{s.label}</span>
                <span className="mt-1 block text-[13px] text-muted">{s.description}</span>
              </button>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-ink">Where should we clean?</h2>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-muted">
                UK postcode
              </label>
              <div className="flex gap-2">
                <input
                  className="input-field"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                  placeholder="e.g. BA1 2AW"
                />
                <button
                  type="button"
                  onClick={lookupAddress}
                  disabled={lookingUp || !postcode.trim()}
                  className="btn-primary shrink-0 !rounded-xl disabled:opacity-50"
                >
                  {lookingUp ? "…" : "Find"}
                </button>
              </div>
              {lookupError && (
                <p className="mt-2 text-[13px] text-red-600">{lookupError}</p>
              )}
            </div>

            {addresses.length > 0 && !manualAddress && (
              <div className="space-y-2">
                <p className="text-[13px] font-medium text-muted">Select your address</p>
                {addresses.map((a) => (
                  <button
                    key={a.display}
                    type="button"
                    onClick={() => setAddress(a.display)}
                    className={`w-full rounded-xl border px-4 py-3 text-left text-[14px] transition ${
                      address === a.display
                        ? "border-sage bg-sage-soft"
                        : "border-line hover:border-ink/30"
                    }`}
                  >
                    {a.display}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              className="text-[13px] font-medium text-sage"
              onClick={() => setManualAddress((v) => !v)}
            >
              {manualAddress ? "Use address lookup" : "Enter address manually"}
            </button>

            {manualAddress && (
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-muted">
                  Full address
                </label>
                <textarea
                  className="input-field min-h-[100px]"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat, street, city, postcode"
                />
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-ink">Property details</h2>
            {(service === "end_of_tenancy" || service === "move" || service === "office") && (
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-muted">
                  Property type
                </label>
                <select
                  className="input-field"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                >
                  <option value="flat">Flat / apartment</option>
                  <option value="house">House</option>
                  <option value="office">Office</option>
                  <option value="other">Other</option>
                </select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-muted">
                  Bedrooms
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  className="input-field"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-muted">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  className="input-field"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-muted">
                Property size
              </label>
              <select
                className="input-field"
                value={propertySize}
                onChange={(e) => setPropertySize(e.target.value)}
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
            <div>
              <p className="mb-2 text-[13px] font-medium text-muted">Extras</p>
              <div className="space-y-2">
                {EXTRAS.map((ex) => (
                  <label
                    key={ex.id}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-line px-4 py-3"
                  >
                    <span className="flex items-center gap-3 text-[14px] text-ink">
                      <input
                        type="checkbox"
                        checked={extras.includes(ex.id)}
                        onChange={() => toggleExtra(ex.id)}
                        className="accent-[var(--sage)]"
                      />
                      {ex.label}
                    </span>
                    <span className="text-[13px] text-muted">{formatGBP(ex.pricePence)}</span>
                  </label>
                ))}
              </div>
            </div>
            {pricing && (
              <p className="text-[15px] font-medium text-ink">
                Estimated total: {formatGBP(pricing.totalPence)}
              </p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-ink">Date & time</h2>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-muted">
                Preferred date
              </label>
              <input
                type="date"
                className="input-field"
                value={preferredDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setPreferredDate(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-muted">
                Preferred time
              </label>
              <div className="grid grid-cols-4 gap-2">
                {TIMES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPreferredTime(t)}
                    className={`rounded-xl border py-2.5 text-[14px] ${
                      preferredTime === t
                        ? "border-sage bg-sage-soft font-medium"
                        : "border-line"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-muted">
                Additional requirements
              </label>
              <textarea
                className="input-field min-h-[90px]"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Access notes, pets, focus areas…"
              />
            </div>
          </div>
        )}

        {step === 4 && pricing && service && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-ink">Booking summary</h2>
            <dl className="space-y-3 text-[14px]">
              <div className="flex justify-between gap-4 border-b border-line pb-3">
                <dt className="text-muted">Service</dt>
                <dd className="text-right font-medium text-ink">
                  {CLEANING_SERVICES.find((s) => s.id === service)?.label}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line pb-3">
                <dt className="text-muted">Address</dt>
                <dd className="max-w-[60%] text-right font-medium text-ink">{address}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line pb-3">
                <dt className="text-muted">Date & time</dt>
                <dd className="text-right font-medium text-ink">
                  {preferredDate} · {preferredTime}
                </dd>
              </div>
              {extras.length > 0 && (
                <div className="flex justify-between gap-4 border-b border-line pb-3">
                  <dt className="text-muted">Extras</dt>
                  <dd className="max-w-[60%] text-right font-medium text-ink">
                    {extras
                      .map((id) => EXTRAS.find((e) => e.id === id)?.label)
                      .filter(Boolean)
                      .join(", ")}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4 pt-1 text-[16px]">
                <dt className="font-semibold text-ink">Total</dt>
                <dd className="font-semibold text-ink">{formatGBP(pricing.totalPence)}</dd>
              </div>
            </dl>

            <div className="space-y-2 pt-2">
              <p className="text-[13px] font-medium text-muted">Payment option</p>
              <button
                type="button"
                onClick={() => setPaymentType("deposit")}
                className={`w-full rounded-2xl border px-4 py-3 text-left ${
                  paymentType === "deposit" ? "border-sage bg-sage-soft" : "border-line"
                }`}
              >
                <span className="block text-[14px] font-semibold">Pay 50% deposit now</span>
                <span className="text-[13px] text-muted">
                  {formatGBP(pricing.depositPence)} now · {formatGBP(pricing.remainingPence)}{" "}
                  remaining
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentType("full")}
                className={`w-full rounded-2xl border px-4 py-3 text-left ${
                  paymentType === "full" ? "border-sage bg-sage-soft" : "border-line"
                }`}
              >
                <span className="block text-[14px] font-semibold">Pay in full</span>
                <span className="text-[13px] text-muted">{formatGBP(pricing.totalPence)}</span>
              </button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-ink">Your details</h2>
            <p className="text-[14px] text-muted">
              Paying now: <strong className="text-ink">{formatGBP(payNow)}</strong>
              {paymentType === "deposit" && pricing
                ? ` (deposit). Remaining ${formatGBP(pricing.remainingPence)} due on completion.`
                : "."}
            </p>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-muted">Full name</label>
              <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-muted">Email</label>
              <input
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-muted">Phone</label>
              <input
                type="tel"
                className="input-field"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            {error && <p className="text-[14px] text-red-600">{error}</p>}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 0 || submitting}
            onClick={() => setStep((s) => s - 1)}
            className="btn-secondary disabled:opacity-40"
          >
            Back
          </button>
          {step < 5 ? (
            <button
              type="button"
              disabled={!canNext()}
              onClick={() => setStep((s) => s + 1)}
              className="btn-primary disabled:opacity-40"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={!canNext() || submitting}
              onClick={proceedToPayment}
              className="btn-primary disabled:opacity-40"
            >
              {submitting ? "Redirecting…" : "Proceed to Payment"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
