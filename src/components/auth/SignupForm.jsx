// SignupForm: client-side signup form with validation and password strength feedback.
"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, UserRoundPlus } from "lucide-react";

import PasswordStrength from "@/components/auth/PasswordStrength";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/ui/PasswordInput";
import {
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
} from "@/lib/validation";

const initialValues = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function getSignupErrors(values) {
  return {
    fullName: validateName(values.fullName),
    email: validateEmail(values.email),
    password: validatePassword(values.password),
    confirmPassword: validateConfirmPassword(
      values.password,
      values.confirmPassword,
    ),
  };
}

export default function SignupForm() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({
      ...current,
      [name]: "",
      ...(name === "password" ? { confirmPassword: "" } : {}),
    }));
    setMessage("");
  }

  function handleBlur(event) {
    const { name } = event.target;
    const nextErrors = getSignupErrors(values);

    setErrors((current) => ({ ...current, [name]: nextErrors[name] }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = getSignupErrors(values);
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    // Demo delay: replace this with the real account request in a later phase.
    await new Promise((resolve) => setTimeout(resolve, 900));

    setIsSubmitting(false);
    setMessage(
      "Your details are valid. Account creation will be connected in the next phase.",
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className="space-y-3"
    >
      <Input
        id="signup-name"
        name="fullName"
        type="text"
        label="Full name"
        placeholder="Ada Lovelace"
        autoComplete="name"
        required
        value={values.fullName}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.fullName}
        disabled={isSubmitting}
      />

      <Input
        id="signup-email"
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

      <div>
        <PasswordInput
          id="signup-password"
          name="password"
          label="Password"
          placeholder="Create a password"
          hint="Use at least 8 characters."
          autoComplete="new-password"
          required
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.password}
          disabled={isSubmitting}
        />
        <PasswordStrength password={values.password} />
      </div>

      <PasswordInput
        id="signup-confirm-password"
        name="confirmPassword"
        label="Confirm password"
        placeholder="Repeat your password"
        autoComplete="new-password"
        required
        value={values.confirmPassword}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.confirmPassword}
        disabled={isSubmitting}
      />

      {message ? (
        <p
          role="status"
          className="flex items-start gap-2 rounded-lg border border-brand-border bg-brand-soft px-3.5 py-2 text-sm font-medium text-brand-strong"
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
            Creating account...
          </>
        ) : (
          <>
            Create account
            <UserRoundPlus size={17} aria-hidden="true" />
          </>
        )}
      </Button>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-brand transition-colors hover:text-brand-strong hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
