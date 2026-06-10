"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Avatar } from "./Avatar";
import { StatusBadge } from "./StatusBadge";

/* ---------- Types ---------- */
type Person = { id: string; name: string; avatarColor: string };
type Listing = {
  id: string;
  title: string;
  type: string;
  city: string;
  country: string;
} | null;
type Message = {
  id: string;
  body: string;
  senderId: string;
  createdAt: string;
  sender: Person;
};
type Agreement = {
  terms: string;
  proposerSigned: boolean;
  ownerSigned: boolean;
} | null;
export type Swap = {
  id: string;
  status: string;
  startDate: string;
  endDate: string;
  proposerId: string;
  ownerId: string;
  proposer: Person;
  owner: Person;
  ownerListing: Listing;
  proposerListing: Listing;
  messages: Message[];
  agreement: Agreement;
};

/* ---------- Root ---------- */
export function SwapRoom({
  initialSwap,
  currentUserId,
}: {
  initialSwap: Swap;
  currentUserId: string;
}) {
  const [swap, setSwap] = useState<Swap>(initialSwap);
  const isOwner = currentUserId === swap.ownerId;
  const other = isOwner ? swap.proposer : swap.owner;

  const refresh = useCallback(async () => {
    const res = await fetch(`/api/swaps/${swap.id}`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setSwap(data.swap);
    }
  }, [swap.id]);

  return (
    <div className="grid lg:grid-cols-[1fr_1.1fr] gap-5 items-start">
      {/* Left: summary, actions, agreement */}
      <div className="flex flex-col gap-5">
        <div className="panel p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar name={other.name} color={other.avatarColor} size={44} />
              <div>
                <div className="font-display font-bold">{other.name}</div>
                <div className="text-xs muted">
                  {isOwner ? "Wants to swap with you" : "You proposed a swap"}
                </div>
              </div>
            </div>
            <StatusBadge status={swap.status} />
          </div>

          <div className="hairline mt-4 pt-4 flex flex-col gap-3">
            <SwapLeg label="They'll use" listing={swap.ownerListing} />
            <SwapLeg label="In exchange for" listing={swap.proposerListing} oneWay />
            <div className="text-sm">
              <span className="muted">Dates: </span>
              {fmt(swap.startDate)} → {fmt(swap.endDate)}
            </div>
          </div>
        </div>

        <SwapActions
          swap={swap}
          isOwner={isOwner}
          onChange={refresh}
        />

        <AgreementPanel
          swap={swap}
          isOwner={isOwner}
          onChange={refresh}
        />
      </div>

      {/* Right: conversation */}
      <MessageThread
        swapId={swap.id}
        currentUserId={currentUserId}
        initialMessages={swap.messages}
      />
    </div>
  );
}

function SwapLeg({
  label,
  listing,
  oneWay,
}: {
  label: string;
  listing: Listing;
  oneWay?: boolean;
}) {
  if (!listing) {
    if (!oneWay) return null;
    return (
      <div className="text-sm">
        <span className="muted">{label}: </span>
        <span className="pill pill-sand">One-way stay (no exchange)</span>
      </div>
    );
  }
  return (
    <div className="text-sm">
      <span className="muted">{label}: </span>
      <Link href={`/listings/${listing.id}`} className="link-coral">
        {listing.type === "VEHICLE" ? "🚐" : "🏡"} {listing.title}
      </Link>{" "}
      <span className="muted">
        · {listing.city}, {listing.country}
      </span>
    </div>
  );
}

