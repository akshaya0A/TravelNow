import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="container-page py-12 flex justify-center">
      <div className="panel p-8 w-full max-w-md">
        <span className="eyebrow">It's free, forever</span>
        <h1 className="font-display text-2xl font-bold mt-1 mb-1">
          Create your account
        </h1>
        <p className="text-sm muted mb-6">
          List a home or car and start swapping with travelers worldwide.
        </p>
        <AuthForm mode="signup" />
      </div>
    </div>
  );
}
