import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { NewListingForm } from "@/components/NewListingForm";

export default async function NewListingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="container-page py-8 flex justify-center">
      <div className="w-full max-w-2xl">
        <span className="eyebrow">Share your space</span>
        <h1 className="font-display text-3xl font-bold mt-1 mb-1">
          List a home or vehicle
        </h1>
        <p className="muted mb-6">
          Listing is free. You only ever exchange access — never money.
        </p>
        <div className="panel p-6 sm:p-8">
          <NewListingForm />
        </div>
      </div>
    </div>
  );
}
