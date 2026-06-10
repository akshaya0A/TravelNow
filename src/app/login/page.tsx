import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/AuthForm";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="container-page py-12 flex justify-center">
      <div className="panel p-8 w-full max-w-md">
        <span className="eyebrow">Welcome back</span>
        <h1 className="font-display text-2xl font-bold mt-1 mb-6">
          Log in to SwapAway
        </h1>
        <AuthForm mode="login" />
      </div>
    </div>
  );
}
