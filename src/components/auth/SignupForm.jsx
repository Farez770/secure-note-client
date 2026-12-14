// SignupForm: connects the signup form to the real authentication API.
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, UserRoundPlus } from "lucide-react";

import PasswordStrength from "@/components/auth/PasswordStrength";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import PasswordInput from "@/components/ui/PasswordInput";
import { useAuth } from "@/context/AuthContext";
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
  const router = useRouter();
  const { signup } = useAuth();

  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({
      ...current,
      [name]: "",
      ...(name === "password" ? { confirmPassword: "" } : {}),
    }));
    setFormError("");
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
    setFormError("");

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    setIsSubmitting(true);

    const result = await signup({
      name: values.fullName.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password,
    });

    if (!result.ok) {
      setFormError(result.error);
      setIsSubmitting(false);
      return;
    }

    // Signup does not log in automatically, so send the user to login.
    router.replace("/login?registered=1");
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className="space-y-3"
    >
      {formError ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {formError}
        </p>
      ) : null}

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
