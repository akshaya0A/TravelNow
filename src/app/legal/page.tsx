import Link from "next/link";

export const metadata = {
  title: "How it works & legal — SwapAway",
};

export default function LegalPage() {
  return (
    <div className="container-page py-8 max-w-3xl flex flex-col gap-8">
      <div>
        <span className="eyebrow">Trust & safety</span>
        <h1 className="font-display text-3xl font-bold mt-1">
          How swaps work — and the legal layer that protects them
        </h1>
        <p className="muted mt-2">
          SwapAway is free because no money changes hands. That makes the{" "}
          <em>agreement</em> between members the most important part of the
          product. Here&apos;s how we make a handshake exchange enforceable and fair.
        </p>
      </div>

      <Section title="1. The exchange is a barter, not a rental">
        Members exchange <strong>access</strong> to a home or vehicle — never
        cash. This keeps swaps outside most short-term-rental licensing and
        lodging-tax regimes, which are triggered by payment for accommodation.
        Because there is no consideration in money, each swap is structured as a
        reciprocal (or one-way) <strong>license to occupy / use</strong>, granted
        for a fixed period, rather than a tenancy. That distinction matters: a
        license is revocable and does not create the tenant protections that a
        paid lease would.
      </Section>

      <Section title="2. Every accepted swap generates a written agreement">
        The moment a host accepts a proposal, SwapAway auto-drafts a
        plain-language <strong>Peer-to-Peer Exchange Agreement</strong> naming both
        members, both assets, the exchange dates, and the core terms. Both parties{" "}
        <strong>e-sign</strong> it in-app, and the signed copy (with timestamps) is
        retained on the swap record. A written, dated, signed instrument is what
        turns an informal arrangement into something a member can actually rely on.
      </Section>

      <Section title="3. What the agreement covers">
        <ul className="list-disc pl-5 flex flex-col gap-2 muted">
          <li>
            <strong>Care &amp; condition</strong> — each member returns the
            other&apos;s property as received, ordinary wear excepted.
          </li>
          <li>
            <strong>Responsibilities</strong> — utilities beyond ordinary use,
            tolls, fuel, fines, and disclosure of house rules and operating
            instructions.
          </li>
          <li>
            <strong>Right to offer &amp; insurance</strong> — each member warrants
            they may lawfully lend the asset and that required insurance is in
            force.
          </li>
          <li>
            <strong>Damage &amp; liability</strong> — prompt reporting and
            good-faith coordination on repair or replacement.
          </li>
          <li>
            <strong>Cancellation</strong> — written notice through the platform
            before the exchange begins.
          </li>
        </ul>
      </Section>

      <Section title="4. The platform is a facilitator, not a party">
        SwapAway introduces members and provides the agreement template and
        record-keeping. It is <strong>not a party</strong> to any exchange, does
        not take a cut, and does not act as a broker, insurer, or guarantor.
        Members are responsible for their own insurance and for confirming local
        rules (HOA covenants, lease clauses on subletting/guests, vehicle
        insurance territory limits, condo/building policies).
      </Section>

      <Section title="5. Insurance — read before you swap">
        Most homeowner and auto policies treat an uncompensated guest or borrower
        differently from a paying renter. Because swaps are uncompensated, members
        usually remain within their existing coverage — but{" "}
        <strong>this is policy-specific</strong>. We ask members to confirm their
        own coverage and to disclose anything a guest must know to stay covered
        (e.g., named-driver requirements on a vehicle).
      </Section>

      <Section title="6. Privacy & data">
        We store only what a swap needs: account details, listings, proposals,
        messages, and signed agreements. Addresses and contact details are shared
        between members only once a swap is in motion.
      </Section>

      <div className="panel-soft p-4 text-sm muted">
        <strong>Not legal advice.</strong> The generated agreement is a template to
        make expectations explicit. Laws differ by country, state, and city —
        members should seek local advice for high-value exchanges.
      </div>

      <Link href="/browse" className="btn btn-primary self-start">
        Browse swaps →
      </Link>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="panel p-6">
      <h2 className="font-display text-lg font-bold mb-2">{title}</h2>
      <div className="text-sm leading-relaxed muted">{children}</div>
    </section>
  );
}
