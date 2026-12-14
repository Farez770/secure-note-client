// LoginForm: connects the login form to the real authentication API.
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/ui/PasswordInput";
import { useAuth } from "@/context/AuthContext";
import { validateEmail, validatePassword } from "@/lib/validation";

const initialValues = {
  email: "",
  password: "",
};

function getLoginErrors(values) {
  return {
    email: validateEmail(values.email),
    password: validatePassword(values.password),
  };
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Show a short message after a successful signup redirect.
  const notice =
    searchParams.get("registered") === "1"
      ? "Account created. Please log in."
      : "";

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setFormError("");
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
    setFormError("");

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setIsSubmitting(true);

    const result = await login(
      values.email.trim().toLowerCase(),
      values.password,
    );

    if (!result.ok) {
      setFormError(result.error);
      setIsSubmitting(false);
      return;
    }

    // Keep the spinner visible while the dashboard loads.
    router.replace("/dashboard");
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className="space-y-4"
    >
      {notice ? (
        <p
          role="status"
          className="rounded-lg border border-brand-border bg-brand-soft px-3 py-2 text-sm text-brand-strong"
        >
          {notice}
        </p>
      ) : null}

      {formError ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {formError}
        </p>
      ) : null}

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
