// Signup page: renders the signup form inside the shared auth layout.
import AuthLayout from "@/components/auth/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";

export const metadata = {
  title: "Create account",
  description: "Create your SecureNote account.",
};

export default function SignUpPage() {
  return (
    <AuthLayout
      title="Create your account"
      description="Create a personal workspace for your notes in a few simple steps."
    >
      <SignupForm />
    </AuthLayout>
  );
}
