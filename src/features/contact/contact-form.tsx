"use client";

import { useState, type FormEvent } from "react";

import { WhatsappIcon } from "@/components/marketing/brand-icons";
import { ctaVariants } from "@/components/marketing/cta-link";
import { contactMessage, openWhatsapp } from "@/features/enquiry/whatsapp";
import { cn } from "@/lib/utils";

const PHONE_PATTERN = /^\+?\d{7,15}$/;

const fieldClass =
  "w-full rounded-lg border border-input bg-white px-3 text-sm transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none aria-[invalid=true]:border-destructive";

type Errors = Partial<Record<"name" | "phone" | "message", string>>;

/** Sends to the same WhatsApp chat as product enquiries, so the team has one inbox. */
export function ContactForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function submit(event: FormEvent) {
    event.preventDefault();

    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Please enter your name.";
    if (!PHONE_PATTERN.test(phone)) next.phone = "Enter a valid phone number, digits only.";
    if (message.trim().length < 5) next.message = "Please tell us what you need.";
    setErrors(next);

    if (Object.keys(next).length === 0) {
      openWhatsapp(contactMessage({ name, phone, city, message }));
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contact-name" label="Your name" error={errors.name} required>
          <input
            id="contact-name"
            autoComplete="name"
            value={name}
            maxLength={100}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            className={cn(fieldClass, "h-11")}
          />
        </Field>
        <Field id="contact-phone" label="Phone number" error={errors.phone} required>
          <input
            id="contact-phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={phone}
            // A pasted "+91 98765 43210" lands in the form the check above accepts.
            onChange={(event) => setPhone(event.target.value.replace(/(?!^\+)[^\d]/g, "").slice(0, 16))}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? "contact-phone-error" : undefined}
            className={cn(fieldClass, "h-11")}
          />
        </Field>
      </div>

      <Field id="contact-city" label="City">
        <input
          id="contact-city"
          autoComplete="address-level2"
          value={city}
          maxLength={100}
          onChange={(event) => setCity(event.target.value)}
          className={cn(fieldClass, "h-11")}
        />
      </Field>

      <Field id="contact-message" label="How can we help?" error={errors.message} required>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          maxLength={1000}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Your plant size, the products you need, or any question"
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : undefined}
          className={cn(fieldClass, "resize-y py-2.5")}
        />
      </Field>

      <button type="submit" className={ctaVariants({ variant: "whatsapp", size: "lg", className: "w-full sm:w-fit" })}>
        <WhatsappIcon />
        Send on WhatsApp
      </button>
    </form>
  );
}

function Field({
  id,
  label,
  error,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        {required ? <span className="ml-0.5 text-destructive">*</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
