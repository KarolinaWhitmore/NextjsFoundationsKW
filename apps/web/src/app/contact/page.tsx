"use client";

import { type ReactNode, useActionState } from "react";
import { type FormState, submitContactForm } from "@/app/actions/contact";
import { SubmitButton } from "@/components/submit-button";

const initialState: FormState = {};

export default function ContactPage() {
  const [state, formAction] = useActionState(submitContactForm, initialState);

  return (
    <div className="contact-theme fixed inset-0 overflow-y-auto bg-background text-foreground">
      <main className="mx-auto max-w-md px-4 py-8">
        <h1 className="mb-6 font-bold text-3xl">Contact Us</h1>

        <form action={formAction} className="space-y-4" noValidate>
          <div>
            <label className="mb-1 block font-medium text-sm" htmlFor="name">
              Name
            </label>
            <input
              className="w-full rounded-md border border-input bg-background px-3 py-2"
              id="name"
              name="name"
              required
              type="text"
            />
            <FieldError messages={state.errors?.name} />
          </div>

          <div>
            <label className="mb-1 block font-medium text-sm" htmlFor="email">
              Email
            </label>
            <input
              className="w-full rounded-md border border-input bg-background px-3 py-2"
              id="email"
              name="email"
              required
              type="email"
            />
            <FieldError messages={state.errors?.email} />
          </div>

          <div>
            <label className="mb-1 block font-medium text-sm" htmlFor="message">
              Message
            </label>
            <textarea
              className="w-full rounded-md border border-input bg-background px-3 py-2"
              id="message"
              name="message"
              required
              rows={4}
            />
            <FieldError messages={state.errors?.message} />
          </div>

          {state.success ? (
            <p
              className="flex items-center gap-2 font-medium text-green-400"
              aria-live="polite"
            >
              <StatusIcon>
                <circle
                  cx="8"
                  cy="8"
                  r="6.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M5.2 8.2 7.1 10.1 10.8 6.2"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </StatusIcon>
              {state.message}
            </p>
          ) : null}

          {state.message && !state.success ? (
            <p
              className="flex items-center gap-2 text-destructive"
              aria-live="polite"
            >
              <AlertIcon />
              {state.message}
            </p>
          ) : null}

          <SubmitButton />
        </form>
      </main>
    </div>
  );
}

function FieldError({ messages }: { messages?: string[] }) {
  const message = messages?.[0];
  if (!message) {
    return null;
  }

  return (
    <p
      className="mt-1 flex items-center gap-1.5 text-destructive text-sm"
      aria-live="polite"
    >
      <AlertIcon />
      {message}
    </p>
  );
}

function AlertIcon() {
  return (
    <StatusIcon>
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 4.75v3.5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
      />
      <circle cx="8" cy="11.1" fill="currentColor" r="0.8" />
    </StatusIcon>
  );
}

function StatusIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      className="size-4 shrink-0"
      fill="none"
      viewBox="0 0 16 16"
    >
      {children}
    </svg>
  );
}
