import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ListingCard } from "@/components/ListingCard";

export default async function Home() {
  const [user, listings, stats] = await Promise.all([
    getCurrentUser(),
    prisma.listing.findMany({
      where: { active: true },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { owner: { select: { name: true, avatarColor: true } } },
    }),
    Promise.all([
      prisma.listing.count({ where: { active: true } }),
      prisma.user.count(),
      prisma.swapProposal.count({ where: { status: "COMPLETED" } }),
    ]),
  ]);
  const [homeCount, memberCount, completedCount] = stats;

  return (
    <div className="container-page py-8 flex flex-col gap-10">
      {/* Hero */}
      <section className="grid lg:grid-cols-[1.4fr_1fr] gap-5">
        <div className="panel p-8 sm:p-10 flex flex-col gap-6 justify-center relative overflow-hidden">
          <span className="eyebrow">Free peer-to-peer travel</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold leading-[1.05] max-w-xl">
            Trade your home or car.
            <br />
            Travel the world for{" "}
            <span style={{ color: "var(--coral)" }}>$0</span>.
          </h1>
          <p className="text-lg muted max-w-lg">
            People want to travel but drop out because of cost. SwapAway connects
            people who mutually exchange homes and vehicles for a set period —
            completely free, with legal agreements built right in.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={user ? "/listings/new" : "/signup"}
              className="btn btn-primary"
            >
              {user ? "List your place" : "Start swapping free"}
            </Link>
            <Link href="/browse" className="btn btn-ghost">
              Browse swaps →
            </Link>
          </div>
          <div className="flex flex-wrap gap-6 pt-2">
            <Stat big={`${homeCount}`} label="Active listings" />
            <Stat big={`${memberCount}`} label="Members" />
            <Stat big={`${completedCount}`} label="Swaps completed" />
            <Stat big="$0" label="Ever charged" />
          </div>
        </div>

        <div className="panel p-6 flex flex-col gap-4">
          <h3 className="font-display font-bold text-lg">How a swap works</h3>
          <Step
            n="1"
            color="var(--sand)"
            title="List what you have"
            body="Add your home, your car, or both — plus the dates you're away."
          />
          <Step
            n="2"
            color="var(--coral)"
            title="Match & message"
            body="Find a place you love and propose an exchange of dates."
            active
          />
          <Step
            n="3"
            color="var(--mint)"
            title="Sign the agreement"
            body="We auto-draft a plain-language agreement. Both sides e-sign."
          />
          <Step
            n="4"
            color="var(--sand)"
            title="Travel free"
            body="Swap keys. No money changes hands — ever."
          />
        </div>
      </section>

      {/* Value props */}
      <section className="grid sm:grid-cols-3 gap-4">
        <Feature
          icon="🤝"
          title="Truly free"
          body="No nightly fees, no commission. You exchange access, not cash."
        />
        <Feature
          icon="📝"
          title="Agreements built in"
          body="Every accepted swap generates a care, liability & cancellation agreement to e-sign."
        />
        <Feature
          icon="🚐"
          title="Homes & wheels"
          body="Swap a city apartment for a beach house, or a sedan for a camper van."
        />
      </section>

      {/* Recent listings */}
      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between">
          <div>
            <span className="eyebrow">Fresh on SwapAway</span>
            <h2 className="font-display text-2xl font-bold mt-1">
              Recently listed
            </h2>
          </div>
          <Link href="/browse" className="link-coral text-sm">
            View all →
          </Link>
        </div>
        {listings.length === 0 ? (
          <div className="panel p-10 text-center muted">
            No listings yet — be the first!{" "}
            <Link href={user ? "/listings/new" : "/signup"} className="link-coral">
              List your place
            </Link>
            .
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {listings.map((l) => (
              <ListingCard
                key={l.id}
                listing={{
                  ...l,
                  availableFrom: l.availableFrom.toISOString(),
                  availableTo: l.availableTo.toISOString(),
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ big, label }: { big: string; label: string }) {
  return (
    <div>
      <div className="font-display text-2xl font-bold">{big}</div>
      <div className="text-xs muted">{label}</div>
    </div>
  );
}

function Step({
  n,
  title,
  body,
  color,
  active,
}: {
  n: string;
  title: string;
  body: string;
  color: string;
  active?: boolean;
}) {
  return (
    <div
      className="flex gap-3 p-3 rounded-2xl"
      style={{
        background: active ? "var(--panel-soft)" : "transparent",
        border: active ? "1px solid var(--line)" : "1px solid transparent",
      }}
    >
      <span
        className="avatar"
        style={{ width: 30, height: 30, background: color, fontSize: 14 }}
      >
        {n}
      </span>
      <div>
        <div className="font-medium text-sm">{title}</div>
        <div className="text-xs muted">{body}</div>
      </div>
    </div>
  );
}

function Feature({
  icon,
  title,
  body,
}: {
  icon: string;
  title: string;
  body: string;
}) {
  return (
    <div className="panel-soft p-5">
      <div className="text-2xl mb-2">{icon}</div>
      <h3 className="font-display font-bold mb-1">{title}</h3>
      <p className="text-sm muted">{body}</p>
    </div>
  );
}
