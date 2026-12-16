// Login page: renders the login form inside the shared auth layout.
import { Suspense } from "react";

import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = {
  title: "Log in",
  description: "Log in to your SecureNote account.",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      description="Log in to manage your notes and share encrypted note snapshots."
    >
      {/* Suspense is required because the form reads the signup redirect query. */}
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
