// Deterministic gradient "cover art" so listings look distinct without
// requiring real photo uploads. If a real photo URL is present we use it.

const GRADIENTS = [
  "linear-gradient(135deg, #ff5a36 0%, #e8d5b7 100%)",
  "linear-gradient(135deg, #91d2bf 0%, #2b6f63 100%)",
  "linear-gradient(135deg, #7aa2f7 0%, #1f2335 100%)",
  "linear-gradient(135deg, #e0af68 0%, #7a4b1e 100%)",
  "linear-gradient(135deg, #f7768e 0%, #3b1f2b 100%)",
  "linear-gradient(135deg, #e8d5b7 0%, #574a36 100%)",
  "linear-gradient(135deg, #91d2bf 0%, #ff5a36 100%)",
];

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function ListingMedia({
  seed,
  type,
  photo,
  className = "",
  style,
  label,
}: {
  seed: string;
  type: string;
  photo?: string | null;
  className?: string;
  style?: React.CSSProperties;
  label?: string;
}) {
  const isUrl = photo && /^https?:\/\//.test(photo);
  const gradient = GRADIENTS[hash(seed) % GRADIENTS.length];
  const icon = type === "VEHICLE" ? "🚐" : "🏡";

  return (
    <div
      className={className}
      style={{
        background: isUrl ? undefined : gradient,
        backgroundImage: isUrl ? `url(${photo})` : gradient,
        backgroundSize: "cover",
        backgroundPosition: "center",
        position: "relative",
        ...style,
      }}
    >
      {!isUrl && (
        <span
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "2.6rem",
            opacity: 0.9,
            textShadow: "0 4px 14px rgba(0,0,0,0.3)",
          }}
        >
          {icon}
        </span>
      )}
      {label && (
        <span
          className="pill"
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            background: "rgba(0,0,0,0.45)",
            color: "#fff",
            backdropFilter: "blur(6px)",
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
}
