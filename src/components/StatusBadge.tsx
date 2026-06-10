import { statusLabel } from "@/lib/format";

const STYLES: Record<string, string> = {
  PENDING: "pill-sand",
  ACCEPTED: "pill-mint",
  COMPLETED: "pill-mint",
  DECLINED: "pill-coral",
  CANCELLED: "pill-coral",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`pill ${STYLES[status] ?? ""}`}>{statusLabel(status)}</span>;
}
