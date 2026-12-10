// LoginForm: client-side login form with validation and loading feedback.
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/ui/PasswordInput";
import { validateEmail, validatePassword } from "@/lib/validation";

const initialValues = {
  email: "",
  password: "",
  remember: true,
};

function getLoginErrors(values) {
  return {
    email: validateEmail(values.email),
    password: validatePassword(values.password),
  };
}

export default function LoginForm() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setValues((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setMessage("");
  }

  function handleBlur(event) {
    const { name } = event.target;
    const nextErrors = getLoginErrors(values);

    setErrors((current) => ({ ...current, [name]: nextErrors[name] }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = getLoginErrors(values);
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    // Demo delay: replace this with the real auth request in a later phase.
    await new Promise((resolve) => setTimeout(resolve, 900));

    setIsSubmitting(false);
    setMessage(
      "Your details are valid. Authentication will be connected in the next phase.",
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className="space-y-4"
    >
      <Input
        id="login-email"
        name="email"
        type="email"
        label="Email address"
        placeholder="you@example.com"
        autoComplete="email"
        required
        value={values.email}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.email}
        disabled={isSubmitting}
      />

      <PasswordInput
        id="login-password"
        name="password"
        label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        required
        value={values.password}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.password}
        disabled={isSubmitting}
      />

      <label className="inline-flex items-center gap-2 text-sm text-muted">
        <input
          type="checkbox"
          name="remember"
          checked={values.remember}
          onChange={handleChange}
          disabled={isSubmitting}
          className="size-4 rounded border-border accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        />
        Remember me
      </label>

      {message ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg border border-brand-border bg-brand-soft px-3.5 py-3 text-sm font-medium text-brand-strong"
        >
          <CheckCircle2
            size={16}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          {message}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <>
            <Loader2 size={17} className="animate-spin" aria-hidden="true" />
            Logging in...
          </>
        ) : (
          <>
            Log in
            <ArrowRight size={17} aria-hidden="true" />
          </>
        )}
      </Button>

      <p className="text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-medium text-brand transition-colors hover:text-brand-strong hover:underline"
        >
          Create one
        </Link>
      </p>
    </form>
  );
}
