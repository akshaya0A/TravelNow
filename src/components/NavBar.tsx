import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { Avatar } from "./Avatar";
import { LogoutButton } from "./LogoutButton";

export async function NavBar() {
  const user = await getCurrentUser();

  return (
    <header className="container-page sticky top-0 z-50 pt-4">
      <nav className="panel flex items-center gap-4 px-5 py-3">
        <Link href="/" className="flex items-center gap-3">
          <span
            className="avatar font-display"
            style={{ width: 38, height: 38, background: "var(--coral)", fontSize: 18 }}
          >
            S
          </span>
          <span className="font-display text-lg font-bold tracking-tight">
            SwapAway
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1 ml-4">
          <NavLink href="/browse">Browse</NavLink>
          {user && <NavLink href="/dashboard">Dashboard</NavLink>}
          {user && <NavLink href="/messages">Swaps</NavLink>}
          <NavLink href="/legal">How it works</NavLink>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {user ? (
            <>
              <Link href="/listings/new" className="btn btn-primary btn-sm">
                + List a place
              </Link>
              <Link
                href="/profile"
                className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full hover:bg-[var(--panel-soft)] transition"
              >
                <Avatar name={user.name} color={user.avatarColor} size={30} />
                <span className="hidden sm:inline text-sm font-medium">
                  {user.name.split(" ")[0]}
                </span>
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Log in
              </Link>
              <Link href="/signup" className="btn btn-primary btn-sm">
                Join free
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="px-3 py-2 rounded-full text-sm font-medium muted hover:text-[var(--text)] hover:bg-[var(--panel-soft)] transition"
    >
      {children}
    </Link>
  );
}