/* ---------- Actions ---------- */
function SwapActions({
  swap,
  isOwner,
  onChange,
}: {
  swap: Swap;
  isOwner: boolean;
  onChange: () => void;
}) {
  const [busy, setBusy] = useState(false);

  async function act(action: string) {
    setBusy(true);
    await fetch(`/api/swaps/${swap.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setBusy(false);
    onChange();
  }

  if (swap.status === "DECLINED" || swap.status === "CANCELLED") {
    return (
      <div className="panel p-4 text-sm muted text-center">
        This proposal was {swap.status.toLowerCase()}.
      </div>
    );
  }
  if (swap.status === "COMPLETED") {
    return (
      <div className="panel p-4 text-sm text-center" style={{ color: "var(--mint)" }}>
        ✓ Swap completed — safe travels!
      </div>
    );
  }

  return (
    <div className="panel p-4 flex flex-wrap gap-2">
      {swap.status === "PENDING" && isOwner && (
        <>
          <button className="btn btn-mint" disabled={busy} onClick={() => act("accept")}>
            Accept proposal
          </button>
          <button className="btn btn-danger" disabled={busy} onClick={() => act("decline")}>
            Decline
          </button>
        </>
      )}
      {swap.status === "PENDING" && !isOwner && (
        <>
          <span className="text-sm muted self-center">
            Waiting for the host to respond…
          </span>
          <button
            className="btn btn-ghost btn-sm ml-auto"
            disabled={busy}
            onClick={() => act("cancel")}
          >
            Cancel proposal
          </button>
        </>
      )}
      {swap.status === "ACCEPTED" && (
        <>
          <span className="text-sm self-center" style={{ color: "var(--mint)" }}>
            ✓ Accepted — sign the agreement, then mark complete.
          </span>
          <button
            className="btn btn-primary btn-sm ml-auto"
            disabled={busy}
            onClick={() => act("complete")}
          >
            Mark completed
          </button>
        </>
      )}
    </div>
  );
}

/* ---------- Agreement ---------- */
function AgreementPanel({
  swap,
  isOwner,
  onChange,
}: {
  swap: Swap;
  isOwner: boolean;
  onChange: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const a = swap.agreement;

  async function generate() {
    setBusy(true);
    await fetch(`/api/swaps/${swap.id}/agreement`, { method: "POST" });
    setBusy(false);
    onChange();
  }
  async function sign() {
    setBusy(true);
    await fetch(`/api/swaps/${swap.id}/agreement`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sign: true }),
    });
    setBusy(false);
    onChange();
  }

  if (swap.status !== "ACCEPTED" && swap.status !== "COMPLETED") {
    return (
      <div className="panel p-5">
        <h3 className="font-display font-bold mb-1">📝 Exchange agreement</h3>
        <p className="text-sm muted">
          Once the host accepts, we&apos;ll draft a plain-language agreement
          covering care, liability, and cancellation for both of you to e-sign.
        </p>
      </div>
    );
  }

  const mySigned = isOwner ? a?.ownerSigned : a?.proposerSigned;
  const bothSigned = a?.ownerSigned && a?.proposerSigned;

  return (
    <div className="panel p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold">📝 Exchange agreement</h3>
        {bothSigned && <span className="pill pill-mint">Fully signed</span>}
      </div>

      {!a ? (
        <>
          <p className="text-sm muted">
            Generate the agreement to lock in the terms of this exchange.
          </p>
          <button className="btn btn-primary btn-sm self-start" disabled={busy} onClick={generate}>
            {busy ? "Drafting…" : "Draft agreement"}
          </button>
        </>
      ) : (
        <>
          <pre
            className="text-xs leading-relaxed whitespace-pre-wrap p-4 rounded-xl overflow-auto"
            style={{
              maxHeight: 260,
              background: "var(--panel-soft)",
              border: "1px solid var(--line)",
              fontFamily: "var(--font-space-grotesk), monospace",
            }}
          >
            {a.terms}
          </pre>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <SignState label={swap.owner.name} signed={!!a.ownerSigned} role="Host" />
            <SignState label={swap.proposer.name} signed={!!a.proposerSigned} role="Guest" />
          </div>

          {swap.status === "ACCEPTED" && !mySigned && (
            <button className="btn btn-mint btn-sm self-start" disabled={busy} onClick={sign}>
              {busy ? "Signing…" : "✍️ E-sign as " + (isOwner ? "Host" : "Guest")}
            </button>
          )}
          {mySigned && !bothSigned && (
            <p className="text-xs muted">
              You&apos;ve signed. Waiting for the other member to sign.
            </p>
          )}
        </>
      )}
    </div>
  );
}

function SignState({
  label,
  signed,
  role,
}: {
  label: string;
  signed: boolean;
  role: string;
}) {
  return (
    <div className="panel-soft p-2 flex items-center gap-2">
      <span
        className="dot"
        style={{ background: signed ? "var(--mint)" : "var(--faint)" }}
      />
      <div>
        <div className="font-medium">{label}</div>
        <div className="muted">{signed ? `${role} · signed` : `${role} · pending`}</div>
      </div>
    </div>
  );
}

/* ---------- Messages ---------- */
function MessageThread({
  swapId,
  currentUserId,
  initialMessages,
}: {
  swapId: string;
  currentUserId: string;
  initialMessages: Message[];
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const res = await fetch(`/api/swaps/${swapId}/messages`, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages);
    }
  }, [swapId]);

  // Light polling so both members see new messages.
  useEffect(() => {
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setBusy(true);
    setText("");
    const res = await fetch(`/api/swaps/${swapId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((m) => [...m, data.message]);
    }
    setBusy(false);
  }

  return (
    <div className="panel flex flex-col" style={{ height: "min(640px, 78vh)" }}>
      <div className="p-4 hairline-b" style={{ borderBottom: "1px solid var(--line)" }}>
        <h3 className="font-display font-bold">Conversation</h3>
      </div>
      <div className="flex-1 overflow-auto p-4 flex flex-col gap-3">
        {messages.length === 0 && (
          <p className="text-sm muted text-center my-auto">
            No messages yet. Say hello 👋
          </p>
        )}
        {messages.map((m) => {
          const mine = m.senderId === currentUserId;
          return (
            <div
              key={m.id}
              className={`flex gap-2 max-w-[85%] ${mine ? "self-end flex-row-reverse" : "self-start"}`}
            >
              <Avatar name={m.sender.name} color={m.sender.avatarColor} size={28} />
              <div
                className="px-3 py-2 rounded-2xl text-sm"
                style={{
                  background: mine ? "var(--coral)" : "var(--panel-soft)",
                  color: mine ? "#fff" : "var(--text)",
                  border: mine ? "none" : "1px solid var(--line)",
                }}
              >
                {m.body}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <form
        onSubmit={send}
        className="p-3 flex gap-2"
        style={{ borderTop: "1px solid var(--line)" }}
      >
        <input
          className="input flex-1"
          placeholder="Type a message…"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn btn-primary" disabled={busy || !text.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
