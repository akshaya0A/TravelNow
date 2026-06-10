import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "@/components/Avatar";
import { ProfileForm } from "@/components/ProfileForm";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getCurrentUser();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: { _count: { select: { listings: true } } },
  });
  if (!user) redirect("/login");

  return (
    <div className="container-page py-8 max-w-xl flex flex-col gap-5">
      <div className="panel p-6 flex items-center gap-4">
        <Avatar name={user.name} color={user.avatarColor} size={64} />
        <div>
          <h1 className="font-display text-2xl font-bold">{user.name}</h1>
          <p className="text-sm muted">{user.email}</p>
          <p className="text-sm muted">
            {user._count.listings} listing{user._count.listings === 1 ? "" : "s"} ·
            Member since {user.createdAt.getFullYear()}
          </p>
        </div>
      </div>

      <div className="panel p-6">
        <h2 className="font-display font-bold mb-4">Edit profile</h2>
        <ProfileForm
          initial={{ name: user.name, location: user.location, bio: user.bio }}
        />
      </div>
    </div>
  );
}
