"use client";

import { useState } from "react";
import { CLEANING_SERVICES } from "@/lib/pricing";

export function QuoteForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [service, setService] = useState("deep");
  const [postcode, setPostcode] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const form = new FormData();
      form.set("name", name);
      form.set("email", email);
      form.set("phone", phone);
      form.set("service", service);
      form.set("postcode", postcode);
      form.set("address", address);
      form.set("description", description);
      photos.slice(0, 3).forEach((f, i) => form.append(`photo${i}`, f));

      const res = await fetch("/api/quotes", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-3xl border border-line bg-white p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sage-soft text-xl text-sage">
          ✓
        </div>
        <h2 className="text-xl font-semibold text-ink">Request received</h2>
        <p className="mt-2 text-[15px] text-muted">
          We&apos;ll email you a confirmation and get back with your quote shortly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-3xl border border-line bg-white p-6 md:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-muted">Name</label>
          <input
            required
            className="input-field"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-muted">Email</label>
          <input
            required
            type="email"
            className="input-field"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-muted">Phone</label>
          <input
            required
            type="tel"
            className="input-field"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-muted">Service</label>
          <select
            className="input-field"
            value={service}
            onChange={(e) => setService(e.target.value)}
          >
            {CLEANING_SERVICES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
            <option value="gardening">Gardening</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-muted">Postcode</label>
        <input
          required
          className="input-field"
          value={postcode}
          onChange={(e) => setPostcode(e.target.value.toUpperCase())}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-muted">Full address</label>
        <textarea
          required
          className="input-field min-h-[80px]"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-muted">
          Description of the job
        </label>
        <textarea
          required
          className="input-field min-h-[120px]"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div>
        <label className="mb-1.5 block text-[13px] font-medium text-muted">
          Photos (optional, max 3)
        </label>
        <input
          type="file"
          accept="image/*"
          multiple
          className="block w-full text-[14px] text-muted file:mr-4 file:rounded-full file:border-0 file:bg-sage-soft file:px-4 file:py-2 file:text-[13px] file:font-medium file:text-sage"
          onChange={(e) => setPhotos(Array.from(e.target.files || []).slice(0, 3))}
        />
      </div>
      {error && <p className="text-[14px] text-red-600">{error}</p>}
      <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-50">
        {submitting ? "Sending…" : "Request a Quote"}
      </button>
    </form>
  );
}
