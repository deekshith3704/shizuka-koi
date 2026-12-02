"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { KOI } from "@/lib/data";

const MONTHS = ["April", "May", "June", "July", "August", "September", "October", "November"];

type Errors = Partial<Record<"name" | "email" | "month", string>>;

export default function BookingForm() {
  const params = useSearchParams();
  const preset = params.get("koi") ?? "";
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<string | null>(null);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const month = String(data.get("month") || "");
    const next: Errors = {};
    if (!name) next.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Please enter an email address we can reply to.";
    if (!month) next.month = "Please choose a month for your visit.";
    setErrors(next);
    if (Object.keys(next).length) {
      const first = e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`);
      first?.focus();
      return;
    }
    setSent(name.split(" ")[0]);
  };

  if (sent) {
    return (
      <div className="form-done" role="status">
        <p className="h3">Thank you, {sent}.</p>
        <p className="body">
          This is a concept site, so your request was not sent anywhere. On the live site, Mei would reply within two days to
          confirm a date and send directions from Nagaoka station.
        </p>
        <button type="button" className="btn btn-ghost" onClick={() => setSent(null)}>
          <span>Start a new request</span>
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="f-name">Your name</label>
        <input id="f-name" name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} />
        {errors.name && (
          <p className="field-error" id="e-name">
            {errors.name}
          </p>
        )}
      </div>
      <div className="field">
        <label htmlFor="f-email">Email</label>
        <input
          id="f-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "e-email" : undefined}
        />
        {errors.email && (
          <p className="field-error" id="e-email">
            {errors.email}
          </p>
        )}
      </div>
      <div className="field-row">
        <div className="field">
          <label htmlFor="f-koi">You would like to see</label>
          <select key={preset} id="f-koi" name="koi" defaultValue={preset}>
            <option value="">The whole collection</option>
            {KOI.map((k) => (
              <option key={k.slug} value={k.slug}>
                {k.name} · {k.variety}
              </option>
            ))}
            <option value="pond">A pond design consultation</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-month">Month of visit</label>
          <select id="f-month" name="month" defaultValue="" aria-invalid={!!errors.month} aria-describedby={errors.month ? "e-month" : undefined}>
            <option value="" disabled>
              Choose a month
            </option>
            {MONTHS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          {errors.month && (
            <p className="field-error" id="e-month">
              {errors.month}
            </p>
          )}
        </div>
      </div>
      <div className="field">
        <label htmlFor="f-msg">Anything we should know (optional)</label>
        <textarea id="f-msg" name="message" rows={4} enterKeyHint="send" />
      </div>
      <button type="submit" className="btn btn-blue form-submit">
        Request a viewing <span className="arrow">→</span>
      </button>
    </form>
  );
}
